import React from 'react';
import { ROOM_ZONES } from '../data/worldData';
import { RoomZone } from '../types';

/**
 * แผนที่ ม.นเรศวร สไตล์ The Sims — วาดด้วย SVG ทั้งหมด
 * ตึกทุกหลังมีดีไซน์ไม่ซ้ำ (โรงพยาบาล/หอประชุมโดม/หอสมุด/ตึกบริหารไทย/โรงเรือนเกษตร ฯลฯ)
 * + ของตกแต่งเยอะๆ: ต้นไม้ 3 แบบ แปลงดอกไม้ โคมไฟ เก้าอี้ น้ำพุ เรือ เป็ด รถ ทางม้าลาย ธง
 * ตำแหน่งอาคารอิง ROOM_ZONES (แผนที่กับเกมใช้ข้อมูลชุดเดียวกัน)
 */

const BUILDING_FILLS: Record<string, string> = {
  'room-medicine': '#FEF2F2',
  'room-nursing': '#FDF2F8',
  'room-dentistry': '#E0F2FE',
  'room-pharmacy': '#ECFDF5',
  'room-publichealth': '#CFFAFE',
  'room-kwanmuang': '#FEF3C7',
  'room-library': '#DBEAFE',
  'room-auditorium': '#EDE9FE',
  'room-science': '#E0E7FF',
  'room-engineering': '#DCFCE7',
  'room-advisor': '#DCFCE7',
  'room-dmit': '#E0E7FF',
  'room-humanities': '#F3E8FF',
  'room-education': '#FEF3C7',
  'room-law': '#F1F5F9',
  'room-business': '#FFE4E6',
  'room-club': '#FAE8FF',
  'room-cafe': '#FFEDD5',
  'room-architecture': '#FFF7ED',
  'room-agriculture': '#ECFCCB',
  'room-stadium': '#EAF7DC',
};

/* ——— ของตกแต่ง: ตำแหน่งของเล่นต่างๆ ——— */
const TREES: [number, number, 0 | 1 | 2][] = [
  [200, 620, 0], [180, 1240, 1], [210, 1820, 0], [250, 2320, 2], [1180, 200, 0],
  [2420, 190, 1], [3350, 220, 0], [3850, 560, 1], [3870, 1240, 0], [3850, 1840, 2],
  [3800, 2420, 0], [3050, 2620, 1], [2260, 2650, 0], [1180, 2560, 2], [300, 2400, 0],
  [880, 2390, 1], [1180, 900, 0], [1800, 400, 1], [2280, 300, 2], [3420, 320, 0],
  [3920, 820, 2], [1000, 1480, 1], [1200, 1440, 0], [2400, 1460, 1], [3060, 1470, 0],
  [3900, 2020, 1], [3620, 2120, 0], [2990, 1980, 2], [1780, 1450, 0], [1080, 2000, 1],
  [1800, 1980, 0], [2290, 1960, 2], [2900, 2000, 1], [1500, 2420, 0], [2760, 2760, 1],
  [640, 1480, 2], [3620, 1960, 2], [2040, 940, 1], [1580, 940, 0], [3120, 1420, 1],
  [1860, 2450, 0], [620, 2440, 1], [3560, 1380, 0], [960, 700, 1],
];

const BUSHES: [number, number][] = [
  [470, 940], [1160, 940], [1780, 920], [2400, 930], [3100, 930], [3700, 940],
  [470, 1400], [1160, 1400], [1780, 1400], [2400, 1420], [3100, 1450], [3700, 1930],
  [3110, 1950], [2400, 1990], [1160, 1990], [1780, 1930], [470, 1990], [1160, 2420],
  [2740, 2420], [1160, 1690],
];

const FLOWERS: [number, number, string][] = [
  [700, 960, '#F472B6'], [1880, 940, '#FB923C'], [3060, 950, '#F472B6'],
  [1240, 1470, '#A78BFA'], [2400, 1980, '#F472B6'], [700, 2000, '#FB923C'],
  [1880, 2010, '#A78BFA'], [3560, 2380, '#F472B6'], [1560, 2450, '#FB923C'],
];

const LAMPS: [number, number][] = [
  [1900, 1560], [1900, 1780], [2100, 1560], [2100, 1880], [1900, 2000], [1900, 2300],
  [700, 1350], [1500, 1350], [2450, 1350], [3300, 1350], [700, 1450], [2450, 1450],
  [2000, 1750], [1600, 2400],
];

const BENCHES: [number, number, number][] = [
  [2160, 1300, 0], [1840, 1300, 0], [2760, 960, 0], [700, 900, 0], [1530, 1500, 1], [2300, 2450, 0],
];

const CARS: [number, number, number, string][] = [
  [2006, 1720, 0, '#38BDF8'],
  [900, 1408, 1, '#F472B6'],
  [3200, 1392, 1, '#FBBF24'],
];

const DUCKS: [number, number][] = [
  [420, 2520], [520, 2580], [620, 2500], [760, 2600],
];

const CLOUDS: [number, number, number][] = [
  [700, 130, 1], [2100, 95, 0.85], [3500, 140, 0.95], [1100, 105, 0.7],
];

/* ——— เครื่องช่วยวาด ——— */
const WinRow: React.FC<{ x: number; y: number; n: number; w?: number; h?: number; gap?: number; fill?: string }> = ({
  x, y, n, w = 26, h = 34, gap = 14, fill = '#BAE6FD',
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={x + i * (w + gap)} y={y} width={w} height={h} rx="4" fill={fill} stroke="#FFFFFF" strokeWidth="2" />
    ))}
  </g>
);

const TreeArt: React.FC<{ x: number; y: number; kind: 0 | 1 | 2 }> = ({ x, y, kind }) => {
  if (kind === 1) {
    // ต้นสน
    return (
      <g>
        <rect x={x - 5} y={y + 14} width="10" height="18" rx="5" fill="#A98A5B" />
        <path d={`M ${x} ${y - 34} L ${x + 22} ${y + 14} L ${x - 22} ${y + 14} Z`} fill="#5FA86B" />
        <path d={`M ${x} ${y - 20} L ${x + 17} ${y + 2} L ${x - 17} ${y + 2} Z`} fill="#7CC287" />
      </g>
    );
  }
  if (kind === 2) {
    // ต้นไม้ดอกชมพู
    return (
      <g>
        <rect x={x - 5} y={y + 14} width="10" height="18" rx="5" fill="#A98A5B" />
        <circle cx={x} cy={y} r="24" fill="#F9A8D4" />
        <circle cx={x - 9} cy={y - 8} r="13" fill="#FBCFE8" />
        <circle cx={x + 9} cy={y - 6} r="11" fill="#FDA4AF" />
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 5} y={y + 14} width="10" height="18" rx="5" fill="#A98A5B" />
      <circle cx={x} cy={y} r="25" fill="#86D08C" />
      <circle cx={x - 9} cy={y - 8} r="14" fill="#9CDB9F" />
      <circle cx={x + 10} cy={y - 4} r="11" fill="#6FBE76" />
    </g>
  );
};

const LampArt: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y - 16} r="10" fill="#FDE68A" opacity="0.45" />
    <rect x={x - 3} y={y - 14} width="6" height="26" rx="3" fill="#6B5E55" />
    <circle cx={x} cy={y - 16} r="6" fill="#FDE68A" stroke="#6B5E55" strokeWidth="2" />
  </g>
);

const BenchArt: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <rect x={x - 26} y={y - 8} width="52" height="12" rx="5" fill="#C98A4B" stroke="#FFFFFF" strokeWidth="2" />
    <rect x={x - 22} y={y + 4} width="8" height="10" rx="3" fill="#8C6239" />
    <rect x={x + 14} y={y + 4} width="8" height="10" rx="3" fill="#8C6239" />
  </g>
);

const FlowerBed: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g>
    <ellipse cx={x} cy={y} rx="52" ry="20" fill="#B7E3A6" stroke="#FFFFFF" strokeWidth="3" />
    {[[-30, -4], [-12, -8], [6, -3], [24, -6], [-20, 6], [14, 7]].map(([dx, dy], i) => (
      <circle key={i} cx={x + dx} cy={y + dy} r="6" fill={c} />
    ))}
  </g>
);

const CarArt: React.FC<{ x: number; y: number; rot: number; c: string }> = ({ x, y, rot, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="-30" y="-14" width="60" height="28" rx="10" fill={c} stroke="#FFFFFF" strokeWidth="2.5" />
    <rect x="-14" y="-10" width="26" height="20" rx="6" fill="#E0F2FE" />
    <rect x="-32" y="-10" width="6" height="8" rx="3" fill="#FDE68A" />
    <rect x="26" y="-10" width="6" height="8" rx="3" fill="#FCA5A5" />
  </g>
);

const DuckArt: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <ellipse cx={x} cy={y} rx="11" ry="8" fill="#FFFFFF" />
    <circle cx={x + 7} cy={y - 8} r="5.5" fill="#FFFFFF" />
    <path d={`M ${x + 12} ${y - 8} l 7 3 l -7 3 Z`} fill="#FB923C" />
  </g>
);

const BoatArt: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g>
    <path d={`M ${x - 34} ${y} Q ${x} ${y + 26} ${x + 34} ${y} Q ${x} ${y + 8} ${x - 34} ${y} Z`} fill={c} stroke="#FFFFFF" strokeWidth="2.5" />
    <rect x={x - 2.5} y={y - 40} width="5" height="42" fill="#8C6239" />
    <path d={`M ${x + 2} ${y - 40} Q ${x + 30} ${y - 22} ${x + 2} ${y - 6} Z`} fill="#FFFFFF" />
  </g>
);

/* ——— ตึก: ดีไซน์ไม่ซ้ำกันทีละหลัง (วาดในกรอบ r) ——— */
const BuildingArt: React.FC<{ r: RoomZone }> = ({ r }) => {
  const { x, y, w, h } = r;
  const fill = BUILDING_FILLS[r.id] ?? '#F5F1E8';
  const label = r.short ?? r.name;

  const body = (bx: number, by: number, bw: number, bh: number, f: string, rx = 18) => (
    <rect x={x + bx} y={y + by} width={bw} height={bh} rx={rx} fill={f} stroke="#FFFFFF" strokeWidth="5" />
  );
  const shadow = (bx: number, by: number, bw: number, bh: number, rx = 18) => (
    <rect x={x + bx + 10} y={y + by + 14} width={bw} height={bh} rx={rx} fill="rgba(36,28,21,0.12)" />
  );
  const sign = (jsx: React.ReactNode) => jsx;
  void sign;

  return (
    <g>
      <rect x={x - 26} y={y - 26} width={w + 52} height={h + 52} rx="30" fill="#EFE8D8" opacity="0.75" />
      {shadow(0, 0, w, h)}
      {body(0, 0, w, h, fill)}
      <rect x={x + 16} y={y + 14} width={w - 32} height="24" rx="12" fill="#FFFFFF" opacity="0.6" />

      {/* ——— ดีไซน์เฉพาะของแต่ละตึก ——— */}
      {r.id === 'room-medicine' && (
        <g>
          {body(30, 20, 180, 300, '#FFFFFF', 16)}
          {body(430, 20, 160, 300, '#FFFFFF', 16)}
          <WinRow x={70} y={70} n={3} fill="#FCA5A5" />
          <WinRow x={70} y={130} n={3} fill="#FCA5A5" />
          <WinRow x={470} y={70} n={3} fill="#FCA5A5" />
          <WinRow x={470} y={130} n={3} fill="#FCA5A5" />
          <rect x={x + w / 2 - 34} y={y + 26} width="68" height="68" rx="12" fill="#FFFFFF" stroke="#DC2626" strokeWidth="5" />
          <rect x={x + w / 2 - 11} y={y + 38} width="22" height="44" rx="5" fill="#DC2626" />
          <rect x={x + w / 2 - 22} y={y + 49} width="44" height="22" rx="5" fill="#DC2626" />
          <WinRow x={210} y={120} n={6} fill="#FCA5A5" />
          <WinRow x={210} y={200} n={6} fill="#FCA5A5" />
          <circle cx={x + 90} cy={y + 40} r="16" fill="#FCA5A5" opacity="0.6" />
        </g>
      )}
      {r.id === 'room-nursing' && (
        <g>
          <path d={`M ${x + w / 2} ${y + 26} C ${x + w / 2 - 60} ${y - 26} ${x + 60} ${y + 6} ${x + w / 2} ${y + 62} C ${x + w - 60} ${y + 6} ${x + w / 2 + 60} ${y - 26} ${x + w / 2} ${y + 26} Z`} fill="#F472B6" stroke="#FFFFFF" strokeWidth="4" />
          <WinRow x={60} y={120} n={4} fill="#FBCFE8" />
          <WinRow x={60} y={200} n={4} fill="#FBCFE8" />
          <rect x={x + w / 2 - 30} y={y + h - 90} width="60" height="90" rx="10" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {r.id === 'room-dentistry' && (
        <g>
          <circle cx={x + w / 2} cy={y + 62} r="42" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="5" />
          <path d={`M ${x + w / 2 - 16} ${y + 46} q -12 -18 4 -22 q 12 -3 12 8 v 34 q 0 8 -6 0 q -4 -8 -5 -14 q -1 8 -6 14 q -5 7 -5 -1 Z`} fill="#0EA5E9" />
          <WinRow x={60} y={150} n={4} fill="#BAE6FD" />
          <WinRow x={60} y={230} n={4} fill="#BAE6FD" />
        </g>
      )}
      {r.id === 'room-pharmacy' && (
        <g>
          <rect x={x + w / 2 - 36} y={y + 26} width="72" height="72" rx="12" fill="#FFFFFF" stroke="#059669" strokeWidth="5" />
          <rect x={x + w / 2 - 12} y={y + 38} width="24" height="48" rx="5" fill="#059669" />
          <rect x={x + w / 2 - 24} y={y + 50} width="48" height="24" rx="5" fill="#059669" />
          <g transform={`rotate(-24 ${x + 120} ${y + 40})`}>
            <rect x={x + 92} y={y + 30} width="58" height="24" rx="12" fill="#FFFFFF" stroke="#059669" strokeWidth="4" />
            <path d={`M ${x + 121} ${y + 30} h 29 v 24 h -29 a 12 12 0 0 1 0 -24 Z`} fill="#34D399" />
          </g>
          <WinRow x={60} y={140} n={4} fill="#A7F3D0" />
          <WinRow x={60} y={220} n={4} fill="#A7F3D0" />
        </g>
      )}
      {r.id === 'room-publichealth' && (
        <g>
          <path d={`M ${x + w / 2 - 44} ${y + 22} L ${x + w / 2 + 44} ${y + 22} L ${x + w / 2 + 44} ${y + 78} Q ${x + w / 2} ${y + 116} ${x + w / 2 - 44} ${y + 78} Z`} fill="#FFFFFF" stroke="#0891B2" strokeWidth="5" />
          <path d={`M ${x + w / 2 - 30} ${y + 56} h 18 l 8 -14 l 10 28 l 8 -14 h 16`} stroke="#0891B2" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <WinRow x={56} y={160} n={4} fill="#A5F3FC" />
          <WinRow x={56} y={240} n={4} fill="#A5F3FC" />
        </g>
      )}
      {r.id === 'room-library' && (
        <g>
          <rect x={x + 40} y={y - 34} width={w - 80} height="44" rx="14" fill="#60A5FA" stroke="#FFFFFF" strokeWidth="5" />
          <text x={x + w / 2} y={y - 4} textAnchor="middle" fontFamily="'Mali','Prompt',sans-serif" fontSize="20" fontWeight="700" fill="#FFFFFF">
            LIBRARY
          </text>
          <rect x={x + w / 2 - 130} y={y + h - 40} width="260" height="18" rx="9" fill="#FFFFFF" opacity="0.85" />
          <rect x={x + w / 2 - 100} y={y + h - 62} width="200" height="18" rx="9" fill="#FFFFFF" opacity="0.65" />
          <WinRow x={70} y={140} n={8} fill="#BFDBFE" />
          <WinRow x={70} y={230} n={8} fill="#BFDBFE" />
          <circle cx={x + 70} cy={y + 60} r="26" fill="#3B82F6" opacity="0.35" />
        </g>
      )}
      {r.id === 'room-kwanmuang' && (
        <g>
          {body(30, 80, 130, 250, '#FDE68A', 14)}
          {body(w - 160, 80, 130, 250, '#FDE68A', 14)}
          {body(w / 2 - 110, 20, 220, 310, '#FCD34D', 16)}
          <path d={`M ${x + w / 2 - 130} ${y + 30} L ${x + w / 2} ${y - 30} L ${x + w / 2 + 130} ${y + 30} Z`} fill="#F59E0B" stroke="#FFFFFF" strokeWidth="5" />
          <path d={`M ${x + w / 2 - 96} ${y + 6} L ${x + w / 2} ${y - 52} L ${x + w / 2 + 96} ${y + 6} Z`} fill="#FBBF24" stroke="#FFFFFF" strokeWidth="4" />
          <WinRow x={62} y={150} n={2} w={30} fill="#FEF9C3" />
          <WinRow x={w - 152} y={150} n={2} w={30} fill="#FEF9C3" />
          <WinRow x={w / 2 - 74} y={140} n={4} w={28} fill="#FEF9C3" />
          <WinRow x={w / 2 - 74} y={230} n={4} w={28} fill="#FEF9C3" />
          <rect x={x + w / 2 - 4} y={y - 96} width="8" height="50" fill="#8C6239" />
          <path d={`M ${x + w / 2 + 4} ${y - 94} l 40 12 l -40 12 Z`} fill="#EA580C" />
        </g>
      )}
      {r.id === 'room-auditorium' && (
        <g>
          <path d={`M ${x + 60} ${y + h - 40} A 130 110 0 0 1 ${x + w - 60} ${y + h - 40} Z`} fill="#C4B5FD" stroke="#FFFFFF" strokeWidth="5" />
          <path d={`M ${x + w / 2 - 90} ${y + 60} A 90 84 0 0 1 ${x + w / 2 + 90} ${y + 60} Z`} fill="#A78BFA" stroke="#FFFFFF" strokeWidth="5" />
          <rect x={x + 40} y={y + h - 66} width="16" height="52" fill="#DDD6FE" stroke="#FFFFFF" strokeWidth="3" />
          <rect x={x + 110} y={y + h - 66} width="16" height="52" fill="#DDD6FE" stroke="#FFFFFF" strokeWidth="3" />
          <rect x={x + w - 156} y={y + h - 66} width="16" height="52" fill="#DDD6FE" stroke="#FFFFFF" strokeWidth="3" />
          <rect x={x + w - 86} y={y + h - 66} width="16" height="52" fill="#DDD6FE" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx={x + w / 2} cy={y + 40} r="18" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}
      {r.id === 'room-science' && (
        <g>
          <path d={`M ${x + 130} ${y + 30} h 44 v 40 l 30 58 q 8 16 -8 16 h -88 q -16 0 -8 -16 l 30 -58 Z`} fill="#FFFFFF" stroke="#2563EB" strokeWidth="5" />
          <circle cx={x + 152} cy={y + 116} r="12" fill="#60A5FA" />
          <g>
            <path d={`M ${x + w - 70} ${y + 44} a 44 30 -20 1 1 -2 1`} fill="none" stroke="#2563EB" strokeWidth="6" />
            <rect x={x + w - 84} y={y + 74} width="10" height="26" fill="#64748B" />
          </g>
          <WinRow x={60} y={180} n={5} fill="#C7D2FE" />
          <WinRow x={60} y={260} n={5} fill="#C7D2FE" />
        </g>
      )}
      {r.id === 'room-engineering' && (
        <g>
          <circle cx={x + w / 2} cy={y + 70} r="42" fill="#FFFFFF" stroke="#16A34A" strokeWidth="5" />
          <circle cx={x + w / 2} cy={y + 70} r="24" fill="none" stroke="#16A34A" strokeWidth="8" strokeDasharray="10 9" />
          <circle cx={x + w / 2} cy={y + 70} r="9" fill="#16A34A" />
          <WinRow x={60} y={180} n={5} fill="#BBF7D0" />
          <WinRow x={60} y={260} n={5} fill="#BBF7D0" />
          <rect x={x + 30} y={y - 30} width="18" height="52" rx="8" fill="#94A3B8" />
          <rect x={x + 60} y={y - 42} width="18" height="64" rx="8" fill="#94A3B8" />
          <circle cx={x + 39} cy={y - 34} r="9" fill="#CBD5E1" opacity="0.8" />
          <circle cx={x + 69} cy={y - 46} r="11" fill="#CBD5E1" opacity="0.8" />
        </g>
      )}
      {r.id === 'room-advisor' && (
        <g>
          <path d={`M ${x + 24} ${y + 80} L ${x + w / 2} ${y - 16} L ${x + w - 24} ${y + 80} Z`} fill="#4ADE80" stroke="#FFFFFF" strokeWidth="5" />
          <rect x={x + w / 2 - 28} y={y + h - 92} width="56" height="92" rx="10" fill="#BBF7D0" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx={x + 80} cy={y + 120} r="14" fill="#86EFAC" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx={x + w - 80} cy={y + 120} r="14" fill="#86EFAC" stroke="#FFFFFF" strokeWidth="3" />
          <path d={`M ${x + w / 2} ${y + h - 120} c -10 -12 -26 -2 -14 10 l 14 12 l 14 -12 c 12 -12 -4 -22 -14 -10 Z`} fill="#F472B6" />
        </g>
      )}
      {r.id === 'room-dmit' && (
        <g>
          <rect x={x + w / 2 - 130} y={y + 24} width="260" height="120" rx="14" fill="#1E1B4B" stroke="#FFFFFF" strokeWidth="5" />
          <text x={x + w / 2} y={y + 100} textAnchor="middle" fontFamily="monospace" fontSize="42" fontWeight="700" fill="#818CF8">
            {'</>'}
          </text>
          <WinRow x={50} y={200} n={6} fill="#C7D2FE" />
          <rect x={x + w - 70} y={y - 40} width="10" height="60" fill="#64748B" />
          <circle cx={x + w - 65} cy={y - 44} r="10" fill="#F87171" />
        </g>
      )}
      {r.id === 'room-architecture' && (
        <g>
          <path d={`M ${x + 40} ${y + 120} L ${x + w - 30} ${y + 60} L ${x + w - 30} ${y + 150} L ${x + 40} ${y + 210} Z`} fill="#FDBA74" stroke="#FFFFFF" strokeWidth="5" />
          <rect x={x + w / 2 - 26} y={y + h - 100} width="52" height="100" rx="10" fill="#FED7AA" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx={x + 110} cy={y + 70} r="30" fill="none" stroke="#C2410C" strokeWidth="7" />
          <path d={`M ${x + 88} ${y + 92} L ${x + 140} ${y + 44}`} stroke="#C2410C" strokeWidth="7" strokeLinecap="round" />
          <WinRow x={90} y={220} n={5} fill="#FED7AA" />
        </g>
      )}
      {r.id === 'room-agriculture' && (
        <g>
          <path d={`M ${x + 30} ${y + h - 40} L ${x + 30} ${y + 110} Q ${x + w / 2} ${y - 30} ${x + w - 30} ${y + 110} L ${x + w - 30} ${y + h - 40} Z`} fill="#FDE68A" stroke="#FFFFFF" strokeWidth="5" />
          <rect x={x + w - 120} y={y + 30} width="70" height="150" rx="16" fill="#D9F99D" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx={x + w - 85} cy={y + 30} rx="35" ry="18" fill="#BEF264" stroke="#FFFFFF" strokeWidth="4" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={x + 60 + i * 70} y1={y + h - 20} x2={x + 90 + i * 70} y2={y + 130} stroke="#65A30D" strokeWidth="9" strokeLinecap="round" />
          ))}
          <rect x={x + w / 2 - 24} y={y + h - 110} width="48" height="80" rx="10" fill="#B45309" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {r.id === 'room-cafe' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={x + 20 + i * ((w - 40) / 7)} y={y + 30} width={(w - 40) / 7} height="34" rx="6" fill={i % 2 ? '#FFFFFF' : '#FB923C'} opacity="0.9" />
          ))}
          <circle cx={x + w / 2} cy={y + 130} r="34" fill="#FFFFFF" stroke="#EA580C" strokeWidth="5" />
          <path d={`M ${x + w / 2 - 10} ${y + 118} v 26 q 0 8 10 8 h 6 q 10 0 10 -8 v -26 Z`} fill="#7C2D12" />
          <path d={`M ${x + w / 2 + 12} ${y + 122} q 12 6 0 16`} stroke="#7C2D12" strokeWidth="4" fill="none" />
          <path d={`M ${x + w / 2 - 4} ${y + 100} q 4 -8 0 -14`} stroke="#EA580C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx={x + 90} cy={y + h - 60} r="22" fill="#FB923C" opacity="0.5" />
          <circle cx={x + w - 90} cy={y + h - 60} r="22" fill="#FB923C" opacity="0.5" />
        </g>
      )}
      {r.id === 'room-club' && (
        <g>
          <g transform={`rotate(-16 ${x + 110} ${y + 70})`}>
            <rect x={x + 80} y={y + 40} width="60" height="60" rx="12" fill="#FFFFFF" stroke="#C026D3" strokeWidth="5" />
            <circle cx={x + 98} cy={y + 58} r="6" fill="#C026D3" />
            <circle cx={x + 122} cy={y + 82} r="6" fill="#C026D3" />
          </g>
          <g transform={`rotate(14 ${x + w - 110} ${y + 70})`}>
            <rect x={x + w - 140} y={y + 40} width="60" height="60" rx="12" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="5" />
            <circle cx={x + w - 122} cy={y + 58} r="6" fill="#7C3AED" />
            <circle cx={x + w - 98} cy={y + 82} r="6" fill="#7C3AED" />
          </g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M ${x + 40 + i * ((w - 80) / 8)} ${y + 118} l 16 0 l -8 16 Z`} fill={['#F472B6', '#FBBF24', '#38BDF8', '#4ADE80'][i % 4]} />
          ))}
          <line x1={x + 40} y1={y + 116} x2={x + w - 40} y2={y + 116} stroke="#A21CAF" strokeWidth="3" />
          <WinRow x={70} y={200} n={5} fill="#F5D0FE" />
        </g>
      )}
      {r.id === 'room-humanities' && (
        <g>
          <path d={`M ${x + w / 2 - 90} ${y + 44} q 90 -34 180 0 q -90 -16 -180 0 Z`} fill="#FFFFFF" stroke="#7C3AED" strokeWidth="5" />
          <path d={`M ${x + w / 2} ${y + 44} v 34`} stroke="#7C3AED" strokeWidth="5" />
          <WinRow x={60} y={140} n={6} fill="#DDD6FE" />
          <WinRow x={60} y={230} n={6} fill="#DDD6FE" />
        </g>
      )}
      {r.id === 'room-education' && (
        <g>
          <g transform={`rotate(-8 ${x + w / 2} ${y + 56})`}>
            <rect x={x + w / 2 - 70} y={y + 34} width="140" height="44" rx="10" fill="#1E293B" />
          </g>
          <circle cx={x + w / 2 + 76} cy={y + 40} r="8" fill="#F59E0B" />
          <line x1={x + w / 2 + 76} y1={y + 40} x2={x + w / 2 + 70} y2={y + 74} stroke="#F59E0B" strokeWidth="4" />
          <WinRow x={60} y={130} n={6} fill="#FDE68A" />
          <WinRow x={60} y={220} n={6} fill="#FDE68A" />
          <rect x={x + w / 2 - 26} y={y + h - 100} width="52" height="100" rx="10" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {r.id === 'room-law' && (
        <g>
          <path d={`M ${x + 40} ${y + 90} L ${x + w / 2} ${y + 20} L ${x + w - 40} ${y + 90} Z`} fill="#CBD5E1" stroke="#FFFFFF" strokeWidth="5" />
          <rect x={x + 50} y={y + 100} width="20" height={h - 130} fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="3" />
          <rect x={x + w / 2 - 10} y={y + 100} width="20" height={h - 130} fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="3" />
          <rect x={x + w - 70} y={y + 100} width="20" height={h - 130} fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="3" />
          <line x1={x + w / 2} y1={y + 110} x2={x + w / 2} y2={y + 60} stroke="#475569" strokeWidth="5" />
          <line x1={x + w / 2 - 40} y1={y + 70} x2={x + w / 2 + 40} y2={y + 70} stroke="#475569" strokeWidth="5" />
          <circle cx={x + w / 2 - 44} cy={y + 82} r="9" fill="none" stroke="#475569" strokeWidth="4" />
          <circle cx={x + w / 2 + 44} cy={y + 82} r="9" fill="none" stroke="#475569" strokeWidth="4" />
          <rect x={x + 30} y={y + h - 44} width={w - 60} height="18" rx="9" fill="#CBD5E1" />
        </g>
      )}
      {r.id === 'room-business' && (
        <g>
          <WinRow x={40} y={60} n={6} w={40} h={52} gap={18} fill="#FDA4AF" />
          <path d={`M ${x + 60} ${y + h - 90} l 60 -50 l 50 30 l 70 -60`} stroke="#E11D48" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${x + 240} ${y + h - 172} l 36 0 l 0 34 l -36 0 Z`} fill="#E11D48" transform={`rotate(45 ${x + 258} ${y + h - 155})`} />
          <rect x={x + w / 2 - 34} y={y + h - 92} width="68" height="92" rx="10" fill="#FECDD3" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {r.id === 'room-stadium' && (
        <g>
          <rect x={x + 60} y={y + 40} width={w - 120} height={h - 80} rx={h / 2 - 40} fill="#FFFFFF" opacity="0.35" />
          <rect x={x + 130} y={y + 62} width={w - 260} height={h - 124} rx={h / 2 - 70} fill="#A9D97A" />
          <line x1={x + w / 2} y1={y + 70} x2={x + w / 2} y2={y + h - 70} stroke="#FFFFFF" strokeWidth="5" opacity="0.8" />
          <circle cx={x + w / 2} cy={y + h / 2} r="34" fill="none" stroke="#FFFFFF" strokeWidth="5" opacity="0.8" />
          <rect x={x + 130} y={y + h / 2 - 30} width="14" height="60" fill="#FFFFFF" />
          <rect x={x + w - 144} y={y + h / 2 - 30} width="14" height="60" fill="#FFFFFF" />
          <circle cx={x + w / 2 + 190} cy={y + h / 2} r="15" fill="#FFFFFF" stroke="#241C15" strokeWidth="3" />
          <rect x={x + w / 2 - 60} y={y - 34} width="120" height="40" rx="8" fill="#241C15" stroke="#FFFFFF" strokeWidth="4" />
          <text x={x + w / 2} y={y - 6} textAnchor="middle" fontFamily="monospace" fontSize="20" fontWeight="700" fill="#4ADE80">
            NU 700
          </text>
        </g>
      )}

      {/* ป้ายชื่อ + ประตู */}
      <text
        x={x + w / 2}
        y={y + h / 2 + 10}
        textAnchor="middle"
        fontFamily="'Mali','Prompt',sans-serif"
        fontSize={label.length > 16 ? 22 : 25}
        fontWeight="700"
        fill="#241C15"
        stroke="#FFFFFF"
        strokeWidth="6"
        paintOrder="stroke"
      >
        {label}
      </text>
      <rect x={r.door.x - 16} y={r.door.y - 9} width="32" height="18" rx="8" fill="#FFFFFF" stroke={r.accent} strokeWidth="3" />
    </g>
  );
};

export const CampusMapArt: React.FC<{ className?: string }> = React.memo(({ className }) => (
  <svg
    viewBox="0 0 4000 2800"
    className={className}
    preserveAspectRatio="xMidYMid slice"
    shapeRendering="optimizeSpeed"
    role="img"
    aria-label="แผนที่มหาวิทยาลัยนเรศวร 2.5D"
  >
    {/* หญ้า */}
    <rect x="0" y="0" width="4000" height="2800" fill="#DCF0D8" />
    {[[800, 1000, 150], [2900, 1450, 170], [700, 1950, 140], [3350, 1500, 150], [1500, 2050, 150], [2450, 320, 130], [900, 500, 120], [3550, 2450, 130]].map(([cx, cy, r], i) => (
      <circle key={`g${i}`} cx={cx} cy={cy} r={r} fill="#D1EBCB" opacity="0.8" />
    ))}

    {/* ทะเลสาบใต้ฝั่งตะวันตก + เรือ + เป็ด */}
    <ellipse cx="500" cy="2560" rx="430" ry="165" fill="#A5D8F3" stroke="#7EC3EA" strokeWidth="12" />
    <ellipse cx="380" cy="2510" rx="120" ry="42" fill="#C3E8FA" opacity="0.9" />
    <BoatArt x={560} y={2540} c="#F472B6" />
    <BoatArt x={760} y={2620} c="#38BDF8" />
    {DUCKS.map(([dx, dy], i) => (
      <DuckArt key={`d${i}`} x={dx} y={dy} />
    ))}

    {/* ถนนวงแหวน + ถนนกากบาท + ถนนหลักใต้ */}
    <rect x="300" y="300" width="3450" height="2200" rx="450" fill="none" stroke="#E9DFCB" strokeWidth="62" />
    <rect x="300" y="300" width="3450" height="2200" rx="450" fill="none" stroke="#FFF8EC" strokeWidth="5" strokeDasharray="28 36" />
    <line x1="300" y1="1400" x2="3700" y2="1400" stroke="#E9DFCB" strokeWidth="50" strokeLinecap="round" />
    <line x1="2000" y1="300" x2="2000" y2="2500" stroke="#E9DFCB" strokeWidth="50" strokeLinecap="round" />
    <line x1="2000" y1="1400" x2="2000" y2="2800" stroke="#E9DFCB" strokeWidth="76" strokeLinecap="round" />

    {/* ลานกลาง: น้ำพุหลายชั้น */}
    <circle cx="2000" cy="1400" r="120" fill="#E9DFCB" />
    <circle cx="2000" cy="1400" r="76" fill="#BDE3F7" stroke="#FFFFFF" strokeWidth="9" />
    <circle cx="2000" cy="1400" r="36" fill="#8ECFF0" />
    <path d="M 1990 1362 Q 2000 1336 2010 1362" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="1962" cy="1372" r="7" fill="#FFFFFF" opacity="0.9" />
    <circle cx="2040" cy="1372" r="7" fill="#FFFFFF" opacity="0.9" />

    {/* ทางม้าลาย 2 จุด */}
    {[[1850, 1330], [2150, 1470]].map(([cx, cy], i) => (
      <g key={`cw${i}`}>
        {[0, 1, 2, 3].map((j) => (
          <rect key={j} x={cx - 60 + j * 34} y={cy - 26} width="20" height="52" rx="4" fill="#FFF8EC" opacity="0.95" />
        ))}
      </g>
    ))}

    {/* ที่จอดรถหน้าขวัญเมือง */}
    <rect x="3040" y="1360" width="120" height="220" rx="16" fill="#EFE8D8" opacity="0.85" />
    {[0, 1, 2].map((j) => (
      <line key={j} x1={3060 + j * 40} y1={1380} x2={3060 + j * 40} y2={1560} stroke="#FFFFFF" strokeWidth="5" />
    ))}
    <CarArt x={3100} y={1420} rot={0} c="#F59E0B" />

    {/* ประตูหน้า มน. */}
    <rect x="1948" y="2690" width="48" height="96" rx="16" fill="#D97706" stroke="#FFFFFF" strokeWidth="5" />
    <rect x="2004" y="2690" width="48" height="96" rx="16" fill="#D97706" stroke="#FFFFFF" strokeWidth="5" />
    <text x="2000" y="2668" textAnchor="middle" fontFamily="'Mali','Prompt',sans-serif" fontSize="28" fontWeight="700" fill="#241C15" stroke="#FFFFFF" strokeWidth="6" paintOrder="stroke">
      ประตูหน้า มน. (ถ.ปิดท้ายบ้าน-นครไทย)
    </text>
    <path d={`M 1996 2660 l 0 -34 l 44 0 l 0 34`} fill="none" stroke="#8C6239" strokeWidth="6" />
    <path d={`M 1992 2626 l 52 0 l -10 -18 l -32 0 Z`} fill="#EA580C" stroke="#FFFFFF" strokeWidth="3" />

    {/* ตึกทุกหลัง */}
    {ROOM_ZONES.map((r) => (
      <BuildingArt key={r.id} r={r} />
    ))}

    {/* ของเล่น: ต้นไม้ พุ่มไม้ แปลงดอกไม้ โคมไฟ เก้าอี้ */}
    {TREES.map(([tx, ty, kind], i) => (
      <TreeArt key={`t${i}`} x={tx} y={ty} kind={kind} />
    ))}
    {BUSHES.map(([bx, by], i) => (
      <g key={`b${i}`}>
        <ellipse cx={bx} cy={by} rx="26" ry="16" fill="#8FDB95" />
        <ellipse cx={bx + 10} cy={by - 6} rx="14" ry="9" fill="#A9E7AE" />
      </g>
    ))}
    {FLOWERS.map(([fx, fy, c], i) => (
      <FlowerBed key={`f${i}`} x={fx} y={fy} c={c} />
    ))}
    {LAMPS.map(([lx, ly], i) => (
      <LampArt key={`l${i}`} x={lx} y={ly} />
    ))}
    {BENCHES.map(([bx, by, rot], i) => (
      <BenchArt key={`be${i}`} x={bx} y={by} rot={rot} />
    ))}
    {CARS.map(([cx, cy, rot, c], i) => (
      <CarArt key={`car${i}`} x={cx} y={cy} rot={rot} c={c} />
    ))}

    {/* รถโคบ/แผงโซลาร์บนหลังคาวิทย์ (ของเล่นเสริม) */}
    <g>
      <rect x="2980" y="2440" width="120" height="70" rx="10" fill="#FFFFFF" stroke="#EA580C" strokeWidth="5" />
      <text x="3040" y="2486" textAnchor="middle" fontFamily="'Mali','Prompt',sans-serif" fontSize="22" fontWeight="700" fill="#EA580C">
        ชาร์จ EV
      </text>
      <rect x="3010" y="2500" width="60" height="26" rx="8" fill="#38BDF8" />
    </g>

    {/* เมฆ + นก */}
    {CLOUDS.map(([cx, cy, s], i) => (
      <g key={`c${i}`} opacity={0.85 * s}>
        <ellipse cx={cx} cy={cy} rx={88 * s} ry={27 * s} fill="#FFFFFF" />
        <ellipse cx={cx + 58 * s} cy={cy - 13 * s} rx={56 * s} ry={20 * s} fill="#FFFFFF" />
        <ellipse cx={cx - 62 * s} cy={cy - 9 * s} rx={46 * s} ry={16 * s} fill="#FFFFFF" />
      </g>
    ))}
    {[2600, 300, 1560, 620, 3260].map((bx, i) => (
      <path
        key={`bird${i}`}
        d={`M ${bx} ${140 + i * 26} q 10 -10 20 0 q 10 -10 20 0`}
        stroke="#64748B"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
    ))}
  </svg>
));
