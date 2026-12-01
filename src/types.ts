// แผนที่ ม.นเรศวร (สไตล์ 2.5D แบบ The Sims) — วิทยาเขตใหญ่ วางตึก/คณะ/ของตกแต่งได้เนือนๆ
export const WORLD_WIDTH = 4000;
export const WORLD_HEIGHT = 2800;
export const PROXIMITY_CLEAR_RADIUS = 290;
export const PROXIMITY_FADE_RADIUS = 480;
export const WINDOW_PEEK_RADIUS = 200;

export type SpriteKey =
  | 'girl_uniform'
  | 'boy_uniform'
  | 'eng_shop'
  | 'hoodie'
  | 'advisor'
  | 'judge_vip';

export type DecorKey =
  | 'decor_sofa'
  | 'decor_plant'
  | 'decor_cat_plush'
  | 'decor_lamp'
  | 'decor_coffee';

export type MoodleId = 'happy' | 'coffee' | 'studying' | 'chatty';
export type AdvisorStatus = 'available' | 'break' | 'busy';
export type UserRole = 'student' | 'advisor' | 'judge' | 'npc';
export type FacingDir = 'left' | 'right';

export interface TraitOption {
  id: string;
  emoji: string;
  label: string;
  desc: string;
}

export interface MoodleOption {
  id: MoodleId;
  emoji: string;
  label: string;
  color: string;
  bg: string;
}

export interface RoomZone {
  id: string;
  name: string;
  short?: string; // ชื่อย่อบนแผนที่/มินิแมพ
  subtitle: string;
  accent: string;
  x: number;
  y: number;
  w: number;
  h: number;
  door: { x: number; y: number };
  windows: { x: number; y: number }[];
  entryPoint: { x: number; y: number };
}

export interface PlacedDecor {
  id: string;
  kind: DecorKey;
  x: number;
  y: number;
  owner: string;
}

export interface AvatarUser {
  id: string;
  name: string;
  role: UserRole;
  faculty: string;
  year?: string;
  traits: string[]; // Trait labels (Character Traits!)
  moodle: MoodleId; // Campus Moodle (Project Zomboid-inspired cozy status!)
  lineId: string;
  isLivePlayer?: boolean;
  facing?: FacingDir;
  emote?: string;
  x: number;
  y: number;
  sprite: SpriteKey;
  chatBubble?: string;
  locationOverride?: string;
}

export interface StickyNote {
  id: string;
  author: string;
  text: string;
  time: string;
}

export interface StudyRoomItem {
  id: string;
  name: string;
  host: string;
  pdfTitle?: string;
  pdfObjectUrl?: string;
  onlineCount: number;
}

// ข้อความในแชทโถง (เก็บ log ฝั่ง server) — whisperTo ระบุเมื่อเป็นข้อความกระซิบ
// channel: 'global' (ทั่วตึก/โถงกลาง) หรือ id ของห้อง (server ระบุจากตำแหน่งผู้ส่ง)
export interface ChatEntry {
  id: string;
  playerId: string;
  name: string;
  text: string;
  at: number;
  channel?: string;
  whisperTo?: string;
  mine?: boolean;
}

// คนในแชทส่วนตัว (หน้าตัวละคร + ชื่อ + ตำแหน่งปัจจุบัน — สไตล์ IG DM list)
export interface ChatPerson {
  name: string;
  sprite: SpriteKey;
  x: number;
  y: number;
  role: UserRole;
  faculty: string;
  isNpc?: boolean;
  locationOverride?: string;
}

// หมุดปักสถานที่บนแผนที่ (NPC แนะนำ → ผู้เล่นเดินตามเอง)
export interface PlaceMarker {
  roomId: string;
  name: string;
  x: number;
  y: number;
}
