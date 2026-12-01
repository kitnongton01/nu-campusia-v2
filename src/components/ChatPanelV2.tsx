import { ChevronLeft, Lock, Send, X } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';
import { AVATAR_SPRITES } from '../data/worldData';
import { roomZoneAt } from '../data/worldData';
import { ChatEntry, ChatPerson } from '../types';

const fmtTime = (at: number) =>
  new Date(at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

const locationOf = (p: ChatPerson): string => p.locationOverride ?? roomZoneAt(p.x, p.y)?.name ?? 'โถงกลาง ม.นเรศวร';

type ChatTab = 'global' | 'room' | 'dm';

/**
 * แผงแชทของ NU Campusia (สไตล์ IG/Messenger):
 * - 🌐 ทั่วตึก   : แชทสาธารณะของโถงกลาง (channel 'global')
 * - 🚪 ห้องนี้   : แชทเฉพาะห้องที่ยืนอยู่ตอนนี้ (channel = roomId, server ระบุจากตำแหน่ง)
 * - ✉️ ส่วนตัว   : ลิสต์เพื่อนแบบ IG DM (avatar + ชื่อ + อยู่ไหน) แตะเข้าไปคุยกระซิบได้
 *   (ข้อความกระซิบเก็บเฉพาะในเครื่องนี้ — ไม่มีใน log ของ server)
 */
export const ChatPanelV2: React.FC<{
  messages: ChatEntry[];
  meId: string;
  meName: string;
  currentRoomId: string;
  currentRoomName: string;
  people: ChatPerson[];
  onClose: () => void;
  onSendChannel: (text: string) => void;
  onSendWhisper: (name: string, text: string) => void;
}> = ({
  messages,
  meId,
  meName,
  currentRoomId,
  currentRoomName,
  people,
  onClose,
  onSendChannel,
  onSendWhisper,
}) => {
  const [tab, setTab] = useState<ChatTab>('global');
  const [dmName, setDmName] = useState<string | null>(null);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  const isDmThread = tab === 'dm' && !!dmName;

  const visibleMessages: ChatEntry[] = isDmThread
    ? messages.filter(
        (m) =>
          m.whisperTo &&
          ((m.mine && m.whisperTo === dmName) || (!m.mine && m.whisperTo === meName && m.name === dmName))
      )
    : messages.filter(
        (m) => !m.whisperTo && (m.channel ?? 'global') === (tab === 'global' ? 'global' : currentRoomId)
      );

  const dmList = people
    .map((p) => {
      const last = messages
        .filter(
          (m) =>
            m.whisperTo && ((m.mine && m.whisperTo === p.name) || (!m.mine && m.name === p.name))
        )
        .at(-1);
      return { person: p, last };
    })
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));

  const peopleInRoom = people.filter((p) => roomZoneAt(p.x, p.y)?.id === currentRoomId).length;
  const dmPerson = people.find((p) => p.name === dmName) || null;

  useEffect(() => {
    setText('');
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [tab, dmName, visibleMessages.length]);

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    if (isDmThread && dmName) onSendWhisper(dmName, t);
    else onSendChannel(t);
    setText('');
  };

  const bubble = (m: ChatEntry) => {
    const mine = m.mine || m.playerId === meId || m.playerId === 'whisper-me';
    const time = fmtTime(m.at);
    const lock = m.whisperTo && !isDmThread;
    return (
      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
        {mine ? (
          <div className="fade-up max-w-[82%] text-right">
            <p className="mb-0.5 px-1 text-[9px] font-extrabold text-[#A2948A]">
              ฉัน{lock ? ` → @${m.whisperTo}` : ''} • {time}
            </p>
            <div
              className={`rounded-2xl rounded-tr-md px-3 py-1.5 shadow-[0_6px_14px_-8px_rgba(234,88,12,0.7)] ${
                lock
                  ? 'border border-[#7C3AED]/25 bg-[#F3E8FF]'
                  : 'bubble-tail-r bg-gradient-to-b from-[#FF7B33] to-[#EA580C]'
              }`}
            >
              <p className={`text-[11.5px] font-semibold leading-snug ${lock ? 'text-[#3B0764]' : 'text-white'}`}>
                {m.text}
              </p>
            </div>
          </div>
        ) : (
          <div className="fade-up max-w-[82%]">
            <p className="mb-0.5 flex items-center gap-1 px-1 text-[9px] font-extrabold text-[#A2948A]">
              {lock && <Lock className="h-2.5 w-2.5 text-[#7C3AED]" />}
              {m.name}
              {lock && <span className="text-[#7C3AED]">→ @ฉัน</span>}
              <span className="font-semibold">• {time}</span>
            </p>
            <div
              className={`rounded-2xl rounded-tl-md px-3 py-1.5 shadow-[0_4px_10px_-8px_rgba(36,28,21,0.4)] ${
                lock ? 'border border-[#7C3AED]/25 bg-[#F3E8FF]' : 'bubble-tail-l border border-[#241C15]/8 bg-white'
              }`}
            >
              <p className={`text-[11.5px] font-semibold leading-snug ${lock ? 'text-[#3B0764]' : 'text-[#241C15]'}`}>
                {m.text}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ y: 56, opacity: 0, scale: 0.97 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="glass absolute bottom-[76px] left-3 right-3 z-[1060] flex h-[50vh] max-h-[460px] flex-col overflow-hidden rounded-[24px]"
    >
      {/* Header + Tabs */}
      <div className="border-b border-[#241C15]/8 bg-white/60 px-3 pb-2 pt-2.5">
        <div className="mb-2 flex items-center gap-2">
          {isDmThread ? (
            <>
              <button
                type="button"
                aria-label="กลับรายชื่อ"
                onClick={() => setDmName(null)}
                className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[#6E6257] transition hover:bg-[#EFE7DA]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex h-9 w-9 items-end justify-center overflow-hidden rounded-full border-2 border-white bg-[#FDECD2] shadow-[0_4px_10px_-6px_rgba(36,28,21,0.45)]">
                <img
                  src={AVATAR_SPRITES[dmPerson?.sprite ?? 'boy_uniform']}
                  alt=""
                  className="mt-1 h-8 w-7 object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-cute truncate text-[13px] text-[#241C15]">{dmName}</p>
                <p className="truncate text-[9.5px] font-bold text-[#16A34A]">
                  อยู่ที่: {dmPerson ? locationOf(dmPerson) : '—'}
                </p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-[#F3E8FF] px-2 py-1 text-[9px] font-extrabold text-[#6B21A8]">
                <Lock className="h-2.5 w-2.5" />
                กระซิบส่วนตัว
              </span>
            </>
          ) : (
            <>
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-[#FF7B33] to-[#EA580C] text-[13px] text-white shadow-[0_4px_10px_-4px_rgba(234,88,12,0.7)]">
                💬
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-cute text-[13px] text-[#241C15]">แชท NU Campusia</p>
                <p className="truncate text-[9.5px] font-semibold text-[#A2948A]">
                  คุณอยู่ที่: {currentRoomName}
                </p>
              </div>
              <button
                type="button"
                aria-label="ปิดแชท"
                onClick={onClose}
                className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[#6E6257] transition hover:bg-[#EFE7DA] hover:text-[#241C15]"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {!isDmThread && (
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F6F1E9] p-1">
            {(
              [
                ['global', '🌐 ทั่วตึก'],
                ['room', '🚪 ห้องนี้'],
                ['dm', '✉️ ส่วนตัว'],
              ] as [ChatTab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setDmName(null);
                }}
                className={`rounded-xl py-1.5 text-[10.5px] font-extrabold transition-all duration-150 ${
                  tab === t ? 'bg-white text-[#EA580C] shadow-sm' : 'text-[#6E6257] hover:bg-white/60'
                }`}
              >
                {label}
                {t === 'room' && ` (${peopleInRoom})`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div ref={listRef} className="flex-1 space-y-1.5 overflow-y-auto px-3 py-2.5">
        {/* ลิสต์เพื่อนแบบ IG DM list */}
        {tab === 'dm' && !isDmThread && (
          <>
            <p className="px-1 pb-1 text-[10px] font-extrabold text-[#6E6257]">
              คุยกระซิบส่วนตัว — กดเพื่อนเพื่อเปิดบทสนทนา
            </p>
            {dmList.map(({ person: p, last }) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setDmName(p.name)}
                className="flex w-full items-center gap-2.5 rounded-2xl border border-transparent bg-white/70 p-2 text-left shadow-[0_4px_10px_-8px_rgba(36,28,21,0.35)] transition hover:border-[#EA580C]/30 hover:bg-white"
              >
                <div className="flex h-11 w-11 shrink-0 items-end justify-center overflow-hidden rounded-full border-2 border-white bg-[#FDECD2] shadow-[0_4px_10px_-6px_rgba(36,28,21,0.4)]">
                  <img src={AVATAR_SPRITES[p.sprite]} alt="" className="mt-1.5 h-9 w-7 object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="font-cute truncate text-[13px] text-[#241C15]">{p.name}</p>
                    {p.isNpc && (
                      <span className="shrink-0 rounded-full bg-[#E3F3FD] px-1.5 py-0.5 text-[8px] font-extrabold text-[#0369A1]">
                        NPC
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[10px] font-bold text-[#16A34A]">
                    📍 {locationOf(p)}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-[#A2948A]">
                    {last ? `${last.mine ? 'ฉัน: ' : ''}${last.text}` : 'แตะเพื่อเริ่มคุย…'}
                  </p>
                </div>
              </button>
            ))}
          </>
        )}

        {/* ข้อความ (แชทช่องทาง หรือ DM thread) */}
        {!(tab === 'dm' && !isDmThread) &&
          (visibleMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
              <span className="text-2xl">{isDmThread ? '👋' : tab === 'room' ? '🚪' : '🕊️'}</span>
              <p className="text-[11px] font-bold text-[#6E6257]">
                {isDmThread
                  ? `เริ่มบทสนทนากับ ${dmName} ได้เลย!`
                  : tab === 'room'
                  ? 'ยังไม่มีข้อความในห้องนี้'
                  : 'ยังไม่มีข้อความทั่วตึก'}
              </p>
              <p className="text-[10px] font-semibold text-[#A2948A]">
                {isDmThread ? 'ข้อความเห็นเฉพาะคุณกับเขาเท่านั้น 🔒' : 'พิมพ์ด้านล่างได้เลย!'}
              </p>
            </div>
          ) : (
            visibleMessages.map(bubble)
          ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 border-t border-[#241C15]/8 bg-white/70 px-3 py-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={
            isDmThread
              ? `ข้อความถึง ${dmName}…`
              : 'ข้อความถึงโถง… (@ชื่อ = กระซิบ)'
          }
          className="field min-w-0 flex-1 px-3.5 py-2 text-[12px]"
        />
        <button
          type="button"
          aria-label={isDmThread ? 'ส่งกระซิบ' : 'ส่งข้อความ'}
          onClick={submit}
          className="btn-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};
