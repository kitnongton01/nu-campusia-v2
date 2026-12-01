import { EyeOff, FileUp, User, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import {
  AVATAR_SPRITES,
  CAMPUS_MOODLES,
  CHARACTER_TRAITS,
  ROOM_ZONES,
  SPRITE_OPTIONS,
} from '../data/worldData';
import { gameFeel } from '../services/gameFeel';
import type { SyncMode } from '../services/realtime';
import { AdvisorStatus, MoodleId, SpriteKey, StickyNote, StudyRoomItem } from '../types';

const Sheet: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-sm">
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 430, damping: 27 }}
      className="max-h-[86vh] w-full max-w-[380px] overflow-y-auto rounded-[28px] border-[2.5px] border-white bg-white/97 p-5 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.55)]"
    >
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="font-cute text-[14px] text-[#241C15]">{title}</h3>
        <button
          type="button"
          aria-label="ปิดหน้าต่าง"
          onClick={onClose}
          className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[#6E6257] transition hover:bg-[#EFE7DA] hover:text-[#241C15]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </motion.div>
  </div>
);

interface DialogueNode {
  line: string;
  choices: { label: string; next?: string; placeIdx?: number }[];
}

// แจ้งว่าเคยคุยกับไกด์แล้วใน session นี้ (เปิดครั้งต่อไปข้ามแนะนำตัวไปเมนูเลย)
let guideMet = false;

// โซนยอดฮิตของเมนู (index → roomId ใน ROOM_ZONES)
const PLACE_IDS = ['room-advisor', 'room-library', 'room-club', 'room-cafe'];

const NPC_DIALOGUE_GRAPH: Record<string, DialogueNode> = {
  intro: {
    line: 'สวัสดีนิสิต มน.! ✨ ผมคือ "น้องนเรศวร" — ไกด์ AI ประจำวิทยาเขตที่คอยแนะนำที่ต่างๆ ทั่ว มน. ถ้าอยากไปที่ไหน บอกผมได้เลยครับ ผมจะปักหมุด 📍 บนแผนที่ให้ แล้วคุณเดินไปเองได้สบายๆ!',
    choices: [{ label: '▶  จ้ะ ขอดูเมนูนำทางเลย!', next: 'menu' }],
  },
  menu: {
    line: 'วิทยาเขตเรามีครบทุกคณะ + ตึกสำคัญ 21 จุดเลยนะ ยอดฮิตมี 4 ที่นี้ครับ เลือกเลย ผมจะปักหมุด 📍 หน้าประตูให้ (พิมพ์ชื่อคณะอื่นก็หาให้ได้นะ เช่น "แพทย์" "วิศว")',
    choices: [
      { label: '👩‍🏫 ห้องพัก อ.สมชาย (คำปรึกษา)', placeIdx: 0 },
      { label: '📚 หอสมุด & ห้องติว PDF', placeIdx: 1 },
      { label: '🎲 ห้องชมรม & บอร์ดเกม', placeIdx: 2 },
      { label: '☕ โรงอาหารกลาง & คาเฟ่นิสิต', placeIdx: 3 },
    ],
  },
  place_0: {
    line: '',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  place_1: {
    line: 'หอสมุดกาญจนาภิเษก อยู่ฝั่งตะวันออกเหนือของลานกลางครับ 📍 ปักหมุดหน้าประตูแล้ว! พี่ต้นกำลังเปิดชีทสรุป Midterm อยู่พอดีเลย',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  place_2: {
    line: 'ห้องชมรม & บอร์ดเกม อยู่ใต้ลานกลางฝั่งซ้ายครับ 📍 ปักหมุดแล้ว! มิ้นท์กำลังหาเพื่อนต่างคณะมาเล่นเกม อีก 2 ที่เต็มพอดี',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  place_3: {
    line: 'โรงอาหารกลาง & คาเฟ่นิสิต อยู่ใต้ลานกลางฝั่งขวาครับ 📍 ปักหมุดแล้ว! พลอยนั่งจิบกาแฟคลายเครียดอยู่ เหมาะจะแวะไปนั่งชิลๆ มากครับ',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  place_generic: {
    line: 'ปักหมุด 📍 หน้าประตูให้แล้วครับ! เดินตามหมุดบนแผนที่ไปได้เลย — ถึงแล้วลองส่องผ่านหน้าต่างของตึกก่อนเข้าก็ได้นะ',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  sticky_done: {
    line: 'เรียก MCP Tool [post_sticky_note] แล้วครับ! แปะโพสต์อิทหน้าห้อง อ.สมชาย ไว้ให้แล้ว อาจารย์จะเห็นเมื่อกลับมาเปิดประตูครับ 📌',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
  fallback: {
    line: 'ผมปักหมุดได้ทั่ววิทยาเขตเลยครับ! ลองพิมพ์ชื่อคณะ เช่น "แพทย์" "พยาบาล" "ทันตะ" "เภสัช" "วิทย์" "วิศว" "สื่อ" "สถาปัตย์" "เกษตร" "มนุษย์" "ศึกษา" "กฎหมาย" "บริหาร" "ขวัญเมือง" "หอประชุม" "สนามกีฬา" หรือ "ฝากถาม..." ก็ได้นะครับ!',
    choices: [{ label: '↩  กลับเมนูนำทาง', next: 'menu' }],
  },
};

export const NpcGuideModalV2: React.FC<{
  visible: boolean;
  advisorStatus: AdvisorStatus;
  stickyCount: number;
  onMarkPlace: (roomId: string) => void;
  onQuickSticky: (text: string) => void;
  onClose: () => void;
}> = ({ visible, advisorStatus, stickyCount, onMarkPlace, onQuickSticky, onClose }) => {
  const [nodeId, setNodeId] = useState<string>(guideMet ? 'menu' : 'intro');
  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [query, setQuery] = useState('');

  const statusThai =
    advisorStatus === 'available'
      ? '🟢 ว่างพร้อมคุย'
      : advisorStatus === 'break'
      ? '🟡 พักเบรก'
      : '🔴 ติดสอน';

  const currentNode = NPC_DIALOGUE_GRAPH[nodeId] || NPC_DIALOGUE_GRAPH.intro;
  // เส้นบทของห้องอาจารย์ สลับสถานะเรียลไทม์ให้ตรงกับ MCP
  const fullLine =
    nodeId === 'place_0'
      ? `ห้องพัก อ.สมชาย อยู่โซนซ้ายบนของโถงครับ 📍 ปักหมุดหน้าประตูแล้ว! สถานะตอนนี้: ${statusThai} • โพสต์อิท ${stickyCount} ใบ — ก่อนเข้าไป ลองส่องผ่านหน้าต่างสีฟ้าดูก่อนได้นะครับ`
      : currentNode.line;

  // เปิดใหม่ทุกครั้ง: เคยแนะนำตัวแล้วเริ่มที่เมนู ยังไม่เคยเริ่มที่แนะนำตัว
  useEffect(() => {
    if (visible) setNodeId(guideMet ? 'menu' : 'intro');
  }, [visible]);

  // เอฟเฟกต์พิมพ์ทีละตัวแบบเกม
  useEffect(() => {
    if (!visible) return;
    let idx = 0;
    setTypedText('');
    setTypingDone(false);
    const t = setInterval(() => {
      idx += 2;
      setTypedText(fullLine.slice(0, idx));
      if (idx >= fullLine.length) {
        clearInterval(t);
        setTypingDone(true);
      }
    }, 20);
    return () => clearInterval(t);
  }, [visible, fullLine]);

  if (!visible) return null;

  const skipTyping = () => {
    if (!typingDone) {
      setTypedText(fullLine);
      setTypingDone(true);
    }
  };

  const handleChoice = (c: { label: string; next?: string; placeIdx?: number }) => {
    gameFeel.playTier('small');
    guideMet = true;
    if (c.placeIdx !== undefined) {
      const roomId = PLACE_IDS[c.placeIdx];
      onMarkPlace(roomId);
      setNodeId(`place_${c.placeIdx}`);
      return;
    }
    if (c.next) setNodeId(c.next);
  };

  // คีย์เวิร์ดชื่อคณะ/ตึกทั่ววิทยาเขต → ปักหมุด (เรียงตามลำดับการจับคู่)
  const GO_KEYWORDS: [RegExp, string, string][] = [
    [/อาจารย์|สมชาย|ปรึกษา/, 'room-advisor', 'place_0'],
    [/ติว|pdf|หอสมุด|สมุด/, 'room-library', 'place_1'],
    [/ชมรม|เกม|บอร์ด/, 'room-club', 'place_2'],
    [/กาแฟ|คาเฟ่|พัก|โรงอาหาร|ข้าว/, 'room-cafe', 'place_3'],
    [/แพทย์|หมอ|โรงพยาบาล|รพ/, 'room-medicine', ''],
    [/พยาบาล/, 'room-nursing', ''],
    [/ทันตะ|ฟัน|ทันตแพทย์/, 'room-dentistry', ''],
    [/เภสัช|หมอยา/, 'room-pharmacy', ''],
    [/สาธารณสุข/, 'room-publichealth', ''],
    [/วิทย์|วิทยาศาสตร์/, 'room-science', ''],
    [/วิศว/, 'room-engineering', ''],
    [/สื่อ|ดิจิทัล|ict/, 'room-dmit', ''],
    [/สถาปัตย์/, 'room-architecture', ''],
    [/เกษตร/, 'room-agriculture', ''],
    [/มนุษย์|มนุษยศาสตร์|จิตวิทยา/, 'room-humanities', ''],
    [/ศึกษาศาสตร์|ครู/, 'room-education', ''],
    [/กฎหมาย|นิติ/, 'room-law', ''],
    [/บริหาร|mba|โลจิสติกส์/, 'room-business', ''],
    [/ขวัญเมือง|สำนักงาน|กองกิจ/, 'room-kwanmuang', ''],
    [/หอประชุม|จักรพรรดิ์|อีเวนต์/, 'room-auditorium', ''],
    [/สนาม|กีฬา|วิ่ง/, 'room-stadium', ''],
  ];

  const handleAsk = () => {
    const q = query.trim();
    if (!q) return;
    gameFeel.playTier('medium');
    guideMet = true;
    if (q.includes('ฝาก')) {
      onQuickSticky(q);
      setNodeId('sticky_done');
    } else {
      const hit = GO_KEYWORDS.find(([re]) => re.test(q));
      if (hit) {
        onMarkPlace(hit[1]);
        setNodeId(hit[2] || 'place_generic');
      } else {
        setNodeId('fallback');
      }
    }
    setQuery('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-[2000] flex flex-col overflow-hidden bg-[#120E0A]/78 backdrop-blur-[3px]"
    >
      {/* ฉาก: หน้า NPC ด้านซ้าย (แตะเพื่อข้ามการพิมพ์) */}
      <button
        type="button"
        aria-label="ข้ามการพิมพ์"
        onClick={skipTyping}
        className="relative flex flex-1 cursor-default items-end justify-start pl-5"
      >
        <div className="pointer-events-none absolute left-8 top-1/2 h-60 w-60 -translate-y-1/2 rounded-full bg-[#F59E0B]/20 blur-3xl" />
        <motion.img
          initial={{ x: -70, opacity: 0, scale: 0.9 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.08 }}
          src={AVATAR_SPRITES['boy_uniform']}
          alt="น้องนเรศวร"
          draggable={false}
          className="animate-breathe relative h-[210px] w-auto object-contain drop-shadow-[0_18px_34px_rgba(0,0,0,0.6)]"
        />
        <div className="animate-float-slow absolute right-5 top-6 max-w-[46%] rounded-2xl border border-[#FFF1E6]/25 bg-[#1C1712]/90 px-3 py-2 text-right shadow-lg">
          <p className="font-cute text-[10.5px] text-[#FDE68A]">วันนี้อยากไปโซนไหนดี?</p>
          <p className="text-[9px] font-semibold text-[#A2948A]">ผมปักหมุดให้เองครับ 📍</p>
        </div>
      </button>

      {/* กล่องบทสนทนาแบบเกม (อยู่ข้างล่าง) */}
      <motion.div
        initial={{ y: 110 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26, delay: 0.05 }}
        onClick={skipTyping}
        className="relative m-3 mt-0 cursor-default rounded-[22px] border-[2.5px] border-[#FFF1E6]/80 bg-[#1C1712]/96 p-4 pt-5 shadow-[0_-10px_44px_rgba(0,0,0,0.5)]"
      >
        {/* ป้ายชื่อ NPC */}
        <div className="absolute -top-4 left-4 flex items-center gap-1.5 rounded-full border border-[#F59E0B]/60 bg-[#2A2118] px-3 py-1.5 shadow-lg">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0284C7] text-[10px] text-white">🤖</span>
          <span className="font-cute text-[11.5px] text-[#FDE68A]">น้องนเรศวร</span>
          <span className="text-[9px] font-bold text-[#A2948A]">ไกด์ AI • NU MCP Server</span>
        </div>

        {/* ปิดบทสนทนา */}
        <button
          type="button"
          aria-label="ปิดบทสนทนา"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute -top-4 right-4 grid h-8 w-8 place-items-center rounded-full border border-[#FFF1E6]/40 bg-[#2A2118] text-[#F7F1E8] shadow-lg transition hover:border-[#F59E0B] hover:text-[#FDE68A]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-cute min-h-[60px] text-[13px] font-medium leading-relaxed text-[#F7F1E8]">
          {typedText}
          {!typingDone && <span className="animate-pulse text-[#F59E0B]">▌</span>}
        </p>

        {typingDone && (
          <div className="fade-up mt-2.5 grid grid-cols-1 gap-1.5">
            {currentNode.choices.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleChoice(c);
                }}
                className="flex items-center justify-between rounded-xl border border-[#FFF1E6]/25 bg-[#FFF1E6]/8 px-3 py-2 text-left text-[11px] font-bold text-[#F7F1E8] transition-all duration-150 hover:border-[#F59E0B] hover:bg-[#FFF1E6]/16"
              >
                <span>{c.label}</span>
                <span className="text-[#F59E0B]">▸</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-2.5 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            placeholder='ถามได้เลย เช่น "อาจารย์", "ฝากถาม…"'
            className="field flex-1 text-[11.5px]"
          />
          <button
            type="button"
            onClick={handleAsk}
            className="btn-primary shrink-0 rounded-full px-4 py-2 text-xs font-extrabold"
          >
            ส่ง
          </button>
        </div>

        {typingDone && (
          <span className="pointer-events-none absolute bottom-2 right-4 animate-bounce text-[10px] text-[#F59E0B]">
            ▼
          </span>
        )}
      </motion.div>
    </motion.div>
  );
};

export const ProfileEditModalV2: React.FC<{
  visible: boolean;
  sprite: SpriteKey;
  traits: string[];
  moodle: MoodleId;
  onSave: (sprite: SpriteKey, traits: string[], moodle: MoodleId) => void;
  onClose: () => void;
}> = ({ visible, sprite, traits, moodle, onSave, onClose }) => {
  const [dSprite, setDSprite] = useState<SpriteKey>(sprite);
  const [dTraits, setDTraits] = useState<string[]>(traits);
  const [dMoodle, setDMoodle] = useState<MoodleId>(moodle);
  if (!visible) return null;

  return (
    <Sheet title="แต่งตัวอวตาร, Character Traits & อารมณ์" onClose={onClose}>
      <p className="mb-1.5 text-xs font-bold text-[#241C15]">ชุดอวตาร 2.5D</p>
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {SPRITE_OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setDSprite(o.key)}
            className={`flex flex-col items-center rounded-2xl border p-1.5 transition-all duration-150 ${
              dSprite === o.key
                ? 'border-[#EA580C] bg-[#FFF1E6] shadow-[0_6px_14px_-8px_rgba(234,88,12,0.6)]'
                : 'border-[#241C15]/10 bg-[#F6F1E9] hover:border-[#EA580C]/40'
            }`}
          >
            <img src={AVATAR_SPRITES[o.key]} alt={o.label} className="h-14 w-11 object-contain" />
            <span className="mt-1 text-[10px] font-bold">{o.label}</span>
          </button>
        ))}
      </div>

      <p className="mb-1.5 text-xs font-bold text-[#241C15]">Character Traits (สูงสุด 3)</p>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {CHARACTER_TRAITS.map((t) => {
          const active = dTraits.includes(t.label);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setDTraits((p) =>
                  p.includes(t.label)
                    ? p.length > 1
                      ? p.filter((x) => x !== t.label)
                      : p
                    : p.length >= 3
                    ? [...p.slice(1), t.label]
                    : [...p, t.label]
                )
              }
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all duration-150 ${
                active
                  ? 'bg-[#241C15] text-white shadow-[0_4px_10px_-4px_rgba(36,28,21,0.5)]'
                  : 'bg-[#F6F1E9] text-[#5C5048] hover:bg-[#EFE7DA]'
              }`}
            >
              {t.emoji} {t.label}
            </button>
          );
        })}
      </div>

      <p className="mb-1.5 text-xs font-bold text-[#241C15]">Campus Moodle (สถานะอารมณ์)</p>
      <div className="mb-4 grid grid-cols-2 gap-1.5">
        {CAMPUS_MOODLES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setDMoodle(m.id)}
            style={
              dMoodle === m.id
                ? { backgroundColor: m.bg, color: m.color, borderColor: m.color }
                : undefined
            }
            className={`rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-bold transition-all duration-150 ${
              dMoodle === m.id ? '' : 'border-transparent bg-[#F6F1E9] text-[#5C5048] hover:bg-[#EFE7DA]'
            }`}
          >
            {m.emoji} {m.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          onSave(dSprite, dTraits, dMoodle);
          onClose();
        }}
        className="btn-primary w-full rounded-2xl py-2.5 text-xs font-extrabold"
      >
        บันทึกการเปลี่ยนแปลง
      </button>
    </Sheet>
  );
};

export const AdvisorDoorModalV2: React.FC<{
  visible: boolean;
  status: AdvisorStatus;
  notes: StickyNote[];
  canModerate: boolean;
  onChangeStatus: (s: AdvisorStatus) => void;
  onAddNote: (text: string, anon: boolean) => void;
  onClose: () => void;
}> = ({ visible, status, notes, canModerate, onChangeStatus, onAddNote, onClose }) => {
  const [text, setText] = useState('');
  const [anon, setAnon] = useState(true);
  if (!visible) return null;

  return (
    <Sheet title="📌 หน้าห้อง อ.สมชาย & โพสต์อิทคำถาม" onClose={onClose}>
      {/* เฉพาะอาจารย์เท่านั้นที่เปลี่ยนสถานะห้องตัวเองได้ (อื่นดูสถานะได้อย่างเดียว) */}
      {canModerate ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ['available', '🟢 ว่างคุยได้'],
              ['break', '🟡 พักเบรก'],
              ['busy', '🔴 ติดสอน'],
            ] as [AdvisorStatus, string][]
          ).map(([s, label]) => (
            <button
              key={s}
              type="button"
              onClick={() => onChangeStatus(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-150 ${
                status === s
                  ? 'border border-[#EA580C] bg-[#FFF1E6] text-[#EA580C]'
                  : 'bg-[#F6F1E9] text-[#5C5048] hover:bg-[#EFE7DA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-3 rounded-2xl bg-[#F6F1E9] px-3.5 py-2.5 text-[11px] font-bold text-[#6E6257]">
          สถานะปัจจุบัน:{' '}
          {status === 'available' ? '🟢 ว่างคุยได้' : status === 'break' ? '🟡 พักเบรก' : '🔴 ติดสอน'}
          <span className="ml-1 font-semibold text-[#A2948A]">(เฉพาะอาจารย์เปลี่ยนได้)</span>
        </div>
      )}

      <div className="mb-3 max-h-[180px] space-y-2 overflow-y-auto pr-1">
        {notes.map((n) => (
          <div key={n.id} className="fade-up rounded-xl border-l-4 border-[#F59E0B] bg-[#FEF9C3] p-2.5 shadow-[0_4px_10px_-8px_rgba(180,83,9,0.6)]">
            <div className="text-[10px] font-bold text-[#92400E]">
              {n.author} • {n.time}
            </div>
            <div className="text-xs font-medium text-[#241C15]">{n.text}</div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setAnon((v) => !v)}
        className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#EA580C] transition hover:text-[#C2410C]"
      >
        {anon ? <EyeOff className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
        {anon ? 'โหมดหน้ากาก: ไม่ระบุตัวตน' : 'แสดงชื่อจริง'}
      </button>
      <div className="flex gap-1.5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ฝากคำถามถึงอาจารย์..."
          className="field flex-1"
        />
        <button
          type="button"
          onClick={() => {
            if (!text.trim()) return;
            onAddNote(text.trim(), anon);
            setText('');
          }}
          className="btn-primary shrink-0 rounded-full px-4 py-2 text-xs font-extrabold"
        >
          แปะ
        </button>
      </div>
    </Sheet>
  );
};

export const PdfStudyModalV2: React.FC<{
  visible: boolean;
  rooms: StudyRoomItem[];
  pdfState: { pdfTitle: string; page: number; presenter: string };
  onSyncPdf: (pdfTitle: string, page: number) => void;
  onCreateRoom: (name: string, pdfTitle?: string, pdfObjectUrl?: string) => void;
  onClose: () => void;
}> = ({ visible, rooms, pdfState, onSyncPdf, onCreateRoom, onClose }) => {
  const [viewing, setViewing] = useState<StudyRoomItem | null>(null);
  const [name, setName] = useState('');
  const [fileUrl, setFileUrl] = useState<string | undefined>();
  const [fileName, setFileName] = useState<string | undefined>();
  if (!visible) return null;

  return (
    <Sheet title="📚 ห้องติวข้อสอบ PDF (Follow-Me)" onClose={onClose}>
      {viewing ? (
        <div className="fade-up rounded-2xl bg-[#F6F1E9] p-3">
          <p className="mb-2 truncate text-xs font-bold text-[#241C15]">📄 {viewing.pdfTitle}</p>
          {viewing.pdfObjectUrl ? (
            <iframe
              src={viewing.pdfObjectUrl}
              title="PDF"
              className="h-[250px] w-full rounded-xl border bg-white"
            />
          ) : (
            <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border bg-white p-4 text-center">
              <p className="text-xs font-extrabold text-[#EA580C]">
                หน้า {pdfState.page} / 5 (ซิงก์สด: {pdfState.presenter})
              </p>
              <p className="mt-1 text-xs font-semibold text-[#241C15]">
                สรุปแนวข้อสอบ Midterm ม.นเรศวร หน้า {pdfState.page}
              </p>
              <div className="mt-3 flex w-full gap-2">
                <button
                  type="button"
                  onClick={() => onSyncPdf(pdfState.pdfTitle, Math.max(1, pdfState.page - 1))}
                  className="btn-ghost flex-1 rounded-xl py-1.5 text-xs font-bold"
                >
                  ◀ ก่อน
                </button>
                <button
                  type="button"
                  onClick={() => onSyncPdf(pdfState.pdfTitle, Math.min(5, pdfState.page + 1))}
                  className="btn-primary flex-1 rounded-xl py-1.5 text-xs font-bold"
                >
                  ถัดไป ▶
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setViewing(null)}
            className="mt-2 w-full text-center text-xs font-bold text-[#EA580C] transition hover:text-[#C2410C]"
          >
            ← กลับ
          </button>
        </div>
      ) : (
        <>
          <div className="mb-3 space-y-2">
            {rooms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setViewing(r)}
                className="flex w-full items-center justify-between rounded-2xl border border-[#241C15]/8 bg-[#F6F1E9] p-3 text-left transition-all duration-150 hover:border-[#EA580C]/40 hover:bg-white"
              >
                <div>
                  <p className="text-xs font-bold text-[#241C15]">{r.name}</p>
                  <p className="text-[10px] font-semibold text-[#6E6257]">
                    {r.host} • {r.onlineCount} คน
                  </p>
                </div>
                <span className="rounded-full bg-[#FFF1E6] px-2.5 py-1 text-[10px] font-extrabold text-[#EA580C]">
                  เปิด ▶
                </span>
              </button>
            ))}
          </div>
          <label className="mb-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#EA580C]/50 bg-[#FFF1E6]/60 py-2.5 text-xs font-bold text-[#EA580C] transition hover:bg-[#FFF1E6]">
            <FileUp className="h-4 w-4" />
            {fileName || 'อัปโหลดไฟล์ PDF จริงจากเครื่อง (.pdf)'}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileUrl(URL.createObjectURL(f));
                setFileName(f.name);
                if (!name) setName(f.name.replace(/\.pdf$/i, ''));
              }}
            />
          </label>
          <div className="flex gap-1.5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ชื่อห้องติว..."
              className="field flex-1"
            />
            <button
              type="button"
              onClick={() => {
                if (!name.trim()) return;
                onCreateRoom(name.trim(), fileName || `${name.trim()}.pdf`, fileUrl);
                setName('');
                setFileName(undefined);
                setFileUrl(undefined);
              }}
              className="btn-primary shrink-0 rounded-full px-4 py-2 text-xs font-extrabold"
            >
              สร้าง
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
};

export const InviteModalV2: React.FC<{
  visible: boolean;
  syncMode: SyncMode;
  liveCount: number;
  onClose: () => void;
}> = ({ visible, syncMode, liveCount, onClose }) => {
  if (!visible) return null;
  return (
    <Sheet title="🏆 เชิญกรรมการเข้าเล่นสด (Multiplayer)" onClose={onClose}>
      <div className="rounded-2xl bg-[#E7F8EE] p-3 text-xs font-bold text-[#15803D]">
        {syncMode === 'ws-live'
          ? '🟢 WebSocket Multiplayer Live'
          : syncMode === 'tab-sync'
          ? '🟡 ซิงก์ข้ามแท็บ (โหมดเดโมเครื่องเดียว)'
          : '🔴 ออฟไลน์ — รอเชื่อมต่อ'}
        • ออนไลน์ {liveCount} คน
      </div>
      <div className="my-4 flex justify-center rounded-[22px] border border-[#241C15]/8 bg-white p-4 shadow-[0_10px_26px_-14px_rgba(36,28,21,0.35)]">
        {/* QR สร้างในเครื่อง (qrcode.react) — ไม่พึ่งบริการภายนอก ใช้ได้แม้ Wi-Fi งานล่ม */}
        <QRCodeSVG value={window.location.href} size={152} level="M" fgColor="#241C15" bgColor="#FFFFFF" />
      </div>
      <button
        type="button"
        onClick={() => {
          window.open(window.location.href, '_blank', 'width=430,height=860');
          onClose();
        }}
        className="btn-primary w-full rounded-2xl py-2.5 text-xs font-extrabold"
      >
        ➕ เปิดจอผู้เล่นคนที่ 2 ทดสอบเดินส่องหน้าต่าง & Proximity สดๆ
      </button>
    </Sheet>
  );
};
