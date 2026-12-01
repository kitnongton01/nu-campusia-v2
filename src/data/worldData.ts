import {
  AvatarUser,
  DecorKey,
  MoodleOption,
  PlacedDecor,
  RoomZone,
  SpriteKey,
  StickyNote,
  StudyRoomItem,
  TraitOption,
} from '../types';

export const AVATAR_SPRITES: Record<SpriteKey, string> = {
  girl_uniform: '/assets/avatars/girl_uniform.png',
  boy_uniform: '/assets/avatars/boy_uniform.png',
  eng_shop: '/assets/avatars/eng_shop.png',
  hoodie: '/assets/avatars/hoodie.png',
  advisor: '/assets/avatars/advisor.png',
  judge_vip: '/assets/avatars/judge_vip.png',
};

export const SPRITE_OPTIONS: { key: SpriteKey; label: string }[] = [
  { key: 'girl_uniform', label: 'นิสิตหญิง' },
  { key: 'boy_uniform', label: 'นิสิตชาย' },
  { key: 'eng_shop', label: 'เสื้อช็อป' },
  { key: 'hoodie', label: 'ฮู้ดพาสเทล' },
  { key: 'advisor', label: 'อาจารย์' },
  { key: 'judge_vip', label: 'กรรมการ VIP' },
];

// Character Traits (Project Zomboid-inspired cozy personality traits!)
export const CHARACTER_TRAITS: TraitOption[] = [
  { id: 'night_owl', emoji: '🦉', label: 'นกฮูกนอนดึก', desc: 'ชอบอ่านหนังสือ/คุยตอนค่ำ' },
  { id: 'cafe_lover', emoji: '☕', label: 'สายคาเฟ่', desc: 'ขาดกาแฟไม่ได้ ชอบนั่งชิล' },
  { id: 'silent_study', emoji: '📚', label: 'สายติวเงียบ', desc: 'โฟกัสอ่าน PDF เป็นเพื่อนกัน' },
  { id: 'boardgame', emoji: '🎲', label: 'บอร์ดเกม', desc: 'ชวนเล่นเกมได้ทุกเย็น' },
  { id: 'coder', emoji: '💻', label: 'สายโค้ด/เทค', desc: 'ชอบทำโปรเจกต์และ Hackathon' },
  { id: 'music', emoji: '🎧', label: 'สายดนตรี', desc: 'ฟังเพลง/เล่นดนตรีผ่อนคลาย' },
  { id: 'cat_lover', emoji: '🐱', label: 'ทาสแมว มน.', desc: 'เอ็นดูน้องแมวรอบมอ' },
  { id: 'friendly', emoji: '✨', label: 'เฟรนด์ลี่', desc: 'ยินดีต้อนรับเพื่อนต่างคณะ' },
];

// Campus Moodles (Cozy Emotional Status Indicators)
export const CAMPUS_MOODLES: MoodleOption[] = [
  { id: 'happy', emoji: '😊', label: 'สดใสพร้อมคุย', color: '#15803D', bg: '#DCFCE7' },
  { id: 'coffee', emoji: '☕', label: 'ง่วง/อยากกาแฟ', color: '#9A3412', bg: '#FFEDD5' },
  { id: 'studying', emoji: '📚', label: 'ปั่นงานใกล้สอบ', color: '#0369A1', bg: '#E0F2FE' },
  { id: 'chatty', emoji: '💬', label: 'อยากหาเพื่อนคุย', color: '#6B21A8', bg: '#F3E8FF' },
];

// แผนที่ ม.นเรศวร (พิษณุโลก) สไตล์ The Sims — วิทยาเขตใหญ่ 4000x2800
// (กลุ่มสุขภาพ NW / ตึกกลาง-ลานกลาง / วิทย์-วิศว-สื่อ E / มนุษย์-ศึกษา-กฎหมาย-บริหาร W / กีฬา-เกษตร S)
export const ROOM_ZONES: RoomZone[] = [
  {
    id: 'room-medicine',
    name: 'คณะแพทยศาสตร์ & รพ.หริภุญชัย',
    short: 'แพทย์ฯ & รพ.หริภุญชัย',
    subtitle: 'หมอนเรศวร & โรงพยาบาลสอน',
    accent: '#DC2626',
    x: 520,
    y: 520,
    w: 620,
    h: 380,
    door: { x: 830, y: 900 },
    windows: [{ x: 620, y: 900 }, { x: 1140, y: 700 }],
    entryPoint: { x: 830, y: 830 },
  },
  {
    id: 'room-nursing',
    name: 'คณะพยาบาลศาสตร์',
    short: 'พยาบาลฯ',
    subtitle: 'หมอพยาบาลหัวใจเกินร้อย',
    accent: '#EC4899',
    x: 520,
    y: 1020,
    w: 500,
    h: 330,
    door: { x: 770, y: 1350 },
    windows: [{ x: 620, y: 1350 }],
    entryPoint: { x: 770, y: 1280 },
  },
  {
    id: 'room-dentistry',
    name: 'คณะทันตแพทยศาสตร์',
    short: 'ทันตะ',
    subtitle: 'หมอฟัน มน.',
    accent: '#0EA5E9',
    x: 1240,
    y: 520,
    w: 480,
    h: 350,
    door: { x: 1480, y: 870 },
    windows: [{ x: 1650, y: 690 }],
    entryPoint: { x: 1480, y: 800 },
  },
  {
    id: 'room-pharmacy',
    name: 'คณะเภสัชศาสตร์',
    short: 'เภสัชฯ',
    subtitle: 'หมอยา มน.',
    accent: '#059669',
    x: 1240,
    y: 1010,
    w: 480,
    h: 340,
    door: { x: 1480, y: 1350 },
    windows: [{ x: 1240, y: 1180 }],
    entryPoint: { x: 1480, y: 1280 },
  },
  {
    id: 'room-publichealth',
    name: 'คณะสาธารณสุขศาสตร์',
    short: 'สาธารณสุขฯ',
    subtitle: 'สายสุขภาพชุมชน',
    accent: '#0891B2',
    x: 1840,
    y: 520,
    w: 470,
    h: 350,
    door: { x: 2075, y: 870 },
    windows: [{ x: 2260, y: 690 }],
    entryPoint: { x: 2075, y: 800 },
  },
  {
    id: 'room-library',
    name: 'หอสมุดกาญจนาภิเษก & ห้องติว PDF',
    short: 'หอสมุด',
    subtitle: 'อ่านชีทสรุป Follow-Me ร่วมกัน',
    accent: '#0284C7',
    x: 2440,
    y: 480,
    w: 640,
    h: 430,
    door: { x: 2760, y: 910 },
    windows: [{ x: 2600, y: 910 }, { x: 3080, y: 690 }],
    entryPoint: { x: 2760, y: 840 },
  },
  {
    id: 'room-kwanmuang',
    name: 'อาคารขวัญเมือง (บริหารกลาง)',
    short: 'ขวัญเมือง',
    subtitle: 'สำนักงานมหาวิทยาลัย & กองกิจการนิสิต',
    accent: '#D97706',
    x: 2440,
    y: 1000,
    w: 560,
    h: 360,
    door: { x: 2720, y: 1360 },
    windows: [{ x: 2560, y: 1360 }, { x: 3000, y: 1180 }],
    entryPoint: { x: 2720, y: 1290 },
  },
  {
    id: 'room-auditorium',
    name: 'หอประชุมมหาจักรพรรดิ์',
    short: 'หอประชุม',
    subtitle: 'จัดอีเวนต์/รับปริญญาของ มน.',
    accent: '#9333EA',
    x: 3160,
    y: 480,
    w: 560,
    h: 420,
    door: { x: 3440, y: 900 },
    windows: [{ x: 3260, y: 690 }],
    entryPoint: { x: 3440, y: 830 },
  },
  {
    id: 'room-science',
    name: 'คณะวิทยาศาสตร์',
    short: 'วิทย์ฯ',
    subtitle: 'ห้องแล็บ & สายวิทยาศาสตร์',
    accent: '#2563EB',
    x: 3160,
    y: 1020,
    w: 500,
    h: 360,
    door: { x: 3410, y: 1380 },
    windows: [{ x: 3660, y: 1200 }],
    entryPoint: { x: 3410, y: 1310 },
  },
  {
    id: 'room-engineering',
    name: 'คณะวิศวกรรมศาสตร์',
    short: 'วิศวฯ',
    subtitle: 'โครงการ & หุ่นยนต์นเรศวร',
    accent: '#16A34A',
    x: 3160,
    y: 1500,
    w: 500,
    h: 380,
    door: { x: 3410, y: 1880 },
    windows: [{ x: 3660, y: 1690 }],
    entryPoint: { x: 3410, y: 1810 },
  },
  {
    id: 'room-advisor',
    name: 'ห้องพัก อ.สมชาย (วิศวฯ)',
    short: 'ห้อง อ.สมชาย',
    subtitle: 'ให้คำปรึกษา & โพสต์อิทคำถาม',
    accent: '#15803D',
    x: 3160,
    y: 1980,
    w: 340,
    h: 240,
    door: { x: 3330, y: 2220 },
    windows: [{ x: 3240, y: 2220 }],
    entryPoint: { x: 3330, y: 2150 },
  },
  {
    id: 'room-dmit',
    name: 'คณะสื่อดิจิทัลฯ (DMIT)',
    short: 'สื่อดิจิทัลฯ',
    subtitle: 'เกม/สื่อ/เทคโนโลยีสารสนเทศ',
    accent: '#4F46E5',
    x: 2440,
    y: 1560,
    w: 520,
    h: 360,
    door: { x: 2700, y: 1920 },
    windows: [{ x: 2440, y: 1740 }],
    entryPoint: { x: 2700, y: 1850 },
  },
  {
    id: 'room-architecture',
    name: 'คณะสถาปัตยกรรมศาสตร์',
    short: 'สถาปัตย์',
    subtitle: 'ออกแบบ & วาดเขียน',
    accent: '#C2410C',
    x: 3160,
    y: 2340,
    w: 520,
    h: 330,
    door: { x: 3420, y: 2340 },
    windows: [{ x: 3560, y: 2500 }],
    entryPoint: { x: 3420, y: 2410 },
  },
  {
    id: 'room-agriculture',
    name: 'คณะเกษตรศาสตร์ฯ',
    short: 'เกษตรฯ',
    subtitle: 'เกษตร & ทรัพยากรธรรมชาติ',
    accent: '#65A30D',
    x: 2440,
    y: 2040,
    w: 520,
    h: 340,
    door: { x: 2700, y: 2040 },
    windows: [{ x: 2560, y: 2380 }],
    entryPoint: { x: 2700, y: 2110 },
  },
  {
    id: 'room-cafe',
    name: 'โรงอาหารกลาง & คาเฟ่นิสิต',
    short: 'โรงอาหารกลาง',
    subtitle: 'พักเหนื่อย จิบกาแฟ คุยเล่น',
    accent: '#EA580C',
    x: 1860,
    y: 1560,
    w: 460,
    h: 330,
    door: { x: 2090, y: 1560 },
    windows: [{ x: 2250, y: 1720 }],
    entryPoint: { x: 2090, y: 1630 },
  },
  {
    id: 'room-club',
    name: 'ห้องชมรม & บอร์ดเกม',
    short: 'ห้องชมรม',
    subtitle: 'หาเพื่อนต่างคณะ & เล่นเกม',
    accent: '#C026D3',
    x: 1300,
    y: 1560,
    w: 460,
    h: 330,
    door: { x: 1530, y: 1560 },
    windows: [{ x: 1400, y: 1720 }],
    entryPoint: { x: 1530, y: 1630 },
  },
  {
    id: 'room-humanities',
    name: 'คณะมนุษยศาสตร์ฯ',
    short: 'มนุษย์ฯ',
    subtitle: 'ภาษา จิตวิทยา สังคม',
    accent: '#7C3AED',
    x: 520,
    y: 1560,
    w: 560,
    h: 360,
    door: { x: 800, y: 1920 },
    windows: [{ x: 640, y: 1740 }],
    entryPoint: { x: 800, y: 1850 },
  },
  {
    id: 'room-education',
    name: 'คณะศึกษาศาสตร์',
    short: 'ศึกษาฯ',
    subtitle: 'สายครู & การสอน',
    accent: '#D97706',
    x: 520,
    y: 2040,
    w: 560,
    h: 340,
    door: { x: 800, y: 2380 },
    windows: [{ x: 640, y: 2210 }],
    entryPoint: { x: 800, y: 2310 },
  },
  {
    id: 'room-law',
    name: 'คณะกฎหมายฯ',
    short: 'กฎหมายฯ',
    subtitle: 'นิติศาสตร์ & รัฐประศาสน์',
    accent: '#475569',
    x: 1240,
    y: 2040,
    w: 480,
    h: 330,
    door: { x: 1480, y: 2040 },
    windows: [{ x: 1650, y: 2200 }],
    entryPoint: { x: 1480, y: 2110 },
  },
  {
    id: 'room-business',
    name: 'คณะบริหารธุรกิจฯ',
    short: 'บริหารฯ',
    subtitle: 'MBA & โลจิสติกส์ มน.',
    accent: '#E11D48',
    x: 1860,
    y: 2040,
    w: 500,
    h: 340,
    door: { x: 2110, y: 2040 },
    windows: [{ x: 2280, y: 2210 }],
    entryPoint: { x: 2110, y: 2110 },
  },
  {
    id: 'room-stadium',
    name: 'สนามกีฬาสมโภชน์ 700 ปี',
    short: 'สนามกีฬา 700 ปี',
    subtitle: 'วิ่ง/ฟุตบอล/กิจกรรมใหญ่',
    accent: '#22C55E',
    x: 1500,
    y: 2460,
    w: 1150,
    h: 240,
    door: { x: 2075, y: 2460 },
    windows: [{ x: 1600, y: 2620 }],
    entryPoint: { x: 2075, y: 2530 },
  },
];



/* ——— ฉากภายในตึก (World Map → เข้าไปข้างใน): โถงกลาง + ห้อง 4 ห้อง ตั้งชื่อตามตึก ——— */
export const INTERIOR_WIDTH = 1800;
export const INTERIOR_HEIGHT = 1200;
export const INTERIOR_HALL = { x: 900, y: 620 };

const INTERIOR_ROOM_NAMES: Record<string, [string, string, string, string]> = {
  'room-library': ['ห้องอ่านเงียบ', 'ห้องติว PDF (Follow-Me)', 'มุมอ่านชิล', 'ห้องสื่อการสอน'],
  'room-cafe': ['โซนคาเฟ่', 'มุมถ่ายรูป', 'โต๊ะชมวิว', 'มุมเกมการ์ด'],
  'room-club': ['โต๊ะบอร์ดเกม', 'ห้องซ้อมดนตรี', 'มุมแมว มน.', 'ห้องวาดรูป'],
  'room-advisor': ['โซนคุยส่วนตัว', 'โต๊ะปรึกษาโปรเจกต์', 'มุมโพสต์อิท', 'มุมชาชิมชาล'],
  'room-medicine': ['ห้องซ้อมผู้ป่วยจำลอง', 'ห้องเรียนกายวิภาค', 'มุมพักหมอฝึกงาน', 'ห้องตรวจฝึก'],
  'room-nursing': ['ห้องซ้อมพยาบาล', 'ห้องเรียนพยาบาล', 'มุมพักเหนื่อย', 'ห้องจำลอง ICU'],
  'room-dentistry': ['ห้องตรวจฟันจำลอง', 'ห้องแล็บทันตะ', 'มุมพักคลินิก', 'ห้องเรียนรังสี'],
  'room-pharmacy': ['ห้องแล็บยา', 'ห้องจ่ายยาจำลอง', 'มุมพักสูตรยา', 'ห้องเรียนเภสัช'],
  'room-publichealth': ['ห้องวิเคราะห์ข้อมูล', 'ห้องซ้อมภาคสนาม', 'มุมสุขภาพจิต', 'ห้องเรียนอนามัย'],
  'room-science': ['ห้องแล็บเคมี', 'ห้องแล็บไบโอ', 'มุมอ่านงานวิจัย', 'ห้องกล้องจุลทรรศน์'],
  'room-engineering': ['ห้องเวิร์กช็อป', 'ห้องหุ่นยนต์', 'มุมโครงงาน', 'ห้องวงจร'],
  'room-dmit': ['ห้องเกม/แอนิเมชัน', 'ห้องตัดต่อ', 'มุมเดโมโปรเจกต์', 'ห้องแล็บ IoT'],
  'room-architecture': ['สตูดิโอออกแบบ', 'ห้องรายงานโครงการ', 'มุมมอดูเล', 'ห้องวัสดุ'],
  'room-agriculture': ['โรงเรือนทดลอง', 'ห้องปฏิบัติการดิน', 'มุมแปลงปลูก', 'ห้องสัตว์ศึกษา'],
  'room-humanities': ['ห้องสัมมนาภาษา', 'ห้องจิตวิทยา', 'มุมอ่านหนังสือ', 'ห้องโต้วาที'],
  'room-education': ['ห้องซ้อมสอน', 'ห้องสื่อการสอน', 'มุมพักครูฝึก', 'ห้องจิตวิทยาการศึกษา'],
  'room-law': ['ห้องศาลจำลอง', 'ห้องสมุดกฎหมาย', 'มุมปรึกษาคดี', 'ห้องซ้อมวางทูล'],
  'room-business': ['ห้องซ้อมพิตช์', 'ห้องสตาร์ทอัพ', 'มุมตลาดจำลอง', 'ห้องประชุม MBA'],
  'room-logistics': ['ห้องซัพพลายจำลอง', 'ห้องเรียนโลจิสติกส์', 'มุมพักพาร์ทไทม์', 'ห้องวิเคราะห์ข้อมูล'],
  'room-kwanmuang': ['ห้องรับสมัครนิสิต', 'กองกิจการนิสิต', 'มุมช่วยเหลือนิสิต', 'ห้องประชุมผู้บริหาร'],
  'room-auditorium': ['บ้านหลังเวที', 'ห้องซ้อมพิธี', 'มุมถ่ายภาพจำลอง', 'ห้องอุปกรณ์เวที'],
  'room-stadium': ['ห้องล็อกเกอร์', 'โรงยิมจำลอง', 'มุมฟิตเนส', 'ห้องประชุมโค้ช'],
  'room-architecture2': ['ห้องประชุม', 'ห้องเรียน', 'มุมพักผ่อน', 'ห้องกิจกรรม'],
};


// NPC ประจำตึก — เข้าตึกไหนก็มีคนอยู่ข้างใน 2-3 คน คุย/กระซิบได้
const INTERIOR_NPCS: Record<
  string,
  Array<{ name: string; sprite: SpriteKey; line: string; year?: string }>
> = {
  'room-library': [
    { name: 'พี่บรรณารักษ์แพร', sprite: 'girl_uniform', line: 'ห้องอ่านเงียบอยู่มุมบนซ้ายนะ มุมนี้คุยได้เต็มที่ค่ะ' },
    { name: 'น้องตาล ปี 1', sprite: 'hoodie', year: 'ปี 1', line: 'กำลังหาตำราเตรียมสอบอยู่ค่ะ ใครมีเล่มไหนโอนได้จ้า' },
  ],
  'room-cafe': [
    { name: 'พี่บาริสต้าเม', sprite: 'eng_shop', line: 'เมนูร้อนออกใหม่ค่ะ ชวนคุยได้ทุกโต๊ะ~' },
    { name: 'น้องมอส ปี 2', sprite: 'boy_uniform', year: 'ปี 2', line: 'โต๊ะชมวิวว่างพอดี นั่งได้เลยครับ' },
  ],
  'room-club': [
    { name: 'บอสเกมเก่ง', sprite: 'boy_uniform', line: 'โต๊ะบอร์ดเกมเปิดโต๊ะใหม่แล้ว มาเลย!' },
    { name: 'น้องแก้ม ปี 1', sprite: 'girl_uniform', year: 'ปี 1', line: 'สอนเล่นเกมใหม่ให้ฟรีค่ะ ไม่ต้องมีประสบการณ์' },
  ],
  'room-advisor': [
    { name: 'อ.สมชาย', sprite: 'advisor', line: 'วันนี้ว่างถึง 16:30 น. นั่งคุยโต๊ะปรึกษาได้เลยครับ' },
    { name: 'น้องฝ่ายทะเบียนมายด์', sprite: 'girl_uniform', line: 'เอกสาร/แบบฟอร์มถามหนูได้ค่ะ' },
  ],
  'room-medicine': [
    { name: 'หมอหนุ่ย ปี 4', sprite: 'boy_uniform', year: 'ปี 4', line: 'ห้องซ้อมผู้ป่วยจำลองเปิดให้เข้าดูได้ครับ' },
    { name: 'พี่หมอฟ้า', sprite: 'girl_uniform', line: 'ใครสนใจห้องผ่าตัดจำลอง ตามมาค่ะ' },
  ],
  'room-nursing': [
    { name: 'พี่พยาบาลหมิว', sprite: 'girl_uniform', line: 'จำลอง ICU อยู่ห้องขวาล่างค่ะ' },
    { name: 'น้องยิ้ม ปี 2', sprite: 'hoodie', year: 'ปี 2', line: 'มาซ้อมวัดความดันกันค่ะ ฟรี!' },
  ],
  'room-dentistry': [
    { name: 'หมอฟันต้ล', sprite: 'boy_uniform', line: 'ห้องแล็บทันตะเปิดชมได้ครับ อย่าแตะเครื่องนะครับ' },
    { name: 'น้องเก้า ปี 3', sprite: 'girl_uniform', year: 'ปี 3', line: 'คอร์สขัดฟันใกล้เต็มแล้วนะคะ' },
  ],
  'room-pharmacy': [
    { name: 'พี่เภสัชมดา', sprite: 'girl_uniform', line: 'จ่ายยาจำลองอยู่ห้องซ้ายค่ะ ลองเล่นดูได้' },
    { name: 'น้องยาหม่อง ปี 1', sprite: 'hoodie', year: 'ปี 1', line: 'มีตำราสมุนไพรให้อ่านฟรีค่ะ' },
  ],
  'room-publichealth': [
    { name: 'พี่เจมส์สาธารณสุข', sprite: 'eng_shop', line: 'ห้องวิเคราะห์ข้อมูลเปิดแล้วครับ' },
    { name: 'น้องใจดี ปี 2', sprite: 'girl_uniform', year: 'ปี 2', line: 'มุมสุขภาพจิตมีชาให้ฟรีค่ะ' },
  ],
  'room-science': [
    { name: 'พี่วิทย์เต้', sprite: 'boy_uniform', line: 'ห้องแล็บเคมีเพิ่งเปิด อย่าแตะของนะครับ 555' },
    { name: 'น้องแล็บปุ้ย', sprite: 'girl_uniform', line: 'กล้องจุลทรรศน์ชุดใหม่มาแล้วค่ะ' },
  ],
  'room-engineering': [
    { name: 'พี่วิศว์ปอนด์', sprite: 'eng_shop', line: 'หุ่นยนต์รอบสาธิตอีก 10 นาทีครับ' },
    { name: 'น้องหุ่นยนต์นก', sprite: 'hoodie', line: 'เวิร์กช็อปบัดกรีเปิดแล้วครับ' },
  ],
  'room-dmit': [
    { name: 'พี่เดฟเกมเมอร์', sprite: 'eng_shop', line: 'เดโมเกมโปรเจกต์ปี 3 เล่นได้จริงครับ!' },
    { name: 'น้องกราฟิกมายด์', sprite: 'girl_uniform', line: 'ห้องตัดต่อว่าง จองไว้ได้ค่ะ' },
  ],
  'room-architecture': [
    { name: 'พี่สถาปัตโตน', sprite: 'eng_shop', line: 'โมเดลรุ่นพี่ติดอยู่รอบห้อง ชมได้ครับ' },
    { name: 'น้องเข็ดหมึก ปี 3', sprite: 'hoodie', year: 'ปี 3', line: 'กำลังรีไคล์แปลนค่ะ เดี๋ยวเสร็จโชว์ให้ดูค่ะ' },
  ],
  'room-agriculture': [
    { name: 'พี่เกษตรดิน', sprite: 'boy_uniform', line: 'โรงเรือนทดลองปลูกผักไฮโดรจริงครับ' },
    { name: 'น้องต้นไม้ ปี 1', sprite: 'girl_uniform', year: 'ปี 1', line: 'แจกต้นไม้จิ๋วทุกคนที่แวะมาค่ะ' },
  ],
  'room-humanities': [
    { name: 'พี่มนุษย์ปอ', sprite: 'girl_uniform', line: 'ห้องสัมมนาภาษาเปิดทุกวันพุธค่ะ' },
    { name: 'น้องจิตวิทยาเจไน', sprite: 'hoodie', line: 'มุมอ่านหนังสือจิตวิทยานี้ชิลมากค่ะ' },
  ],
  'room-education': [
    { name: 'พี่ครูแพรวา', sprite: 'girl_uniform', line: 'ห้องซ้อมสอนมีไมค์ให้ลองค่ะ' },
    { name: 'น้องฝึกสอนก้อง', sprite: 'boy_uniform', line: 'มุมสื่อการสอนมีของเล่นเยอะเลยครับ' },
  ],
  'room-law': [
    { name: 'พี่ทนายไอซ์', sprite: 'eng_shop', line: 'ศาลจำลองซ้อมปิดคดีอยู่ครับ เข้าชมได้' },
    { name: 'น้องนิติพลอย', sprite: 'girl_uniform', line: 'ห้องสมุดกฎหมายชั้นนี้เงียบสงบค่ะ' },
  ],
  'room-business': [
    { name: 'พี่ MBA เจษ', sprite: 'eng_shop', line: 'ห้องซ้อมพิตช์เปิดให้ฝึกทุกวันครับ' },
    { name: 'น้องสตาร์ทอัพมายด์', sprite: 'girl_uniform', line: 'ตลาดจำลองเปิดแลกของด้วยคะแนนค่ะ' },
  ],
  'room-kwanmuang': [
    { name: 'พี่เจ้าหน้าที่หนึ่ง', sprite: 'advisor', line: 'กองกิจการนิสิตอยู่ห้องขวาบนครับ' },
    { name: 'น้องมายด์นิสิตสัมพันธ์', sprite: 'girl_uniform', line: 'ป้ายโครงการถามหนูได้ค่ะ' },
  ],
  'room-auditorium': [
    { name: 'พี่ทีมเวทีโอเล', sprite: 'eng_shop', line: 'ซ้อมพิธีปริญญาอยู่ ชมได้จากอัฒจันทร์ครับ' },
    { name: 'น้องซาวด์เช็คปุ้ย', sprite: 'girl_uniform', line: 'จอใหญ่ 4K เปิดให้ดูเดโมค่ะ' },
  ],
  'room-stadium': [
    { name: 'พี่โค้ชตั้ม', sprite: 'eng_shop', line: 'ลู่วิ่งเปิด 6 ทาง อุณหภูมิกำลังดีครับ' },
    { name: 'นักกีฬาน้องขวัญ', sprite: 'hoodie', line: 'มาซ้อมส่งแท่งคู่กันไหมคะ' },
  ],
  'room-logistics': [
    { name: 'พี่โลจิสติกส์เจไน', sprite: 'eng_shop', line: 'ห้องซัพพลายจำลองเปิดชมครับ' },
  ],
};

const GENERIC_NPC_REPLIES = [
  'จ้า! ยินดีช่วยเหลือค่ะ มาคุยกันได้เลย~',
  'อยู่ประจำตึกนี้ค่ะ อะไรถามหนูได้เลย',
  'ว้าว ดีใจที่แวะมาค่ะ วันนี้ว่างทั้งวัน!',
  'จริงๆ ห้องนี้ชิลสุดในตึกเลยนะคะ',
];

export interface InteriorLayout {
  roomId: string;
  name: string;
  short: string;
  accent: string;
  zones: RoomZone[];
  npcs: AvatarUser[];
}

const INTERIOR_ACCENTS = ['#0EA5E9', '#F59E0B', '#EC4899', '#8B5CF6'];

// ผังภายในตึก: โถงกลาง + ห้อง 4 ห้องที่มุม (มีประตูหันเข้าโถง + หน้าต่างขอบนอก)
export function interiorLayoutFor(roomId: string): InteriorLayout {
  const campus = ROOM_ZONES.find((r) => r.id === roomId);
  const base = campus ?? ROOM_ZONES[0];
  const names = INTERIOR_ROOM_NAMES[roomId] ?? INTERIOR_ROOM_NAMES['room-architecture2'];
  const short = base.short ?? base.name;
  const mk = (i: number, id: string, name: string, x: number, y: number, w: number, h: number, door: RoomZone['door'], windows: RoomZone['windows'], entry: RoomZone['entryPoint'], accent: string): RoomZone => ({
    id,
    name,
    short: name,
    subtitle: `${short} • ชั้น 1`,
    accent,
    x,
    y,
    w,
    h,
    door,
    windows,
    entryPoint: entry,
  });
  const npcSpecs = INTERIOR_NPCS[roomId] ?? [{ name: 'น้องพนักงานตึก', sprite: 'girl_uniform', line: 'ยินดีต้อนรับค่ะ!' }];
  const npcs: AvatarUser[] = npcSpecs.slice(0, 2).map((spec, i) => ({
    id: `npc-${roomId}-${i}`,
    name: spec.name,
    role: 'student' as const,
    faculty: `${short} • ทีมประจำตึก`,
    year: spec.year,
    traits: ['เฟรนด์ลี่'],
    moodle: (i % 2 ? 'chatty' : 'happy') as AvatarUser['moodle'],
    lineId: `int_${roomId}_${i}`,
    facing: i % 2 ? 'left' : 'right',
    x: i === 0 ? 1120 : 1440,
    y: i === 0 ? 720 : 300,
    chatBubble: spec.line,
    sprite: spec.sprite,
    locationOverride: i === 0 ? `${short} • โถงกลาง` : names[1],
  }));

  const zones: RoomZone[] = [
    mk(0, `${roomId}-r1`, names[0], 110, 110, 480, 320, { x: 350, y: 430 }, [{ x: 110, y: 270 }, { x: 350, y: 110 }], { x: 350, y: 360 }, base.accent),
    mk(1, `${roomId}-r2`, names[1], 1210, 110, 480, 320, { x: 1450, y: 430 }, [{ x: 1690, y: 270 }, { x: 1450, y: 110 }], { x: 1450, y: 360 }, INTERIOR_ACCENTS[1]),
    mk(2, `${roomId}-r3`, names[2], 110, 760, 480, 320, { x: 350, y: 760 }, [{ x: 110, y: 920 }, { x: 350, y: 1080 }], { x: 350, y: 830 }, INTERIOR_ACCENTS[2]),
    mk(3, `${roomId}-r4`, names[3], 1210, 760, 480, 320, { x: 1450, y: 760 }, [{ x: 1690, y: 920 }, { x: 1450, y: 1080 }], { x: 1450, y: 830 }, INTERIOR_ACCENTS[3]),
  ];
  return { roomId, name: base.name, short, accent: base.accent, zones, npcs };
}


// คณะ/หน่วยงานหลักของ ม.นเรศวร ครบตามจริง (15 คณะ + วิทยาลัยนานาชาติ)
export const NU_FACULTIES: string[] = [
  'แพทยศาสตร์',
  'พยาบาลศาสตร์',
  'ทันตแพทยศาสตร์',
  'เภสัชศาสตร์',
  'สาธารณสุขศาสตร์',
  'วิทยาศาสตร์',
  'วิศวกรรมศาสตร์',
  'เกษตรศาสตร์ ทรัพยากรธรรมชาติและสิ่งแวดล้อม',
  'สถาปัตยกรรมศาสตร์',
  'บริหารธุรกิจและการบัญชี',
  'โลจิสติกส์และธุรกิจศาสตร์',
  'มนุษยศาสตร์และสังคมศาสตร์',
  'ศึกษาศาสตร์',
  'กฎหมายและรัฐประศาสนศาสตร์',
  'สื่อดิจิทัลและเทคโนโลยีสารสนเทศ',
  'วิทยาลัยนานาชาติ (PUIC)',
];

export const NU_YEARS: string[] = ['ปี 1', 'ปี 2', 'ปี 3', 'ปี 4', 'บัณฑิตศึกษา'];

// หาว่าพิกัดนี้ยืนอยู่ในห้องไหน (pad 10 เดียวกับ isInsideRoom ใน CampusWorld) — ใช้ทำตำแหน่งในแชท
export function roomZoneAt(x: number, y: number): RoomZone | null {
  return (
    ROOM_ZONES.find(
      (r) => x >= r.x + 10 && x <= r.x + r.w - 10 && y >= r.y + 10 && y <= r.y + r.h - 10
    ) || null
  );
}

// ช่องทางแชทจากตำแหน่ง: 'global' (ทั่วตึก/โถงกลาง) หรือ id ของห้อง
export function channelAt(x: number, y: number): string {
  return roomZoneAt(x, y)?.id ?? 'global';
}

export const DECOR_LIST: {
  key: DecorKey;
  label: string;
  width: number;
  height: number;
  src: string;
}[] = [
  { key: 'decor_sofa', label: 'โซฟาชมพู', width: 112, height: 82, src: '/assets/decor/decor_sofa.png' },
  { key: 'decor_plant', label: 'ต้นไม้ดอก', width: 68, height: 86, src: '/assets/decor/decor_plant.png' },
  { key: 'decor_cat_plush', label: 'ตุ๊กตาแมว', width: 74, height: 74, src: '/assets/decor/decor_cat_plush.png' },
  { key: 'decor_lamp', label: 'โคมไฟอุ่น', width: 62, height: 102, src: '/assets/decor/decor_lamp.png' },
  { key: 'decor_coffee', label: 'โต๊ะขนม', width: 84, height: 74, src: '/assets/decor/decor_coffee.png' },
];

export const INITIAL_NPCS: AvatarUser[] = [
  {
    id: 'npc-guide-ai',
    name: 'น้องนเรศวร (ไกด์ AI)',
    role: 'npc',
    faculty: 'AI Guide • เชื่อมต่อ NU MCP Server',
    traits: ['สายโค้ด/เทค', 'เฟรนด์ลี่'],
    moodle: 'happy',
    lineId: 'nu_campusia_guide',
    facing: 'right',
    x: 2050,
    y: 1330,
    chatBubble: 'ยินดีต้อนรับสู่ มน. 2.5D! แตะผมเพื่อให้ปักหมุดแนะนำที่ต่างๆ ได้นะ!',
    sprite: 'boy_uniform',
  },
  {
    id: 'npc-advisor-1',
    name: 'อ.สมชาย',
    role: 'advisor',
    faculty: 'อาจารย์ที่ปรึกษา • วิศวกรรมศาสตร์',
    traits: ['สายโค้ด/เทค', 'สายคาเฟ่'],
    moodle: 'happy',
    lineId: 'aj_somchai_nu',
    facing: 'right',
    x: 3330,
    y: 2100,
    chatBubble: 'วันนี้ว่างถึง 16:30 น. เข้ามาในห้องปรึกษาได้เลย!',
    sprite: 'advisor',
  },
  {
    id: 'npc-student-ton',
    name: 'พี่ต้น',
    role: 'student',
    faculty: 'วิทยาศาสตร์ (CS)',
    year: 'ปี 3',
    traits: ['สายติวเงียบ', 'สายโค้ด/เทค', 'นกฮูกนอนดึก'],
    moodle: 'studying',
    lineId: 'ton_cs_nu',
    facing: 'left',
    x: 2760,
    y: 700,
    chatBubble: 'กำลังเปิดติว PDF แคลคูลัสที่หอสมุด เข้ามาจอยได้จ้า!',
    sprite: 'eng_shop',
  },
  {
    id: 'npc-student-mint',
    name: 'มิ้นท์',
    role: 'student',
    faculty: 'บริหารธุรกิจฯ',
    year: 'ปี 1',
    traits: ['บอร์ดเกม', 'ทาสแมว มน.', 'เฟรนด์ลี่'],
    moodle: 'chatty',
    lineId: 'mint_nu69',
    facing: 'right',
    x: 1530,
    y: 1730,
    chatBubble: 'หาตี้บอร์ดเกมอีก 2 คน ที่ห้องชมรม มาเลยค่า~',
    sprite: 'girl_uniform',
  },
  {
    id: 'npc-student-ploi',
    name: 'พลอย',
    role: 'student',
    faculty: 'มนุษยศาสตร์',
    year: 'ปี 2',
    traits: ['สายคาเฟ่', 'สายดนตรี', 'ทาสแมว มน.'],
    moodle: 'coffee',
    lineId: 'ploi_human_nu',
    facing: 'left',
    x: 2090,
    y: 1730,
    chatBubble: 'แวะโรงอาหารกลางจิบกาแฟคลายเครียดกันเถอะ ☕',
    sprite: 'hoodie',
  },
];

export const INITIAL_STICKY_NOTES: StickyNote[] = [
  {
    id: 'n1',
    author: 'นิสิตปี 2 (โหมดหน้ากาก)',
    text: 'อาจารย์คะ พรุ่งนี้ส่งเล่มโปรเจกต์ได้ที่ห้องไหนคะ?',
    time: '10:15 น.',
  },
  {
    id: 'n2',
    author: 'อ.สมชาย',
    text: 'ส่งที่ห้อง 204 หรือแปะลิงก์ไว้ในห้องนี้ได้เลยครับ',
    time: '10:22 น.',
  },
];

export const INITIAL_DECORS: PlacedDecor[] = [
  { id: 'd1', kind: 'decor_cat_plush', x: 1950, y: 1250, owner: 'ระบบ' },
  { id: 'd2', kind: 'decor_lamp', x: 2150, y: 1240, owner: 'ระบบ' },
];

export const INITIAL_STUDY_ROOMS: StudyRoomItem[] = [
  {
    id: 'sr1',
    name: 'ติวโค้งสุดท้าย Calculus I',
    host: 'พี่ต้น (วิทยาฯ ปี 3)',
    pdfTitle: 'Summary_Calculus1_Midterm_NU.pdf',
    onlineCount: 14,
  },
  {
    id: 'sr2',
    name: 'สรุปวิชา GE การคิดเชิงวิพากษ์',
    host: 'ชมรมติวเพื่อน้อง มน.',
    pdfTitle: 'GE_Critical_Thinking_Notes.pdf',
    onlineCount: 9,
  },
];
