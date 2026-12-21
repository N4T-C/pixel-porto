# Official NAT Character Sprite Assets

- **Source file:** `nat-sprite-source.gif` (untouched copy of `C:\Users\natha\Downloads\wadd\Pixel Art Wanderer Walking Cycle.gif`)
- **True source format:** Animated GIF, 16 frames, `333×294` px, genuine alpha transparency (`transparency: 255`), `150ms` duration.
- **Production spritesheet:** `nat-spritesheet.png` (`256×320` px, 4 columns × 4 rows)
- **Frame size:** `64×80` px per frame
- **Processing:** Each source frame was cropped to its alpha bounding box, resized with `NEAREST` resampling to preserve crisp pixel-art edges, horizontally centered, and aligned to a uniform bottom foot baseline (2px padding).

## Verified Direction & Frame Mapping

| Row | Direction | Frames (indices) | Idle Frame | Walk Cycle |
| :-: | :--- | :--- | :-: | :--- |
| 0 | `down` (front) | `0, 1, 2, 3` | `0` | `[0, 1, 2, 3]` |
| 1 | `right` | `4, 5, 6, 7` | `4` | `[4, 5, 6, 7]` |
| 2 | `left` | `8, 9, 10, 11` | `8` | `[8, 9, 10, 11]` |
| 3 | `up` (back) | `12, 13, 14, 15` | `12` | `[12, 13, 14, 15]` |

See `nat-spritesheet.json` for full machine-readable metadata.
