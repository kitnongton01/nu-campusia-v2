import { MapPin, X } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AVATAR_SPRITES, ROOM_ZONES } from '../data/worldData';
import { CampusMapArt } from './CampusMapArt';
import { AvatarUser, PlaceMarker, RoomZone, WORLD_HEIGHT, WORLD_WIDTH } from '../types';

export const ZONE_EMOJI: Record<string, string> = {
  'room-medicine': '🩺',
  'room-nursing': '👩‍⚕️',
  'room-dentistry': '🦷',
  'room-pharmacy': '💊',
  'room-publichealth': '🌡️',
  'room-kwanmuang': '🏛️',
  'room-library': '📚',
  'room-auditorium': '🎤',
  'room-science': '🔬',
  'room-engineering': '⚙️',
  'room-advisor': '👩‍🏫',
  'room-dmit': '💻',
  'room-humanities': '📖',
  'room-education': '🎓',
  'room-law': '⚖️',
  'room-business': '📈',
  'room-club': '🎲',
  'room-cafe': '☕',
  'room-architecture': '📐',
  'room-agriculture': '🌾',
  'room-stadium': '🏟️',
};

const SCALE_DEFAULT = 0.45; // แผนที่ใหญ่ — ตึกกว้าง ~200px อ่านป้ายได้จริง (ซูมได้ 0.28–0.75)

const doorOutOf = (r: RoomZone) => {
  const doorTop = r.door.y <= r.y + 2;
  return { x: r.door.x, y: doorTop ? r.y - 34 : r.y + r.h + 34 };
};

/**
 * World Map ใหญ่ (สไตล์ The Sims) — แผนที่ มน. เต็มจอ ลากเลื่อนได้
 * แตะเลือกตึก → กดปุ่มเพื่อไปยืนหน้าตึกนั้น → ปิดแผนที่แล้วเดินไปไหนก็ได้จากจุดนั้น
 * (ไม่ดันเข้าไปข้างใน — ผู้เล่นเดินเอง)
 */
export const WorldMapModal: React.FC<{
  visible: boolean;
  users: AvatarUser[];
  currentUser: AvatarUser;
  placeMarker: PlaceMarker | null;
  userOnCampus: boolean;
  onClose: () => void;
  onGoTo: (roomId: string) => void;
  onWalkOutside: () => void;
}> = ({ visible, users, currentUser, placeMarker, userOnCampus, onClose, onGoTo, onWalkOutside }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scale, setScale] = useState(SCALE_DEFAULT);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);

  const clampPan = (x: number, y: number, vw: number, vh: number, z: number) => {
    const mapW = WORLD_WIDTH * z;
    const mapH = WORLD_HEIGHT * z;
    const cx = mapW <= vw ? (vw - mapW) / 2 : Math.min(0, Math.max(vw - mapW, x));
    const cy = mapH <= vh ? (vh - mapH) / 2 : Math.min(0, Math.max(vh - mapH, y));
    return { x: cx, y: cy };
  };

  // เปิดแผนที่: กล้องเริ่มกลางตำแหน่งตัวเรา
  useEffect(() => {
    if (!visible) return;
    const el = panRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    setPan(clampPan(vw / 2 - currentUser.x * scale, vh / 2 - currentUser.y * scale, vw, vh, scale));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, scale]);

  const occupantsOf = (r: RoomZone) =>
    users.filter(
      (u) => u.x > r.x + 10 && u.x < r.x + r.w - 10 && u.y > r.y + 10 && u.y < r.y + r.h - 10
    );

  const selected = ROOM_ZONES.find((r) => r.id === selectedId) || null;
  const selectedOccupants = selected ? occupantsOf(selected) : [];
  const myZone = useMemo(
    () =>
      ROOM_ZONES.find(
        (r) =>
          currentUser.x > r.x + 10 &&
          currentUser.x < r.x + r.w - 10 &&
          currentUser.y > r.y + 10 &&
          currentUser.y < r.y + r.h - 10
      ),
    [currentUser.x, currentUser.y]
  );

  if (!visible) return null;

  const mapW = WORLD_WIDTH * scale;
  const mapH = WORLD_HEIGHT * scale;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-[2100] overflow-hidden bg-[#F7F1E8]/97 backdrop-blur-md"
    >
      {/* Header (ลอยบนแผนที่) */}
      <div className="absolute left-3 right-3 top-3 z-[20] flex items-center gap-2">
        <div className="glass flex min-w-0 flex-1 items-center gap-2 rounded-[20px] px-3 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-[#FF7B33] to-[#EA580C] text-[15px] shadow-[0_6px_14px_-6px_rgba(234,88,12,0.7)]">
            🗺️
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-cute truncate text-[15px] leading-tight text-[#241C15]">โลกของ ม.นเรศวร</p>
            <p className="truncate text-[9.5px] font-semibold text-[#6E6257]">
              ลากเลื่อนดูทั่ววิทยาเขต • แตะตึกเพื่อเลือก แล้วเดินต่อจากตึกนั้นได้ทั่ว มน.
            </p>
          </div>
        </div>
        <div className="glass flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1.5">
          <button
            type="button"
            aria-label="ซอมแผนที่ออก"
            onClick={() => setScale((z) => Math.max(0.28, Math.round((z - 0.06) * 100) / 100))}
            className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[13px] font-extrabold text-[#241C15] transition hover:bg-[#EFE7DA]"
          >
            −
          </button>
          <button
            type="button"
            aria-label="ซอมแผนที่เข้า"
            onClick={() => setScale((z) => Math.min(0.75, Math.round((z + 0.06) * 100) / 100))}
            className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[13px] font-extrabold text-[#241C15] transition hover:bg-[#EFE7DA]"
          >
            +
          </button>
        </div>
        <button
          type="button"
          aria-label="ปิดแผนที่โลก"
          onClick={onClose}
          className="glass grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#6E6257] transition hover:text-[#241C15]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* แผนที่ใหญ่ (ลาก-เลื่อนได้) */}
      <div
        ref={panRef}
        onPointerDown={(e) => {
          // กดลงบนปุ่มตึก → ไม่เริ่ม drag (ไม่งั้น pointer capture จะกลืน click ของปุ่ม)
          if ((e.target as HTMLElement).closest('button')) return;
          dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (!d) return;
          const dx = e.clientX - d.sx;
          const dy = e.clientY - d.sy;
          if (Math.hypot(dx, dy) > 8) d.moved = true;
          const el = panRef.current;
          if (!el) return;
          setPan(clampPan(d.ox + dx, d.oy + dy, el.clientWidth, el.clientHeight, scale));
        }}
        onPointerUp={() => {
          const d = dragRef.current;
          setTimeout(() => {
            dragRef.current = null;
          }, 0);
          void d;
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        className="absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
      >
        <div
          style={{ width: mapW, height: mapH, transform: `translate(${pan.x}px, ${pan.y}px)` }}
          className="absolute left-0 top-0"
        >
          <CampusMapArt className="pointer-events-none h-full w-full" />

          {/* จุดตัวเรา (scene campus เท่านั้น — interior มีพิกัดคนละระบบ) */}
          {userOnCampus && (
          <span
            style={{ left: currentUser.x * scale, top: currentUser.y * scale }}
            className="pointer-events-none absolute z-[10] -translate-x-1/2 -translate-y-1/2"
          >
            <span className="block h-[14px] w-[14px] rounded-full border-[3px] border-white bg-[#EA580C] shadow-[0_2px_8px_rgba(36,28,21,0.5)]" />
          </span>
          )}

          {/* หมุดของไกด์ AI (ถ้ามี) */}
          {placeMarker && (
            <span
              style={{ left: placeMarker.x * scale, top: placeMarker.y * scale }}
              className="pointer-events-none absolute z-[10] -translate-x-1/2 -translate-y-1/2 text-[20px] drop-shadow"
            >
              📍
            </span>
          )}

          {/* Hotspots ตึกทุกหลัง */}
          {ROOM_ZONES.map((r) => {
            const occ = occupantsOf(r).length;
            const isSelected = selectedId === r.id;
            const isMine = myZone?.id === r.id;
            const isMarked = placeMarker?.roomId === r.id;
            const cx = (r.x + r.w / 2) * scale;
            const cy = (r.y + r.h / 2) * scale;
            return (
              <React.Fragment key={r.id}>
                <button
                  type="button"
                  aria-label={`${r.name} (แตะเพื่อเลือก)`}
                  onClick={() => {
                    if (dragRef.current?.moved) return;
                    setSelectedId(isSelected ? null : r.id);
                  }}
                  style={{ left: cx, top: cy }}
                  className={`absolute grid h-[38px] w-[38px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] text-[16px] transition-all duration-150 ${
                    isSelected
                      ? 'z-10 scale-125 border-[#EA580C] bg-white shadow-[0_0_0_4px_rgba(234,88,12,0.45)]'
                      : isMarked
                      ? 'z-[5] border-white bg-[#EA580C] shadow-lg'
                      : 'border-white bg-white/90 shadow-[0_4px_10px_-6px_rgba(36,28,21,0.5)] hover:scale-110 hover:bg-white'
                  }`}
                >
                  {isMarked ? '📍' : ZONE_EMOJI[r.id] ?? '🏫'}
                  {occ > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-[#22C55E] px-0.5 text-[9px] font-extrabold text-white">
                      {occ}
                    </span>
                  )}
                  {isMine && (
                    <span className="absolute -bottom-[26px] whitespace-nowrap rounded-full bg-[#16A34A] px-2 py-0.5 text-[9px] font-extrabold text-white shadow-md">
                      คุณอยู่ที่นี่
                    </span>
                  )}
                </button>
                {isSelected && (
                  <span
                    style={{ left: cx, top: cy - 34 }}
                    className="font-cute pointer-events-none absolute z-[10] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white bg-[#241C15]/92 px-3 py-1 text-[11px] text-white shadow-lg"
                  >
                    {ZONE_EMOJI[r.id] ?? '🏫'} {r.short ?? r.name}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Info Card (ตึกที่เลือก) */}
      <div className="absolute bottom-3 left-3 right-3 z-[20]">
        {selected ? (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="glass rounded-[24px] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-[#FFF1E6] text-[22px] shadow-[0_6px_14px_-8px_rgba(234,88,12,0.6)]">
                {ZONE_EMOJI[selected.id] ?? '🏫'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-cute truncate text-[15px] leading-tight text-[#241C15]">{selected.name}</p>
                <p className="truncate text-[10.5px] font-semibold text-[#6E6257]">{selected.subtitle}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold text-[#6E6257]">ข้างในตอนนี้:</span>
                  {selectedOccupants.length === 0 ? (
                    <span className="text-[10px] font-semibold text-[#A2948A]">ยังไม่มีใคร</span>
                  ) : (
                    <div className="flex items-center gap-1">
                      {selectedOccupants.slice(0, 5).map((u) => (
                        <img
                          key={u.id}
                          src={AVATAR_SPRITES[u.sprite]}
                          alt={u.name}
                          title={u.name}
                          className="h-7 w-6 rounded-full border-2 border-white bg-[#FDECD2] object-contain shadow-xs"
                        />
                      ))}
                      {selectedOccupants.length > 5 && (
                        <span className="text-[9px] font-extrabold text-[#6E6257]">
                          +{selectedOccupants.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
              {myZone?.id !== selected.id ? (
                <button
                  type="button"
                  onClick={() => onGoTo(selected.id)}
                  className="btn-primary col-span-1 rounded-2xl py-3 text-[13.5px]"
                >
                  🚪 เข้าไปข้างในตึกนี้
                </button>
              ) : (
                <div className="col-span-1 grid place-items-center rounded-2xl bg-[#E7F8EE] px-3 text-center text-[11.5px] font-extrabold text-[#15803D]">
                  ✓ คุณอยู่ในตึกนี้แล้ว
                </div>
              )}
              <button
                type="button"
                onClick={onWalkOutside}
                title="เดินเล่นนอกตึกทั่ววิทยาเขต"
                className="btn-ghost grid place-items-center rounded-2xl px-4 text-[13px]"
              >
                🚶
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="glass flex items-center gap-2.5 rounded-[24px] p-3.5">
            <MapPin className="h-5 w-5 shrink-0 text-[#EA580C]" />
            <p className="text-[11px] font-semibold leading-snug text-[#6E6257]">
              แตะ <span className="font-extrabold text-[#241C15]">วงกลมตึก</span> เพื่อเลือก → กด <span className="font-extrabold text-[#241C15]">เข้าไปข้างใน</span>
              เพื่อเทเลพอร์ตเข้าไปในตึก (มีห้องแยก + โถงกลาง) หรือกด 🚶 เพื่อเดินเล่นนอกตึก
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
