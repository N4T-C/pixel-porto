# NAT-WORLD — Architecture

## Overview

NAT-WORLD is a self-contained, client-side interactive 2D pixel-art portfolio application built with **Phaser 3**, **React 18**, **TypeScript**, **Tailwind CSS**, and **Vite**.

```text
app/
├── public/assets/
│   ├── characters/
│   │   ├── nat-sprite-source.gif   # Untouched copy of official user sprite
│   │   ├── nat-spritesheet.png     # Aligned 4×4 spritesheet (256×320, 64×80 cells)
│   │   ├── nat-spritesheet.json    # Verified frame & direction metadata
│   │   └── README.md               # Sprite pipeline notes
│   └── projects/                   # Verified screenshots (EZFOODZ, Insta Auto-DM)
└── src/
    ├── audio/soundEngine.ts        # Procedural Web Audio API SFX & ambient music
    ├── data/portfolio.ts           # Single source of truth for all portfolio content
    ├── game/
    │   ├── EventBus.ts             # Lightweight typed Phaser <-> React bridge
    │   ├── BootScene.ts            # Loads NAT sprite + generates procedural pixel textures
    │   ├── WorldScene.ts           # 64×48 tile connected world (7 districts, NPCs, collisions)
    │   ├── InteriorScene.ts        # Walkable interior rooms with glowing terminals & exit
    │   └── createGame.ts           # Phaser config (pixelArt, WebGL→Canvas fallback)
    └── components/
        ├── DistrictPanel.tsx       # Responsive district & project details modal
        ├── DialogueBox.tsx         # NPC & signpost dialogue box
        ├── MobileControls.tsx      # Touch virtual joystick + interact button
        └── PortfolioFallback.tsx   # Conventional accessible portfolio view
```

## Key Design Decisions

1. **Decoupled React–Phaser Bridge (`EventBus`):** Phaser manages physics, camera, sprites, collisions, and proximity prompts. React manages accessible overlays, quick-travel map, audio/day-night settings, and the fallback portfolio. While any React modal is open, `modal-state: true` locks player movement cleanly.
2. **Centralised Data (`src/data/portfolio.ts`):** Every project, achievement, experience item, skill, district coordinate, and social link lives in one typed file. No phone numbers are stored or rendered; Mahindra details remain high-level; NATC Industries is framed as a long-term vision.
3. **Procedural Pixel Art + Official NAT Sprite:** Zero unlicensed third-party tilesets or audio files are shipped. Only the official user-supplied NAT character sprite and verified project screenshots are loaded externally.
4. **Graceful Degradation:** If WebGL/Canvas fails to initialize, `PortfolioFallback` renders automatically with full portfolio access. Users can also toggle between Game View and Portfolio View anytime.
