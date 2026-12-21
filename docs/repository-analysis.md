# NAT-WORLD — Repository Analysis & Licence Audit

> **Audit Date:** 2026-12-21  
> **Method:** Shallow clones (`git clone --depth 1`) inspected statically without executing untrusted scripts or installing reference dependencies.

---

## 1. Inspected Reference Repositories

| Repository | URL | Checked-Out Commit | Stack | Licence File Found? | Reuse Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **dev-town** | `https://github.com/dj-techs/dev-town.git` | `58e95e3` | Phaser 3.80 + TypeScript + Vite (pure client-side) | **None** | **Reference only** (architecture & zone patterns) |
| **sprout-lands-portfolio** | `https://github.com/ozguradmin/sprout-lands-portfolio.git` | `7822d7f` | React 19 + Phaser 3.90 + Tailwind v4 + Vite 6 | **None** (also bundles Sprout Lands art packs) | **Reference only** (village atmosphere & HUD concepts) |
| **pixelfolio** | `https://github.com/abmdevx/pixelfolio.git` | `9179b10` | Next.js 16 + React 19 + Phaser 3.80 + Tailwind 3 | **None** | **Reference only** (React–Phaser bridge & mobile controls pattern) |

> **Important Licensing Decision:** Because **none** of the three cloned repositories include an explicit open-source `LICENSE` file in their root directory, **no source code or bundled third-party art/audio assets will be copied directly into NAT-WORLD**. All three are used strictly as **architectural and visual inspiration**. NAT-WORLD will be built with **100% original code, procedural pixel-art tilesets/buildings/props, Web Audio synthesized SFX/music**, and the **official user-supplied NAT character sprite sheet**.

---

## 2. Detailed Evaluation

### 2.1 `dev-town` (`58e95e3`)
- **Strengths:** Clean `BaseZoneScene` abstraction for multi-zone worlds (`TownScene`, `AIMLLabScene`, `EngineeringDistrictScene`, `SkillGroveScene`, `FishingDockScene`, `FullStackDungeonScene`), crisp `480×270` logical resolution with `32px` tiles, `localStorage` save manager, well-structured NPC/Chest/Player entities.
- **Limitations:** Pure Phaser UI (no React overlay layer for rich, responsive, accessible portfolio panels or mobile fallback). No `LICENSE` file.
- **Architectural Lesson Adopted:** Multi-zone scene architecture, crisp integer pixel-art canvas sizing, modular `data/` separation, and clear zone portals.

### 2.2 `sprout-lands-portfolio` (`7822d7f`)
- **Strengths:** Inviting village hub with dedicated `PortfolioView` fallback, `LoadingScreen`, `WelcomeCard`, mobile joystick concept, and ambient music toggle.
- **Limitations:** Heavy Cloudflare/SSR/Sharp build setup and bundled third-party Sprout Lands packs with separate licensing constraints; no repo `LICENSE`.
- **Architectural Lesson Adopted:** Dual-mode experience (interactive village + clean conventional Portfolio View), welcome card introducing controls, and cozy village sightlines.

### 2.3 `pixelfolio` (`9179b10`)
- **Strengths:** Cleanest separation between Phaser (`src/game/`) and React UI (`src/components/portfolio/`, `src/components/game/`, `src/components/ui/`). Typed event bridge (`events.ts`), proximity interaction system (`proximity.ts`), `SceneTransitionManager`, dedicated `MobileControls.tsx`, `InteractPrompt.tsx`, and centralised `src/data/portfolio.ts`.
- **Limitations:** Tied to Next.js App Router (unnecessary complexity for a static client-side portfolio); no `LICENSE` file.
- **Architectural Lesson Adopted:** Phaser + React via lightweight typed `EventBus`, centralised `src/data/portfolio.ts`, dedicated `InteractPrompt`, `DialogueBox`, `PortfolioPanel` overlays, and `MobileControls`.

---

## 3. Final Foundation Decision

**Stack for `C:\natuse_imp\nat-world-portfolio\app\`:**
- **Engine:** Phaser 3 (`pixelArt: true`, WebGL with automatic Canvas fallback)
- **UI Framework:** React 18 + TypeScript + Vite + Tailwind CSS
- **Icons:** `lucide-react` (MIT)
- **Bridge:** Original lightweight typed `EventBus` (`src/game/EventBus.ts`)
- **Assets:** Official NAT character sprite sheet (supplied by user) + original procedural pixel-art tilesets, buildings, trees, water, props, and NPCs generated via offscreen canvas textures at boot (zero external copyright risk, ultra-fast load time, cohesive palette)
- **Audio:** Original Web Audio API procedural chiptune/ambient synthesizer (zero external audio licensing risk, instant mute/music toggles)
- **Why this wins:** Combines `dev-town`'s lightweight Vite/Phaser 3 performance, `sprout-lands-portfolio`'s village warmth + conventional fallback, and `pixelfolio`'s clean React–Phaser EventBus architecture — with **zero unlicensed code or assets**.
