import {
  AtSign,
  FileText,
  Gamepad2,
  Maximize2,
  Mic,
  MicOff,
  QrCode,
  Radio,
  Shirt,
  Smartphone,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CampusWorldV2 } from './components/CampusWorldV2';
import { ChatPanelV2 } from './components/ChatPanelV2';
import {
  AdvisorDoorModalV2,
  InviteModalV2,
  NpcGuideModalV2,
  PdfStudyModalV2,
  ProfileEditModalV2,
} from './components/ModalsV2';
import { WorldMapModal, ZONE_EMOJI } from './components/WorldMapModal';
import { BuildingInteriorArt } from './components/BuildingInteriorArt';
import { CampusMapArt } from './components/CampusMapArt';
import { OnboardingV2 } from './components/OnboardingV2';
import {
  CAMPUS_MOODLES,
  INITIAL_DECORS,
  INITIAL_NPCS,
  INITIAL_STICKY_NOTES,
  INITIAL_STUDY_ROOMS,
  INTERIOR_HALL,
  ROOM_ZONES,
  channelAt,
  interiorLayoutFor,
} from './data/worldData';
import { realtimeV2 } from './services/realtime';
import type { SyncMode, GameInviteInfo } from './services/realtime';
import { GamePanel, GameActiveInfo } from './components/GamePanel';
import {
  UnoState,
  unoCreate,
  unoPlay,
  unoDraw,
  unoPass,
  unoCallUno,
  unoCanPlay,
  unoRedact,
  ChessState,
  chessCreate,
  chessMove,
  legalMoves,
  DuelState,
  duelCreate,
  duelPick,
  duelRedact,
} from './services/games';
import { gameFeel } from './services/gameFeel';
import {
  AdvisorStatus,
  AvatarUser,
  ChatEntry,
  ChatPerson,
  FacingDir,
  PlaceMarker,
  PlacedDecor,
  StickyNote,
  StudyRoomItem,
} from './types';

const STORAGE_KEY = 'nu-campusia-v2-user';
const SCENE_KEY = 'nu-campusia-v2-scene';
type Scene = 'worldmap' | 'campus' | 'interior';
type GameTypeLike = 'uno' | 'chess' | 'duel';
const GENERIC_NPC_REPLIES = [
  'จ้า! ยินดีช่วยเหลือค่ะ มาคุยกันได้เลย~',
  'อยู่ประจำตึกนี้ค่ะ อะไรถามหนูได้เลย',
  'ว้าว ดีใจที่แวะมาค่ะ วันนี้ว่างทั้งวัน!',
  'จริงๆ ห้องนี้ชิลสุดในตึกเลยนะคะ',
];
const BUBBLE_CLEAR_MS = 6000;

// คำตอบ canned เมื่อกระซิบถึง NPC (ทำให้เดโม "โลกที่มีชีวิต" จริงขึ้นทันที)
const NPC_REPLIES: Record<string, string[]> = {
  'น้องนเรศวร (ไกด์ AI)': [
    'รับทราบครับ! แตะตัวผมในโถง หรือกดปุ่ม "ไกด์ AI" แล้วผมจะพาเดินนำทางเองครับ 🤖',
  ],
  'อ.สมชาย': [
    'อ้าว ช่วงนี้ผมว่างอยู่ แวะมาคุยหน้าห้องได้เลยครับ หรือฝากโพสต์อิทไว้ก็ได้',
    'ถ้ามีเรื่องราชการงานโปรเจกต์ แตะป้ายหน้าห้องผมแล้วฝากคำถามไว้ได้เลยครับ',
  ],
  พี่ต้น: ['กำลังเปิดชีทสรุปอยู่ ห้องติว PDF มุมขวาบน ตามมาได้เลยจ้า!'],
  มิ้นท์: ['ยังขาดอีก 2 คนอ่า! เดินเข้าห้องชมรมมาเลยค่า~ 🎲'],
  พลอย: ['กาแฟยังร้อนอยู่เลย ☕ แวะมานั่งพักใจด้วยกันนะ'],
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<AvatarUser | null>(null);
  const [remotePlayers, setRemotePlayers] = useState<Record<string, AvatarUser>>({});
  const [syncMode, setSyncMode] = useState<SyncMode>('offline');
  const [wideScreen, setWideScreen] = useState(false);

  const [activeRoomName, setActiveRoomName] = useState('โถงกลาง ม.นเรศวร (Atrium)');
  const [nearbyCount, setNearbyCount] = useState(0);
  const [micOn, setMicOn] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [advisorStatus, setAdvisorStatus] = useState<AdvisorStatus>('available');
  const [stickyNotes, setStickyNotes] = useState<StickyNote[]>(INITIAL_STICKY_NOTES);
  const [placedDecors, setPlacedDecors] = useState<PlacedDecor[]>(INITIAL_DECORS);
  const [studyRooms, setStudyRooms] = useState<StudyRoomItem[]>(INITIAL_STUDY_ROOMS);
  const [npcBubbles, setNpcBubbles] = useState<Record<string, string | undefined>>({});
  const [chatMessages, setChatMessages] = useState<ChatEntry[]>([]);
  const [placeMarker, setPlaceMarker] = useState<PlaceMarker | null>(null);
  const [pdfState, setPdfState] = useState({
    pdfTitle: 'Summary_Calculus1_Midterm_NU.pdf',
    page: 1,
    presenter: 'พี่ต้น',
  });

  const [selectedUser, setSelectedUser] = useState<AvatarUser | null>(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showAdvisorDoor, setShowAdvisorDoor] = useState(false);
  const [showPdf, setShowPdf] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showNpcGuide, setShowNpcGuide] = useState(false);
  const [teleportCmd, setTeleportCmd] = useState<{ x: number; y: number; seq: number } | null>(null);
  const [gameInvites, setGameInvites] = useState<GameInviteInfo[]>([]);
  const [activeGame, setActiveGame] = useState<GameActiveInfo | null>(null);
  const [showGames, setShowGames] = useState(false);
  const unoRef = useRef<UnoState | null>(null);
  const chessRef = useRef<ChessState | null>(null);
  const cardsRef = useRef<DuelState | null>(null);
  const activeGameRef = useRef<GameActiveInfo | null>(null);
  useEffect(() => {
    activeGameRef.current = activeGame;
  }, [activeGame]);
  // Scene machine: worldmap (หน้าแรกหลัง join) / campus (เดินนอกตึก) / interior (ข้างในตึก)
  const [scene, setScene] = useState<Scene>(() => {
    try {
      const raw = localStorage.getItem(SCENE_KEY);
      if (raw) return (JSON.parse(raw).scene as Scene) ?? 'worldmap';
    } catch {
      /* ignore */
    }
    return 'worldmap';
  });
  const [interiorRoomId, setInteriorRoomId] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(SCENE_KEY);
      if (raw) return (JSON.parse(raw).interiorRoomId as string) ?? 'room-library';
    } catch {
      /* ignore */
    }
    return 'room-library';
  });

  useEffect(() => {
    try {
      localStorage.setItem(SCENE_KEY, JSON.stringify({ scene, interiorRoomId }));
    } catch {
      /* ignore */
    }
  }, [scene, interiorRoomId]);

  const selfIdRef = useRef<string | null>(null);
  const meNameRef = useRef<string>('');
  const knownPlayerIdsRef = useRef<Set<string>>(new Set());
  const bubbleTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    selfIdRef.current = currentUser?.id ?? null;
    meNameRef.current = currentUser?.name ?? '';
  }, [currentUser]);

  // เก็บ session ลง localStorage: กด refresh แล้วกลับมาเป็นตัวตนเดิม ไม่เกิด ghost player
  // (ห้ามลบตอน mount — ไม่งั้น reload สองที session หาย)
  useEffect(() => {
    if (!currentUser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    } catch {
      /* storage เต็ม/ปิดใช้งาน — ข้ามได้ */
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    realtimeV2.connect(currentUser);
    // บับเบิลทักทายตอนเข้าโถงมีอายุเท่ากับบับเบิลแชตปกติ (เคลียร์ทั้งเครื่องตัวเองและคนอื่น)
    clearBubbleLater(currentUser.id);
    const joinBubbleTimer = setTimeout(() => {
      realtimeV2.send({ type: 'chat', playerId: currentUser.id, text: '' });
    }, BUBBLE_CLEAR_MS);
    const u1 = realtimeV2.onStatus(setSyncMode);
    const u2 = realtimeV2.subscribe((ev) => {
      switch (ev.type) {
        case 'snapshot': {
          const map: Record<string, AvatarUser> = {};
          ev.players.forEach((p) => {
            if (p.id !== currentUser.id) map[p.id] = p;
          });
          knownPlayerIdsRef.current = new Set(Object.keys(map));
          setRemotePlayers(map);
          setAdvisorStatus(ev.state.advisorStatus);
          setStickyNotes(ev.state.stickyNotes);
          if (ev.state.decors) setPlacedDecors(ev.state.decors);
          setPdfState(ev.state.pdfState);
          if (ev.state.chatLog) setChatMessages(ev.state.chatLog);
          break;
        }
        case 'player_upsert':
          if (ev.player.id !== currentUser.id) {
            setRemotePlayers((p) => ({ ...p, [ev.player.id]: ev.player }));
            // toast "เข้ามาใหม่" เฉพาะคนที่ยังไม่รู้จัก (การแก้ profile ไม่ควรราวกับ join ซ้ำ)
            if (!knownPlayerIdsRef.current.has(ev.player.id)) {
              setToast(`👋 ${ev.player.name} เข้ามาในโถงแล้ว!`);
            }
            knownPlayerIdsRef.current.add(ev.player.id);
          }
          break;
        case 'player_leave':
          knownPlayerIdsRef.current.delete(ev.playerId);
          setRemotePlayers((p) => {
            const c = { ...p };
            delete c[ev.playerId];
            return c;
          });
          break;
        case 'move':
          if (ev.playerId !== currentUser.id) {
            setRemotePlayers((p) =>
              p[ev.playerId]
                ? {
                  ...p,
                  [ev.playerId]: {
                    ...p[ev.playerId],
                    x: ev.x,
                    y: ev.y,
                    facing: ev.facing || p[ev.playerId].facing,
                  },
                }
                : p
            );
          }
          break;
        case 'chat':
          if (ev.playerId !== currentUser.id) {
            setRemotePlayers((p) =>
              p[ev.playerId] ? { ...p, [ev.playerId]: { ...p[ev.playerId], chatBubble: ev.text || undefined } } : p
            );
            if (ev.text) clearBubbleLater(ev.playerId);
          }
          if (ev.entry) setChatMessages((m) => [...m.slice(-80), ev.entry!]);
          break;
        case 'whisper':
          // ผู้ส่งได้ toast "ส่งแล้ว" จากตอนกดส่งแล้ว — แสดงเฉพาะฝั่งผู้รับ
          if (ev.toName === currentUser.name && ev.fromName !== currentUser.name) {
            setToast(`💬 กระซิบจาก ${ev.fromName}: "${ev.text}"`);
            setChatMessages((m) => [
              ...m.slice(-80),
              {
                id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                playerId: 'whisper',
                name: ev.fromName,
                text: ev.text,
                at: Date.now(),
                whisperTo: currentUser.name,
              },
            ]);
          }
          break;
        case 'whisper_fail':
          setToast(`📭 ส่งถึง @${ev.toName} ไม่สำเร็จ — ไม่พบคนนี้ในโถงตอนนี้`);
          break;
        case 'advisor_status':
          setAdvisorStatus(ev.status);
          break;
        case 'sticky_add':
          setStickyNotes((p) => [ev.note, ...p]);
          break;
        case 'decor_add':
          setPlacedDecors((p) => (p.some((d) => d.id === ev.decor.id) ? p : [...p, ev.decor]));
          break;
        case 'decor_remove':
          setPlacedDecors((p) => p.filter((d) => d.id !== ev.decorId));
          break;
        case 'pdf_sync':
          setPdfState(ev.pdfState);
          break;
        case 'game_invite':
          setGameInvites((g) =>
            g.some((x) => x.gameId === ev.gameId) ? g : [...g, { gameId: ev.gameId, gameType: ev.gameType, hostName: ev.hostName }]
          );
          break;
        case 'game_started': {
          const mine = ev.hostId === currentUser.id || ev.guestId === currentUser.id;
          setGameInvites((g) => g.filter((x) => x.gameId !== ev.gameId));
          if (mine) {
            if (ev.hostId === currentUser.id) {
              // เจ้าภาพ: สร้างเอนจินและ broadcast สถานะแรก
              if (ev.gameType === 'uno') {
                unoRef.current = unoCreate();
                setActiveGame({ gameId: ev.gameId, gameType: 'uno', myRole: 'host', opponentName: ev.guestName, state: unoRef.current, peerLeft: false });
                realtimeV2.send({ type: 'game_state', gameId: ev.gameId, state: unoRedact(unoRef.current, 1) });
              } else if (ev.gameType === 'chess') {
                chessRef.current = chessCreate();
                setActiveGame({ gameId: ev.gameId, gameType: 'chess', myRole: 'host', opponentName: ev.guestName, state: chessRef.current, peerLeft: false });
                realtimeV2.send({ type: 'game_state', gameId: ev.gameId, state: chessRef.current });
              } else {
                cardsRef.current = duelCreate();
                setActiveGame({ gameId: ev.gameId, gameType: 'duel', myRole: 'host', opponentName: ev.guestName, state: cardsRef.current, peerLeft: false });
                realtimeV2.send({ type: 'game_state', gameId: ev.gameId, state: duelRedact(cardsRef.current, 1) });
              }
              gameFeel.playTier('large');
              setToast(`🎲 ${ev.guestName} มาเล่นด้วยแล้ว — เริ่มเกม!`);
            } else {
              setActiveGame({ gameId: ev.gameId, gameType: ev.gameType, myRole: 'guest', opponentName: ev.hostName, state: null, peerLeft: false });
              gameFeel.playTier('large');
              setToast(`🎲 ท้าชิง ${ev.hostName} สำเร็จ — เริ่มเกม!`);
            }
            setShowGames(true);
          }
          break;
        }
        case 'game_state':
          setActiveGame((prev) => (prev && prev.gameId === ev.gameId ? { ...prev, state: ev.state } : prev));
          break;
        case 'game_action': {
          const ag = activeGameRef.current;
          if (!ag || ag.gameId !== ev.gameId || ag.myRole !== 'host') break;
          const a = ev.action as { kind: string; idx?: number; color?: string; fr?: number; fc?: number; tr?: number; tc?: number };
          if (ag.gameType === 'uno' && unoRef.current) {
            const st = unoRef.current;
            if (a.kind === 'play') unoPlay(st, 1, a.idx ?? 0, a.color as never);
            else if (a.kind === 'draw') unoDraw(st, 1);
            else if (a.kind === 'pass') unoPass(st, 1);
            else if (a.kind === 'uno') unoCallUno(st, 1);
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: unoRedact(st, 1) });
            if (st.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบเกม UNO' });
          } else if (ag.gameType === 'chess' && chessRef.current && a.kind === 'move') {
            chessMove(chessRef.current, 1, a.fr ?? 0, a.fc ?? 0, a.tr ?? 0, a.tc ?? 0);
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: chessRef.current });
            if (chessRef.current.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบเกมหมากรุก' });
          } else if (ag.gameType === 'duel' && cardsRef.current && a.kind === 'pick') {
            duelPick(cardsRef.current, 1, a.idx ?? 0);
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: duelRedact(cardsRef.current, 1) });
            if (cardsRef.current.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบดวลไพ่' });
          }
          break;
        }
        case 'game_ended':
          setGameInvites((g) => g.filter((x) => x.gameId !== ev.gameId));
          setActiveGame((prev) => {
            if (prev?.gameId === ev.gameId) {
              setShowGames(false);
              setToast(`🎲 ${ev.reason}`);
            }
            return prev && prev.gameId === ev.gameId ? null : prev;
          });
          break;
        case 'game_peer_left':
          setActiveGame((prev) => (prev && prev.gameId === ev.gameId ? { ...prev, peerLeft: true } : prev));
          setToast('😢 เพื่อนหลุดการเชื่อมต่อ — เกมยกเลิก');
          setShowGames(false);
          setActiveGame(null);
          break;
      }
    });
    return () => {
      u1();
      u2();
      clearTimeout(joinBubbleTimer);
      realtimeV2.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // บับเบิลแชตมีอายุ 6 วินาที ไม่ค้างรกโลก
  const clearBubbleLater = useCallback((playerId: string, delay = BUBBLE_CLEAR_MS) => {
    const timers = bubbleTimersRef.current;
    const prev = timers.get(playerId);
    if (prev) clearTimeout(prev);
    const t = setTimeout(() => {
      timers.delete(playerId);
      setRemotePlayers((p) =>
        p[playerId] ? { ...p, [playerId]: { ...p[playerId], chatBubble: undefined } } : p
      );
      setNpcBubbles((nb) => (nb[playerId] !== undefined ? { ...nb, [playerId]: undefined } : nb));
    }, delay);
    timers.set(playerId, t);
  }, []);

  const showNpcReply = useCallback(
    (npcName: string) => {
      const npc = INITIAL_NPCS.find((n) => n.name === npcName);
      if (!npc) return;
      const lines = NPC_REPLIES[npcName];
      if (!lines) return;
      const line = lines[Math.floor(Math.random() * lines.length)];
      setNpcBubbles((nb) => ({ ...nb, [npc.id]: line }));
      clearBubbleLater(npc.id);
      // คำตอบของ NPC เข้า DM thread ของแผงแชทด้วย (แสดงเป็นข้อความกระซิบจากเขา)
      setChatMessages((m) => [
        ...m.slice(-80),
        {
          id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          playerId: 'whisper',
          name: npcName,
          text: line,
          at: Date.now(),
          whisperTo: meNameRef.current,
        },
      ]);
    },
    [clearBubbleLater]
  );

  // pure updater — ฝั่งส่งจริงไปที่ WS ทำนอก updater เพื่อไม่ให้ StrictMode ยิงซ้ำ
  const handleSyncPos = useCallback((x: number, y: number, facing: FacingDir) => {
    if (!selfIdRef.current) return;
    realtimeV2.send({ type: 'move', playerId: selfIdRef.current, x, y, facing });
    setCurrentUser((prev) => (prev ? { ...prev, x, y, facing } : prev));
  }, []);

  const handleActiveRoomChange = useCallback(
    (roomName: string, _peek: string | null, near: number) => {
      setActiveRoomName(roomName);
      setNearbyCount(near);
    },
    []
  );

  const interiorLayout = useMemo(() => interiorLayoutFor(interiorRoomId), [interiorRoomId]);
  const interiorNpcNames = useMemo(
    () => new Set(interiorLayout.npcs.map((n) => n.name)),
    [interiorLayout]
  );

  const knownNames = React.useMemo(() => {
    const names = new Set<string>(
      scene === 'interior'
        ? interiorLayout.npcs.map((n) => n.name)
        : INITIAL_NPCS.map((n) => n.name)
    );
    Object.values(remotePlayers).forEach((p) => names.add(p.name));
    if (currentUser) names.add(currentUser.name);
    return names;
  }, [remotePlayers, currentUser, scene, interiorLayout]);

  // กระซิบส่วนตัว (ใช้ทั้งจากการ์ดโปรไฟล์และ DM thread ในแผงแชท)
  const sendWhisper = useCallback(
    (toName: string, text: string) => {
      if (!knownNames.has(toName)) {
        setToast(`🔍 ไม่พบ @${toName} ในโถงตอนนี้`);
        return;
      }
      // NPC ประจำตึก (ฉากในตึก): ตอบกลับ local ทันที ไม่ผ่าน server
      if (scene === 'interior' && interiorNpcNames.has(toName)) {
        setToast(`📩 กระซิบถึง @${toName}: "${text}"`);
        setChatMessages((m) => [
          ...m.slice(-80),
          {
            id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            playerId: 'whisper-me',
            name: meNameRef.current,
            text,
            at: Date.now(),
            whisperTo: toName,
            mine: true,
          },
        ]);
        const npc = interiorLayout.npcs.find((n) => n.name === toName);
        if (npc) {
          const reply = GENERIC_NPC_REPLIES[Math.floor(Math.random() * GENERIC_NPC_REPLIES.length)];
          setTimeout(() => {
            setNpcBubbles((nb) => ({ ...nb, [npc.id]: reply }));
            clearBubbleLater(npc.id);
            setChatMessages((m) => [
              ...m.slice(-80),
              {
                id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                playerId: 'whisper',
                name: npc.name,
                text: reply,
                at: Date.now(),
                whisperTo: meNameRef.current,
              },
            ]);
          }, 1000);
        }
        return;
      }
      realtimeV2.send({ type: 'whisper', fromName: meNameRef.current, toName, text });
      setToast(`📩 กระซิบถึง @${toName}: "${text}"`);
      setChatMessages((m) => [
        ...m.slice(-80),
        {
          id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          playerId: 'whisper-me',
          name: meNameRef.current,
          text,
          at: Date.now(),
          whisperTo: toName,
          mine: true,
        },
      ]);
      // NPC ตอบกลับแบบมีชีวิต (demo flavor)
      setTimeout(() => showNpcReply(toName), 1100);
    },
    [knownNames, showNpcReply, scene, interiorNpcNames, interiorLayout, clearBubbleLater]
  );

  // ส่งข้อความลงช่องทางแชท (ไม่ปิดแผง — สไตล์ IG/FB): ขึ้นต้น @ = กระซิบ
  // ช่องทาง (ทั่วตึก/ห้องนี้) server สรุปจากตำแหน่งจริงของผู้ส่งให้เอง
  const handleChatSend = useCallback(
    (rawText: string) => {
      if (!currentUser) return;
      const text = rawText.trim();
      if (!text) return;
      if (text.startsWith('@')) {
        const sp = text.indexOf(' ');
        const toName = (sp > 1 ? text.slice(1, sp) : text.slice(1)).trim();
        const body = sp > 1 ? text.slice(sp + 1) : 'ทักทายครับ!';
        sendWhisper(toName, body);
        return;
      }
      setCurrentUser((p) => (p ? { ...p, chatBubble: text } : p));
      realtimeV2.send({ type: 'chat', playerId: currentUser.id, text });
      clearBubbleLater(currentUser.id);
      // เคลียร์บับเบิลฝั่งคนอื่นด้วย โดยส่งบับเบิลว่างหลังหมดอายุ
      setTimeout(() => {
        if (selfIdRef.current) realtimeV2.send({ type: 'chat', playerId: selfIdRef.current, text: '' });
      }, BUBBLE_CLEAR_MS);
      setChatMessages((m) => [
        ...m.slice(-80),
        {
          id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          playerId: currentUser.id,
          name: currentUser.name,
          text,
          at: Date.now(),
          channel: channelAt(currentUser.x, currentUser.y),
          mine: true,
        },
      ]);
    },
    [currentUser, sendWhisper, clearBubbleLater]
  );

  // NPC แนะนำสถานที่ → ปักหมุดบนแผนที่ (ไม่เดินให้เอง) — campus เท่านั้น
  const handleMarkPlace = useCallback((roomId: string) => {
    const r = ROOM_ZONES.find((z) => z.id === roomId);
    if (!r) return;
    if (scene !== 'campus') {
      setToast('🗺️ ปักหมุดไว้บนแผนที่โลกแล้ว — เปิดแผนที่แล้วกดตึกเพื่อเข้าได้เลย');
      return;
    }
    const outsideY = r.door.y <= r.y + 2 ? r.door.y - 18 : r.door.y + 18;
    setPlaceMarker({ roomId, name: r.name, x: r.door.x, y: outsideY });
    setToast(`📍 ปักหมุด "${r.name}" ที่แผนที่แล้ว — เดินตามหมุดได้เลย!`);
  }, []);

  const handleMarkerArrive = useCallback(() => {
    setPlaceMarker(null);
    setToast('🎉 ถึงจุดหมายที่ไกด์แนะนำแล้ว!');
  }, []);

  // World Map: เลือกตึก → เข้าไปข้างในตึก (ฉากใหม่: โถงกลาง + ห้อง 4 ห้อง)
  const handleEnterBuilding = useCallback(
    (roomId: string) => {
      const r = ROOM_ZONES.find((z) => z.id === roomId);
      if (!r || !currentUser) return;
      const x = INTERIOR_HALL.x;
      const y = INTERIOR_HALL.y;
      const updated = { ...currentUser, x, y, facing: 'right' as FacingDir };
      setCurrentUser(updated);
      realtimeV2.send({ type: 'move', playerId: currentUser.id, x, y, facing: 'right' });
      setInteriorRoomId(roomId);
      setScene('interior');
      setTeleportCmd({ x, y, seq: Date.now() });
      gameFeel.playTier('large');
      setToast(`🚪 เข้า "${r.short ?? r.name}" แล้ว — เดินสำรวจห้องต่างๆ ได้เลย!`);
    },
    [currentUser]
  );

  // ออกไปเดินเล่นนอกตึก (ลานกลาง)
  const handleGoOutside = useCallback(() => {
    if (!currentUser) return;
    const x = 2000;
    const y = 1300;
    const updated = { ...currentUser, x, y, facing: 'right' as FacingDir };
    setCurrentUser(updated);
    realtimeV2.send({ type: 'move', playerId: currentUser.id, x, y, facing: 'right' });
    setScene('campus');
    setTeleportCmd({ x, y, seq: Date.now() });
    setToast('🚶 ออกมาลานกลางแล้ว — เดินเล่นทั่ววิทยาเขตได้เลย!');
  }, [currentUser]);

  // เกม: ฝั่งเจ้าภาพเอ็กซ์คิวต์ตาเอง + broadcast (หรือบอท AI) / ฝั่งแขก relay ไป host
  const runBotTurn = useCallback((gameId: string, gameType: GameTypeLike) => {
    setTimeout(() => {
      const ag = activeGameRef.current;
      if (!ag || ag.gameId !== gameId || !ag.isBot) return;
      if (gameType === 'uno' && unoRef.current) {
        const st = unoRef.current;
        let guard = 0;
        while (!st.finished && st.current === 1 && guard++ < 3) {
          const playableIdx = st.hands[1].findIndex((_, idx) => unoCanPlay(st, 1, idx));
          if (playableIdx >= 0) {
            if (st.hands[1].length === 2) unoCallUno(st, 1);
            const card = st.hands[1][playableIdx];
            const bestColor = (['red', 'yellow', 'green', 'blue'] as const).find((c) =>
              st.hands[1].some((h) => h.color === c)
            ) || 'red';
            unoPlay(st, 1, playableIdx, card.color === 'wild' ? bestColor : undefined);
          } else if (!st.drawnCard) {
            unoDraw(st, 1);
          } else {
            unoPass(st, 1);
          }
        }
        gameFeel.playTier('small');
        setActiveGame((prev) => (prev && prev.gameId === gameId ? { ...prev, state: { ...st } } : prev));
      } else if (gameType === 'chess' && chessRef.current) {
        const st = chessRef.current;
        if (!st.finished && st.turn === 1) {
          const moves = legalMoves(st, 1);
          if (moves.length > 0) {
            const captures = moves.filter((m) => st.board[m.tr * 8 + m.tc] !== null);
            const pick = (captures.length > 0 ? captures : moves)[
              Math.floor(Math.random() * (captures.length > 0 ? captures.length : moves.length))
            ];
            chessMove(st, 1, pick.fr, pick.fc, pick.tr, pick.tc);
            gameFeel.playTier('small');
            setActiveGame((prev) => (prev && prev.gameId === gameId ? { ...prev, state: { ...st } } : prev));
          }
        }
      } else if (gameType === 'duel' && cardsRef.current) {
        const st = cardsRef.current;
        if (!st.finished && st.picks[1] === null && st.hands[1].length > 0) {
          const botIdx = Math.floor(Math.random() * st.hands[1].length);
          duelPick(st, 1, botIdx);
          gameFeel.playTier('small');
          setActiveGame((prev) => (prev && prev.gameId === gameId ? { ...prev, state: { ...st } } : prev));
        }
      }
    }, 550);
  }, []);

  const handleGameAction = useCallback(
    (a: unknown) => {
      const ag = activeGameRef.current;
      if (!ag) return;
      const act = a as { kind: string; idx?: number; color?: string; fr?: number; fc?: number; tr?: number; tc?: number };
      if (ag.myRole === 'host') {
        if (ag.gameType === 'uno' && unoRef.current) {
          const st = unoRef.current;
          if (act.kind === 'play') unoPlay(st, 0, act.idx ?? 0, act.color as never);
          else if (act.kind === 'draw') unoDraw(st, 0);
          else if (act.kind === 'pass') unoPass(st, 0);
          else if (act.kind === 'uno') unoCallUno(st, 0);
          setActiveGame((prev) => (prev && prev.gameId === ag.gameId ? { ...prev, state: { ...st } } : prev));
          if (ag.isBot) {
            if (!st.finished && st.current === 1) runBotTurn(ag.gameId, 'uno');
          } else {
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: unoRedact(st, 1) });
            if (st.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบเกม UNO' });
          }
        } else if (ag.gameType === 'chess' && chessRef.current && act.kind === 'move') {
          const st = chessRef.current;
          chessMove(st, 0, act.fr ?? 0, act.fc ?? 0, act.tr ?? 0, act.tc ?? 0);
          setActiveGame((prev) => (prev && prev.gameId === ag.gameId ? { ...prev, state: { ...st } } : prev));
          if (ag.isBot) {
            if (!st.finished && st.turn === 1) runBotTurn(ag.gameId, 'chess');
          } else {
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: st });
            if (st.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบเกมหมากรุก' });
          }
        } else if (ag.gameType === 'duel' && cardsRef.current && act.kind === 'pick') {
          const st = cardsRef.current;
          duelPick(st, 0, act.idx ?? 0);
          setActiveGame((prev) => (prev && prev.gameId === ag.gameId ? { ...prev, state: { ...st } } : prev));
          if (ag.isBot) {
            if (!st.finished && st.picks[1] === null) runBotTurn(ag.gameId, 'duel');
          } else {
            realtimeV2.send({ type: 'game_state', gameId: ag.gameId, state: duelRedact(st, 1) });
            if (st.finished) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'จบดวลไพ่' });
          }
        }
      } else {
        realtimeV2.send({ type: 'game_action', gameId: ag.gameId, action: act });
      }
    },
    [runBotTurn]
  );

  const handlePlayBot = useCallback((t: GameTypeLike) => {
    const gameId = `bot-${Date.now()}`;
    if (t === 'uno') {
      unoRef.current = unoCreate();
      setActiveGame({ gameId, gameType: 'uno', myRole: 'host', opponentName: '🤖 น้องนเรศวร (บอท)', state: { ...unoRef.current }, peerLeft: false, isBot: true });
    } else if (t === 'chess') {
      chessRef.current = chessCreate();
      setActiveGame({ gameId, gameType: 'chess', myRole: 'host', opponentName: '🤖 น้องนเรศวร (บอท)', state: { ...chessRef.current }, peerLeft: false, isBot: true });
    } else {
      cardsRef.current = duelCreate();
      setActiveGame({ gameId, gameType: 'duel', myRole: 'host', opponentName: '🤖 น้องนเรศวร (บอท)', state: { ...cardsRef.current }, peerLeft: false, isBot: true });
    }
    gameFeel.playTier('large');
  }, []);

  const handleGameCreate = useCallback((t: GameTypeLike) => {
    realtimeV2.send({ type: 'game_create', gameType: t });
  }, []);
  const handleGameJoin = useCallback((gameId: string) => {
    realtimeV2.send({ type: 'game_join', gameId });
  }, []);
  const handleGameCancel = useCallback((gameId: string) => {
    realtimeV2.send({ type: 'game_cancel', gameId });
  }, []);
  const handleGameLeave = useCallback(() => {
    const ag = activeGameRef.current;
    if (ag) realtimeV2.send({ type: 'game_end', gameId: ag.gameId, reason: 'ออกจากเกม' });
    setActiveGame(null);
    setShowGames(false);
  }, []);

  const handleAddSticky = (text: string, anon: boolean) => {
    if (!currentUser) return;
    const note: StickyNote = {
      id: String(Date.now()),
      author: anon ? 'นิสิต (โหมดหน้ากาก)' : currentUser.name,
      text,
      time: 'เมื่อสักครู่',
    };
    setStickyNotes((p) => [note, ...p]);
    realtimeV2.send({ type: 'sticky_add', note });
    gameFeel.playTier('medium');
    gameFeel.celebrate(0.5, 0.68, 0.75);
    setToast('📌 แปะโพสต์อิทหน้าห้อง อ.สมชาย แล้ว');
  };

  const roomUsers =
    scene === 'interior'
      ? [
        ...interiorLayout.npcs.map((n) => ({
          ...n,
          chatBubble: npcBubbles[n.id] !== undefined ? npcBubbles[n.id] : n.chatBubble,
        })),
        ...Object.values(remotePlayers),
      ]
      : [
        ...INITIAL_NPCS.map((n) => ({ ...n, chatBubble: npcBubbles[n.id] !== undefined ? npcBubbles[n.id] : n.chatBubble })),
        ...Object.values(remotePlayers),
      ];
  const liveCount = 1 + Object.keys(remotePlayers).length;
  const myMoodle = currentUser
    ? CAMPUS_MOODLES.find((m) => m.id === currentUser.moodle) || CAMPUS_MOODLES[0]
    : CAMPUS_MOODLES[0];

  // รายชื่อคนในแชทส่วนตัว (NPC + ผู้เล่นจริง) พร้อมตำแหน่งสำหรับโชว์ "อยู่ที่ไหน"
  const chatPeople: ChatPerson[] = useMemo(
    () =>
      scene === 'interior'
        ? [
          ...interiorLayout.npcs.map((n) => ({
            name: n.name,
            sprite: n.sprite,
            x: n.x,
            y: n.y,
            role: n.role,
            faculty: n.faculty,
            isNpc: true,
            locationOverride: n.locationOverride,
          })),
          ...Object.values(remotePlayers)
            .filter((p) => p.id !== currentUser?.id)
            .map((p) => ({
              name: p.name,
              sprite: p.sprite,
              x: p.x,
              y: p.y,
              role: p.role,
              faculty: p.faculty,
              locationOverride: `${interiorLayout.short} • ข้างในตึก`,
            })),
        ]
        : [
          ...INITIAL_NPCS.map((n) => ({
            name: n.name,
            sprite: n.sprite,
            x: n.x,
            y: n.y,
            role: n.role,
            faculty: n.faculty,
            isNpc: true,
          })),
          ...Object.values(remotePlayers)
            .filter((p) => p.id !== currentUser?.id)
            .map((p) => ({ name: p.name, sprite: p.sprite, x: p.x, y: p.y, role: p.role, faculty: p.faculty })),
        ],
    [remotePlayers, currentUser?.id, scene, interiorLayout]
  );

  const mainContent = !currentUser ? (
    <OnboardingV2
      onJoin={setCurrentUser}
      savedUser={(() => {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? (JSON.parse(raw) as AvatarUser) : null;
        } catch {
          return null;
        }
      })()}
    />
  ) : scene === 'worldmap' ? (
    <WorldMapModal
      visible
      users={roomUsers}
      currentUser={currentUser}
      placeMarker={null}
      userOnCampus={false}
      onClose={() => setScene('campus')}
      onGoTo={handleEnterBuilding}
      onWalkOutside={handleGoOutside}
    />
  ) : (
    <div className="relative h-full w-full overflow-hidden bg-[#D6F0D1]">
      <CampusWorldV2
        users={roomUsers}
        currentUser={currentUser}
        selectedUser={selectedUser}
        advisorStatus={advisorStatus}
        stickyCount={stickyNotes.length}
        placedDecors={placedDecors}
        micOn={micOn}
        placeMarker={scene === 'campus' ? placeMarker : null}
        onMarkerArrive={handleMarkerArrive}
        teleportCmd={teleportCmd}
        onOpenWorldMap={() => setScene('worldmap')}
        zones={scene === 'interior' ? interiorLayout.zones : ROOM_ZONES}
        worldW={scene === 'interior' ? 1800 : 4000}
        worldH={scene === 'interior' ? 1200 : 2800}
        mapArt={
          scene === 'interior' ? (
            <BuildingInteriorArt layout={interiorLayout} emoji={ZONE_EMOJI[interiorRoomId] ?? '🏫'} />
          ) : (
            <CampusMapArt className="pointer-events-none h-full w-full" />
          )
        }
        homeAreaName={
          scene === 'interior' ? `${interiorLayout.short} • โถงกลาง` : 'โถงกลาง ม.นเรศวร (Atrium)'
        }
        onPlaceDecor={(kind, x, y) => {
          const decor: PlacedDecor = { id: `dec-${Date.now()}`, kind, x, y, owner: currentUser.name };
          setPlacedDecors((p) => [...p, decor]);
          realtimeV2.send({ type: 'decor_add', decor });
          gameFeel.celebrate(0.5, 0.6, 0.7);
        }}
        onRemoveDecor={(decorId) => {
          setPlacedDecors((p) => p.filter((d) => d.id !== decorId));
          realtimeV2.send({ type: 'decor_remove', decorId });
        }}
        onSyncSelfPosition={handleSyncPos}
        onSelectUser={setSelectedUser}
        onPressAdvisorDoor={() => setShowAdvisorDoor(true)}
        onOpenNpcGuide={() => setShowNpcGuide(true)}
        onSendWhisper={sendWhisper}
        onActiveRoomChange={handleActiveRoomChange}
      />

      {/* Sleek Unified Top Island Bar (Warm Cozy Pro) */}
      <div className="glass absolute left-3 right-3 top-8 z-[1000] flex items-center gap-2.5 rounded-[22px] px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-extrabold leading-tight text-[#241C15]">{activeRoomName}</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] font-bold text-[#6E6257]">
            <span
              title={syncMode}
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${syncMode === 'ws-live' ? 'bg-[#22C55E]' : syncMode === 'tab-sync' ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                }`}
            />
            <Radio className="h-3 w-3 shrink-0 text-[#16A34A]" />
            ระยะได้ยิน {nearbyCount} • ออนไลน์ {liveCount}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowProfileEdit(true)}
            style={{ backgroundColor: myMoodle.bg, color: myMoodle.color }}
            className="rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition hover:scale-105"
          >
            {myMoodle.emoji} {myMoodle.label}
          </button>
          <button
            type="button"
            aria-label="สลับจอกว้าง/มือถือ"
            onClick={() => setWideScreen((w) => !w)}
            className="icon-btn hidden sm:grid"
          >
            {wideScreen ? <Smartphone className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            aria-label="เชิญเพื่อน/กรรมการด้วย QR"
            onClick={() => setShowInvite(true)}
            className="btn-primary flex h-8 w-8 items-center justify-center rounded-full"
          >
            <QrCode className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <button
          type="button"
          onClick={() => setToast(null)}
          className="toast-enter absolute left-1/2 top-[130px] z-[1100] max-w-[88%] rounded-2xl bg-[#241C15]/92 px-4 py-2 text-center text-[11px] font-bold leading-snug text-white shadow-xl"
        >
          {toast}
        </button>
      )}

      {/* ปุ่มโต๊ะบอร์ดเกม — เฉพาะห้องชมรม */}
      {scene === 'interior' && interiorRoomId === 'room-club' && (
        <button
          type="button"
          onClick={() => setShowGames(true)}
          className="glass absolute bottom-[150px] right-3 z-[1050] flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-extrabold text-[#241C15] transition hover:scale-105"
        >
          🎲 โต๊ะบอร์ดเกม
          {gameInvites.length > 0 && (
            <span className="grid h-5 min-w-[20px] place-items-center rounded-full border-2 border-white bg-[#22C55E] px-1 text-[9px] font-black text-white">
              {gameInvites.length}
            </span>
          )}
        </button>
      )}

      {/* Chat Panel (IG/FB style: ทั่วตึก / ห้องนี้ / ส่วนตัว) */}
      {showChat && (
        <ChatPanelV2
          messages={chatMessages}
          meId={currentUser.id}
          meName={currentUser.name}
          currentRoomId={channelAt(currentUser.x, currentUser.y)}
          currentRoomName={activeRoomName}
          people={chatPeople}
          onClose={() => setShowChat(false)}
          onSendChannel={handleChatSend}
          onSendWhisper={sendWhisper}
        />
      )}

      {/* Floating Glass Bottom Dock (5 Primary Actions — Always Accessible) */}
      <div className="glass absolute bottom-4 left-3 right-3 z-[1000] grid grid-cols-5 gap-1 rounded-[26px] p-1.5">
        {(
          [
            {
              key: 'mic',
              icon: micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />,
              label: micOn ? 'Mic Live' : 'Mic',
              active: micOn,
              badge: 0,
              activeClass: 'bg-[#E7F8EE] text-[#15803D]',
              onClick: () => {
                const next = !micOn;
                setMicOn(next);
                setToast(
                  next
                    ? `🎙️ เปิด Proximity Mic แล้ว (ได้ยินเฉพาะเพื่อนในวง ${nearbyCount} คน)`
                    : '🔇 ปิดไมค์แล้ว'
                );
              },
            },
            {
              key: 'chat',
              icon: <AtSign className="h-5 w-5" />,
              label: 'Chat / @',
              active: showChat,
              badge: 0,
              activeClass: 'bg-[#FFF1E6] text-[#EA580C]',
              onClick: () => setShowChat((v) => !v),
            },
            {
              key: 'games',
              icon: <Gamepad2 className="h-5 w-5" />,
              label: 'เกม',
              active: showGames,
              badge: gameInvites.length,
              activeClass: 'bg-[#F3E8FF] text-[#7C3AED]',
              onClick: () => setShowGames((v) => !v),
            },
            {
              key: 'profile',
              icon: <Shirt className="h-5 w-5" />,
              label: 'Traits/ชุด',
              active: showProfileEdit,
              badge: 0,
              activeClass: 'bg-[#FFF1E6] text-[#EA580C]',
              onClick: () => setShowProfileEdit(true),
            },
            {
              key: 'pdf',
              icon: <FileText className="h-5 w-5" />,
              label: 'PDF Tutor',
              active: showPdf,
              badge: 0,
              activeClass: 'bg-[#FFF1E6] text-[#EA580C]',
              onClick: () => setShowPdf(true),
            },
          ] as const
        ).map((b) => (
          <button
            key={b.key}
            type="button"
            onClick={b.onClick}
            className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 transition-all duration-150 ${b.active ? b.activeClass : 'text-[#6E6257] hover:bg-white/70'
              }`}
          >
            {b.icon}
            {b.badge > 0 && (
              <span className="absolute right-2 top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full border border-white bg-[#22C55E] px-1 text-[8.5px] font-black text-white">
                {b.badge}
              </span>
            )}
            <span className="text-[10px] font-bold">{b.label}</span>
          </button>
        ))}
      </div>

      {/* Game Panel */}
      <GamePanel
        visible={showGames}
        invites={gameInvites}
        meId={currentUser.id}
        meName={currentUser.name}
        active={activeGame}
        onCreate={handleGameCreate}
        onPlayBot={handlePlayBot}
        onJoin={handleGameJoin}
        onCancel={handleGameCancel}
        onAction={handleGameAction}
        onLeave={handleGameLeave}
        onClose={() => setShowGames(false)}
      />

      {/* Modals */}
      <NpcGuideModalV2
        visible={showNpcGuide}
        advisorStatus={advisorStatus}
        stickyCount={stickyNotes.length}
        onMarkPlace={handleMarkPlace}
        onQuickSticky={(t) => handleAddSticky(t, true)}
        onClose={() => setShowNpcGuide(false)}
      />

      <ProfileEditModalV2
        visible={showProfileEdit}
        sprite={currentUser.sprite}
        traits={currentUser.traits}
        moodle={currentUser.moodle}
        onSave={(sprite, traits, moodle) => {
          const updated = { ...currentUser, sprite, traits, moodle };
          setCurrentUser(updated);
          realtimeV2.send({ type: 'update_player', player: updated });
        }}
        onClose={() => setShowProfileEdit(false)}
      />

      <AdvisorDoorModalV2
        visible={showAdvisorDoor}
        status={advisorStatus}
        notes={stickyNotes}
        canModerate={currentUser.role === 'advisor'}
        onChangeStatus={(s) => {
          setAdvisorStatus(s);
          realtimeV2.send({ type: 'advisor_status', status: s });
        }}
        onAddNote={handleAddSticky}
        onClose={() => setShowAdvisorDoor(false)}
      />

      <PdfStudyModalV2
        visible={showPdf}
        rooms={studyRooms}
        pdfState={pdfState}
        onSyncPdf={(pdfTitle, page) => {
          const next = { pdfTitle, page, presenter: currentUser.name };
          setPdfState(next);
          realtimeV2.send({ type: 'pdf_sync', pdfState: next });
        }}
        onCreateRoom={(name, pdfTitle, pdfObjectUrl) => {
          setStudyRooms((p) => [
            { id: String(Date.now()), name, host: currentUser.name, pdfTitle, pdfObjectUrl, onlineCount: liveCount },
            ...p,
          ]);
        }}
        onClose={() => setShowPdf(false)}
      />

      <InviteModalV2
        visible={showInvite}
        syncMode={syncMode}
        liveCount={liveCount}
        onClose={() => setShowInvite(false)}
      />

    </div>
  );

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#181614] sm:p-3">
      <div
        className={`relative overflow-hidden bg-[#0F0E0D] shadow-2xl transition-all duration-300 ${wideScreen
            ? 'h-[95vh] w-[96vw] max-w-[1200px] rounded-3xl p-1.5'
            : 'h-full w-full sm:h-[94vh] sm:max-h-[860px] sm:w-[416px] sm:rounded-[48px] sm:p-2.5'
          }`}
      >
        {!wideScreen && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-[1500] hidden h-5 w-24 -translate-x-1/2 rounded-full bg-[#0F0E0D] sm:block" />
        )}
        <div className={`h-full w-full overflow-hidden ${wideScreen ? 'rounded-2xl' : 'sm:rounded-[38px]'}`}>
          {mainContent}
        </div>
      </div>
    </div>
  );
}
