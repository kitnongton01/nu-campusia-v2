# AI_CONTEXT.md — NU Connect (formerly NU Campusia V2 | NU Hackathon: Happy Campus Life)

> **Purpose:** This file gives any AI coding agent instant, complete context about the **NU Connect** project (directory: `nu-campusia-v2`) so it can continue development, debugging, or feature additions without re-explaining the history.

---

## 1. Project Identity & Hackathon Context
- **Official Project Name:** **NU Connect** — คอมมูนิตี้อวตารหาเพื่อนและกลุ่มความสนใจ ม.นเรศวร
- **Event:** NU Hackathon (Naresuan University, Phitsanulok, Thailand) — Theme: **Happy Campus Life** (organized by กองกิจการนิสิต).
- **Schedule:**
  - Application Deadline: **30 November 2569** (both Google Form upload + physical signed copy at กองกิจการนิสิต).
  - Online Interview: **4 December 2569** (top 10 teams selected).
  - Announcement: **9 December 2569**.
  - Hackathon Event: **19–20 December 2569** (18-hour build sprint at ห้อง Lobby อาคารขวัญเมือง).
- **Core Value Proposition (Final Direction):** A **LINE PLAY-style 2.5D avatar social community** exclusively for **Naresuan University (NU) students** (`@nu.ac.th` verified). Designed to solve loneliness, campus silos, and awkwardness when looking for cross-faculty friends, active clubs, study buddies, or casual hangout groups.
- **How It Solves the Problem:**
  1. **Live Interest & Club Rooms:** Shows real-time online presence in themed rooms/clubs so students immediately know which groups are actually active.
  2. **Avatar Status Beacons & Proximity Chat:** Low-friction way to signal availability (e.g., "หาเพื่อนติว", "เล่น UNO กัน") and chat with nearby avatars instead of feeling awkward posting in huge silent Line/FB groups.
  3. **Built-in Ice-breaker Mini-games:** Integrated multiplayer/bot board games (**UNO**, **Thai Chess / หมากรุกไทย**, **Card Duel**) via the `🎮 เกม` room panel (`GamePanel.tsx`), plus Study/PDF rooms, helping strangers bond before meeting up on campus.
  4. **Online-to-Campus Bridge:** Verified NU-only safe space where students can connect online first and transition to real-life campus meetups.
- **Secondary Features:** AI Tour Guide NPC ("น้องนเรศวร") connected to an **MCP Server**, Window Peek, Character Traits, and Campus Moodles.

---

## 2. Repository Location & Commands
- **Primary Project Folder (V2 — Active):**
  `/home/liella/.gemini/antigravity/scratch/nu-campusia-v2`
- *(Earlier V1 WebApp reference, if needed: `/home/liella/.gemini/antigravity/scratch/nu-campusia-web`)*
- *(Optional GameDev Skills reference repo: `/home/liella/.gemini/antigravity/scratch/awesome-gamedev-agent-skills`)*

### Run & Build Commands
```bash
cd /home/liella/.gemini/antigravity/scratch/nu-campusia-v2

# Run both Realtime WebSocket/HTTP Server (:4322) and Vite WebApp (:5174)
npm run dev

# Run Vite frontend only
npm run web

# Run TypeScript check + production build
npm run build

# Test MCP Server (stdio JSON-RPC 2.0)
printf '{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n' | node server/nu-mcp-server.mjs
```

---

## 3. Tech Stack
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Graphics & Assets:** **Campus map = `src/components/CampusMapArt.tsx` (SVG 3200x2200, วาด มน. ทั้งวิทยาเขตสไตล์ LINE PLAY: ถนนวงแหวน+กากบาท, ลานกลางน้ำพุ, ทะเลสาบ, สนามกีฬา, 21 ตึก/คณะพร้อมป้าย Mali)**, transparent PNG 2D chibi avatars (`public/assets/avatars/`), 2.5D decor PNGs (`public/assets/decor/`). ภาพ jpg เก่าใน public/assets/maps ยังไม่ถูกใช้แล้ว
- **Realtime Multiplayer:** Node.js `http` + `ws` WebSocket server on port `4322` (`server/realtime-server.mjs`), with automatic browser `BroadcastChannel` (`nu-campusia-v2-sync`) fallback for zero-server multi-tab demos.
- **AI / MCP:** Node.js stdio JSON-RPC 2.0 MCP server (`server/nu-mcp-server.mjs`) bridging to the realtime HTTP API (`:4322`).

---

## 4. File Map
```text
nu-campusia-v2/
├── index.html                      # Loads Google Font 'Prompt' & mounts #root
├── package.json                    # Scripts: dev, web, mp, mcp, build
├── public/assets/
│   ├── avatars/                    # 6 transparent PNG chibi sprites (girl_uniform, boy_uniform, eng_shop, hoodie, advisor, judge_vip)
│   ├── buildings/                  # 4 2.5D NU building icons
│   ├── decor/                      # 5 placeable 2.5D furniture PNGs (sofa, plant, cat_plush, lamp, coffee)
│   └── maps/nu_v2_hall.jpg         # 1800x1200 architectural 2.5D campus hall with 4 walled rooms, doors, and windows
├── server/
│   ├── realtime-server.mjs         # WebSocket + HTTP API (:4322) syncing players, movement, chat, @whispers, decors, sticky notes, PDF page
│   └── nu-mcp-server.mjs           # MCP server exposing check_advisor_status & post_sticky_note
└── src/
    ├── App.tsx                     # Root state, phone/fullscreen frame toggle, realtime sync, top/bottom glass docks
    ├── types.ts                    # Constants (WORLD_WIDTH=3200, WORLD_HEIGHT=2200, PROXIMITY_CLEAR_RADIUS=290, WINDOW_PEEK_RADIUS=200) & interfaces
    ├── index.css                   # Tailwind v4 + Warm Cozy Pro tokens (.glass/.btn-primary/.field in @layer components) + game animations
    ├── data/worldData.ts           # ROOM_ZONES 21 โซนจริงของ มน. (คณะ+ตึกกลาง, door/windows/entry), NU_FACULTIES 16, CHARACTER_TRAITS, CAMPUS_MOODLES, INITIAL_NPCS, DECOR_LIST
    ├── services/pathfinding.ts      # BFS grid pathfinding (CELL=20px, carve ประตู 65px, LOS step 5px) — findPath(zones, ...) ใช้ได้ทั้ง outdoor/interior
    ├── components/BuildingInteriorArt.tsx # ฉากภายในตึก SVG (โถงกลาง + ห้อง 4 ห้อง + เฟอร์นิเจอร์ ธีมตามตึก) — ภายในตึกมี NPC ประจำตึก 2 คน (INTERIOR_NPCS ใน worldData, ชื่อ/บทพูดธีมตามตึก, กระซิบแล้วตอบ local ทันที)
    ├── services/
    │   ├── realtime.ts             # WebSocket + BroadcastChannel client bridge
    │   └── gameFeel.ts             # Web Audio API synthesized cozy SFX + particle burst generator + mute toggle
    └── components/
        ├── OnboardingV2.tsx        # 5-second Quick-Join (Judge/Student/Advisor presets, Avatar, Faculty/Year, up to 3 Traits, Moodle, localStorage resume)
        ├── CampusWorldV2.tsx       # 60fps walking (WASD/Joystick/Tap/MiniMap), wall collision + door-waypoint pathfinding (planWalk), Window Peek radial cutout, Proximity bubbles, PlaceMarker pin, Decorate mode
        ├── ChatPanelV2.tsx         # IG/FB-style chat panel (proximity log from server + local-only whisper entries, auto-scroll)
        ├── WorldMapModal.tsx       # World Map สไตล์ The Sims: overview ทั้ง มน. + hotspot 21 ตึก + รายชื่อคนข้างใน + ปุ่มเทเลพอร์ตเข้าตึก (App: teleportCmd)
        └── ModalsV2.tsx            # NpcGuideModalV2 (RPG dialogue: portrait left / text box bottom, self-intro, pins places instead of auto-walk), ProfileEditModalV2, AdvisorDoorModalV2 (role-gated), PdfStudyModalV2, InviteModalV2 (local QR)
```

---

## 5. Key Implemented Mechanics (Do Not Break)
1. **Window Peek (`CampusWorldV2.tsx`):**
   - 4 rooms (`ROOM_ZONES`) have dark translucent veils when the player is outside.
   - Walking within `WINDOW_PEEK_RADIUS` (`200px`) of a room's door or blue glass windows applies a CSS `radial-gradient` `maskImage` cutout so the player can peek inside before entering. Stepping inside clears the veil (`opacity: 0`).
2. **Proximity Chat & Hearing Ring (`CampusWorldV2.tsx`):**
   - Visual dashed circle (`PROXIMITY_CLEAR_RADIUS = 290px`) around the player.
   - Speech bubbles inside range render at `opacity: 1` with green speaker icon; medium range (`<= 480px`) fades to `0.45`; far/walled-off users show `•••`.
3. **Smooth Camera & Game Feel (`CampusWorldV2.tsx`, `gameFeel.ts`):**
   - Frame-rate independent exponential camera damping (`1 - Math.exp(-8.5 * dt)`) with a `26px` deadzone and directional look-ahead.
   - Web Audio synthesized chimes + particle bursts on room entry and furniture placement, with a mute toggle.
4. **Safety & PDPA Design:**
   - LINE private chat uses an **Opt-in** button (`ขอแลก LINE`) before revealing/opening `https://line.me/ti/p/~...`.
   - Advisor door sticky notes support **Anonymous Mask Mode** (`โหมดหน้ากาก`).
5. **Chat Panel (IG/FB-style, `ChatPanelV2`):** server keeps `state.chatLog` (last 60) broadcast with each chat as `entry`; whispers are routed server-side (target+sender only, `whisper_fail` if absent) and stored ONLY in each client's local message list (never in server log). `@ชื่อ` prefix sends a whisper; panel stays open after send.
6. **NPC RPG Dialogue (no auto-walk):** `NpcGuideModalV2` shows a self-introduction node first (per session), then a menu; choosing a place calls `onMarkPlace(roomId)` → App pins a `PlaceMarker` (bounce pin + pulse ring + label at the door, minimap box glows). Marker auto-clears when the player walks within 95px (sfx + particle burst). The character NEVER walks by itself.
7. **Wall Collision & BFS Pathfinding:** movement is axis-separated with `canCross` (room boundaries passable only within 65px of a door — radius เดียวกับ carve ใน pathfinding); tap/minimap targets route via `findPath()` BFS grid (20px cells, buildings inflated 14px, door corridors carved 55px, LOS string-pulling) — targets inside a building route to its door first; 500ms full-block clears the target. `isInsideRoom` uses pad 10 (vs collision pad 6) so standing at a wall still counts as outside (keeps the Window Peek veil). ป้ายหน้าห้อง อ.สมชาย อยู่ (2720,1382) หน้าตึกวิศวฯ
8. **SCENE MACHINE (The Sims 2-level):** App มี `scene: 'worldmap' | 'campus' | 'interior'` (เก็บ localStorage SCENE_KEY) — **เปิดแอปมาเจอ World Map ก่อน** (ไม่ต้องเดินสำรวจ) → แตะหมุดตึก → กด "เข้าไปข้างในตึกนี้" → scene 'interior' (ฉากใหม่ `BuildingInteriorArt`: พื้นไม้ + โถงกลาง + ห้อง 4 ห้องตามธีมตึก เฟอร์นิเจอร์ครบ) เดินข้างในได้ + กด 🗺️ กลับ world map หรือ 🚶 ออกไปเดินนอกตึก. `CampusWorldV2` parameterize แล้ว (props zones/worldW/worldH/mapArt/homeAreaName) — pathfinding `findPath(zones, ...)` ใช้ได้ทั้ง outdoor/interior (grid คำนวณจาก bbox ของ zones เอง). NPC โชว์เฉพาะ scene campus.
9. **World Map (The Sims-style):** ปุ่ม 🗺️ ที่มินิแมพเปิด `WorldMapModal` — แผนที่ fit-width ทั้งวิทยาเขต + hotspot emoji ทุกตึก (badge เขียว = จำนวนคนข้างใน), แตะแล้วเห็น info card (subtitle + avatar คนข้างใน) กด "🎯 ไปยืนหน้าตึกนี้" = teleport เข้า entryPoint ของตึกนั้นทันที (เข้าไปในตึก). แผนที่ scale 0.28–0.75 (ปุ่ม −/+) ลากเลื่อนได้. ตึก 21 หลังดีไซน์ไม่ซ้ำใน CampusMapArt (โรงพยาบาลกากบาท, ขวัญเมืองหลังคาไทย, หอประชุมโดม, หอสมุด, เกษตรโรงเรือน+ไซโล, DMIT จอโค้ด, สถาปัตย์, กฎหมายเสา, สนาม 700 ปี ฯลฯ) + ของตกแต่ง: ต้นไม้ 3 แบบ, แปลงดอกไม้, โคมไฟ, เก้าอี้, น้ำพุ, เรือ+เป็ด, รถ, ทางม้าลาย, ที่จอด EV, ธง, จอสนาม, นก, เมฆ. BUG RULE 1: ห้ามเริ่ม pointer drag บน button ในแผนที่ (pointer capture กลืน click). BUG RULE 2: door-out ต้องใช้ r.y + r.h + 34 ไม่ใช่ r.door.y + r.h + 34 (`teleportCmd` → CampusWorldV2 ย้าย posRef/camFocus + ส่ง move ให้ทุกคนเห็น)
9. **Session Persistence:** `localStorage['nu-campusia-v2-user']` saved on join/profile change; onboarding shows a "กลับมาเล่นต่อ" resume banner. Server has heartbeat ping/pong; client WS reconnects with exponential backoff and supports `VITE_REALTIME_WS_URL` (+ auto `wss` on https).

---

## 6. Pending Production Upgrades (For 18-Hour Hackathon Sprint)
1. **Cloud Persistence & Auth:** Replace in-memory `realtime-server.mjs` with **Supabase** (NU `@nu.ac.th` Auth, Postgres for profiles/sticky notes/decors, Realtime Broadcast, Storage for PDFs).
2. **Real Voice Chat:** Wire `micOn` toggle in `App.tsx` to **LiveKit Cloud** WebRTC with distance-based volume attenuation.
3. **Real Multi-Page PDF Sync:** Upgrade local `<iframe src={pdfObjectUrl}>` in `ModalsV2.tsx` to `react-pdf` (`pdfjs-dist`) so uploaded PDFs sync page numbers across clients.
4. **Live LLM for NPC:** Connect `NpcGuideModalV2` to Gemini API + `nu-mcp-server.mjs` for open-ended Thai Q&A and navigation actions.
5. **Deploy:** `npm run build` → deploy `dist/` to **Vercel** for instant QR-code access by judges on iOS/Android.
