/**
 * เอนจินบอร์ดเกม (host-authoritative): UNO / หมากรุกไทย / ไพ่ต่อตี้
 * Host เป็นผู้ถือ state และตรวจกติกา — Guest ส่ง action ผ่าน server มาให้ host เอ็กซ์คิวต์
 * State ที่ broadcast จะซ่อนไพ่ในมือฝั่งตรงข้าม (นับได้ แต่ดูแต้มไม่ได้)
 */

/* ============ UNO ============ */

export type UnoColor = 'red' | 'yellow' | 'green' | 'blue';
export interface UnoCard {
  id: string;
  color: UnoColor | 'wild';
  value: string; // '0'-'9' | 'skip' | 'rev' | 'd2' | 'wild' | 'w4'
}
export interface UnoState {
  hands: [UnoCard[], UnoCard[]];
  discard: UnoCard[];
  deck: UnoCard[]; // กองจั่ว (broadcast ได้ — สับแล้ว)
  current: 0 | 1;
  activeColor: UnoColor;
  drawnCard: UnoCard | null; // จั่วแล้วต้องเล่นใบนั้นหรือจ่ายเทิร์น
  calledUno: [boolean, boolean];
  finished: boolean;
  winner: 0 | 1 | null;
  log: string;
}

const UNO_COLORS: UnoColor[] = ['red', 'yellow', 'green', 'blue'];
let unoSeq = 0;
const uc = (color: UnoColor | 'wild', value: string): UnoCard => ({
  id: `u${++unoSeq}`,
  color,
  value,
});

export function unoCreate(): UnoState {
  const deck: UnoCard[] = [];
  for (const c of UNO_COLORS) {
    deck.push(uc(c, '0'));
    for (let v = 1; v <= 9; v++) {
      deck.push(uc(c, String(v)), uc(c, String(v)));
    }
    for (const v of ['skip', 'rev', 'd2']) {
      deck.push(uc(c, v), uc(c, v));
    }
  }
  for (let i = 0; i < 4; i++) {
    deck.push(uc('wild', 'wild'), uc('wild', 'w4'));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const hands: [UnoCard[], UnoCard[]] = [[], []];
  for (let i = 0; i < 7; i++) {
    hands[0].push(deck.pop()!);
    hands[1].push(deck.pop()!);
  }
  let first = deck.pop()!;
  while (first.color === 'wild') {
    deck.unshift(first);
    first = deck.pop()!;
  }
  return {
    hands,
    discard: [first],
    deck,
    current: 0,
    activeColor: first.color as UnoColor,
    drawnCard: null,
    calledUno: [false, false],
    finished: false,
    winner: null,
    log: `เริ่มเกม! ใบแรก ${unoLabel(first)}`,
  };
}

export function unoLabel(c: UnoCard): string {
  const sym: Record<string, string> = { skip: 'หยุด', rev: 'กลับด้าน', d2: '+2', wild: 'เปลี่ยนสี', w4: 'บวก 4' };
  return c.color === 'wild' ? sym[c.value] : sym[c.value] ?? c.value;
}

export function unoCanPlay(s: UnoState, handIdx: 0 | 1, cardIdx: number): boolean {
  if (s.finished || s.current !== handIdx) return false;
  const card = s.hands[handIdx][cardIdx];
  if (!card) return false;
  if (s.drawnCard) return card.id === s.drawnCard.id; // จั่วแล้วเล่นได้เฉพาะใบที่จั่ว
  const top = s.discard[s.discard.length - 1];
  return card.color === 'wild' || card.color === s.activeColor || card.value === top.value;
}

function unoDrawImpl(s: UnoState, handIdx: 0 | 1, n: number) {
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0 && s.discard.length > 1) {
      const top = s.discard.pop()!;
      s.deck.push(...s.discard);
      s.discard = [top];
    }
    const card = s.deck.pop();
    if (card) s.hands[handIdx].push(card);
  }
}

export function unoDraw(s: UnoState, handIdx: 0 | 1): UnoState {
  if (s.finished || s.current !== handIdx || s.drawnCard) return s;
  const card = s.deck.pop();
  if (!card) return s;
  s.hands[handIdx].push(card);
  const top = s.discard[s.discard.length - 1];
  const playable = card.color === 'wild' || card.color === s.activeColor || card.value === top.value;
  if (playable) {
    s.drawnCard = card;
    s.log = 'จั่วได้ใบเล่นได้! เลือกเล่นใบนั้นหรือจ่ายเทิร์น';
  } else {
    s.current = s.current === 0 ? 1 : 0;
    s.drawnCard = null;
    s.log = 'จั่วไม่ได้เล่น — จ่ายเทิร์น';
  }
  return s;
}

export function unoPass(s: UnoState, handIdx: 0 | 1): UnoState {
  if (s.finished || s.current !== handIdx || !s.drawnCard) return s;
  s.drawnCard = null;
  s.current = s.current === 0 ? 1 : 0;
  s.log = 'จ่ายเทิร์น';
  return s;
}

export function unoPlay(
  s: UnoState,
  handIdx: 0 | 1,
  cardIdx: number,
  chosen?: UnoColor
): UnoState {
  if (!unoCanPlay(s, handIdx, cardIdx)) return s;
  const card = s.hands[handIdx].splice(cardIdx, 1)[0];
  s.discard.push(card);
  s.drawnCard = null;
  s.calledUno[handIdx] = s.hands[handIdx].length === 1 ? true : s.calledUno[handIdx];
  const opp = handIdx === 0 ? 1 : 0;
  s.log = `${handIdx === 0 ? 'คุณ' : 'เพื่อน'} เล่น ${unoLabel(card)}`;
  if (card.color !== 'wild') s.activeColor = card.color as UnoColor;

  if (s.hands[handIdx].length === 0) {
    s.finished = true;
    s.winner = handIdx;
    s.log = `${handIdx === 0 ? 'คุณ' : 'เพื่อน'} ชนะ! 🎉`;
    return s;
  }

  if (card.value === 'd2') {
    unoDrawCardsImpl(s, opp, 2);
    s.log += ' — เพื่อนจั่ว 2 ใบ!';
    return s; // current คงเดิม (ข้ามเทิร์นเพื่อน)
  }
  if (card.value === 'w4') {
    unoDrawCardsImpl(s, opp, 4);
    s.activeColor = chosen ?? UNO_COLORS[Math.floor(Math.random() * 4)];
    s.log += ` — เปลี่ยนสี ${colorThai(s.activeColor)} + เพื่อนจั่ว 4!`;
    return s;
  }
  if (card.color === 'wild') {
    s.activeColor = chosen ?? UNO_COLORS[Math.floor(Math.random() * 4)];
    s.log += ` — เปลี่ยนสี ${colorThai(s.activeColor)}`;
    s.current = opp;
    return s;
  }
  if (card.value === 'skip' || card.value === 'rev') {
    s.log += ' — เล่นต่ออีกตา!';
    return s; // 2 คน: หยุด/กลับ = เล่นซ้ำ
  }
  s.current = opp;
  return s;
}

function unoDrawCardsImpl(s: UnoState, handIdx: 0 | 1, n: number) {
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0 && s.discard.length > 1) {
      const top = s.discard.pop()!;
      s.deck.push(...s.discard);
      s.discard = [top];
    }
    const card = s.deck.pop();
    if (card) s.hands[handIdx].push(card);
  }
}

export function unoCallUno(s: UnoState, handIdx: 0 | 1): UnoState {
  if (s.hands[handIdx].length === 1 && !s.finished) {
    s.calledUno[handIdx] = true;
    s.log = `${handIdx === 0 ? 'คุณ' : 'เพื่อน'} ตะโกน UNO!`;
  }
  return s;
}

export function colorThai(c: UnoColor): string {
  return { red: 'แดง', yellow: 'เหลือง', green: 'เขียว', blue: 'น้ำเงิน' }[c];
}

// ซ่อนมือฝั่งตรงข้ามก่อน broadcast
export function unoRedact(s: UnoState, viewer: 0 | 1): UnoState {
  const opp = viewer === 0 ? 1 : 0;
  const hands = s.hands.map((h, i) =>
    i === opp ? h.map((c) => ({ ...c, value: '??', color: c.color === 'wild' ? ('wild' as const) : c.color })) : h
  ) as [UnoCard[], UnoCard[]];
  return { ...s, hands };
}

/* ============ หมากรุกไทย ============ */

export type CSide = 0 | 1; // 0 = ขาว (ล่างเดินก่อน), 1 = ดำ (บน)
export type CType = 'k' | 'q' | 'r' | 'n' | 'b' | 'p'; // ขุน คง เรือ ม้า พน เบี้ย
export interface CPiece {
  t: CType;
  s: CSide;
}
export type CBoard = (CPiece | null)[]; // index = r*8+c, r0 = แถวขาวล่าง
export interface ChessState {
  board: CBoard;
  turn: CSide;
  check: [boolean, boolean];
  finished: boolean;
  winner: CSide | null;
  reason: string | null;
  lastMove: { fr: number; fc: number; tr: number; tc: number } | null;
}

export const PIECE_THAI: Record<CType, string> = {
  k: 'ขุน',
  q: 'คง',
  r: 'เรือ',
  n: 'ม้า',
  b: 'พน',
  p: 'เบี้ย',
};

export function chessCreate(): ChessState {
  const board: CBoard = Array(64).fill(null);
  const put = (r: number, c: number, t: CType, s: CSide) => {
    board[r * 8 + c] = { t, s };
  };
  // แถวขาว (r0): เรือ ม้า พน คง ขุน พน ม้า เรือ (พนอยู่ c1/f1 ตามกติกาหมากรุกไทย)
  const back: CType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (let c = 0; c < 8; c++) put(0, c, back[c], 0);
  for (let c = 1; c <= 6; c++) put(2, c, 'p', 0); // เบี้ยแถว 3 ไฟล์ b-g
  for (let c = 0; c < 8; c++) put(7, c, back[c], 1);
  for (let c = 1; c <= 6; c++) put(5, c, 'p', 1);
  return { board, turn: 0, check: [false, false], finished: false, winner: null, reason: null, lastMove: null };
}

const inBoard = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

function pseudoMoves(board: CBoard, r: number, c: number): { r: number; c: number }[] {
  const piece = board[r * 8 + c];
  if (!piece) return [];
  const { t, s } = piece;
  const out: { r: number; c: number }[] = [];
  const fwd = s === 0 ? -1 : 1;
  const push = (rr: number, cc: number) => {
    if (!inBoard(rr, cc)) return;
    const target = board[rr * 8 + cc];
    if (!target || target.s !== s) out.push({ r: rr, c: cc });
  };
  if (t === 'k') {
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) if (dr || dc) push(r + dr, c + dc);
  } else if (t === 'q') {
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) push(r + dr, c + dc);
  } else if (t === 'r') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let rr = r + dr;
      let cc = c + dc;
      while (inBoard(rr, cc)) {
        const target = board[rr * 8 + cc];
        if (!target) out.push({ r: rr, c: cc });
        else {
          if (target.s !== s) out.push({ r: rr, c: cc });
          break;
        }
        rr += dr;
        cc += dc;
      }
    }
  } else if (t === 'n') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]])
      push(r + dr, c + dc);
  } else if (t === 'b') {
    // พน: ทะแยงมุม 1 ช่อง (ทุกทิศ) + เดินหน้าตรง 1 ช่อง
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) push(r + dr, c + dc);
    push(r + fwd, c);
  } else {
    // เบี้ย: เดินหน้าตรง 1 ช่อง
    push(r + fwd, c);
  }
  return out;
}

function findKing(board: CBoard, s: CSide): { r: number; c: number } | null {
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (p && p.t === 'k' && p.s === s) return { r: Math.floor(i / 8), c: i % 8 };
  }
  return null;
}

function attacked(board: CBoard, tr: number, tc: number, by: CSide): boolean {
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (p && p.s === by) {
      const r = Math.floor(i / 8);
      const c = i % 8;
      if (pseudoMoves(board, r, c).some((m) => m.r === tr && m.c === tc)) return true;
    }
  }
  return false;
}

function inCheck(board: CBoard, s: CSide): boolean {
  const k = findKing(board, s);
  if (!k) return false;
  return attacked(board, k.r, k.c, s === 0 ? 1 : 0);
}

export function legalMoves(s: ChessState, side: CSide): { fr: number; fc: number; tr: number; tc: number; promo: CType | null }[] {
  const out: { fr: number; fc: number; tr: number; tc: number; promo: CType | null }[] = [];
  if (s.finished) return out;
  for (let i = 0; i < 64; i++) {
    const p = s.board[i];
    if (!p || p.s !== side) continue;
    const fr = Math.floor(i / 8);
    const fc = i % 8;
    for (const m of pseudoMoves(s.board, fr, fc)) {
      const board2 = [...s.board];
      let promo: CType | null = null;
      const moving = board2[i]!;
      const zone = side === 0 ? m.r >= 5 : m.r <= 2;
      if (moving.t === 'p' && zone) promo = 'b';
      if (moving.t === 'b' && zone) promo = 'q';
      board2[m.r * 8 + m.c] = promo ? { t: promo, s: side } : moving;
      board2[i] = null;
      if (!inCheck(board2, side)) out.push({ fr, fc, tr: m.r, tc: m.c, promo });
    }
  }
  return out;
}

function applyMove(board: CBoard, fr: number, fc: number, tr: number, tc: number, promo: CType | null): void {
  const idx = fr * 8 + fc;
  const moving = board[idx]!;
  const zone = tr >= 5 || tr <= 2;
  const promoted =
    promo ?? ((moving.t === 'p' || moving.t === 'b') && zone ? (moving.t === 'p' ? 'b' : 'q') : null);
  board[tr * 8 + tc] = promoted ? { t: promoted, s: moving.s } : moving;
  board[idx] = null;
}

export function chessMove(
  s: ChessState,
  side: CSide,
  fr: number,
  fc: number,
  tr: number,
  tc: number
): ChessState {
  if (s.finished || s.turn !== side) return s;
  const legal = legalMoves(s, side).find(
    (m) => m.fr === fr && m.fc === fc && m.tr === tr && m.tc === tc
  );
  if (!legal) return s;
  applyMove(s.board, fr, fc, tr, tc, legal.promo);
  s.turn = side === 0 ? 1 : 0;
  s.lastMove = { fr, fc, tr, tc };
  const opp = side === 0 ? 1 : 0;
  const check = inCheck(s.board, opp);
  s.check = [inCheck(s.board, 0), inCheck(s.board, 1)];
  const hasMove = legalMoves(s, opp).length > 0;
  if (!hasMove) {
    s.finished = true;
    s.winner = side;
    s.reason = check ? 'พันท้าย (เข้าตาม) — จบเกม!' : 'น็อก (ไม่มีตาเดิน) — ฝั่งนั้นแพ้ตามกติกาหมากรุกไทย';
  } else {
    s.reason = check ? 'อยู่ในสถานะถูกเข้า!' : null;
  }
  return s;
}

/* ============ ไพ่ต่อตี้ (Card Duel) ============ */

export interface DuelCard {
  id: string;
  rank: number; // 2..14 (A สูงสุด)
  suit: '♠' | '♥' | '♦' | '♣';
}
export interface DuelState {
  hands: [DuelCard[], DuelCard[]];
  picks: [number | null, number | null];
  lastPicked?: [DuelCard, DuelCard];
  scores: [number, number];
  round: number;
  totalRounds: number;
  lastResult: string | null;
  finished: boolean;
  winner: 0 | 1 | null;
}

const SUITS: DuelCard['suit'][] = ['♠', '♥', '♦', '♣'];
export const duelRankLabel = (rank: number) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[rank] ?? String(rank));

export function duelCreate(hands: number = 8): DuelState {
  const deck: DuelCard[] = [];
  let seq = 0;
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ id: `d${++seq}`, rank, suit });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const handsOut: [DuelCard[], DuelCard[]] = [[], []];
  for (let i = 0; i < hands; i++) {
    handsOut[0].push(deck.pop()!);
    handsOut[1].push(deck.pop()!);
  }
  return {
    hands: handsOut,
    picks: [null, null],
    scores: [0, 0],
    round: 1,
    totalRounds: hands,
    lastResult: 'เลือกไพ่เพื่อเริ่มดวล!',
    finished: false,
    winner: null,
  };
}

export function duelPick(s: DuelState, handIdx: 0 | 1, cardIdx: number): DuelState {
  if (s.finished || s.picks[handIdx] !== null) return s;
  if (cardIdx < 0 || cardIdx >= s.hands[handIdx].length) return s;
  s.picks[handIdx] = cardIdx;
  if (s.picks[0] !== null && s.picks[1] !== null) {
    const c0 = s.hands[0][s.picks[0]!];
    const c1 = s.hands[1][s.picks[1]!];
    if (c0.rank > c1.rank) {
      s.scores[0]++;
      s.lastResult = `ตานี้: ${duelRankLabel(c0.rank)}${c0.suit} ชนะ ${duelRankLabel(c1.rank)}${c1.suit}`;
    } else if (c1.rank > c0.rank) {
      s.scores[1]++;
      s.lastResult = `ตานี้: ${duelRankLabel(c1.rank)}${c1.suit} ชนะ ${duelRankLabel(c0.rank)}${c0.suit}`;
    } else {
      s.lastResult = `ตานี้เสมอ! ${duelRankLabel(c0.rank)}${c0.suit} พบ ${duelRankLabel(c1.rank)}${c1.suit}`;
    }
    s.lastPicked = [c0, c1];
    s.hands[0].splice(s.picks[0]!, 1);
    s.hands[1].splice(s.picks[1]!, 1);
    s.picks = [null, null];
    s.round++;
    if (s.hands[0].length === 0) {
      s.finished = true;
      s.winner = s.scores[0] > s.scores[1] ? 0 : s.scores[1] > s.scores[0] ? 1 : null;
      s.lastResult =
        s.winner === null
          ? 'เสมอแบบไร้ผู้แพ้!'
          : `${s.winner === 0 ? 'คุณ' : 'เพื่อน'} ชนะดวลไพ่ ${s.scores[0]}-${s.scores[1]} 🎉`;
    }
  } else {
    s.lastResult = 'รอเพื่อนเลือกไพ่…';
  }
  return s;
}

// ซ่อนไพ่ฝั่งตรงข้าม (เห็นแค่ด้านหลังไพ่)
export function duelRedact(s: DuelState, viewer: 0 | 1): DuelState {
  const opp = viewer === 0 ? 1 : 0;
  const hands = s.hands.map((h, i) =>
    i === opp ? h.map((c) => ({ ...c, id: `back-${i}`, rank: 0, suit: '♠' as const })) : h
  ) as [DuelCard[], DuelCard[]];
  return { ...s, hands };
}

export type GameType = 'uno' | 'chess' | 'duel';
