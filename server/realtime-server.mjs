import http from 'node:http';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.MP_PORT || 4322);
const HEARTBEAT_MS = 25000;
const BUBBLE_TTL_MS = 7000;

// ขอบเขต 21 โซนของ มน. (ต้องตรงกับ ROOM_ZONES ใน src/data/worldData.ts)
// ใช้คำนวณว่าข้อความแชทตกอยู่ช่อง "ห้องนี้" (คณะ/ตึกที่ยืนอยู่) หรือ "ทั่วตึก" จากตำแหน่งผู้ส่ง
const ROOMS = [
  { id: 'room-medicine', x: 520, y: 520, w: 620, h: 380 },
  { id: 'room-nursing', x: 520, y: 1020, w: 500, h: 330 },
  { id: 'room-dentistry', x: 1240, y: 520, w: 480, h: 350 },
  { id: 'room-pharmacy', x: 1240, y: 1010, w: 480, h: 340 },
  { id: 'room-publichealth', x: 1840, y: 520, w: 470, h: 350 },
  { id: 'room-library', x: 2440, y: 480, w: 640, h: 430 },
  { id: 'room-kwanmuang', x: 2440, y: 1000, w: 560, h: 360 },
  { id: 'room-auditorium', x: 3160, y: 480, w: 560, h: 420 },
  { id: 'room-science', x: 3160, y: 1020, w: 500, h: 360 },
  { id: 'room-engineering', x: 3160, y: 1500, w: 500, h: 380 },
  { id: 'room-advisor', x: 3160, y: 1980, w: 340, h: 240 },
  { id: 'room-dmit', x: 2440, y: 1560, w: 520, h: 360 },
  { id: 'room-architecture', x: 3160, y: 2340, w: 520, h: 330 },
  { id: 'room-agriculture', x: 2440, y: 2040, w: 520, h: 340 },
  { id: 'room-cafe', x: 1860, y: 1560, w: 460, h: 330 },
  { id: 'room-club', x: 1300, y: 1560, w: 460, h: 330 },
  { id: 'room-humanities', x: 520, y: 1560, w: 560, h: 360 },
  { id: 'room-education', x: 520, y: 2040, w: 560, h: 340 },
  { id: 'room-law', x: 1240, y: 2040, w: 480, h: 330 },
  { id: 'room-business', x: 1860, y: 2040, w: 500, h: 340 },
  { id: 'room-stadium', x: 1500, y: 2460, w: 1150, h: 240 },
];
function channelAt(x, y) {
  for (const r of ROOMS) {
    if (x > r.x + 10 && x < r.x + r.w - 10 && y > r.y + 10 && y < r.y + r.h - 10) return r.id;
  }
  return 'global';
}

const players = new Map();
const games = new Map(); // gameId -> { id, type, hostId, guestId, status: 'waiting' | 'playing' }
const state = {
  advisorStatus: 'available',
  stickyNotes: [
    { id: 'n1', author: 'นิสิตปี 2 (โหมดหน้ากาก)', text: 'อาจารย์คะ พรุ่งนี้ส่งเล่มโปรเจกต์ได้ที่ห้องไหนคะ?', time: '10:15 น.' },
    { id: 'n2', author: 'อ.สมชาย', text: 'ส่งที่ห้อง 204 หรือแปะลิงก์ไว้ในห้องนี้ได้เลยครับ', time: '10:22 น.' },
  ],
  decors: [
    { id: 'd1', kind: 'decor_cat_plush', x: 770, y: 650, owner: 'ระบบ' },
    { id: 'd2', kind: 'decor_lamp', x: 1030, y: 640, owner: 'ระบบ' },
  ],
  pdfState: { pdfTitle: 'Summary_Calculus1_Midterm_NU.pdf', page: 1, presenter: 'พี่ต้น' },
  chatLog: [], // ประวัติแชทโถงล่าสุด (สูงสุด 60 ข้อความ) — whisper ไม่ถูกเก็บที่นี่เพื่อความเป็นส่วนตัว
};

// ตัดบับเบิลที่เก่าเกิน TTL ออกก่อนส่ง snapshot ให้ผู้เล่นใหม่ ไม่ให้เห็นบทสนทนาค้างเก่า
function snapshotPayload() {
  const now = Date.now();
  const cleanPlayers = Array.from(players.values()).map((p) => {
    if (p.chatBubbleAt && now - p.chatBubbleAt > BUBBLE_TTL_MS) {
      const { chatBubble, chatBubbleAt, ...rest } = p;
      void chatBubble;
      void chatBubbleAt;
      return rest;
    }
    return p;
  });
  return { type: 'snapshot', players: cleanPlayers, state };
}

const httpServer = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'GET' && req.url === '/api/state') {
    res.end(JSON.stringify({ players: Array.from(players.values()), state }));
    return;
  }
  if (req.method === 'POST' && req.url === '/api/sticky') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const { author, text } = JSON.parse(body || '{}');
        const note = { id: `mcp-${Date.now()}`, author: author || 'นิสิต (MCP)', text: String(text || ''), time: 'เมื่อสักครู่' };
        state.stickyNotes = [note, ...state.stickyNotes].slice(0, 30);
        broadcast({ type: 'sticky_add', note });
        res.end(JSON.stringify({ ok: true, note }));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }
  res.end(JSON.stringify({ service: 'nu-campusia-v2-realtime', status: 'ok' }));
});

const wss = new WebSocketServer({ server: httpServer });

function broadcast(msg, exclude = null) {
  const raw = JSON.stringify(msg);
  for (const c of wss.clients) {
    if (c !== exclude && c.readyState === 1) c.send(raw);
  }
}

// Whisper แบบส่วนตัวจริง: server เลือกส่งเฉพาะ socket ของผู้รับ + ผู้ส่งเท่านั้น
// ไม่ใช่ broadcast แล้วให้ client กรองเอง (เนื้อหาไม่ควรออกจาก server เลย)
function routeWhisper(msg, sender) {
  const targetName = String(msg.toName || '').trim();
  const others = [];
  let senderFound = false;
  for (const c of wss.clients) {
    if (c.readyState !== 1) continue;
    const p = players.get(c.__boundId);
    if (!p) continue;
    if (c === sender) senderFound = true;
    else if (p.name === targetName) others.push(c);
  }
  if (!senderFound || others.length === 0) {
    sender.send(JSON.stringify({ type: 'whisper_fail', toName: targetName, text: msg.text }));
    return;
  }
  const raw = JSON.stringify(msg);
  for (const c of others) c.send(raw);
  sender.send(raw);
}

// Heartbeat: เคลียร์ connection ที่ตายแบบไม่ส่ง close frame (Wi-Fi หลุด ฯลฯ) ไม่ให้เป็น ghost
const heartbeat = setInterval(() => {
  for (const c of wss.clients) {
    if (c.__alive === false) {
      c.terminate();
      continue;
    }
    c.__alive = false;
    c.ping();
  }
}, HEARTBEAT_MS);
wss.on('close', () => clearInterval(heartbeat));

wss.on('connection', (ws) => {
  ws.__alive = true;
  ws.__boundId = null;
  ws.on('pong', () => { ws.__alive = true; });

  ws.send(JSON.stringify(snapshotPayload()));
  // โต๊ะเกมที่รอเพื่อนอยู่ — ส่งให้คนที่เพิ่งเชื่อมด้วย (กันพลาด invite ก่อนหน้า)
  for (const g of games.values()) {
    if (g.status === 'waiting') {
      ws.send(JSON.stringify({ type: 'game_invite', gameId: g.id, gameType: g.type, hostName: players.get(g.hostId)?.name || 'โต๊ะเกม' }));
    }
  }
  ws.on('message', (raw) => {
    if (raw.length > 16_384) return; // กัน message ยักษ์
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }
    switch (msg.type) {
      case 'join':
      case 'update_player':
        ws.__boundId = msg.player.id;
        players.set(ws.__boundId, { ...msg.player, isLivePlayer: true });
        broadcast({ type: 'player_upsert', player: players.get(ws.__boundId) }, ws);
        break;
      case 'move': {
        const p = players.get(msg.playerId);
        if (p) {
          p.x = msg.x;
          p.y = msg.y;
          p.facing = msg.facing || p.facing;
          players.set(msg.playerId, p);
        }
        broadcast(msg, ws);
        break;
      }
      case 'chat': {
        const p = players.get(msg.playerId);
        if (p) {
          p.chatBubble = msg.text || undefined;
          p.chatBubbleAt = Date.now();
          players.set(msg.playerId, p);
        }
        if (msg.text) {
          const entry = {
            id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            playerId: msg.playerId,
            name: p?.name || 'คนแปลกหน้า',
            text: String(msg.text).slice(0, 300),
            at: Date.now(),
            channel: channelAt(p?.x ?? 900, p?.y ?? 780),
          };
          state.chatLog = [...state.chatLog, entry].slice(-60);
          broadcast({ ...msg, entry }, ws);
        } else {
          broadcast(msg, ws);
        }
        break;
      }
      case 'emote': {
        const p = players.get(msg.playerId);
        if (p) { p.emote = msg.emote; players.set(msg.playerId, p); }
        broadcast(msg, ws);
        break;
      }
      case 'whisper':
        routeWhisper(msg, ws);
        break;
      case 'advisor_status':
        state.advisorStatus = msg.status;
        broadcast(msg, ws);
        break;
      case 'sticky_add':
        state.stickyNotes = [msg.note, ...state.stickyNotes].slice(0, 30);
        broadcast(msg, ws);
        break;
      case 'decor_add':
        state.decors = [...state.decors, msg.decor];
        broadcast(msg, ws);
        break;
      case 'decor_remove':
        state.decors = state.decors.filter((d) => d.id !== msg.decorId);
        broadcast(msg, ws);
        break;
      case 'pdf_sync':
        state.pdfState = msg.pdfState;
        broadcast(msg, ws);
        break;

      /* ——— บอร์ดเกม: relay แบบ host-authoritative ——— */
      case 'game_create': {
        const gameId = `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        games.set(gameId, { id: gameId, type: String(msg.gameType), hostId: ws.__boundId, guestId: null, status: 'waiting' });
        broadcast({ type: 'game_invite', gameId, gameType: msg.gameType, hostName: players.get(ws.__boundId)?.name || 'โต๊ะเกม' });
        break;
      }
      case 'game_cancel': {
        const g = games.get(msg.gameId);
        if (g && g.hostId === ws.__boundId && g.status === 'waiting') {
          games.delete(msg.gameId);
          broadcast({ type: 'game_ended', gameId: msg.gameId, reason: 'โต๊ะถูกยกเลิก' });
        }
        break;
      }
      case 'game_join': {
        const g = games.get(msg.gameId);
        if (!g || g.status !== 'waiting' || g.hostId === ws.__boundId) break;
        g.guestId = ws.__boundId;
        g.status = 'playing';
        broadcast({
          type: 'game_started',
          gameId: g.id,
          gameType: g.type,
          hostId: g.hostId,
          hostName: players.get(g.hostId)?.name || 'โต๊ะเกม',
          guestId: g.guestId,
          guestName: players.get(g.guestId)?.name || 'ผู้ท้าชิง',
        });
        break;
      }
      case 'game_state': {
        const g = games.get(msg.gameId);
        if (!g || g.status !== 'playing') break;
        const raw = JSON.stringify({ type: 'game_state', gameId: msg.gameId, state: msg.state });
        for (const c of wss.clients) {
          if (c.readyState === 1 && c !== ws && c.__boundId === g.hostId) c.send(raw);
          if (c.readyState === 1 && c !== ws && c.__boundId === g.guestId) c.send(raw);
        }
        break;
      }
      case 'game_action': {
        const g = games.get(msg.gameId);
        if (!g || g.status !== 'playing') break;
        const raw = JSON.stringify({ type: 'game_action', gameId: msg.gameId, action: msg.action });
        const peerId = ws.__boundId === g.hostId ? g.guestId : g.hostId;
        for (const c of wss.clients) {
          if (c.readyState === 1 && c.__boundId === peerId) c.send(raw);
        }
        break;
      }
      case 'game_end': {
        const g = games.get(msg.gameId);
        if (!g) break;
        games.delete(msg.gameId);
        broadcast({ type: 'game_ended', gameId: msg.gameId, reason: String(msg.reason || 'จบเกม') });
        break;
      }
    }
  });
  ws.on('close', () => {
    if (ws.__boundId && players.has(ws.__boundId)) {
      players.delete(ws.__boundId);
      broadcast({ type: 'player_leave', playerId: ws.__boundId });
    }
    // เกม: แจ้งคู่แข่งว่าหลุด + ลบโต๊ะที่รออยู่
    for (const g of games.values()) {
      if (g.hostId === ws.__boundId && g.status === 'waiting') {
        games.delete(g.id);
        broadcast({ type: 'game_ended', gameId: g.id, reason: 'โต๊ะถูกปิด (host ออก)' });
      } else if (g.hostId === ws.__boundId || g.guestId === ws.__boundId) {
        broadcast({ type: 'game_peer_left', gameId: g.id });
        games.delete(g.id);
      }
    }
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`NU Campusia V2 Realtime Server listening on http://0.0.0.0:${PORT}`);
});
