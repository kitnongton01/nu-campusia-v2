import { Clock3, GraduationCap, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import {
  AVATAR_SPRITES,
  CAMPUS_MOODLES,
  CHARACTER_TRAITS,
  NU_FACULTIES,
  NU_YEARS,
  SPRITE_OPTIONS,
} from '../data/worldData';
import { CampusMapArt } from './CampusMapArt';
import { AvatarUser, MoodleId, SpriteKey, UserRole } from '../types';

export const OnboardingV2: React.FC<{
  onJoin: (player: AvatarUser) => void;
  savedUser?: AvatarUser | null;
}> = ({ onJoin, savedUser }) => {
  const [role, setRole] = useState<UserRole>('judge');
  const [name, setName] = useState('กรรมการ VIP');
  const [sprite, setSprite] = useState<SpriteKey>('judge_vip');
  const [faculty, setFaculty] = useState<string>(NU_FACULTIES[0]);
  const [year, setYear] = useState<string>('ปี 2');
  const [traits, setTraits] = useState<string[]>(['สายคาเฟ่', 'บอร์ดเกม']);
  const [moodle, setMoodle] = useState<MoodleId>('happy');

  const applyPreset = (r: UserRole) => {
    setRole(r);
    if (r === 'judge') {
      setName('กรรมการ VIP');
      setSprite('judge_vip');
      setTraits(['สายคาเฟ่', 'บอร์ดเกม']);
    } else if (r === 'advisor') {
      setName('อ.ที่ปรึกษา มน.');
      setSprite('advisor');
      setTraits(['สายโค้ด/เทค', 'สายคาเฟ่']);
    } else {
      setName('นิสิต มน.');
      setSprite('girl_uniform');
      setTraits(['บอร์ดเกม', 'ทาสแมว มน.']);
    }
  };

  const toggleTrait = (label: string) => {
    setTraits((prev) => {
      if (prev.includes(label)) return prev.length > 1 ? prev.filter((x) => x !== label) : prev;
      if (prev.length >= 3) return [...prev.slice(1), label];
      return [...prev, label];
    });
  };

  const handleEnter = () => {
    onJoin({
      id: `v2-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || 'ชาว มน.',
      role,
      faculty:
        role === 'judge'
          ? 'กรรมการตัดสิน NU Hackathon'
          : role === 'advisor'
          ? `อาจารย์ • ${faculty}`
          : `นิสิต ${faculty} • ${year}`,
      traits,
      moodle,
      lineId: `nu_${Math.random().toString(36).slice(2, 7)}`,
      isLivePlayer: true,
      facing: 'right',
      x: 1950 + Math.floor(Math.random() * 160),
      y: 1270 + Math.floor(Math.random() * 70),
      chatBubble: role === 'judge' ? 'สวัสดีครับ แวะมาเดินชมโลก 2.5D!' : 'สวัสดีทุกคน ทักได้นะ!',
      sprite,
    });
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto bg-[#F7F1E8] p-4">
      <div className="pointer-events-none absolute -inset-16 opacity-35 blur-[3px]">
        <CampusMapArt className="h-full w-full" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFF6EC]/70 via-[#F7F1E8]/40 to-[#F7F1E8]/80" />

      <div className="fade-up relative z-10 my-auto w-full max-w-[364px] rounded-[30px] border border-white/80 bg-white/95 p-5 shadow-[0_24px_60px_-24px_rgba(36,28,21,0.35)] backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-center gap-1.5 rounded-full bg-[#FFF1E6] px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-[#EA580C]">
          <Sparkles className="h-3.5 w-3.5" />
          NU CAMPUSIA V2 • PROXIMITY & WINDOW PEEK
        </div>

        {/* Resume saved session — เข้าต่อทันทีไม่ต้องตั้งค่าใหม่ */}
        {savedUser && (
          <button
            type="button"
            onClick={() => onJoin(savedUser)}
            className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-[#16A34A]/25 bg-[#E7F8EE] p-3 text-left transition hover:scale-[1.02]"
          >
            <img
              src={AVATAR_SPRITES[savedUser.sprite]}
              alt=""
              className="h-10 w-8 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-[#15803D]">
                กลับมาเล่นต่อเป็น {savedUser.name}
              </p>
              <p className="truncate text-[10px] font-semibold text-[#4D9A6B]">{savedUser.faculty}</p>
            </div>
            <span className="btn-primary shrink-0 rounded-full px-3 py-1.5 text-[10px] font-extrabold">
              เข้าต่อ →
            </span>
          </button>
        )}

        <h1 className="font-cute text-center text-[23px] text-[#241C15]">สร้างตัวตนชาว มน.</h1>
        <p className="mb-4 text-center text-[11.5px] font-medium text-[#6E6257]">
          เลือกจุดเด่นติดตัว (Traits) + คณะของคุณ แล้วเดินส่องห้องได้เลย
        </p>

        {/* Step 1: 1-Tap Role Preset */}
        <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F6F1E9] p-1">
          {(
            [
              ['judge', '🏆 กรรมการ'],
              ['student', '🎓 นิสิต'],
              ['advisor', '👩‍🏫 อาจารย์'],
            ] as [UserRole, string][]
          ).map(([r, label]) => (
            <button
              key={r}
              type="button"
              onClick={() => applyPreset(r)}
              className={`rounded-xl py-2 text-xs font-bold transition-all duration-150 ${
                role === r
                  ? 'bg-white text-[#EA580C] shadow-sm'
                  : 'text-[#6E6257] hover:bg-white/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Step 2: Avatar & Name */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {SPRITE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSprite(opt.key)}
              className={`flex w-[68px] shrink-0 flex-col items-center rounded-2xl border p-1.5 transition-all duration-150 ${
                sprite === opt.key
                  ? 'border-[#EA580C] bg-[#FFF1E6] shadow-[0_6px_14px_-8px_rgba(234,88,12,0.6)]'
                  : 'border-[#241C15]/10 bg-[#F6F1E9] hover:border-[#EA580C]/40'
              }`}
            >
              <img
                src={AVATAR_SPRITES[opt.key]}
                alt={opt.label}
                className={`h-14 w-11 object-contain ${sprite === opt.key ? 'animate-float-slow' : ''}`}
              />
              <span className="mt-1 truncate text-[10px] font-bold text-[#241C15]">{opt.label}</span>
            </button>
          ))}
        </div>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อที่แสดงบนหัวอวตาร..."
          className="field mb-2.5"
        />

        {/* Faculty + Year — หัวใจของเรื่อง cross-faculty */}
        <div className="mb-3 flex gap-2">
          <label className="relative flex-1">
            <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A2948A]" />
            <select
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="field appearance-none pl-8 pr-7 text-[11.5px]"
            >
              {NU_FACULTIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="field w-[118px] appearance-none px-3 text-[11.5px]"
          >
            {NU_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Step 3: Character Traits (Max 3) */}
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-bold text-[#241C15]">Character Traits (สูงสุด 3)</span>
          <span className="text-[10px] font-extrabold text-[#EA580C]">{traits.length}/3</span>
        </div>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {CHARACTER_TRAITS.map((t) => {
            const active = traits.includes(t.label);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTrait(t.label)}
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

        {/* Step 4: Campus Moodle */}
        <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#241C15]">
          <Clock3 className="h-3.5 w-3.5 text-[#A2948A]" />
          อารมณ์วันนี้ (Campus Moodle)
        </p>
        <div className="mb-4 grid grid-cols-2 gap-1.5">
          {CAMPUS_MOODLES.map((m) => {
            const active = moodle === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoodle(m.id)}
                style={
                  active
                    ? { backgroundColor: m.bg, color: m.color, borderColor: m.color }
                    : undefined
                }
                className={`rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-bold transition-all duration-150 ${
                  active ? '' : 'border-transparent bg-[#F6F1E9] text-[#5C5048] hover:bg-[#EFE7DA]'
                }`}
              >
                {m.emoji} {m.label}
              </button>
            );
          })}
        </div>

        <button type="button" onClick={handleEnter} className="btn-primary w-full rounded-2xl py-3 text-sm">
          🚀 เข้าสู่โถง ม.นเรศวร 2.5D ทันที
        </button>
      </div>
    </div>
  );
};
