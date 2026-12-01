import { AdvisorStatus, AvatarUser, ChatEntry, PlacedDecor, StickyNote } from '../types';

export type SyncMode = 'ws-live' | 'tab-sync' | 'offline';

export type RealtimeEvent =
  | {
      type: 'snapshot';
      players: AvatarUser[];
      state: {
        advisorStatus: AdvisorStatus;
        stickyNotes: StickyNote[];
        decors: PlacedDecor[];
        pdfState: { pdfTitle: string; page: number; presenter: string };
        chatLog?: ChatEntry[];
      };
    }
  | { type: 'player_upsert'; player: AvatarUser }
  | { type: 'player_leave'; playerId: string }
  | { type: 'move'; playerId: string; x: number; y: number; facing?: 'left' | 'right' }
  | { type: 'chat'; playerId: string; text: string; entry?: ChatEntry }
  | { type: 'emote'; playerId: string; emote: string }
  | { type: 'decor_add'; decor: PlacedDecor }
  | { type: 'decor_remove'; decorId: string }
  | { type: 'whisper'; fromName: string; toName: string; text: string }
  | { type: 'whisper_fail'; toName: string; text: string }
  | { type: 'advisor_status'; status: AdvisorStatus }
  | { type: 'sticky_add'; note: StickyNote }
  | { type: 'pdf_sync'; pdfState: { pdfTitle: string; page: number; presenter: string } }
  | { type: 'game_invite'; gameId: string; gameType: GameType; hostName: string }
  | {
      type: 'game_started';
      gameId: string;
      gameType: GameType;
      hostId: string;
      hostName: string;
      guestId: string;
      guestName: string;
    }
  | { type: 'game_state'; gameId: string; state: unknown }
  | { type: 'game_action'; gameId: string; action: unknown }
  | { type: 'game_ended'; gameId: string; reason: string }
  | { type: 'game_peer_left'; gameId: string };

export type GameType = 'uno' | 'chess' | 'duel';
export interface GameInviteInfo {
  gameId: string;
  gameType: GameType;
  hostName: string;
}

// รองรับ deploy: ตั้ง VITE_REALTIME_WS_URL ได้ (เช่น wss://xxx.onrender.com)
// ไม่ตั้งจะอิง hostname ปัจจุบัน + เลือก wss อัตโนมัติเมื่อหน้าเว็บเป็น https (กัน mixed content)
function resolveWsUrl(): string {
  const envUrl = (import.meta.env?.VITE_REALTIME_WS_URL as string | undefined)?.trim();
  if (envUrl) return envUrl;
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.hostname || 'localhost'}:4322`;
}

const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_TRIES = 6;

class RealtimeV2 {
  private ws: WebSocket | null = null;
  private bc: BroadcastChannel | null = null;
  private listeners = new Set<(ev: RealtimeEvent) => void>();
  private statusCbs = new Set<(m: SyncMode) => void>();
  private me: AvatarUser | null = null;
  private mode: SyncMode = 'offline';
  private stopped = true;
  private reconnectTries = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private beforeUnloadHandler: (() => void) | null = null;

  connect(player: AvatarUser) {
    this.disconnect();
    this.me = player;
    this.stopped = false;
    this.reconnectTries = 0;
    this.setupBroadcastChannel();
    this.openWebSocket();
    this.beforeUnloadHandler = () => {
      if (this.me) this.bc?.postMessage({ type: 'player_leave', playerId: this.me.id });
      this.ws?.close();
    };
    window.addEventListener('beforeunload', this.beforeUnloadHandler);
  }

  private setupBroadcastChannel() {
    if (!('BroadcastChannel' in window)) return;
    this.bc = new BroadcastChannel('nu-campusia-v2-sync');
    this.bc.onmessage = (e) => {
      if (this.mode !== 'ws-live' && e.data) {
        if (e.data.type === 'hello_request' && this.me) {
          this.bc?.postMessage({ type: 'player_upsert', player: this.me });
          return;
        }
        this.emit(e.data);
      }
    };
  }

  private openWebSocket() {
    try {
      const s = new WebSocket(resolveWsUrl());
      this.ws = s;
      s.onopen = () => {
        this.reconnectTries = 0;
        this.setMode('ws-live');
        if (this.me) s.send(JSON.stringify({ type: 'join', player: this.me }));
      };
      s.onmessage = (ev) => {
        try {
          this.emit(JSON.parse(String(ev.data)));
        } catch {
          /* ignore */
        }
      };
      s.onerror = () => s.close();
      s.onclose = () => {
        if (this.ws !== s) return; // socket ตัวเก่า ไม่ต้องจัดการ
        this.ws = null;
        if (this.stopped) {
          this.fallbackTab();
          return;
        }
        this.scheduleReconnect();
      };
    } catch {
      this.fallbackTab();
    }
  }

  private scheduleReconnect() {
    if (this.stopped) return;
    if (this.reconnectTries >= RECONNECT_MAX_TRIES) {
      // หมดรอบเร็ว — ถอยไป tab-sync ก่อน แต่ยังลองช้าๆ ทุก 15 วิ ต่อเนื่อง (กลับมา ws-live เองเมื่อ server กลับมา)
      this.fallbackTab();
      this.reconnectTimer = setTimeout(() => {
        if (!this.stopped) this.openWebSocket();
      }, 15000);
      return;
    }
    this.reconnectTries += 1;
    const delay = Math.min(RECONNECT_BASE_MS * 2 ** (this.reconnectTries - 1), 15000);
    this.setMode('offline');
    this.reconnectTimer = setTimeout(() => {
      if (!this.stopped) this.openWebSocket();
    }, delay);
  }

  private fallbackTab() {
    if (this.bc) {
      this.setMode('tab-sync');
      if (this.me) {
        this.bc.postMessage({ type: 'player_upsert', player: this.me });
        this.bc.postMessage({ type: 'hello_request' });
      }
    } else {
      this.setMode('offline');
    }
  }

  private setMode(next: SyncMode) {
    this.mode = next;
    this.statusCbs.forEach((cb) => cb(next));
  }

  send(payload: Record<string, unknown>) {
    if (payload.type === 'update_player' && payload.player) this.me = payload.player as AvatarUser;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    } else if (this.bc) {
      this.bc.postMessage(
        payload.type === 'update_player' ? { type: 'player_upsert', player: payload.player } : payload
      );
    }
  }

  subscribe(cb: (ev: RealtimeEvent) => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  onStatus(cb: (m: SyncMode) => void) {
    this.statusCbs.add(cb);
    cb(this.mode);
    return () => {
      this.statusCbs.delete(cb);
    };
  }

  private emit(ev: RealtimeEvent) {
    this.listeners.forEach((cb) => cb(ev));
  }

  disconnect() {
    this.stopped = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.beforeUnloadHandler) {
      window.removeEventListener('beforeunload', this.beforeUnloadHandler);
      this.beforeUnloadHandler = null;
    }
    if (this.me && this.bc) this.bc.postMessage({ type: 'player_leave', playerId: this.me.id });
    this.ws?.close();
    this.ws = null;
    this.bc?.close();
    this.bc = null;
  }
}

export const realtimeV2 = new RealtimeV2();
