import { GameInviteInfo, GameType } from '../services/realtime';
import {
  DuelState,
  ChessState,
  UnoState,
  UnoColor,
  unoCanPlay,
  unoLabel,
  colorThai,
  legalMoves,
  PIECE_THAI,
  duelRankLabel,
} from '../services/games';
import React, { useState } from 'react';
import { Users, X } from 'lucide-react';

const GAME_META: Record<GameType, { label: string; emoji: string }> = {
  uno: { label: 'UNO', emoji: '🃏' },
  chess: { label: 'หมากรุกไทย', emoji: '♟️' },
  duel: { label: 'ไพ่ต่อตี้', emoji: '🂡' },
};

const UNO_HEX: Record<UnoColor, string> = {
  red: '#EF4444',
  yellow: '#FACC15',
  green: '#22C55E',
  blue: '#3B82F6',
};

export interface GameActiveInfo {
  gameId: string;
  gameType: GameType;
  myRole: 'host' | 'guest';
  opponentName: string;
  state: unknown;
  peerLeft: boolean;
  isBot?: boolean;
}

export const GamePanel: React.FC<{
  visible: boolean;
  invites: GameInviteInfo[];
  meId: string;
  meName: string;
  active: GameActiveInfo | null;
  onCreate: (t: GameType) => void;
  onPlayBot: (t: GameType) => void;
  onJoin: (gameId: string) => void;
  onCancel: (gameId: string) => void;
  onAction: (a: unknown) => void;
  onLeave: () => void;
  onClose: () => void;
}> = ({ visible, meId, meName, invites, active, onCreate, onPlayBot, onJoin, onCancel, onAction, onLeave, onClose }) => {
  const [wildPick, setWildPick] = useState<number | null>(null); // cardIdx รอเลือกสี
  const [chessSel, setChessSel] = useState<{ r: number; c: number } | null>(null);

  if (!visible) return null;

  /* ——— Lobby ——— */
  if (!active) {
    return (
      <div className="sheet-enter fixed inset-0 z-[2100] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-sm">
        <div className="max-h-[86vh] w-full max-w-[380px] overflow-y-auto rounded-[28px] border-[2.5px] border-white bg-white/97 p-5 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.55)]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-cute text-[14px] text-[#241C15]">🎲 โต๊ะบอร์ดเกม</h3>
            <button
              type="button"
              aria-label="ปิดโต๊ะเกม"
              onClick={onClose}
              className="grid h-7 w-7 place-items-center rounded-full bg-[#F6F1E9] text-[#6E6257] transition hover:bg-[#EFE7DA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-2.5 text-[11px] font-semibold text-[#6E6257]">
            สร้างโต๊ะแล้วชวนเพื่อน (แท็บอื่น/จออื่น) มาเล่นด้วยกันแบบเรียลไทม์
          </p>
          <div className="grid grid-cols-1 gap-2">
            {(['uno', 'chess', 'duel'] as GameType[]).map((t) => (
              <div
                key={t}
                className="flex items-center justify-between rounded-2xl border border-[#241C15]/8 bg-[#F6F1E9] px-3.5 py-2.5"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-[20px]">{GAME_META[t].emoji}</span>
                  <span className="text-[12.5px] font-extrabold text-[#241C15]">{GAME_META[t].label}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPlayBot(t)}
                    className="rounded-full bg-[#E0F2FE] px-2.5 py-1 text-[9.5px] font-extrabold text-[#0369A1] transition hover:bg-[#BAE6FD]"
                  >
                    🤖 เล่นกับบอท
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreate(t)}
                    className="rounded-full bg-[#FFF1E6] px-2.5 py-1 text-[9.5px] font-extrabold text-[#EA580C] transition hover:bg-[#FDBA74]/50"
                  >
                    เปิดโต๊ะ +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="mb-1.5 mt-4 flex items-center gap-1.5 text-[11px] font-extrabold text-[#6E6257]">
            <Users className="h-3.5 w-3.5" /> โต๊ะที่รอเพื่อน ({invites.length})
          </p>
          {invites.length === 0 ? (
            <p className="rounded-xl bg-[#F6F1E9] px-3 py-2.5 text-[10.5px] font-semibold text-[#A2948A]">
              ยังไม่มีโต๊ะเปิด — เป็นเจ้าภาพเลย!
            </p>
          ) : (
            <div className="space-y-1.5">
              {invites.map((inv) => (
                <div key={inv.gameId} className="flex items-center justify-between rounded-xl border border-[#241C15]/8 bg-white px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-extrabold text-[#241C15]">
                      {GAME_META[inv.gameType]?.emoji} {GAME_META[inv.gameType]?.label}
                    </p>
                    <p className="truncate text-[9.5px] font-semibold text-[#A2948A]">โดย {inv.hostName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (inv.hostName === meName ? onCancel(inv.gameId) : onJoin(inv.gameId))}
                    className={`rounded-full px-3 py-1.5 text-[10.5px] font-extrabold ${
                      inv.hostName === meName ? 'btn-ghost' : 'btn-primary'
                    }`}
                  >
                    {inv.hostName === meName ? 'ยกเลิกโต๊ะ' : 'ท้าชิง!'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const leave = (
    <button
      type="button"
      onClick={onLeave}
      className="btn-ghost rounded-full px-3 py-1.5 text-[10.5px] font-extrabold"
    >
      ออกจากเกม
    </button>
  );

  /* ============ UNO ============ */
  if (active.gameType === 'uno') {
    const s = active.state as UnoState | null;
    const myIdx: 0 | 1 = active.myRole === 'host' ? 0 : 1;
    const myTurn = !!s && s.current === myIdx && !s.finished;
    return (
      <div className="sheet-enter fixed inset-0 z-[2100] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-sm">
        <div className="max-h-[92vh] w-full max-w-[400px] overflow-y-auto rounded-[28px] border-[2.5px] border-white bg-gradient-to-b from-[#1C1712] to-[#241C15] p-4 text-white shadow-[0_28px_70px_-28px_rgba(0,0,0,0.6)]">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-cute text-[14px] text-[#FDE68A]">🃏 UNO • {GAME_META.uno.label}</h3>
            {leave}
          </div>
          {!s ? (
            <p className="py-10 text-center text-[12px] font-bold text-[#FDE68A]">กำลังเริ่มเกม…</p>
          ) : (
            <>
              {/* เพื่อน */}
              <div className="mb-2 flex items-center justify-between rounded-2xl bg-white/10 px-3 py-2">
                <span className="text-[11px] font-bold">
                  🧑 {active.opponentName} {s.current === (myIdx === 0 ? 1 : 0) && !s.finished ? '• กำลังเล่น' : ''}
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-extrabold">
                  มือ: {s.hands[myIdx === 0 ? 1 : 0].length} ใบ {s.calledUno[myIdx === 0 ? 1 : 0] ? ' • UNO!' : ''}
                </span>
              </div>

              {/* กองกลาง */}
              <div className="my-3 flex items-center justify-center gap-4">
                <div className="grid h-20 w-14 place-items-center rounded-xl border-2 border-white/40 bg-[#0F0E0D] text-[10px] font-bold text-white/60">
                  จั่ว
                </div>
                <div
                  className="grid h-24 w-[68px] place-items-center rounded-2xl border-[3px] border-white text-center shadow-[0_8px_18px_-8px_rgba(0,0,0,0.7)]"
                  style={{
                    background:
                      s.discard[s.discard.length - 1].color === 'wild'
                        ? 'linear-gradient(135deg,#EF4444,#FACC15,#22C55E,#3B82F6)'
                        : UNO_HEX[s.discard[s.discard.length - 1].color as UnoColor],
                  }}
                >
                  <span className="text-[16px] font-black leading-tight text-white drop-shadow">
                    {unoLabel(s.discard[s.discard.length - 1])}
                  </span>
                </div>
                <div className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/50 text-[10px] font-extrabold">
                  {colorThai(s.activeColor)}
                </div>
              </div>

              <p className="mb-2 text-center text-[10.5px] font-bold text-[#FDE68A]">{s.log}</p>
              {s.finished ? (
                <div className="mb-2 rounded-2xl bg-white/10 py-3 text-center text-[13px] font-extrabold">
                  {s.winner === myIdx ? '🏆 คุณชนะ UNO!' : 'เสียใจด้วย — เพื่อนชนะ'}
                </div>
              ) : (
                <p className="mb-1.5 text-center text-[11px] font-extrabold">
                  {myTurn ? '🎯 ตาคุณ — เลือกไพ่ที่เล่นได้ (ขอบส้ม)' : 'รอเพื่อนเล่น…'}
                </p>
              )}

              {/* มือฉัน */}
              <div className="flex flex-wrap justify-center gap-1.5">
                {s.hands[myIdx].map((card, idx) => {
                  const playable = !s.finished && unoCanPlay(s, myIdx, idx);
                  const isWildPick = wildPick === idx;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={!playable}
                      onClick={() => {
                        if (!playable) return;
                        if (card.color === 'wild') {
                          setWildPick(isWildPick ? null : idx);
                          return;
                        }
                        onAction({ kind: 'play', idx });
                        setWildPick(null);
                      }}
                      className={`grid h-16 w-[52px] place-items-center rounded-xl border-[3px] text-center text-[11px] font-black leading-tight transition ${
                        playable ? 'scale-100 border-white shadow-lg hover:scale-110' : 'border-white/30 opacity-50'
                      } ${isWildPick ? 'ring-4 ring-[#FDE68A]' : ''}`}
                      style={{
                        background:
                          card.color === 'wild'
                            ? 'linear-gradient(135deg,#EF4444,#FACC15,#22C55E,#3B82F6)'
                            : UNO_HEX[card.color as UnoColor],
                      }}
                    >
                      <span className="text-white drop-shadow">{unoLabel(card)}</span>
                    </button>
                  );
                })}
              </div>

              {/* เลือกสี WILD */}
              {wildPick !== null && (
                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {(['red', 'yellow', 'green', 'blue'] as UnoColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onAction({ kind: 'play', idx: wildPick, color: c });
                        setWildPick(null);
                      }}
                      className="rounded-xl border-2 border-white py-2 text-[10px] font-extrabold text-white"
                      style={{ background: UNO_HEX[c] }}
                    >
                      {colorThai(c)}
                    </button>
                  ))}
                </div>
              )}

              {/* ปุ่มจั่ว/จ่าย/UNO */}
              {!s.finished && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!myTurn || !!s.drawnCard}
                    onClick={() => onAction({ kind: 'draw' })}
                    className={`rounded-2xl py-2.5 text-[11.5px] font-extrabold transition ${
                      myTurn && !s.drawnCard ? 'btn-primary' : 'btn-ghost opacity-50'
                    }`}
                  >
                    จั่วไพ่
                  </button>
                  <button
                    type="button"
                    disabled={!myTurn || !s.drawnCard}
                    onClick={() => onAction({ kind: 'pass' })}
                    className={`rounded-2xl py-2.5 text-[11.5px] font-extrabold transition ${
                      myTurn && s.drawnCard ? 'btn-primary' : 'btn-ghost opacity-50'
                    }`}
                  >
                    จ่ายเทิร์น
                  </button>
                  <button
                    type="button"
                    disabled={s.hands[myIdx].length !== 1 || s.calledUno[myIdx]}
                    onClick={() => onAction({ kind: 'uno' })}
                    className={`rounded-2xl py-2.5 text-[11.5px] font-extrabold transition ${
                      s.hands[myIdx].length === 1 && !s.calledUno[myIdx] ? 'btn-primary' : 'btn-ghost opacity-50'
                    }`}
                  >
                    UNO!
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  /* ============ หมากรุกไทย ============ */
  if (active.gameType === 'chess') {
    const s = active.state as ChessState | null;
    const mySide: 0 | 1 = active.myRole === 'host' ? 0 : 1;
    const myTurn = !!s && s.turn === mySide && !s.finished;
    const myMoves = s ? legalMoves(s, mySide) : [];
    const targets = chessSel ? myMoves.filter((m) => m.fr === chessSel.r && m.fc === chessSel.c) : [];
    const rows = mySide === 1 ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    const cols = mySide === 1 ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

    return (
      <div className="sheet-enter fixed inset-0 z-[2100] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-sm">
        <div className="max-h-[92vh] w-full max-w-[400px] overflow-y-auto rounded-[28px] border-[2.5px] border-white bg-white/97 p-4 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.55)]">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-cute text-[14px] text-[#241C15]">♟️ หมากรุกไทย</h3>
            {leave}
          </div>
          {!s ? (
            <p className="py-10 text-center text-[12px] font-bold text-[#6E6257]">กำลังเริ่มเกม…</p>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between rounded-2xl bg-[#F6F1E9] px-3 py-2">
                <span className="text-[11px] font-bold text-[#241C15]">🧑 {active.opponentName}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    s.check[mySide] ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#E7F8EE] text-[#15803D]'
                  }`}
                >
                  {s.finished ? 'จบเกม' : s.check[mySide] ? 'ถูกเข้า!' : myTurn ? 'ตาคุณ' : 'รอเพื่อน'}
                </span>
              </div>

              <div className="mx-auto grid w-fit grid-cols-8 overflow-hidden rounded-xl border-[3px] border-[#5A4C40] shadow-lg">
                {rows.map((r) =>
                  cols.map((c) => {
                    const piece = s.board[r * 8 + c];
                    const dark = (r + c) % 2 === 1;
                    const isSel = chessSel?.r === r && chessSel?.c === c;
                    const isTarget = targets.some((m) => m.tr === r && m.tc === c);
                    const isLast =
                      s.lastMove &&
                      ((s.lastMove.fr === r && s.lastMove.fc === c) || (s.lastMove.tr === r && s.lastMove.tc === c));
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        disabled={!myTurn}
                        onClick={() => {
                          if (!myTurn) return;
                          if (isTarget) {
                            const m = targets.find((m2) => m2.tr === r && m2.tc === c)!;
                            onAction({ kind: 'move', fr: chessSel!.r, fc: chessSel!.c, tr: r, tc: c, promo: m.promo });
                            setChessSel(null);
                            return;
                          }
                          const mine = s.board[r * 8 + c];
                          if (mine && mine.s === mySide) {
                            const has = myMoves.some((m) => m.fr === r && m.fc === c);
                            setChessSel(has ? { r, c } : null);
                          } else setChessSel(null);
                        }}
                        className={`grid h-[42px] w-[42px] place-items-center text-[13px] font-black leading-none ${
                          dark ? 'bg-[#D9B98A]' : 'bg-[#F2E2C4]'
                        } ${isLast ? 'bg-[#FEF3C7]' : ''} ${isSel ? 'bg-[#FFD8A8]' : ''} ${
                          isTarget ? 'ring-[3px] ring-inset ring-[#22C55E]' : ''
                        } ${piece ? 'cursor-pointer' : isTarget ? 'cursor-pointer' : ''}`}
                      >
                        {piece ? (
                          <span
                            className={`drop-shadow-sm ${
                              piece.s === 0 ? 'text-[#241C15]' : 'text-[#B91C1C]'
                            } ${isTarget ? 'scale-110' : ''}`}
                          >
                            {PIECE_THAI[piece.t]}
                          </span>
                        ) : isTarget ? (
                          <span className="text-[16px] text-[#22C55E]">•</span>
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>

              <p className="mt-2 min-h-[20px] text-center text-[11px] font-bold text-[#241C15]">
                {s.finished
                  ? `${s.winner === mySide ? '🏆 คุณชนะ! ' : 'เพื่อนชนะ — '}${s.reason ?? ''}`
                  : s.reason ?? (myTurn ? 'เลือกหมาก → เลือกช่องเป้าหมาย (จุดเขียว)' : 'รอเพื่อนเดิน…')}
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ============ ไพ่ต่อตี้ ============ */
  if (active.gameType === 'duel') {
    const s = active.state as DuelState | null;
    const myIdx: 0 | 1 = active.myRole === 'host' ? 0 : 1;
    const myPick = s ? s.picks[myIdx] : null;
    const revealed = !!s && s.picks[0] !== null && s.picks[1] !== null && s.lastResult?.includes('ตานี้');
    return (
      <div className="sheet-enter fixed inset-0 z-[2100] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-sm">
        <div className="max-h-[92vh] w-full max-w-[400px] overflow-y-auto rounded-[28px] border-[2.5px] border-white bg-gradient-to-b from-[#14532D] to-[#052E16] p-4 text-white shadow-[0_28px_70px_-28px_rgba(0,0,0,0.6)]">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-cute text-[14px] text-[#BBF7D0]">🂡 ไพ่ต่อตี้ — ไพ่ใหญ่ชนะ</h3>
            {leave}
          </div>
          {!s ? (
            <p className="py-10 text-center text-[12px] font-bold text-[#BBF7D0]">กำลังเริ่มเกม…</p>
          ) : (
            <>
              <div className="mb-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-2xl bg-white/10 py-2">
                  <p className="text-[10px] font-bold text-white/70">คุณ</p>
                  <p className="text-[20px] font-black">{s.scores[myIdx]}</p>
                </div>
                <div className="rounded-2xl bg-white/10 py-2">
                  <p className="text-[10px] font-bold text-white/70">{active.opponentName}</p>
                  <p className="text-[20px] font-black">{s.scores[myIdx === 0 ? 1 : 0]}</p>
                </div>
              </div>

              {/* โต๊ะดวล */}
              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map((slot) => {
                  const picked = s.picks[slot];
                  const mine = slot === myIdx;
                  const show = picked !== null ? s.hands[slot]?.[picked] : s.lastPicked?.[slot] ?? null;
                  return (
                    <div
                      key={slot}
                      className="grid min-h-[86px] place-items-center rounded-2xl border-2 border-dashed border-white/30 bg-white/5 p-2"
                    >
                      {show ? (
                        <div className="grid h-[74px] w-[56px] place-items-center rounded-xl border-[3px] border-white bg-white text-[20px] font-black text-[#241C15] shadow-lg">
                          {duelRankLabel(show.rank)}
                          <span className={show.suit === '♥' || show.suit === '♦' ? 'text-[#EF4444]' : 'text-[#241C15]'}>
                            {show.suit}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-white/50">
                          {mine ? 'เลือกไพ่ด้านล่าง' : 'รอเพื่อนเลือก…'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="my-2.5 min-h-[20px] text-center text-[11px] font-bold text-[#BBF7D0]">
                {s.finished ? (s.winner === myIdx ? '🏆 คุณชนะดวลไพ่!' : s.winner === null ? 'เสมอ!' : 'เพื่อนชนะ — แค่เกมเดินเล่น ไม่เสียอะไร 😄') : s.lastResult}
              </p>

              {/* มือไพ่ */}
              <div className="flex flex-wrap justify-center gap-1.5">
                {s.hands[myIdx].map((card, idx) => {
                  const used = myPick !== null && idx === myPick;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={myPick !== null || s.finished}
                      onClick={() => onAction({ kind: 'pick', idx })}
                      className={`grid h-[72px] w-[54px] place-items-center rounded-xl border-[3px] text-[16px] font-black transition ${
                        used ? 'border-[#FDE68A] opacity-60' : 'border-white bg-white text-[#241C15] shadow-md hover:scale-105'
                      }`}
                    >
                      <span>{duelRankLabel(card.rank)}</span>
                      <span className={card.suit === '♥' || card.suit === '♦' ? 'text-[#EF4444]' : 'text-[#241C15]'}>
                        {card.suit}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return null;
};

