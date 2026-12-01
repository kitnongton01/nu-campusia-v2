import React from 'react';
import { InteriorLayout } from '../data/worldData';
import { RoomZone } from '../types';

/**
 * ฉากภายในตึก (เข้าผ่าน World Map แบบ The Sims)
 * โถงกลางกว้าง + ห้อง 4 ห้องตามธีมของแต่ละตึก + เฟอร์นิเจอร์/ของตกแต่ง
 * ผนังห้องตรงกับ zones ใน InteriorLayout (ม่าน Window Peek ทำงานได้เลย)
 */

const SofaArt: React.FC<{ x: number; y: number; rot: number; c: string }> = ({ x, y, rot, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="-58" y="-20" width="116" height="40" rx="14" fill={c} stroke="#FFFFFF" strokeWidth="4" />
    <rect x="-58" y="-34" width="116" height="18" rx="9" fill={c} opacity="0.75" />
    <rect x="-40" y="-16" width="34" height="14" rx="6" fill="#FFFFFF" opacity="0.5" />
    <rect x="6" y="-16" width="34" height="14" rx="6" fill="#FFFFFF" opacity="0.5" />
  </g>
);

const TableArt: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) / 3} fill={c} stroke="#FFFFFF" strokeWidth="4" />
    <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={Math.min(w, h) / 4} fill="#FFFFFF" opacity="0.35" />
  </g>
);

const PlantArt: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g>
    <path d={`M ${x - 16} ${y + 16} h 32 l -6 -22 h -20 Z`} fill="#D97706" stroke="#FFFFFF" strokeWidth="3" />
    <circle cx={x} cy={y - 14} r="18" fill={c} />
    <circle cx={x - 10} cy={y - 22} r="10" fill={c} opacity="0.8" />
    <circle cx={x + 11} cy={y - 19} r="9" fill={c} opacity="0.8" />
  </g>
);

const ShelfArt: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g>
    <rect x={x} y={y} width="120" height="52" rx="8" fill={c} stroke="#FFFFFF" strokeWidth="4" />
    {['📕', '📘', '📗', '📙'].map((b, i) => (
      <text key={i} x={x + 18 + i * 26} y={y + 38} textAnchor="middle" fontSize="20">
        {b}
      </text>
    ))}
  </g>
);

const WallClock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r="20" fill="#FFFFFF" stroke="#5A4C40" strokeWidth="5" />
    <line x1={x} y1={y} x2={x} y2={y - 12} stroke="#241C15" strokeWidth="3.5" strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + 8} y2={y + 4} stroke="#241C15" strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

const RoomFurniture: React.FC<{ r: RoomZone; variant: number }> = ({ r, variant }) => {
  const { x, y, w, h } = r;
  const c = r.accent;
  if (variant === 0) {
    // ห้องประชุม: โต๊ะยาว + เก้าอี้ + จอ
    return (
      <g>
        <TableArt x={x + w / 2 - 110} y={y + h / 2 - 30} w={220} h={60} c={c} />
        {[-1, 0, 1].map((i) => (
          <g key={i}>
            <circle cx={x + w / 2 + i * 62} cy={y + h / 2 - 48} r="14" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx={x + w / 2 + i * 62} cy={y + h / 2 + 48} r="14" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        ))}
        <rect x={x + 30} y={y + 22} width="150" height="46" rx="10" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4" />
        <text x={x + 105} y={y + 52} textAnchor="middle" fontFamily="monospace" fontSize="18" fontWeight="700" fill="#93C5FD">
          {'</> MEET'}
        </text>
      </g>
    );
  }
  if (variant === 1) {
    // ห้องเรียน: โต๊ะเรียน 3 ต้น + กระดาน
    return (
      <g>
        <rect x={x + 40} y={y + 26} width={w - 80} height="52" rx="10" fill="#1F2937" stroke="#FFFFFF" strokeWidth="4" />
        <text x={x + w / 2} y={y + 58} textAnchor="middle" fontSize="20" fill="#93C5FD" fontFamily="'Mali','Prompt',sans-serif">
          A B C ก ข ค
        </text>
        {[0, 1, 2].map((i) => (
          <TableArt key={i} x={x + 50 + i * ((w - 140) / 3)} y={y + h - 100} w={90} h={50} c={c} />
        ))}
        <circle cx={x + w - 46} cy={y + 120} r="16" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="3" />
      </g>
    );
  }
  if (variant === 2) {
    // มุมพัก: โซฟา + โต๊ะเล็ก + ต้นไม้
    return (
      <g>
        <SofaArt x={x + w / 2} y={y + h - 90} rot={0} c={c} />
        <TableArt x={x + w / 2 - 40} y={y + h / 2 - 10} w={80} h={44} c="#E7D7BC" />
        <PlantArt x={x + 46} y={y + 60} c="#4ADE80" />
        <PlantArt x={x + w - 46} y={y + 60} c="#34D399" />
        <WallClock x={x + w / 2} y={y + 36} />
      </g>
    );
  }
  // ห้องกิจกรรม: ชั้นวาง + โต๊ะเกม
  return (
    <g>
      <ShelfArt x={x + 40} y={y + 30} c={c} />
      <TableArt x={x + w / 2 - 80} y={y + h / 2 - 20} w={160} h={80} c="#E7D7BC" />
      <circle cx={x + w / 2 - 24} cy={y + h / 2 - 4} r="12" fill="#EF4444" />
      <circle cx={x + w / 2 + 24} cy={y + h / 2 + 8} r="12" fill="#3B82F6" />
      <PlantArt x={x + w - 52} y={y + h - 56} c="#4ADE80" />
    </g>
  );
};

export const BuildingInteriorArt: React.FC<{ layout: InteriorLayout; emoji: string }> = ({ layout, emoji }) => {
  const { zones, accent, name, short } = layout;
  return (
    <svg viewBox="0 0 1800 1200" className="pointer-events-none h-full w-full" role="img" aria-label={`ภายใน ${name}`}>
      {/* พื้นไม้ */}
      <rect x="0" y="0" width="1800" height="1200" fill="#E8D9BF" />
      {Array.from({ length: 20 }, (_, i) => (
        <line key={i} x1="0" y1={60 + i * 60} x2="1800" y2={60 + i * 60} stroke="#DFCDB0" strokeWidth="4" />
      ))}
      {[[300, 300], [1500, 300], [300, 900], [1500, 900]].map(([px, py], i) => (
        <rect key={`k${i}`} x={px - 30} y={py - 30} width="60" height="60" fill="#DFCDB0" opacity="0.6" />
      ))}

      {/* ผนังภายนอกตึก */}
      <rect x="34" y="34" width="1732" height="1132" rx="26" fill="none" stroke="#5A4C40" strokeWidth="26" />
      <rect x="34" y="34" width="1732" height="1132" rx="26" fill="none" stroke="#8C7E75" strokeWidth="6" />

      {/* ห้อง 4 ห้อง */}
      {zones.map((r, i) => (
        <g key={r.id}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="20" fill="#FFFFFF" opacity="0.55" />
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="20" fill={r.accent} opacity="0.14" />
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="20" fill="none" stroke="#5A4C40" strokeWidth="16" />
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="20" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="1 0" opacity="0.4" />
          {/* ช่องประตู (เจาะผนังฝั่งโถง) */}
          <rect x={r.door.x - 44} y={r.door.y - 16} width="88" height="32" rx="10" fill="#E8D9BF" />
          <rect x={r.door.x - 30} y={r.door.y - 8} width="60" height="16" rx="8" fill="#FFFFFF" stroke={r.accent} strokeWidth="3" />
          {/* หน้าต่างขอบนอก */}
          {r.windows.map((win, wi) => (
            <rect key={wi} x={win.x - 44} y={win.y - 16} width="88" height="32" rx="9" fill="#BDE3F7" stroke="#5A4C40" strokeWidth="6" />
          ))}
          {/* ป้ายชื่อห้อง */}
          <text
            x={r.x + r.w / 2}
            y={r.y + 34}
            textAnchor="middle"
            fontFamily="'Mali','Prompt',sans-serif"
            fontSize="24"
            fontWeight="700"
            fill="#241C15"
            stroke="#FFFFFF"
            strokeWidth="6"
            paintOrder="stroke"
          >
            {r.name}
          </text>
          <RoomFurniture r={r} variant={i} />
        </g>
      ))}

      {/* โถงกลาง: พรม + โซฟา + จอยินดีต้อนรับ + ต้นไม้ */}
      <ellipse cx="900" cy="620" rx="330" ry="170" fill={accent} opacity="0.16" />
      <ellipse cx="900" cy="620" rx="250" ry="120" fill={accent} opacity="0.14" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="18 14" />
      <SofaArt x={640} y={560} rot={-90} c={accent} />
      <SofaArt x={1160} y={560} rot={90} c={accent} />
      <SofaArt x={820} y={880} rot={180} c={accent} />
      <TableArt x={840} y={620} w={120} h={70} c="#E7D7BC" />
      <circle cx={880} cy={650} r="10" fill="#F472B6" />
      <circle cx={930} cy={640} r="10" fill="#38BDF8" />
      <PlantArt x={430} y={620} c="#4ADE80" />
      <PlantArt x={1370} y={620} c="#34D399" />
      <ShelfArt x={790} y={250} c="#8C6239" />
      <WallClock x={1010} y={290} />
      {/* ป้ายต้อนรับตึก */}
      <rect x="640" y="60" width="520" height="58" rx="18" fill={accent} stroke="#FFFFFF" strokeWidth="5" />
      <text x="900" y="100" textAnchor="middle" fontFamily="'Mali','Prompt',sans-serif" fontSize="30" fontWeight="700" fill="#FFFFFF">
        {emoji} {short} — โถงกลาง
      </text>
      <text x="900" y="1060" textAnchor="middle" fontFamily="'Mali','Prompt',sans-serif" fontSize="22" fontWeight="700" fill="#241C15" stroke="#FFFFFF" strokeWidth="5" paintOrder="stroke">
        {name} • ยินดีต้อนรับสู่ NU Campusia
      </text>
    </svg>
  );
};
