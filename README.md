# NAT-WORLD

An interactive, explorable 2D pixel-art portfolio universe for **Nathaniel Christian** — Founder of EZFOODZ, Product Manager, and AI & Full-Stack Developer.

Built with **Phaser 3**, **React 18**, **TypeScript**, **Tailwind CSS**, and **Vite**, featuring the official supplied NAT character sprite sheet.

## Features
- **Playable 2D World:** 7 connected districts (*NAT's Home, AI Laboratory, Project District, Hardware Workshop, Media & Creator Studio, Achievement Hall, Contact Centre*) with pathways, wooden bridge, pond, fountain, glowing streetlamps, fireflies, NPCs, and a wandering pixel pet.
- **Walkable Interiors:** Enter the *AI Laboratory*, *Project District*, and *Achievement Hall* to inspect glowing terminals.
- **Official NAT Protagonist:** Sliced, centered, foot-aligned 4×4 transparent spritesheet (`app/public/assets/characters/nat-spritesheet.png`) with crisp nearest-neighbour rendering.
- **Verified Portfolio Data:** Single source of truth at `app/src/data/portfolio.ts` — privacy-safe (no personal phone exposed), confidential-safe (high-level Mahindra summary only), and NATC Industries accurately presented as a long-term entrepreneurial vision.
- **Full Website UX:** Quick-travel Map, Day/Night toggle, procedural Web Audio SFX & ambient music, mobile virtual joystick + action button, accessible modals, and a conventional **Portfolio View** fallback.

## Local Development

```bash
cd app
npm install
npm run dev
```

## Production Build

```bash
cd app
npm run build
npm run preview
```

## Documentation
- [Implementation Plan](docs/implementation-plan.md)
- [Repository Analysis](docs/repository-analysis.md)
- [Architecture](docs/architecture.md)
- [Asset Licences](docs/asset-licences.md)
- [Game Controls](docs/game-controls.md)
- [Testing Report](docs/testing-report.md)
- [Future Roadmap](docs/future-roadmap.md)
- [Third-Party Notices](THIRD_PARTY_NOTICES.md)
