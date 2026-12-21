# Supplied NPC Sprite Assets

All 6 primary individual NPC sheets from the **NAT-WORLD Visual Upgrade Kit** (`512×512` RGBA, nominal 4×4 grid) were copied into `raw/`, alpha-thresholded (`alpha < 45` removed to eliminate faint fringes), tightly cropped per cell, scaled with `NEAREST` resampling, horizontally centered, and aligned to the exact same `64×80` cell size and bottom foot baseline (`2px` padding) as the official NAT character sprite.

| Key | Source File | Role |
| :--- | :--- | :--- |
| `npc-engineer` | `raw/01-engineer-goggles.png` | Hardware Workshop Engineer |
| `npc-photographer` | `raw/02-photographer.png` | Creator Studio Photographer |
| `npc-student` | `raw/03-student-glasses.png` | AI Lab / CS Student |
| `npc-shopkeeper` | `raw/04-shopkeeper.png` | EZFOODZ & Chai Stall Keeper |
| `npc-media` | `raw/05-media-student.png` | Media & Marketing Student |
| `npc-gardener` | `raw/06-gardener.png` | Plaza Groundskeeper / Gardener |

## Verified Row Mapping (all 6 sheets)
- Row 0 (`0–3`): `down` (front)
- Row 1 (`4–7`): `right`
- Row 2 (`8–11`): `left`
- Row 3 (`12–15`): `up` (back)
- Idle frame: index `0` of each row (`0`, `4`, `8`, `12`).
