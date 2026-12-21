# NAT-WORLD — Implementation Plan

> **Project:** NAT-WORLD — Interactive 2D Pixel-Art Portfolio World for Nathaniel Christian  
> **Project Root:** `C:\natuse_imp\nat-world-portfolio\`  
> **Production App:** `nat-world-portfolio/app/`  
> **Official Protagonist Source:** `C:\Users\natha\Downloads\wadd\Pixel Art Wanderer Walking Cycle.gif` (177,310 bytes, verified present)  
> **Reference Benchmark:** [https://aashishpahwa.com/](https://aashishpahwa.com/) (experience quality only — no proprietary code or assets copied)  
> **Status:** APPROVED — Executing Milestones 1–10 (incorporating all 4 final corrections)

---

## 0. Final Approved Corrections (Verified 2026-12-21)

1. **Personal info verified against latest resume PDF:** SSN Integrated M.Tech CSE (2024–2029) **CGPA: 8.19**; Dell Technologies Student Brand Ambassador (Dec 2026–Present); Neurathon '26 **Top 10 Finalist** (~200–300 teams); SIH 4-Way Junction Simulator **Ranked 51st** (narrowly missed Top 50); Instagram Reel **247K views**; Peak Top Vids **~4.1K subscribers**; separate YouTube channel **~780 subscribers**; IEEE SSIT '26 Web Development Head; Coding Club PR & Marketing Core + OSS Junior Core; Lakshya Entrepreneurship Club Junior Core; AI Student Club Event Management Head; GfG Student Chapter Marketing & Social Media; Instincts '25 Crowd Committee Coordinator.
2. **Privacy protection:** Personal phone number is **NOT** exposed anywhere in the app, data files, or public docs.
3. **Mahindra confidentiality:** Only the safe high-level summary is disclosed (*"Worked on Mahindra AI (MAI), developing automation scripts to transform and structure raw Excel data into organized datasets for operational teams"*). No internal/proprietary details or IP exposed.
4. **NATC Industries framing:** Presented explicitly as Nathaniel's **long-term entrepreneurial vision** — NOT an existing established company.

---

## 1. Workspace Verification & Directory Structure

The project root is `C:\natuse_imp\nat-world-portfolio\`. Existing unrelated projects (`sellagame/admin/`, `sellagame/backend/`, `sellagame/client/`, `natc-portfolio/`) will remain untouched.

`nat-world-portfolio/` already exists with empty scaffold folders:

```text
nat-world-portfolio/
├── app/                          # Self-contained production NAT-WORLD application
│   └── public/
│       └── assets/
│           ├── characters/       # Official NAT sprite source + sliced atlas/JSON + mapping note
│           ├── tilesets/         # Original or permissively licensed pixel-art tilesets
│           ├── audio/            # Optional ambient SFX & chiptune/lo-fi music (muted/toggleable)
│           └── projects/         # Verified project screenshots (e.g., EZFOODZ, Insta Auto-DM)
├── docs/
│   ├── implementation-plan.md    # This document (living engineering plan)
│   ├── repository-analysis.md    # Audit of dev-town, sprout-lands-portfolio, pixelfolio
│   ├── architecture.md           # Chosen stack, scenes, React-Phaser bridge, data model
│   ├── asset-licences.md         # Source URL, author, exact licence, attribution per asset
│   ├── game-controls.md          # Desktop, keyboard, click, and mobile touch controls
│   ├── testing-report.md         # QA checklist results, viewports, console audit, limitations
│   └── future-roadmap.md         # Post-v1 enhancements
├── references/                   # Temporary shallow clones (DELETED in Milestone 10)
│   ├── dev-town/
│   ├── sprout-lands-portfolio/
│   ├── pixelfolio/
│   └── additional-references/
├── THIRD_PARTY_NOTICES.md        # Required copyright/licence notices for reused code/assets
└── README.md                     # Setup, dev, build, config, and deployment guide
```

---

## 2. Repository Evaluation & Licensing Plan (Phase 1)

### Candidate Repositories (Shallow Clones)
| Slot | URL | Primary Evaluation Focus |
| :--- | :--- | :--- |
| Primary Candidate | `https://github.com/dj-techs/dev-town.git` | Phaser/game architecture, player movement, map/collision, NPCs |
| Village Reference | `https://github.com/ozguradmin/sprout-lands-portfolio.git` | Village layout, atmosphere, Tiled maps, environmental polish |
| Portfolio Reference | `https://github.com/abmdevx/pixelfolio.git` | Portfolio data structure, React overlays, mobile/touch patterns |
| Additional (optional) | Up to 2 verified public repos | Only if a specific gap exists (e.g., Phaser 3 + React mobile joystick) |

### Audit Criteria
For each cloned repo, inspect and record in `docs/repository-analysis.md`:
- Exact URL, branch, and checked-out commit hash
- `LICENSE` file and asset-specific licences (code vs. sprites/tiles/audio)
- `package.json`, dependencies, and install scripts (inspected as untrusted before running)
- Engine & rendering pipeline (Phaser 3, Canvas, Pixi, etc.)
- Player movement, animation state machine, camera, collision, boundaries
- Scene transitions, buildings/interiors, NPC dialogue, proximity prompts
- React/UI overlay bridge, portfolio data separation, mobile/touch controls
- Audio, day/night/particles, localStorage persistence, build/deploy config
- Known bugs, incomplete features, and maintainability

### Licensing Guardrails
- Only reuse code/assets with an explicit, compatible permissive licence (MIT, BSD, ISC, Apache-2.0, CC0, CC-BY with attribution).
- Repositories without a clear licence are treated as **architectural/visual reference only**.
- Preserve all required notices in `THIRD_PARTY_NOTICES.md` and log every item in `docs/asset-licences.md`.
- Zero copying from Aashish Pahwa's proprietary code, artwork, or character designs.
- Zero runtime dependencies on or symlinks to `references/`.

---

## 3. Selected Foundation & Architecture (Phase 2)

Target stack inside `nat-world-portfolio/app/` (finalized after Milestone 1 audit):
- **Game Engine:** Phaser 3 (WebGL with Canvas fallback, `pixelArt: true`, nearest-neighbour filtering)
- **Frontend UI:** React 18 + TypeScript + Vite
- **Communication Bridge:** Lightweight typed `EventBus` (decouples Phaser scenes from React overlays so UI panels pause player movement cleanly without tight coupling)
- **Data Layer:** Single centralised `src/data/portfolio.ts` for projects, experience, skills, achievements, education, socials, and NATC Industries vision
- **Fallback Layer:** Conventional, accessible React portfolio view rendered automatically if WebGL/Canvas fails or when the user chooses "Portfolio View" from navigation
- **Persistence:** `localStorage` for audio mute/volume, day/night preference, and tutorial-dismissed state

### Planned Scene Architecture
- `BootScene` — Minimal setup, error handling, texture config (`NEAREST`)
- `PreloadScene` — Loads NAT sprite atlas, tilesets, props, audio with live progress bar
- `WorldScene` (Main Overworld) — Connected pixel-art campus/town with all 7 districts, NPCs, ambient animations, water/foliage, day/night tint, collision layers, and proximity prompts
- `InteriorScene` (Parameterized) — Reusable interior scene for entering key buildings (e.g., AI Lab, Project District Hub, Achievement Hall, Contact Centre) with door exit back to exact overworld coordinates

### Project-Local Agent Instructions / Skills
Document concise, reusable engineering guidelines covering:
1. Pixel-art world & environment design (grid alignment, palette cohesion, depth sorting)
2. Phaser 3 architecture & gameplay (fixed timestep feel, EventBus, scene lifecycle)
3. NAT sprite slicing, animations & movement (crisp scaling, foot alignment, idle poses)
4. Game UI & interactive dialogue (keyboard-first, Esc to close, movement locking)
5. Responsive & accessible game UI (mobile joystick, ARIA, focus trapping, fallback view)
6. Performance optimisation & browser QA (asset sizing, FPS, console cleanliness)

---

## 4. Official NAT Character Sprite Pipeline (Phase 3)

**Source:** `C:\Users\natha\Downloads\wadd\Pixel Art Wanderer Walking Cycle.gif` (verified exists, 177,310 bytes)  
**Project Copy:** `nat-world-portfolio/app/public/assets/characters/nat-sprite-source.gif` (copy only — original is never moved, renamed, or deleted)

### Processing Steps
1. **Copy** source GIF untouched into `app/public/assets/characters/nat-sprite-source.gif`.
2. **Inspect** actual binary format, dimensions, frame count, frame timing, and alpha/background channel (using a local Python/Pillow or Node script).
3. **Verify Grid & Directions:** Visually inspect the 4×4 sheet and verify exact cell boundaries.
   - Expected row mapping: `row 0 = down/front`, `row 1 = right`, `row 2 = left`, `row 3 = up/back` (update if actual image differs and document).
   - If the GIF is an animated sheet of whole-grid frames, extract the correct single sheet frame before slicing.
4. **Transparency Cleanup:** If the background is opaque (solid white/black/color), cleanly remove only the background while preserving dark outlines, hair, beard, yellow sun-emblem shirt, teal-green shorts, and skin tone.
5. **Normalize & Export:**
   - Produce consistent frame dimensions, aligned foot baseline, and transparent background.
   - Export `nat-atlas.png` + `nat-atlas.json` (or uniform spritesheet PNG) into `app/public/assets/characters/`.
   - Write `app/public/assets/characters/README.md` documenting exact frame size, row order, and animation frame keys.
6. **Phaser Animations:**
   - `nat-walk-down`, `nat-walk-right`, `nat-walk-left`, `nat-walk-up` (looping, smooth FPS)
   - `nat-idle-down`, `nat-idle-right`, `nat-idle-left`, `nat-idle-up` (standing frame from each row)
   - Rendered with `pixelArt: true` / nearest-neighbour scaling so edges stay razor-sharp.

---

## 5. World Layout & Districts (Phase 3)

A cohesive, connected pixel-art town linked by cobblestone/dirt pathways, wooden bridges, signboards, streetlamps, trees, and water features:

1. **NAT's Home / Spawn Area (Center-South)** — Welcome signpost, tutorial prompt, character intro, clear visual sightlines to nearby districts.
2. **AI Laboratory (West)** — SHELLY personal AI assistant, AI automation experiments, Mahindra AI BOM automation overview.
3. **Project District (Center-North)** — Flagship **EZFOODZ** showcase (with verified screenshots from `natc-portfolio`), **Instagram Comment-to-DM Engine**, **YouTube Shorts Video Automator**, **4-Way Traffic Simulator**, and verified GitHub repos from `N4T-C`.
4. **Hardware Workshop (East)** — Raspberry Pi, Arduino, ESP32, electronics & engineering projects (only verified entries; missing details marked for review).
5. **Media & Creator Studio (North-West)** — YouTube automation, creative/animation work, Instagram `@thenatrants`.
6. **Achievement Hall (North-East)** — Mahindra Research Valley internship, Lakshya Entrepreneurship Club, AI Student Club (Event Management Head), Coding Club (OSS Junior Core), GeeksforGeeks Student Chapter, Neurathon'26 Top 10 Finalist, SSN Instincts '25, SSN Integrated M.Tech CSE (2024–2029, CGPA 8.19).
7. **Contact Centre (South-East)** — Working links to GitHub (`N4T-C`), LinkedIn (`nathanielchristian0101`), Instagram (`thenatrants`), email (`nathanielc2007@gmail.com`), phone numbers, and NATC Industries Golden Age vision.

**Navigation Aids:**
- Optional mini-map / Quick-Travel modal so visitors can jump directly to any district without getting lost.
- Persistent top bar toggle for **Portfolio View** (clean, conventional scrollable portfolio using the same `src/data/portfolio.ts`).

---

## 6. Gameplay, Portfolio Content & Website Features (Phases 4–6)

### Core Gameplay
- Smooth 4-directional movement (`WASD` + Arrow keys + mobile virtual D-pad/joystick)
- Solid collision bodies (buildings, water, fences, trees, props) + world boundary clamp
- Smooth camera follow with deadzone and zoom adapted to desktop vs. mobile
- Proximity interaction detection with glowing indicator + floating `[E]` / Tap prompt
- Press `E` (or click/tap object or action button) to open dialogue, project panel, or enter interior
- Press `Esc` (or click close button) to close overlays; player movement locked while modal is open
- NPCs with concise dialogue + ambient wildlife/particles/water/foliage animations
- Day/night atmosphere toggle & optional ambient sound / background music toggle

### Verified Portfolio Data (`src/data/portfolio.ts`)
Sourced strictly from the user's attached resume, existing `natc-portfolio`, and GitHub (`N4T-C`) — zero fabricated stats or dates:
- **Identity:** Nathaniel Christian — Founder of EZFOODZ, Mahindra Automation & Design Intern, AI & Full-Stack Developer, Product Manager
- **Vision:** Management, Business, Entrepreneurship, Leadership — pioneering the Golden Age with NATC Industries
- **Flagship Projects:** EZFOODZ (with 3 real screenshots), Instagram Comment-to-DM Engine (with real HUD screenshot), Mahindra AI BOM Automation (Proprietary IP), YouTube Shorts Video Automator (~4,000 subscribers), 4-Way Junction Traffic Optimization Simulator (SIH)
- **Uncertain/Missing Items:** Any missing live links, repo URLs, or hardware specs will be marked `// TODO: verify` rather than invented.

### Website Polish
- Branded loading screen with progress bar
- Initial welcome overlay with quick-start controls + "Explore World" / "View Portfolio" buttons
- Pause/Settings panel (audio SFX, music, day/night, reset position)
- Custom favicon, page title, and SEO meta tags
- Responsive desktop, tablet, and narrow mobile layouts (virtual joystick + interact button)
- WebGL error boundary with automatic conventional portfolio fallback

---

## 7. Milestones & Acceptance Criteria

| # | Milestone | Acceptance Criteria |
| :- | :--- | :--- |
| 1 | Repository Audit & Licence Review | All 3 repos shallow-cloned (or failures logged); `docs/repository-analysis.md` & `docs/asset-licences.md` created; base architecture chosen with rationale. |
| 2 | Foundation Boot & Build | `nat-world-portfolio/app/` created with Phaser 3 + React + TS + Vite; `npm run dev` boots cleanly and `npm run build` exits `0`. |
| 3 | NAT Sprite Pipeline | Original GIF untouched in `Downloads\wadd\`; copy in `app/public/assets/characters/`; true format/grid/alpha verified; clean atlas + JSON + README produced and rendered crisply in Phaser. |
| 4 | Movement, Camera & Collision | `WASD`/Arrows move NAT in 4 directions with correct animations + idle poses; camera tracks smoothly; solid collisions and world bounds hold. |
| 5 | Connected World & Transitions | All 7 districts laid out and connected with pathways/signboards; at least key buildings support interior/scene transition and clean return. |
| 6 | Buildings, NPCs & Interactions | Proximity `[E]`/click prompts work on buildings, terminals, and NPCs; panels lock movement while open and close cleanly with `Esc`. |
| 7 | Portfolio Data & Panels | Central `src/data/portfolio.ts` populated with verified resume/GitHub/portfolio content and real screenshots; all external links valid (`target="_blank" rel="noopener noreferrer"`). |
| 8 | Mobile, A11y, Audio & Fallback | Virtual joystick + interact button work on narrow viewport; audio/day-night settings persist in `localStorage`; keyboard focus/ARIA on modals; conventional portfolio fallback works without WebGL. |
| 9 | Browser QA & Performance | Full 18-point QA checklist executed in desktop + mobile viewports; console free of critical errors; `docs/testing-report.md` records actual results and any known limitations. |
| 10 | Independent Build & Cleanup | `THIRD_PARTY_NOTICES.md` & `docs/asset-licences.md` finalized; `references/` deleted; `npm run build` and app run verified independently with `references/` absent; final handoff summary delivered. |

---

## 8. Key Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| Reference repo lacks a valid open-source licence | Audit `LICENSE` before copying any code/asset; treat unlicensed repos as read-only design reference. |
| NAT GIF is animated whole-sheet or has opaque background | Inspect binary frames & alpha channel before slicing; remove only flat background while preserving outlines. |
| Cluttered world or poor mobile FPS | Keep initial map compact, optimize texture atlases, use `pixelArt: true`, avoid heavy shaders. |
| WebGL unavailable on some devices | Wrap Phaser mount in error boundary + feature check that gracefully renders the conventional React portfolio. |
| Fabricated/stale portfolio info | Populate strictly from verified resume/portfolio/GitHub data; flag any missing fields for user review. |
| Accidentally modifying unrelated workspace folders | Work exclusively inside `nat-world-portfolio/`; never touch `admin/`, `backend/`, `client/`, `natc-portfolio/`, or original GIF. |
