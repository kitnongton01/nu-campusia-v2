import { RoomZone } from '../types';

/**
 * Pathfinding แบบ grid + BFS สำหรับแผนที่ มน.
 * - grid 40px: ช่องที่ตรงกลางอยู่ในตึก (ขยายขอบ 14px) = ตัน ยกเว้นช่วงประตู (รัศมี 70px)
 * - BFS 8 ทิศ (ห้ามตัดมุมตึก) แล้ว string-pulling ด้วย line-of-sight ให้เส้นเนียน
 * - ถ้าเป้าหมายอยู่ "ใน" ตึก จะพาไปหน้าประตูก่อนแล้วค่อยเข้าเป้าหมาย (leg สุดท้ายผ่านช่องประตู)
 * - ถ้าหาเส้นทางไม่ได้ คืนเส้นตรงให้กลไก slide + stuck-detect จัดการตามปกติ
 */
const CELL = 20; // ละเอียดพอสำหรับช่องแคบระหว่างตึก (ช่องแคบสุด ~22px หลังขยายขอบ)
// รัศมีผ่านประตู — ต้อง "เท่ากับ" กลไกเดินจริง (canCross ใน CampusWorldV2)
// เพราะวงกลมรัศมีนี้ convex: เส้นตรงระหว่างจุด 2 จุดในวง จะไม่หลุดออกนอกวง
const DOOR_RADIUS = 65;

export function findPath(
  zones: RoomZone[],
  fx: number,
  fy: number,
  tx: number,
  ty: number
): { x: number; y: number }[] {
  // grid ครอบคลุมขอบเขตของทุกโซน + ขอบกันเผื่อ 60px
  const maxX = Math.max(tx + 60, ...zones.map((r) => r.x + r.w)) + 60;
  const maxY = Math.max(ty + 60, ...zones.map((r) => r.y + r.h)) + 60;
  const originX = Math.min(0, ...zones.map((r) => r.x)) - 0;
  const originY = Math.min(0, ...zones.map((r) => r.y)) - 0;
  void originX;
  void originY;
  const GW = Math.ceil(Math.max(maxX, tx) / CELL) + 2;
  const GH = Math.ceil(Math.max(maxY, ty) / CELL) + 2;
  const blocked = new Uint8Array(GW * GH);

  const canWalkCross = (px: number, py: number, nx: number, ny: number) =>
    zones.every((r) => {
      const wasIn = px > r.x + 6 && px < r.x + r.w - 6 && py > r.y + 6 && py < r.y + r.h - 6;
      const isIn = nx > r.x + 6 && nx < r.x + r.w - 6 && ny > r.y + 6 && ny < r.y + r.h - 6;
      if (wasIn === isIn) return true;
      return (
        Math.hypot(nx - r.door.x, ny - r.door.y) < DOOR_RADIUS ||
        Math.hypot(px - r.door.x, py - r.door.y) < DOOR_RADIUS
      );
    });

  for (const r of zones) {
    const gx1 = Math.max(0, Math.floor((r.x - 14) / CELL));
    const gx2 = Math.min(GW - 1, Math.floor((r.x + r.w + 14) / CELL));
    const gy1 = Math.max(0, Math.floor((r.y - 14) / CELL));
    const gy2 = Math.min(GH - 1, Math.floor((r.y + r.h + 14) / CELL));
    for (let gy = gy1; gy <= gy2; gy++) {
      for (let gx = gx1; gx <= gx2; gx++) {
        const cx = gx * CELL + CELL / 2;
        const cy = gy * CELL + CELL / 2;
        const inside =
          cx > r.x - 14 && cx < r.x + r.w + 14 && cy > r.y - 14 && cy < r.y + r.h + 14;
        const nearDoor = Math.hypot(cx - r.door.x, cy - r.door.y) < DOOR_RADIUS;
        if (inside && !nearDoor) blocked[gy * GW + gx] = 1;
      }
    }
  }

  const cellOf = (x: number, y: number) => ({
    gx: Math.max(0, Math.min(GW - 1, Math.floor(x / CELL))),
    gy: Math.max(0, Math.min(GH - 1, Math.floor(y / CELL))),
  });
  void originX;
  void originY;
  // เป้าหมายอยู่ "ใน" ตึก → BFS หาเส้นไปหน้าประตูตึกนั้น (จุดเป้าในตึกจะถูกช่องตันล้อม หา path ตรงๆ ไม่ได้)
  const targetRoom = zones.find(
    (r) => tx > r.x + 10 && tx < r.x + r.w - 10 && ty > r.y + 10 && ty < r.y + r.h - 10
  );
  const doorTop = targetRoom ? targetRoom.door.y <= targetRoom.y + 2 : false;
  const doorOut = targetRoom
    ? {
        x: targetRoom.door.x,
        y: doorTop ? targetRoom.y - 34 : targetRoom.y + targetRoom.h + 34,
      }
    : { x: tx, y: ty };
  const s = cellOf(Math.max(0, fx), Math.max(0, fy));
  const t = cellOf(Math.max(0, doorOut.x), Math.max(0, doorOut.y));
  blocked[s.gy * GW + s.gx] = 0; // จุดเริ่มเดินได้เสมอ
  blocked[t.gy * GW + t.gx] = 0;

  // BFS 8 ทิศ (ไม่ตัดมุมช่องตัน)
  const prev = new Int32Array(GW * GH).fill(-1);
  const seen = new Uint8Array(GW * GH);
  const queue: number[] = [s.gy * GW + s.gx];
  seen[queue[0]] = 1;
  const DIRS = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ];
  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === t.gy * GW + t.gx) {
      found = true;
      break;
    }
    const cxg = cur % GW;
    const cyg = Math.floor(cur / GW);
    for (const [dx, dy] of DIRS) {
      const nx = cxg + dx;
      const ny = cyg + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const ni = ny * GW + nx;
      if (seen[ni] || blocked[ni]) continue;
      if (dx !== 0 && dy !== 0) {
        if (blocked[cyg * GW + nx] || blocked[ny * GW + cxg]) continue; // ห้ามตัดมุม
      }
      seen[ni] = 1;
      prev[ni] = cur;
      queue.push(ni);
    }
  }
  if (!found) return [{ x: tx, y: ty }];

  // เก็บเส้นทางเซลล์ย้อนกลับ → จุดกึ่งกลางเซลล์
  const cellPath: { x: number; y: number }[] = [];
  for (let cur = t.gy * GW + t.gx; cur !== -1; cur = prev[cur]) {
    cellPath.push({ x: (cur % GW) * CELL + CELL / 2, y: Math.floor(cur / GW) * CELL + CELL / 2 });
  }
  cellPath.reverse();
  // เผื่อเส้นไปถึงหน้าประตูจริง (เซลล์ BFS จบที่กึ่งกลางเซลล์ใกล้ประตู)
  if (targetRoom) cellPath.push({ x: doorOut.x, y: doorOut.y });

  // line-of-sight ใช้กฎเดียวกับการเดินจริง (canWalkCross ทีละ 10px) — เส้นที่ pull ได้เดินได้แน่นอน
  const losClear = (ax: number, ay: number, bx: number, by: number) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 5));
    let px = ax;
    let py = ay;
    for (let i = 1; i <= steps; i++) {
      const x = ax + ((bx - ax) * i) / steps;
      const y = ay + ((by - ay) * i) / steps;
      if (!canWalkCross(px, py, x, y)) return false;
      px = x;
      py = y;
    }
    return true;
  };

  // string-pulling: เก็บเฉพาะจุดเลี้ยว — จุดที่เก็บต้อง LOS ถึงได้จริงจากจุดเก็บล่าสุด (backoff ถ้าไม่)
  const pts: { x: number; y: number }[] = [];
  let ax = fx;
  let ay = fy;
  for (let i = 1; i < cellPath.length - 1; i++) {
    const nxt = cellPath[i + 1];
    if (!losClear(ax, ay, nxt.x, nxt.y)) {
      let keep = i;
      while (keep > 0 && !losClear(ax, ay, cellPath[keep].x, cellPath[keep].y)) keep--;
      if (keep > 0) {
        const kp = cellPath[keep];
        const lastPt = pts[pts.length - 1];
        if (!lastPt || lastPt.x !== kp.x || lastPt.y !== kp.y) pts.push(kp);
        ax = kp.x;
        ay = kp.y;
        i = keep;
      } else {
        const p = cellPath[i];
        pts.push(p);
        ax = p.x;
        ay = p.y;
      }
    }
  }

  // เป้าหมายอยู่ "ใน" ตึก → จบที่หน้าประตูก่อน (BFS จบที่หน้าประตูแล้ว) แล้วค่อยเข้าเป้าหมาย
  if (targetRoom) pts.push({ x: doorOut.x, y: doorOut.y });
  pts.push({ x: tx, y: ty });

  // ตัดจุดที่เดินถอยหลังซ้ำซ้อน (กันจุดแรกอยู่หลังจุดเริ่ม)
  return pts.filter((p) => Math.hypot(p.x - fx, p.y - fy) > 8 || p === pts[pts.length - 1]);
}
