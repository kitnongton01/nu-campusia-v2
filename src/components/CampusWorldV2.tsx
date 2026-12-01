import {
  Bot,
  CheckCircle2,
  Eye,
  Minus,
  Moon,
  Palette,
  Plus,
  Send,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AVATAR_SPRITES,
  CAMPUS_MOODLES,
  DECOR_LIST,
} from '../data/worldData';
import { gameFeel, Particle } from '../services/gameFeel';
import { findPath } from '../services/pathfinding';
import { CampusMapArt } from './CampusMapArt';
import {
  AdvisorStatus,
  AvatarUser,
  DecorKey,
  FacingDir,
  PlaceMarker,
  PlacedDecor,
  PROXIMITY_CLEAR_RADIUS,
  PROXIMITY_FADE_RADIUS,
  RoomZone,
  WINDOW_PEEK_RADIUS,
} from '../types';

interface CampusWorldV2Props {
  zones: RoomZone[];
  worldW: number;
  worldH: number;
  mapArt: React.ReactNode;
  homeAreaName: string;
  users: AvatarUser[];
  currentUser: AvatarUser;
  selectedUser: AvatarUser | null;
  advisorStatus: AdvisorStatus;
  stickyCount: number;
  placedDecors: PlacedDecor[];
  micOn: boolean;
  placeMarker: PlaceMarker | null;
  onMarkerArrive: () => void;
  teleportCmd: { x: number; y: number; seq: number } | null;
  onOpenWorldMap: () => void;
  onPlaceDecor: (kind: DecorKey, x: number, y: number) => void;
  onRemoveDecor: (id: string) => void;
  onSyncSelfPosition: (x: number, y: number, facing: FacingDir) => void;
  onSelectUser: (user: AvatarUser | null) => void;
  onPressAdvisorDoor: () => void;
  onOpenNpcGuide: () => void;
  onSendWhisper: (targetName: string, text: string) => void;
  onActiveRoomChange: (roomName: string, peekRoomName: string | null, nearbyCount: number) => void;
}

const WALK_SPEED = 310;
// มินิแมพ (ใหญ่ขึ้นพอสำหรับ 21 โซนของวิทยาเขต)
const MINI_W = 150;
const MINI_H = 104;
// รัศมีมองผ่านหน้าต่าง (cutout ม่าน + ระยะเห็นคนในห้อง) ใช้ค่าเดียวกันทั้งระบบ
const PEEK_VIEW_RADIUS = WINDOW_PEEK_RADIUS + 60;
const DOOR_PASS_RADIUS = 65;

// pad 10 > collision pad 6: ยืนแตะผนัง (หยุดที่ pad 6) ยังถือว่าอยู่ "นอก" ห้อง
// เพื่อให้ม่าน Window Peek ไม่หายไปเฉยๆ ตอนเดินชิดกระจกหน้าต่าง
function isInsideRoom(x: number, y: number, r: RoomZone): boolean {
  return x >= r.x + 10 && x <= r.x + r.w - 10 && y >= r.y + 10 && y <= r.y + r.h - 10;
}

function pointInRoomRect(x: number, y: number, r: RoomZone, pad = 6): boolean {
  return x > r.x + pad && x < r.x + r.w - pad && y > r.y + pad && y < r.y + r.h - pad;
}

function nearDoor(x: number, y: number, r: RoomZone): boolean {
  return Math.hypot(x - r.door.x, y - r.door.y) < DOOR_PASS_RADIUS;
}

export const CampusWorldV2: React.FC<CampusWorldV2Props> = ({
  zones,
  worldW,
  worldH,
  mapArt,
  homeAreaName,
  users,
  currentUser,
  selectedUser,
  advisorStatus,
  stickyCount,
  placedDecors,
  micOn,
  placeMarker,
  onMarkerArrive,
  teleportCmd,
  onOpenWorldMap,
  onPlaceDecor,
  onRemoveDecor,
  onSyncSelfPosition,
  onSelectUser,
  onPressAdvisorDoor,
  onOpenNpcGuide,
  onSendWhisper,
  onActiveRoomChange,
}) => {
  const MIN_X = 95;
  const MAX_X = worldW - 95;
  const MIN_Y = 70;
  const MAX_Y = worldH - 60;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const selfNodeRef = useRef<HTMLDivElement | null>(null);
  const selfSpriteRef = useRef<HTMLDivElement | null>(null);
  const hearingRingRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);

  const [viewport, setViewport] = useState({ w: 410, h: 780 });
  const [liveSelfPos, setLiveSelfPos] = useState({ x: currentUser.x, y: currentUser.y });
  const [selfFacing, setSelfFacing] = useState<FacingDir>(currentUser.facing || 'right');
  const [walkTarget, setWalkTarget] = useState<{ x: number; y: number } | null>(null);
  const [decorMode, setDecorMode] = useState(false);
  const [activeDecor, setActiveDecor] = useState<DecorKey>('decor_sofa');
  const [moodLight, setMoodLight] = useState<'day' | 'sunset' | 'night'>('day');
  const [zoom, setZoom] = useState(1);
  const [quickWhisper, setQuickWhisper] = useState('');
  const [lineUnlockedId, setLineUnlockedId] = useState<string | null>(null);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  // กันเดินทะลุกำแพง: ข้ามขอบเขตห้องได้เฉพาะช่วงช่องประตูเท่านั้น (Window Peek มีความหมายจริง)
  const canCross = useCallback(
    (px: number, py: number, nx: number, ny: number): boolean => {
      for (const r of zones) {
        const wasIn = pointInRoomRect(px, py, r);
        const isIn = pointInRoomRect(nx, ny, r);
        if (wasIn !== isIn && !nearDoor(px, py, r) && !nearDoor(nx, ny, r)) return false;
      }
      return true;
    },
    [zones]
  );
  const canCrossRef = useRef(canCross);
  useEffect(() => {
    canCrossRef.current = canCross;
  });

  const posRef = useRef({ x: currentUser.x, y: currentUser.y });
  const camFocusRef = useRef({ x: currentUser.x, y: currentUser.y });
  const lookAheadRef = useRef({ x: 0, y: 0 });
  const facingRef = useRef<FacingDir>(currentUser.facing || 'right');
  const joyVecRef = useRef({ dx: 0, dy: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const pathQueueRef = useRef<{ x: number; y: number }[]>([]);
  const lastSyncRef = useRef(0);
  const lastUiUpdateRef = useRef(0);
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const prevRoomIdRef = useRef<string | null>(null);
  const stuckMsRef = useRef(0);

  // ถึงหมุดที่ NPC ปักไว้ → เอฟเฟกต์ฉลอง + คอนเฟตตี แล้วเคลียร์หมุด (ผู้เล่นเดินเอง)
  useEffect(() => {
    if (!placeMarker) return;
    const d = Math.hypot(liveSelfPos.x - placeMarker.x, liveSelfPos.y - placeMarker.y);
    if (d < 95) {
      gameFeel.playTier('medium');
      setParticles((p) => [...p, ...gameFeel.spawnBurst(placeMarker.x, placeMarker.y - 24, 'medium')]);
      // คอนเฟตตีที่ตำแหน่งหมุดบนจริง (แปลงพิกัดโลก → สัดส่วนหน้าจอ)
      const rect = worldRef.current?.getBoundingClientRect();
      if (rect) {
        gameFeel.celebrate(
          Math.min(1, Math.max(0, (rect.left + placeMarker.x * zoom) / window.innerWidth)),
          Math.min(1, Math.max(0, (rect.top + placeMarker.y * zoom) / window.innerHeight)),
          0.9
        );
      }
      onMarkerArrive();
    }
  }, [placeMarker, liveSelfPos.x, liveSelfPos.y, onMarkerArrive, zoom]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setViewport({ w: el.clientWidth || 410, h: el.clientHeight || 780 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Frame-rate independent smooth camera with deadzone + look-ahead (camera-systems skill)
  const applyCameraAndSelf = useCallback(
    (px: number, py: number, bob: number, dt = 0.016, vx = 0, vy = 0) => {
      if (selfNodeRef.current) {
        selfNodeRef.current.style.transform = `translate3d(${px - 72}px, ${py - 102}px, 0)`;
        selfNodeRef.current.style.zIndex = String(Math.round(py) + 25);
      }
      if (selfSpriteRef.current) {
        selfSpriteRef.current.style.transform = `translate3d(0, ${bob}px, 0)`;
      }
      if (hearingRingRef.current) {
        hearingRingRef.current.style.transform = `translate3d(${px - PROXIMITY_CLEAR_RADIUS}px, ${py - PROXIMITY_CLEAR_RADIUS}px, 0)`;
      }

      // Smoothly ease look-ahead offset so direction flips never whip
      const laFactor = 1 - Math.exp(-5 * dt);
      lookAheadRef.current.x += (vx * 38 - lookAheadRef.current.x) * laFactor;
      lookAheadRef.current.y += (vy * 28 - lookAheadRef.current.y) * laFactor;

      const goalX = px + lookAheadRef.current.x;
      const goalY = py + lookAheadRef.current.y;

      // Deadzone (36px) ignores micro-jitters, then exponential damping 1 - exp(-8 * dt)
      const dx = goalX - camFocusRef.current.x;
      const dy = goalY - camFocusRef.current.y;
      const deadzone = 26;
      const smooth = 1 - Math.exp(-8.5 * dt);
      if (Math.abs(dx) > deadzone) {
        camFocusRef.current.x += (dx - Math.sign(dx) * deadzone) * smooth;
      }
      if (Math.abs(dy) > deadzone) {
        camFocusRef.current.y += (dy - Math.sign(dy) * deadzone) * smooth;
      }

      if (worldRef.current) {
        const minCamX = Math.min(0, viewport.w - worldW * zoom);
        const minCamY = Math.min(0, viewport.h - worldH * zoom);
        const cx = Math.max(minCamX, Math.min(0, viewport.w / 2 - camFocusRef.current.x * zoom));
        const cy = Math.max(minCamY, Math.min(0, viewport.h / 2 - camFocusRef.current.y * zoom));
        worldRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${zoom})`;
      }
    },
    [viewport.w, viewport.h, zoom]
  );

  useEffect(() => {
    applyCameraAndSelf(posRef.current.x, posRef.current.y, 0);
  }, [applyCameraAndSelf]);

  // World Map (The Sims): เทเลพอร์ต — ย้ายตัวละคร+กล้องไปจุดใหม่ทันที และเคลียร์เป้าเดินเดิม
  const camFnRef = useRef(applyCameraAndSelf);
  useEffect(() => {
    camFnRef.current = applyCameraAndSelf;
  });
  const lastTeleportSeqRef = useRef(0);
  useEffect(() => {
    if (!teleportCmd || teleportCmd.seq === lastTeleportSeqRef.current) return;
    lastTeleportSeqRef.current = teleportCmd.seq;
    posRef.current = { x: teleportCmd.x, y: teleportCmd.y };
    camFocusRef.current = { x: teleportCmd.x, y: teleportCmd.y };
    lookAheadRef.current = { x: 0, y: 0 };
    targetRef.current = null;
    pathQueueRef.current = [];
    stuckMsRef.current = 0;
    facingRef.current = 'right';
    setSelfFacing('right');
    setWalkTarget(null);
    setLiveSelfPos({ x: teleportCmd.x, y: teleportCmd.y });
    camFnRef.current(teleportCmd.x, teleportCmd.y, 0);
  }, [teleportCmd]);

  // Keyboard WASD + Arrow keys
  useEffect(() => {
    const isTyping = () => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      return tag === 'input' || tag === 'textarea';
    };
    const down = (e: KeyboardEvent) => {
      if (isTyping()) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        targetRef.current = null;
        pathQueueRef.current = [];
        setWalkTarget(null);
      }
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const blur = () => keysRef.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  // 60fps Walking + Window Peek + Proximity Loop
  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      let vx = joyVecRef.current.dx;
      let vy = joyVecRef.current.dy;

      const keys = keysRef.current;
      if (keys.size > 0) {
        let kx = 0;
        let ky = 0;
        if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
        if (keys.has('d') || keys.has('arrowright')) kx += 1;
        if (keys.has('w') || keys.has('arrowup')) ky -= 1;
        if (keys.has('s') || keys.has('arrowdown')) ky += 1;
        const m = Math.hypot(kx, ky);
        if (m > 0) {
          vx = kx / m;
          vy = ky / m;
        }
      } else if (Math.hypot(vx, vy) < 0.05 && targetRef.current) {
        const dx = targetRef.current.x - posRef.current.x;
        const dy = targetRef.current.y - posRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          // ถึง waypoint แล้ว — ค่อยๆ เดินตามเส้นทางที่ findPath (BFS grid) วางไว้
          const next = pathQueueRef.current.shift();
          targetRef.current = next || null;
          setWalkTarget(next || null);
          if (!next) {
            setLiveSelfPos({ x: Math.round(posRef.current.x), y: Math.round(posRef.current.y) });
            onSyncSelfPosition(
              Math.round(posRef.current.x),
              Math.round(posRef.current.y),
              facingRef.current
            );
          }
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }
      }

      if (Math.hypot(vx, vy) > 0.04) {
        const wantX = Math.max(MIN_X, Math.min(MAX_X, posRef.current.x + vx * WALK_SPEED * dt));
        const wantY = Math.max(MIN_Y, Math.min(MAX_Y, posRef.current.y + vy * WALK_SPEED * dt));
        // Slide along walls: ลองเดินทีละแกน ผ่านเข้าห้องได้เฉพาะช่องประตู
        let nx = posRef.current.x;
        let ny = posRef.current.y;
        if (canCrossRef.current(posRef.current.x, posRef.current.y, wantX, posRef.current.y)) nx = wantX;
        if (canCrossRef.current(posRef.current.x, posRef.current.y, posRef.current.x, wantY)) ny = wantY;
        const fullyBlocked = nx === posRef.current.x && ny === posRef.current.y;
        if (fullyBlocked && targetRef.current) {
          stuckMsRef.current += dt * 1000;
          if (stuckMsRef.current > 500) {
            targetRef.current = null;
            pathQueueRef.current = [];
            setWalkTarget(null);
            stuckMsRef.current = 0;
          }
        } else {
          stuckMsRef.current = 0;
        }
        posRef.current = { x: nx, y: ny };

        if (Math.abs(vx) > 0.08) {
          const nextFace: FacingDir = vx < 0 ? 'left' : 'right';
          if (nextFace !== facingRef.current) {
            facingRef.current = nextFace;
            setSelfFacing(nextFace);
          }
        }
        const bob = -Math.abs(Math.sin(now / 95)) * 7;
        applyCameraAndSelf(nx, ny, bob, dt, vx, vy);

        // Update Window-Peek radial cutout & Proximity bubbles smoothly (~10fps UI state; camera stays 60fps)
        if (now - lastUiUpdateRef.current > 100) {
          lastUiUpdateRef.current = now;
          setLiveSelfPos({ x: Math.round(nx), y: Math.round(ny) });
        }
        if (now - lastSyncRef.current > 220) {
          lastSyncRef.current = now;
          onSyncSelfPosition(Math.round(nx), Math.round(ny), facingRef.current);
        }
      } else {
        applyCameraAndSelf(posRef.current.x, posRef.current.y, 0, dt, 0, 0);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [applyCameraAndSelf, onSyncSelfPosition]);

  // Compute current room, peeked room, and proximity nearby count
  const selfRoom = zones.find((r) => isInsideRoom(liveSelfPos.x, liveSelfPos.y, r)) || null;

  const peekedRoom = selfRoom
    ? null
    : zones.find((r) => {
        const pts = [r.door, ...r.windows];
        return pts.some((p) => Math.hypot(liveSelfPos.x - p.x, liveSelfPos.y - p.y) < WINDOW_PEEK_RADIUS);
      }) || null;

  const nearbyCount = users.filter(
    (u) => Math.hypot(u.x - liveSelfPos.x, u.y - liveSelfPos.y) <= PROXIMITY_CLEAR_RADIUS
  ).length;

  useEffect(() => {
    const nextRoomId = selfRoom?.id || null;
    if (nextRoomId && nextRoomId !== prevRoomIdRef.current) {
      gameFeel.playTier('medium');
      setParticles((p) => [...p, ...gameFeel.spawnBurst(liveSelfPos.x, liveSelfPos.y - 30, 'medium')]);
    }
    prevRoomIdRef.current = nextRoomId;
    onActiveRoomChange(
      selfRoom ? selfRoom.name : homeAreaName,
      peekedRoom ? peekedRoom.name : null,
      nearbyCount
    );
  }, [selfRoom?.id, peekedRoom?.id, nearbyCount, onActiveRoomChange, liveSelfPos.x, liveSelfPos.y]);

  // Animate & expire Game-Feel particles cleanly
  useEffect(() => {
    if (particles.length === 0) return;
    const timer = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((pt) => ({
            ...pt,
            x: pt.x + pt.vx * 0.032,
            y: pt.y + pt.vy * 0.032,
            vy: pt.vy + 140 * 0.032,
            life: pt.life - 0.075,
          }))
          .filter((pt) => pt.life > 0)
      );
    }, 32);
    return () => clearInterval(timer);
  }, [particles.length]);

  const handleFloorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (selectedUser) {
      onSelectUser(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = Math.max(MIN_X, Math.min(MAX_X, (e.clientX - rect.left) / zoom));
    const wy = Math.max(MIN_Y, Math.min(MAX_Y, (e.clientY - rect.top) / zoom));
    if (decorMode) {
      gameFeel.playTier('medium');
      setParticles((p) => [...p, ...gameFeel.spawnBurst(wx, wy, 'medium')]);
      onPlaceDecor(activeDecor, Math.round(wx), Math.round(wy));
      return;
    }
    gameFeel.playTier('small');
    pathQueueRef.current = findPath(zones, posRef.current.x, posRef.current.y, wx, wy);
    const first = pathQueueRef.current.shift()!;
    targetRef.current = first;
    setWalkTarget(first);
  };

  // Virtual Joystick handlers
  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };
  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOriginRef.current) return;
    const dx = e.clientX - joyOriginRef.current.x;
    const dy = e.clientY - joyOriginRef.current.y;
    const maxR = 32;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
    }
    joyVecRef.current = { dx: kx / maxR, dy: ky / maxR };
    if (dist > 4) {
      targetRef.current = null;
      pathQueueRef.current = [];
      setWalkTarget(null);
    }
  };
  const handleJoyUp = () => {
    joyOriginRef.current = null;
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
    joyVecRef.current = { dx: 0, dy: 0 };
  };

  const allUsers = [...users, currentUser];

  return (
    <div ref={viewportRef} className="relative h-full w-full overflow-hidden bg-[#D6F0D1]">
      {/* แผนที่ ม.นเรศวร 2.5D (SVG ทั้งวิทยาเขต) */}
      <div
        ref={worldRef}
        onClick={handleFloorClick}
        style={{ width: worldW, height: worldH, transformOrigin: '0 0' }}
        className="absolute left-0 top-0 cursor-pointer will-change-transform"
      >
        <div style={{ width: worldW, height: worldH, transform: 'translateZ(0)', contain: 'layout style paint' }} className="pointer-events-none absolute left-0 top-0">
          {mapArt}
        </div>

        {/* Proximity Hearing Circle around Current User */}
        <div
          ref={hearingRingRef}
          style={{
            left: 0,
            top: 0,
            width: PROXIMITY_CLEAR_RADIUS * 2,
            height: PROXIMITY_CLEAR_RADIUS * 2,
            transform: `translate3d(${liveSelfPos.x - PROXIMITY_CLEAR_RADIUS}px, ${liveSelfPos.y - PROXIMITY_CLEAR_RADIUS}px, 0)`,
          }}
          className={`pointer-events-none absolute rounded-full border-2 border-dashed will-change-transform transition-colors duration-300 ${
            micOn
              ? 'border-[#22C55E]/70 bg-[#22C55E]/8'
              : 'border-[#EA580C]/25 bg-transparent'
          }`}
        />

        {/* Interactive Advisor Door Plaque (หน้าห้องพักอาจารย์ มุมวิศวฯ) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPressAdvisorDoor();
          }}
          style={{ left: 3150, top: 2246 }}
          className={`absolute z-[900] rounded-2xl border-2 px-3 py-1.5 text-left shadow-[0_10px_22px_-10px_rgba(36,28,21,0.45)] backdrop-blur-sm transition hover:scale-105 ${
            advisorStatus === 'available'
              ? 'border-[#22C55E] bg-[#E7F8EE]/95 text-[#15803D]'
              : advisorStatus === 'break'
              ? 'border-[#F59E0B] bg-[#FEF3C7]/95 text-[#B45309]'
              : 'border-[#EF4444] bg-[#FEE2E2]/95 text-[#B91C1C]'
          }`}
        >
          <div className="font-cute text-[12px]">
            {advisorStatus === 'available'
              ? '🟢 อ.สมชาย: ว่างคุยได้'
              : advisorStatus === 'break'
              ? '🟡 พักเบรก'
              : '🔴 ติดสอน (ฝากโน้ตได้)'}
          </div>
          <div className="text-[9.5px] font-semibold text-[#5C5048]">
            📌 โพสต์อิท ({stickyCount}) • แตะเปิด
          </div>
        </button>

        {/* Tap-to-walk target ring */}
        {walkTarget && (
          <div
            style={{ left: walkTarget.x - 18, top: walkTarget.y - 10 }}
            className="pointer-events-none absolute h-[20px] w-[36px] rounded-full border-2 border-[#EA580C] bg-[#EA580C]/20"
          />
        )}

        {/* หมุดสถานที่ที่ NPC แนะนำ (ผู้เล่นเดินตามเอง) */}
        {placeMarker && (
          <div
            style={{ left: placeMarker.x, top: placeMarker.y, zIndex: 895 }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative flex flex-col items-center">
              <span className="animate-pulse-ring absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#EA580C]/55 bg-[#EA580C]/10" />
              <span className="animate-float-slow relative -mb-2.5 text-[32px] leading-none drop-shadow-[0_8px_10px_rgba(36,28,21,0.45)]">
                📍
              </span>
              <span className="relative whitespace-nowrap rounded-full border border-white/80 bg-[#241C15]/92 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-lg">
                {placeMarker.name}
              </span>
            </div>
          </div>
        )}

        {/* Game-Feel Particle Bursts */}
        {particles.map((pt) => (
          <div
            key={pt.id}
            style={{
              left: pt.x,
              top: pt.y,
              width: pt.size,
              height: pt.size,
              backgroundColor: pt.color,
              opacity: pt.life,
              zIndex: 990,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
        ))}

        {/* Placed 2.5D Furniture */}
        {placedDecors.map((d) => {
          const meta = DECOR_LIST.find((x) => x.key === d.kind);
          if (!meta) return null;
          return (
            <div
              key={d.id}
              onClick={(e) => {
                if (!decorMode) return;
                e.stopPropagation();
                onRemoveDecor(d.id);
              }}
              style={{
                left: d.x - meta.width / 2,
                top: d.y - meta.height + 14,
                width: meta.width,
                height: meta.height,
                zIndex: Math.round(d.y),
              }}
              className="absolute"
            >
              <img src={meta.src} alt={meta.label} draggable={false} className="h-full w-full object-contain" />
              {decorMode && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white shadow">
                  ✕
                </span>
              )}
            </div>
          );
        })}

        {/* All 2.5D Illustrated Avatars with Proximity Chat/Voice & Traits Chemistry */}
        {allUsers.map((u) => {
          const isSelf = u.id === currentUser.id;
          const dist = isSelf ? 0 : Math.hypot(u.x - liveSelfPos.x, u.y - liveSelfPos.y);
          const uRoom = zones.find((r) => isInsideRoom(u.x, u.y, r)) || null;

          // Determine if user is visible & audible (Window Peek or Same Room or Open Atrium!)
          const canSeeAvatar =
            isSelf ||
            !uRoom ||
            selfRoom?.id === uRoom.id ||
            (peekedRoom?.id === uRoom.id && dist < PEEK_VIEW_RADIUS);

          const inClearProximity = isSelf || (canSeeAvatar && dist <= PROXIMITY_CLEAR_RADIUS);
          const inFadeProximity = !inClearProximity && canSeeAvatar && dist <= PROXIMITY_FADE_RADIUS;

          const matchedTraits = isSelf
            ? []
            : u.traits.filter((t) => currentUser.traits.includes(t));
          const moodleObj = CAMPUS_MOODLES.find((m) => m.id === u.moodle) || CAMPUS_MOODLES[0];
          const facing = (isSelf ? selfFacing : u.facing) || 'right';

          return (
            <div
              key={u.id}
              ref={isSelf ? selfNodeRef : undefined}
              onClick={(e) => {
                e.stopPropagation();
                if (!canSeeAvatar) return;
                if (u.role === 'npc') onOpenNpcGuide();
                else onSelectUser(u);
              }}
              style={
                isSelf
                  ? {
                      left: 0,
                      top: 0,
                      transform: `translate3d(${posRef.current.x - 72}px, ${posRef.current.y - 102}px, 0)`,
                      zIndex: Math.round(posRef.current.y) + 25,
                      opacity: 1,
                    }
                  : {
                      left: u.x,
                      top: u.y,
                      zIndex: Math.round(u.y),
                      opacity: canSeeAvatar ? 1 : 0.14,
                    }
              }
              className={`absolute flex w-[144px] flex-col items-center ${
                isSelf ? 'will-change-transform' : '-translate-x-1/2 -translate-y-[102px] transition-opacity duration-200'
              }`}
            >
              <div className="flex w-full flex-col items-center active:scale-95 transition-transform">
              {/* Trait Chemistry Spark when walking close! */}
              {!isSelf && inClearProximity && matchedTraits.length > 0 && (
                <div className="animate-sparkle mb-1 rounded-full border border-[#D97706] bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#92400E] shadow-xs">
                  ✨ เคมีตรงกัน: {matchedTraits[0]}
                </div>
              )}

              {/* Proximity-Aware Speech Bubble */}
              {u.chatBubble && (
                <div
                  style={{
                    opacity: inClearProximity ? 1 : inFadeProximity ? 0.45 : 0.25,
                    transform: inClearProximity ? 'scale(1)' : 'scale(0.9)',
                  }}
                  className={`bubble-tail-center mb-1 max-w-[156px] rounded-2xl border px-2.5 py-1 text-center text-[11px] font-semibold leading-tight shadow-sm transition-all ${
                    isSelf
                      ? 'border-[#FDBA74] bg-[#FFF0E5] text-[#231D19]'
                      : u.role === 'npc'
                      ? 'border-[#38BDF8] bg-[#E0F2FE] text-[#075985]'
                      : 'border-[#231D19]/10 bg-white text-[#231D19]'
                  }`}
                >
                  {inClearProximity || inFadeProximity ? (
                    <span className="inline-flex items-center gap-1">
                      {!isSelf &&
                        (inClearProximity ? (
                          <Volume2 className="h-3 w-3 shrink-0 text-[#16A34A]" />
                        ) : (
                          <VolumeX className="h-3 w-3 shrink-0 text-[#8C7E75]" />
                        ))}
                      <span>{u.chatBubble}</span>
                    </span>
                  ) : (
                    <span className="tracking-widest text-[#8C7E75]">•••</span>
                  )}
                </div>
              )}

              {/* Sprite + Campus Moodle Badge */}
              <div ref={isSelf ? selfSpriteRef : undefined} className="relative flex flex-col items-center">
                <span
                  style={{ backgroundColor: moodleObj.bg, borderColor: moodleObj.color }}
                  title={moodleObj.label}
                  className="absolute -right-2 top-0 z-10 flex h-6 w-6 items-center justify-center rounded-full border text-xs shadow-xs"
                >
                  {moodleObj.emoji}
                </span>
                <img
                  src={AVATAR_SPRITES[u.sprite]}
                  alt={u.name}
                  draggable={false}
                  style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
                  className="animate-breathe h-[98px] w-[72px] object-contain"
                />
              </div>

              <div
                className={`-mt-2 h-3 w-12 rounded-full ${
                  isSelf
                    ? 'border border-[#EA580C]/70 bg-[#EA580C]/25'
                    : 'bg-[#231D19]/20'
                }`}
              />

              <div
                className={`font-cute mt-0.5 flex max-w-[136px] items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] text-white shadow-xs ${
                  isSelf
                    ? 'bg-[#EA580C]'
                    : u.role === 'advisor'
                    ? 'bg-[#15803D]'
                    : u.role === 'npc'
                    ? 'bg-[#0284C7]'
                    : u.role === 'judge'
                    ? 'bg-[#1D4ED8]'
                    : 'bg-[#231D19]/85'
                }`}
              >
                {(u.isLivePlayer || isSelf) && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4ADE80]" />
                )}
                <span className="truncate">{u.name}</span>
              </div>
              </div>
            </div>
          );
        })}

        {/* ARCHITECTURAL ROOM VEILS WITH REAL WINDOW-PEEK RADIAL CUTOUT! */}
        {zones.map((r) => {
          const inside = selfRoom?.id === r.id;
          const peeking = peekedRoom?.id === r.id;
          const occupants = allUsers.filter((u) => isInsideRoom(u.x, u.y, r)).length;

          // Local coordinate of player's gaze relative to the room box for radial-gradient cutout!
          const localX = liveSelfPos.x - r.x;
          const localY = liveSelfPos.y - r.y;

          const maskStyle = peeking
            ? {
                WebkitMaskImage: `radial-gradient(circle ${PEEK_VIEW_RADIUS}px at ${localX}px ${localY}px, transparent 0%, rgba(0,0,0,0.22) 56%, black 88%)`,
                maskImage: `radial-gradient(circle ${PEEK_VIEW_RADIUS}px at ${localX}px ${localY}px, transparent 0%, rgba(0,0,0,0.22) 56%, black 88%)`,
              }
            : {};

          return (
            <div
              key={r.id}
              style={{
                left: r.x,
                top: r.y,
                width: r.w,
                height: r.h,
                opacity: inside ? 0 : 1,
                zIndex: 820,
                ...maskStyle,
              }}
              className="pointer-events-none absolute flex flex-col items-center justify-center rounded-[20px] bg-[#231D19]/44 transition-opacity duration-300"
            >
              <div
                style={{ borderColor: r.accent }}
                className="rounded-2xl border-2 bg-white/94 px-4 py-2.5 text-center shadow-[0_14px_30px_-14px_rgba(36,28,21,0.4)]"
              >
                <p className="font-cute text-[15px] text-[#231D19]">{r.name}</p>
                <p className="text-[11px] font-semibold text-[#5C5048]">
                  {r.subtitle} • 👥 {occupants} คนข้างใน
                </p>
                <p style={{ color: r.accent }} className="mt-0.5 text-[10px] font-bold">
                  {peeking
                    ? '👁️ กำลังส่องผ่านหน้าต่าง — เดินเข้าประตูได้เลย!'
                    : 'เดินใกล้หน้าต่างฟ้าเพื่อแอบส่อง หรือเดินเข้าประตู'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Time-of-day Lighting Filter */}
      <div
        className="pointer-events-none absolute inset-0 z-[860] transition-colors duration-500"
        style={{
          backgroundColor:
            moodLight === 'day'
              ? 'transparent'
              : moodLight === 'sunset'
              ? 'rgba(251, 146, 60, 0.16)'
              : 'rgba(24, 34, 72, 0.30)',
        }}
      />

      {/* Window Peek Active Indicator Pill */}
      {peekedRoom && (
        <div className="pointer-events-none absolute left-1/2 top-[92px] z-[940] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#0284C7]/92 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.7)] backdrop-blur-sm">
          <Eye className="h-3.5 w-3.5" />
          กำลังส่องผ่านหน้าต่าง: {peekedRoom.name}
        </div>
      )}

      {/* HUD Top-Left: Mini-Map มน. ทั้งวิทยาเขต (Tap any room to walk!) */}
      <div className="glass-soft absolute left-3 top-[92px] z-[920] rounded-[18px] p-1.5">
        <div className="mb-1 flex items-center justify-between px-0.5">
          <span className="text-[9px] font-extrabold text-[#6E6257]">แผนผัง มน. (แตะเดิน)</span>
          <button
            type="button"
            aria-label="เปิดแผนที่โลก (The Sims)"
            onClick={onOpenWorldMap}
            title="เปิดแผนที่โลก — กดเข้าตึกได้เลย"
            className="rounded-full bg-white px-1.5 py-0.5 text-[10px] shadow-xs transition hover:scale-110"
          >
            🗺️
          </button>
        </div>
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const wx = Math.max(MIN_X, Math.min(MAX_X, ((e.clientX - rect.left) / MINI_W) * worldW));
            const wy = Math.max(MIN_Y, Math.min(MAX_Y, ((e.clientY - rect.top) / MINI_H) * worldH));
            pathQueueRef.current = findPath(zones, posRef.current.x, posRef.current.y, wx, wy);
            const first = pathQueueRef.current.shift()!;
            targetRef.current = first;
            setWalkTarget(first);
          }}
          className="relative h-[104px] w-[150px] cursor-pointer overflow-hidden rounded-lg border border-[#D6B892] bg-[#D6F0D1]"
        >
          {zones.map((r) => (
            <div
              key={r.id}
              style={{
                left: (r.x / worldW) * MINI_W,
                top: (r.y / worldH) * MINI_H,
                width: (r.w / worldW) * MINI_W,
                height: (r.h / worldH) * MINI_H,
                borderColor: placeMarker?.roomId === r.id ? '#EA580C' : r.accent,
              }}
              className={`absolute rounded-[2px] border transition-all duration-300 ${
                placeMarker?.roomId === r.id
                  ? 'bg-[#FFF1E6] shadow-[0_0_0_2.5px_rgba(234,88,12,0.55)]'
                  : 'bg-white/75'
              }`}
            />
          ))}
          {users.map((u) => (
            <span
              key={u.id}
              style={{
                left: (u.x / worldW) * MINI_W - 2,
                top: (u.y / worldH) * MINI_H - 2,
              }}
              className={`absolute h-2 w-2 rounded-full border border-white ${
                u.role === 'npc' ? 'bg-[#0284C7]' : u.isLivePlayer ? 'bg-[#22C55E]' : 'bg-[#64748B]'
              }`}
            />
          ))}
          <span
            style={{
              left: (liveSelfPos.x / worldW) * MINI_W - 4.5,
              top: (liveSelfPos.y / worldH) * MINI_H - 4.5,
            }}
            className="absolute h-[9px] w-[9px] rounded-full border-2 border-white bg-[#EA580C]"
          />
        </div>
      </div>

      {/* HUD Top-Right: Clean Controls (Miller's Law: grouped compactly) */}
      <div className="absolute right-3 top-[92px] z-[920] flex flex-col items-end gap-1.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onOpenNpcGuide}
            className="flex items-center gap-1 rounded-full border border-[#38BDF8] bg-[#E3F3FD]/95 px-2.5 py-1.5 text-[11px] font-extrabold text-[#0369A1] shadow-[0_6px_14px_-8px_rgba(2,132,199,0.6)] transition hover:scale-105"
          >
            <Bot className="h-3.5 w-3.5" />
            ไกด์ AI
          </button>
          <button
            type="button"
            onClick={() => setDecorMode((v) => !v)}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-extrabold transition hover:scale-105 ${
              decorMode
                ? 'border-[#EA580C] bg-[#EA580C] text-white shadow-[0_6px_14px_-8px_rgba(234,88,12,0.7)]'
                : 'border-[#FDBA74] bg-white/92 text-[#EA580C] shadow-[0_6px_14px_-8px_rgba(234,88,12,0.45)]'
            }`}
          >
            {decorMode ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Palette className="h-3.5 w-3.5" />}
            {decorMode ? 'เสร็จ' : 'แต่งห้อง'}
          </button>
        </div>

        <div className="glass-soft flex items-center gap-0.5 rounded-full px-1.5 py-1">
          <button
            type="button"
            aria-label="เปิด/ปิดเสียงเอฟเฟกต์"
            onClick={() => {
              const next = !sfxMuted;
              setSfxMuted(next);
              gameFeel.setMuted(next);
            }}
            className="grid h-6 w-6 place-items-center rounded-full transition hover:bg-white"
          >
            {sfxMuted ? <VolumeX className="h-3.5 w-3.5 text-[#6E6257]" /> : <Volume2 className="h-3.5 w-3.5 text-[#16A34A]" />}
          </button>
          <button
            type="button"
            aria-label="สลับแสงเวลาในวัน"
            onClick={() => setMoodLight((m) => (m === 'day' ? 'sunset' : m === 'sunset' ? 'night' : 'day'))}
            className="grid h-6 w-6 place-items-center rounded-full text-[#EA580C] transition hover:bg-white"
          >
            {moodLight === 'day' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : moodLight === 'sunset' ? (
              <Sunset className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
          <span className="mx-0.5 h-4 w-px bg-[#241C15]/10" />
          <button
            type="button"
            aria-label="ซอมออก"
            onClick={() => setZoom((z) => Math.max(0.42, Number((z - 0.12).toFixed(2))))}
            className="grid h-6 w-6 place-items-center rounded-full text-[#241C15] transition hover:bg-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="ซอมเข้า"
            onClick={() => setZoom((z) => Math.min(1.24, Number((z + 0.12).toFixed(2))))}
            className="grid h-6 w-6 place-items-center rounded-full text-[#241C15] transition hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Decorate Tray */}
      {decorMode && (
        <div className="glass fade-up absolute bottom-[96px] left-[112px] right-3 z-[950] rounded-[20px] p-2.5">
          <p className="mb-1.5 text-[10px] font-bold text-[#6E6257]">
            เลือกของตกแต่งแล้วแตะพื้นเพื่อวาง (แตะชิ้นเดิมเพื่อลบ)
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {DECOR_LIST.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveDecor(item.key)}
                className={`flex flex-col items-center rounded-xl border p-1.5 transition-all duration-150 ${
                  activeDecor === item.key
                    ? 'border-[#EA580C] bg-[#FFF1E6] shadow-[0_6px_14px_-8px_rgba(234,88,12,0.6)]'
                    : 'border-transparent bg-[#F6F1E9] hover:bg-[#EFE7DA]'
                }`}
              >
                <img src={item.src} alt={item.label} className="h-7 w-8 object-contain" />
                <span className="mt-0.5 text-[9px] font-bold">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* HUD Bottom-Left: 360° Virtual Joystick */}
      <div className="absolute bottom-[96px] left-3 z-[920] flex flex-col items-center">
        <div
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={handleJoyUp}
          onPointerCancel={handleJoyUp}
          className="glass-soft relative flex h-[84px] w-[84px] touch-none items-center justify-center rounded-full"
        >
          <div
            ref={joyKnobRef}
            style={{ transform: 'translate3d(0px, 0px, 0)' }}
            className="h-9 w-9 will-change-transform rounded-full border-2 border-white bg-gradient-to-b from-[#FF7B33] to-[#EA580C] shadow-[0_6px_12px_-4px_rgba(234,88,12,0.6)]"
          />
        </div>
        <span className="mt-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-[#6E6257]">
          จอย / WASD
        </span>
      </div>

      {/* Floating Mini-Profile Card (Character Traits + Moodle + @Whisper + Opt-in LINE) */}
      {selectedUser && (
        <div className="glass fade-up absolute right-3 top-[92px] z-[980] w-[256px] rounded-[24px] p-4">
          <button
            type="button"
            aria-label="ปิดการ์ด"
            onClick={() => onSelectUser(null)}
            className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#F6F1E9] text-[#6E6257] transition hover:bg-[#EFE7DA] hover:text-[#241C15]"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#FDECD2] shadow-[0_8px_16px_-10px_rgba(36,28,21,0.5)]">
              <img
                src={AVATAR_SPRITES[selectedUser.sprite]}
                alt={selectedUser.name}
                className="mt-5 h-20 w-14 object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate pr-6 text-sm font-extrabold text-[#241C15]">{selectedUser.name}</p>
              <p className="truncate text-[10.5px] font-semibold text-[#6E6257]">
                {selectedUser.faculty} {selectedUser.year ? `• ${selectedUser.year}` : ''}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {selectedUser.traits.map((t, i) => (
                  <span
                    key={t}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      currentUser.traits.includes(t)
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : i % 2 === 1
                        ? 'bg-[#FCE7F3] text-[#9D174D]'
                        : 'bg-[#EDE9FE] text-[#5B21B6]'
                    }`}
                  >
                    {currentUser.traits.includes(t) ? '✨ ' : ''}
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {selectedUser.id !== currentUser.id && (
            <>
              <div className="mt-3 flex gap-1.5">
                <input
                  value={quickWhisper}
                  onChange={(e) => setQuickWhisper(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && quickWhisper.trim()) {
                      onSendWhisper(selectedUser.name, quickWhisper.trim());
                      setQuickWhisper('');
                    }
                  }}
                  placeholder={`@กระซิบถึง ${selectedUser.name}...`}
                  className="field min-w-0 flex-1 px-3 py-1.5 text-[11px]"
                />
                <button
                  type="button"
                  aria-label="ส่งกระซิบ"
                  onClick={() => {
                    if (!quickWhisper.trim()) return;
                    onSendWhisper(selectedUser.name, quickWhisper.trim());
                    setQuickWhisper('');
                  }}
                  className="btn-primary flex h-8 w-8 shrink-0 items-center justify-center self-end rounded-full"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>

              {lineUnlockedId !== selectedUser.id ? (
                <button
                  type="button"
                  onClick={() => setLineUnlockedId(selectedUser.id)}
                  className="mt-2.5 w-full rounded-full bg-gradient-to-b from-[#17DC70] to-[#06C755] py-2 text-xs font-extrabold text-white shadow-[0_8px_16px_-6px_rgba(6,199,85,0.55)] transition hover:brightness-105 active:scale-[0.98]"
                >
                  ขอแลก LINE (Opt-in)
                </button>
              ) : (
                <a
                  href={`https://line.me/ti/p/~${selectedUser.lineId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="fade-up mt-2.5 block w-full rounded-full bg-[#05A847] py-2 text-center text-xs font-extrabold text-white shadow transition hover:brightness-105"
                >
                  ✓ เปิดแชต LINE ({selectedUser.lineId})
                </a>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
