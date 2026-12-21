import Phaser from 'phaser';

function makeTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
) {
  if (scene.textures.exists(key)) return;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  const tex = scene.textures.addCanvas(key, canvas);
  tex?.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Deterministic pseudo-random helper for crisp organic pixel noise
function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function drawBrickWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  alt: string,
  mortar: string
) {
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  for (let row = 0; row * 6 < h; row++) {
    const by = y + row * 6;
    const bh = Math.min(5, y + h - by);
    const offset = row % 2 === 0 ? 0 : 5;
    for (let bx = x - offset; bx < x + w; bx += 11) {
      const rx = Math.max(x, bx);
      const rw = Math.min(x + w, bx + 10) - rx;
      if (rw <= 0) continue;
      ctx.fillStyle = hash(bx * 3 + by * 7) > 0.45 ? base : alt;
      ctx.fillRect(rx, by, rw, bh);
    }
  }
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  glassColor = '#60a5fa',
  glow = true,
  flowerBox = false
) {
  // Frame shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 2, y + 2, w, h);
  // Outer frame
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x, y, w, h);
  // Glass
  ctx.fillStyle = glassColor;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  // Warm interior glow highlight
  if (glow) {
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(x + 3, y + 3, Math.max(2, Math.floor((w - 6) * 0.45)), Math.max(2, Math.floor((h - 6) * 0.4)));
  }
  // Mullions
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + Math.floor(w / 2) - 1, y + 2, 2, h - 4);
  ctx.fillRect(x + 2, y + Math.floor(h / 2) - 1, w - 4, 2);
  // Sill
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x - 1, y + h - 1, w + 2, 3);
  if (flowerBox) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 1, y + h, w + 2, 4);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(x, y + h - 2, w, 3);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 2, y + h - 3, 3, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + Math.floor(w / 2), y + h - 3, 3, 2);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(x + w - 5, y + h - 3, 3, 2);
  }
}

function drawAwning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  c1: string,
  c2: string
) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + 8, w, 4);
  for (let i = 0; i < w; i += 6) {
    const sw = Math.min(6, w - i);
    ctx.fillStyle = (i / 6) % 2 === 0 ? c1 : c2;
    ctx.fillRect(x + i, y, sw, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + i, y + 6, sw, 2);
  }
}

function drawDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  doorColor: string,
  frameColor: string,
  matColor: string
) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 3);
  ctx.fillStyle = frameColor;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 1);
  ctx.fillStyle = doorColor;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 1);
  // Panel recess
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x + 4, y + 4, w - 8, Math.floor(h * 0.4));
  ctx.fillRect(x + 4, y + Math.floor(h * 0.55), w - 8, Math.floor(h * 0.35));
  // Knob
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + w - 7, y + Math.floor(h * 0.52), 3, 3);
  // Welcome mat
  ctx.fillStyle = matColor;
  ctx.fillRect(x - 2, y + h, w + 4, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x, y + h + 1, w, 1);
}

export function generateAllWorldArt(scene: Phaser.Scene) {
  // ─────────────────────────
  // 1. TERRAIN & ROADS (32x32)
  // ─────────────────────────
  const drawGrassBase = (ctx: CanvasRenderingContext2D, seed: number, flowers: boolean) => {
    ctx.fillStyle = '#4c8c4a';
    ctx.fillRect(0, 0, 32, 32);
    // Soft mottled patches
    for (let i = 0; i < 18; i++) {
      const px = Math.floor(hash(seed * 19 + i) * 30);
      const py = Math.floor(hash(seed * 31 + i * 2) * 30);
      ctx.fillStyle = i % 2 === 0 ? '#5b9e56' : '#3f783e';
      ctx.fillRect(px, py, 3, 2);
    }
    // Crisp grass blades
    for (let i = 0; i < 12; i++) {
      const px = Math.floor(hash(seed * 43 + i * 5) * 30);
      const py = Math.floor(hash(seed * 59 + i * 3) * 28);
      ctx.fillStyle = '#6eb567';
      ctx.fillRect(px, py, 1, 3);
      ctx.fillStyle = '#336332';
      ctx.fillRect(px + 1, py + 1, 1, 2);
    }
    if (flowers) {
      const cols = ['#facc15', '#fb7185', '#fef3c7', '#60a5fa', '#e879f9'];
      for (let i = 0; i < 3; i++) {
        const fx = 4 + Math.floor(hash(seed * 7 + i * 11) * 24);
        const fy = 4 + Math.floor(hash(seed * 13 + i * 17) * 24);
        ctx.fillStyle = cols[(seed + i) % cols.length];
        ctx.fillRect(fx, fy, 3, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(fx + 1, fy + 1, 1, 1);
      }
    }
  };
  makeTex(scene, 'tile-grass-1', 32, 32, (c) => drawGrassBase(c, 1, false));
  makeTex(scene, 'tile-grass-2', 32, 32, (c) => drawGrassBase(c, 2, false));
  makeTex(scene, 'tile-grass-3', 32, 32, (c) => drawGrassBase(c, 3, true));
  makeTex(scene, 'tile-grass-4', 32, 32, (c) => drawGrassBase(c, 4, true));

  // Asphalt road (horizontal & vertical with crisp dashed markings)
  makeTex(scene, 'tile-road-h', 32, 32, (ctx) => {
    ctx.fillStyle = '#3f4752';
    ctx.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#48515e' : '#353c45';
      ctx.fillRect(Math.floor(hash(i * 11) * 30), Math.floor(hash(i * 23) * 30), 2, 2);
    }
  });
  makeTex(scene, 'tile-road-h-line', 32, 32, (ctx) => {
    ctx.fillStyle = '#3f4752';
    ctx.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#353c45';
      ctx.fillRect(Math.floor(hash(i * 13) * 30), Math.floor(hash(i * 29) * 30), 2, 2);
    }
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(4, 14, 18, 4);
  });
  makeTex(scene, 'tile-road-v-line', 32, 32, (ctx) => {
    ctx.fillStyle = '#3f4752';
    ctx.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#353c45';
      ctx.fillRect(Math.floor(hash(i * 17) * 30), Math.floor(hash(i * 31) * 30), 2, 2);
    }
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(14, 4, 4, 18);
  });
  makeTex(scene, 'tile-crosswalk-h', 32, 32, (ctx) => {
    ctx.fillStyle = '#3f4752';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#f1f5f9';
    for (let y = 3; y < 30; y += 8) {
      ctx.fillRect(3, y, 26, 4);
    }
  });
  makeTex(scene, 'tile-crosswalk-v', 32, 32, (ctx) => {
    ctx.fillStyle = '#3f4752';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#f1f5f9';
    for (let x = 3; x < 30; x += 8) {
      ctx.fillRect(x, 3, 4, 26);
    }
  });

  // Sidewalk / curb tile
  makeTex(scene, 'tile-sidewalk', 32, 32, (ctx) => {
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#b4bcc8';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(0, 15, 32, 2);
    ctx.fillRect(15, 0, 2, 32);
  });

  // Dirt courtyard with warm pebbles (like Pahwa Town's earthy plazas)
  makeTex(scene, 'tile-dirt', 32, 32, (ctx) => {
    ctx.fillStyle = '#b6895b';
    ctx.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 20; i++) {
      const px = Math.floor(hash(i * 19 + 3) * 30);
      const py = Math.floor(hash(i * 37 + 5) * 30);
      ctx.fillStyle = i % 3 === 0 ? '#c99f72' : i % 3 === 1 ? '#996d43' : '#7d5632';
      ctx.fillRect(px, py, i % 4 === 0 ? 3 : 2, 2);
    }
  });

  // Sandstone plaza tile
  makeTex(scene, 'tile-plaza', 32, 32, (ctx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(1, 1, 30, 30);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(2, 2, 28, 2);
    ctx.fillRect(2, 2, 2, 28);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 30, 32, 2);
    ctx.fillRect(30, 0, 2, 32);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(8, 8, 16, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(10, 10, 12, 12);
  });

  // Wood bridge
  makeTex(scene, 'tile-bridge', 32, 32, (ctx) => {
    ctx.fillStyle = '#6b3e1b';
    ctx.fillRect(0, 0, 32, 32);
    for (let y = 1; y < 32; y += 8) {
      ctx.fillStyle = '#9a6030';
      ctx.fillRect(0, y, 32, 6);
      ctx.fillStyle = '#b4743d';
      ctx.fillRect(0, y, 32, 2);
      ctx.fillStyle = '#4b2a10';
      ctx.fillRect(2, y + 3, 2, 2);
      ctx.fillRect(28, y + 3, 2, 2);
    }
  });

  // Animated water tiles (2 frames)
  for (let f = 0; f < 2; f++) {
    makeTex(scene, `tile-water-${f}`, 32, 32, (ctx) => {
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, f === 0 ? 4 : 18, 32, 10);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(f === 0 ? 4 : 10, f === 0 ? 7 : 12, 12, 2);
      ctx.fillRect(f === 0 ? 18 : 2, f === 0 ? 22 : 26, 10, 2);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(f === 0 ? 6 : 12, f === 0 ? 7 : 12, 5, 1);
    });
  }

  // ─────────────────────────
  // 2. UNIQUE 3/4-DEPTH BUILDINGS
  // ─────────────────────────

  // (1) NAT'S HOME — Warm brick cottage with pitched terracotta roof & porch
  makeTex(scene, 'bldg-home', 196, 168, (ctx) => {
    // Diagonal ground shadow
    ctx.fillStyle = 'rgba(15,23,42,0.32)';
    ctx.fillRect(18, 150, 174, 14);
    ctx.fillRect(170, 52, 22, 106);

    // Side shadow wall (3/4 depth)
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(156, 56, 26, 98);
    for (let y = 62; y < 150; y += 8) {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(158, y, 22, 6);
    }

    // Front brick wall
    drawBrickWall(ctx, 14, 56, 144, 98, '#d97757', '#c86446', '#f5deb3');
    // Foundation plinth
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 144, 170, 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(14, 144, 144, 3);

    // Pitched shingle roof
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(8, 46, 178, 14);
    for (let row = 0; row < 5; row++) {
      const rx = 12 + row * 8;
      const rw = 166 - row * 16;
      const ry = 40 - row * 8;
      ctx.fillStyle = row % 2 === 0 ? '#b91c1c' : '#dc2626';
      ctx.fillRect(rx, ry, rw, 10);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rx + 2, ry, rw - 4, 3);
    }
    // Chimney
    ctx.fillStyle = '#57534e';
    ctx.fillRect(128, 4, 18, 28);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(126, 2, 22, 5);

    // Windows with flower boxes
    drawWindow(ctx, 28, 76, 28, 28, '#60a5fa', true, true);
    drawWindow(ctx, 114, 76, 28, 28, '#60a5fa', true, true);
    // Striped porch awning & door
    drawAwning(ctx, 64, 92, 44, '#f59e0b', '#fef3c7');
    drawDoor(ctx, 70, 106, 32, 40, '#92400e', '#fef3c7', '#facc15');
    // Small front shrubs
    ctx.fillStyle = '#166534';
    ctx.fillRect(36, 142, 24, 12);
    ctx.fillRect(114, 142, 24, 12);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(38, 140, 20, 8);
    ctx.fillRect(116, 140, 20, 8);
  });

  // (2) AI LABORATORY — Sleek modern steel & cyan glass tech center
  makeTex(scene, 'bldg-ai-lab', 208, 172, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(20, 154, 184, 14);
    ctx.fillRect(182, 34, 22, 128);

    // Side shadow panel
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(166, 38, 26, 120);
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(172, 60, 14, 4);
    ctx.fillRect(172, 86, 14, 4);

    // Front concrete/steel facade
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 38, 154, 120);
    // Horizontal paneling
    for (let y = 42; y < 154; y += 12) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(14, y, 154, 2);
    }
    // Glowing cyan tech stripe
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(14, 48, 154, 6);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(14, 49, 154, 2);

    // Flat industrial roof with AC units & dish
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(10, 22, 184, 20);
    ctx.fillStyle = '#334155';
    ctx.fillRect(14, 24, 154, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(26, 10, 26, 16);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(144, 6, 4, 20);
    ctx.fillRect(136, 4, 20, 6);

    // Upper panoramic glass windows
    drawWindow(ctx, 26, 62, 54, 32, '#0891b2', true);
    drawWindow(ctx, 98, 62, 54, 32, '#0891b2', true);
    // Glowing LED strips
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(28, 102, 34, 3);
    ctx.fillRect(118, 102, 34, 3);
    // Sliding glass double door
    drawDoor(ctx, 72, 110, 38, 44, '#0284c7', '#e2e8f0', '#22d3ee');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(90, 112, 2, 42);
  });

  // (3) PROJECT DISTRICT — Bold multi-story studio warehouse (EZFOODZ HQ vibe)
  makeTex(scene, 'bldg-projects', 228, 180, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(20, 162, 204, 14);
    ctx.fillRect(200, 40, 24, 128);

    // Right 3D shadowed wall
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(184, 42, 28, 124);
    // Front cream corrugated / brick wall
    drawBrickWall(ctx, 14, 42, 172, 124, '#f1f5f9', '#e2e8f0', '#cbd5e1');
    // Plinth
    ctx.fillStyle = '#334155';
    ctx.fillRect(12, 156, 200, 10);

    // Bold orange roof parapet
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(8, 22, 206, 24);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(12, 24, 176, 16);
    // Solar panels on top
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(26, 8, 44, 16);
    ctx.fillRect(80, 8, 44, 16);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(28, 10, 18, 12);
    ctx.fillRect(82, 10, 18, 12);

    // 2nd floor windows
    drawWindow(ctx, 28, 56, 32, 28, '#38bdf8', true, true);
    drawWindow(ctx, 84, 56, 32, 28, '#38bdf8', true, true);
    drawWindow(ctx, 140, 56, 32, 28, '#38bdf8', true, true);

    // Bold storefront striped awning
    drawAwning(ctx, 22, 102, 156, '#ea580c', '#fef3c7');
    drawDoor(ctx, 82, 114, 36, 44, '#c2410c', '#fef3c7', '#fb923c');
    drawWindow(ctx, 28, 114, 40, 32, '#fde047', true);
    drawWindow(ctx, 132, 114, 40, 32, '#fde047', true);
  });

  // (4) HARDWARE WORKSHOP — Rugged corrugated metal & olive engineering shed
  makeTex(scene, 'bldg-hardware', 196, 164, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.32)';
    ctx.fillRect(18, 146, 174, 14);
    ctx.fillRect(170, 48, 22, 104);

    // Side dark wall
    ctx.fillStyle = '#365314';
    ctx.fillRect(156, 52, 26, 98);
    // Front concrete wall
    drawBrickWall(ctx, 14, 52, 144, 98, '#a8a29e', '#94a3b8', '#78716c');
    // Yellow-black hazard base stripe
    for (let x = 14; x < 156; x += 12) {
      ctx.fillStyle = (x / 12) % 2 === 0 ? '#facc15' : '#1e293b';
      ctx.fillRect(x, 140, Math.min(12, 156 - x), 6);
    }

    // Corrugated olive roof
    ctx.fillStyle = '#365314';
    ctx.fillRect(8, 34, 178, 22);
    for (let x = 12; x < 176; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#65a30d' : '#4d7c0f';
      ctx.fillRect(x, 26, 7, 24);
    }
    // Exhaust vent pipe
    ctx.fillStyle = '#475569';
    ctx.fillRect(36, 10, 12, 22);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(34, 8, 16, 4);

    // Garage roller bay + workshop door
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 72, 62, 68);
    for (let y = 76; y < 136; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? '#64748b' : '#475569';
      ctx.fillRect(28, y, 54, 6);
    }
    drawWindow(ctx, 102, 70, 42, 28, '#a3e635', true);
    drawDoor(ctx, 106, 106, 32, 36, '#3f6212', '#d6d3d1', '#a3e635');
  });

  // (5) MEDIA & CREATOR STUDIO — Vibrant studio with marquee lights
  makeTex(scene, 'bldg-media', 196, 168, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(18, 150, 174, 14);
    ctx.fillRect(170, 44, 22, 112);

    ctx.fillStyle = '#581c87';
    ctx.fillRect(156, 48, 26, 106);
    ctx.fillStyle = '#fae8ff';
    ctx.fillRect(14, 48, 144, 106);
    for (let y = 52; y < 150; y += 10) {
      ctx.fillStyle = '#f5d0fe';
      ctx.fillRect(14, y, 144, 3);
    }
    // Purple roof with studio spotlights
    ctx.fillStyle = '#701a75';
    ctx.fillRect(8, 30, 178, 22);
    ctx.fillStyle = '#a21caf';
    ctx.fillRect(12, 32, 150, 14);
    // Marquee bulbs
    for (let x = 20; x < 154; x += 14) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x, 48, 5, 5);
    }
    // Soundbooth glass & awning
    drawWindow(ctx, 26, 66, 48, 32, '#c084fc', true);
    drawWindow(ctx, 98, 66, 48, 32, '#f472b6', true);
    drawAwning(ctx, 64, 102, 46, '#c026d3', '#fdf4ff');
    drawDoor(ctx, 71, 114, 32, 40, '#86198f', '#fdf4ff', '#e879f9');
  });

  // (6) ACHIEVEMENT HALL — Grand sandstone museum with columns & gold trim
  makeTex(scene, 'bldg-achievements', 228, 180, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(20, 162, 204, 14);
    ctx.fillRect(200, 44, 24, 124);

    // Side shadow wall
    ctx.fillStyle = '#78350f';
    ctx.fillRect(184, 48, 28, 118);
    // Grand cream sandstone facade
    drawBrickWall(ctx, 14, 48, 172, 118, '#fef3c7', '#fde68a', '#d6c18a');

    // Classical triangular pediment roof
    ctx.fillStyle = '#92400e';
    ctx.fillRect(8, 40, 206, 12);
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#b45309' : '#d97706';
      ctx.fillRect(16 + r * 14, 34 - r * 5, 176 - r * 28, 8);
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(12, 46, 176, 5);

    // Marble columns
    for (const cx of [28, 66, 122, 160]) {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(cx, 54, 12, 102);
      ctx.fillStyle = '#d6d3d1';
      ctx.fillRect(cx + 8, 54, 4, 102);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 2, 52, 16, 5);
      ctx.fillRect(cx - 2, 152, 16, 5);
    }
    // Steps
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(60, 158, 80, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(66, 154, 68, 4);
    // Golden double doors
    drawDoor(ctx, 82, 106, 36, 48, '#b45309', '#fbbf24', '#facc15');
    // Trophy crest above door
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(92, 68, 16, 16);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(95, 71, 10, 8);
  });

  // (7) CONTACT CENTRE — Iconic teal dispatch / post office landmark
  makeTex(scene, 'bldg-contact', 196, 168, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(18, 150, 174, 14);
    ctx.fillRect(170, 48, 22, 108);

    ctx.fillStyle = '#115e59';
    ctx.fillRect(156, 52, 26, 102);
    drawBrickWall(ctx, 14, 52, 144, 102, '#ccfbf1', '#99f6e4', '#5eead4');
    // Dark roof with signal tower
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(8, 36, 178, 18);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(12, 38, 150, 10);
    // Tower antenna
    ctx.fillStyle = '#334155';
    ctx.fillRect(80, 6, 20, 32);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(88, 0, 4, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(84, 12, 12, 12);

    drawWindow(ctx, 26, 72, 30, 28, '#2dd4bf', true, true);
    drawWindow(ctx, 114, 72, 30, 28, '#2dd4bf', true, true);
    drawAwning(ctx, 64, 96, 44, '#0f766e', '#ccfbf1');
    drawDoor(ctx, 70, 108, 32, 42, '#0d9488', '#fef3c7', '#14b8a6');
    // Red retro mailbox outside
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(36, 134, 12, 18);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(34, 132, 16, 4);
  });

  // ─────────────────────────
  // 3. LUSH TREES, STALLS & PROPS
  // ─────────────────────────

  // Grand centerpiece banyan tree (132x128)
  makeTex(scene, 'prop-banyan', 132, 128, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.3)';
    ctx.fillRect(16, 104, 100, 18);
    // Trunk & hanging roots
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(50, 62, 32, 48);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(54, 62, 12, 46);
    // Sacred/campus ribbon around trunk
    ctx.fillStyle = '#facc15';
    ctx.fillRect(50, 82, 32, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(50, 86, 32, 3);
    // Hanging aerial roots
    ctx.fillStyle = '#5c3a21';
    for (const rx of [28, 38, 92, 104]) {
      ctx.fillRect(rx, 54, 3, 40);
    }
    // Rich multi-cluster pixel canopy
    const clusters = [
      [18, 28, 42, 36, '#14532d'],
      [72, 28, 42, 36, '#14532d'],
      [34, 12, 64, 42, '#166534'],
      [22, 20, 38, 28, '#15803d'],
      [70, 20, 38, 28, '#15803d'],
      [38, 8, 52, 28, '#22c55e'],
      [44, 10, 26, 14, '#4ade80'],
      [68, 16, 20, 10, '#4ade80'],
    ] as const;
    for (const [cx, cy, cw, ch, col] of clusters) {
      ctx.fillStyle = col;
      ctx.fillRect(cx, cy, cw, ch);
    }
  });

  // Lush standard shaded tree (64x80) + seasonal cherry-blossom & autumn variants!
  const makeSeasonalTree = (key: string, c1: string, c2: string, c3: string, c4: string) => {
    makeTex(scene, key, 64, 80, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.3)';
      ctx.fillRect(14, 66, 36, 10);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(26, 44, 12, 28);
      ctx.fillStyle = '#7c4f2b';
      ctx.fillRect(28, 44, 4, 26);
      ctx.fillStyle = c1;
      ctx.fillRect(8, 20, 48, 28);
      ctx.fillRect(14, 10, 36, 14);
      ctx.fillStyle = c2;
      ctx.fillRect(10, 18, 44, 22);
      ctx.fillRect(16, 8, 32, 12);
      ctx.fillStyle = c3;
      ctx.fillRect(16, 10, 22, 12);
      ctx.fillStyle = c4;
      ctx.fillRect(20, 10, 10, 6);
    });
  };
  makeSeasonalTree('prop-tree', '#14532d', '#15803d', '#22c55e', '#4ade80');
  makeSeasonalTree('prop-tree-sakura', '#9d174d', '#db2777', '#f472b6', '#fbcfe8');
  makeSeasonalTree('prop-tree-autumn', '#9a3412', '#c2410c', '#f97316', '#facc15');

  // Flowerbed box (44x28)
  makeTex(scene, 'prop-flowerbed', 44, 28, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    ctx.fillRect(4, 22, 38, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(2, 10, 40, 14);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(4, 12, 36, 8);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(4, 6, 36, 10);
    const cols = ['#facc15', '#fb7185', '#fef3c7', '#60a5fa', '#e879f9'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(6 + i * 5, 4 + (i % 2) * 3, 4, 4);
    }
  });

  // EZFOODZ / Street Food Stall (72x64)
  const makeStall = (key: string, a1: string, a2: string, itemCol: string) => {
    makeTex(scene, key, 72, 64, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.3)';
      ctx.fillRect(6, 54, 62, 8);
      // Posts
      ctx.fillStyle = '#451a03';
      ctx.fillRect(6, 16, 4, 40);
      ctx.fillRect(62, 16, 4, 40);
      // Vendor behind counter
      ctx.fillStyle = '#f5c6a5';
      ctx.fillRect(30, 20, 12, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(30, 17, 12, 4);
      ctx.fillStyle = a1;
      ctx.fillRect(28, 30, 16, 10);
      // Counter
      ctx.fillStyle = '#78350f';
      ctx.fillRect(6, 36, 60, 20);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(6, 34, 60, 4);
      // Food trays
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(12, 32, 12, 4);
      ctx.fillRect(48, 32, 12, 4);
      ctx.fillStyle = itemCol;
      ctx.fillRect(14, 30, 8, 3);
      ctx.fillRect(50, 30, 8, 3);
      // Striped awning
      drawAwning(ctx, 2, 8, 68, a1, a2);
    });
  };
  makeStall('prop-stall-ez', '#ea580c', '#fef3c7', '#facc15');
  makeStall('prop-stall-chai', '#0f766e', '#ccfbf1', '#fb7185');

  // Iconic Indian campus auto-rickshaw (52x56)
  makeTex(scene, 'prop-auto', 52, 56, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(8, 46, 38, 8);
    // Wheels
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(6, 38, 8, 12);
    ctx.fillRect(38, 38, 8, 12);
    ctx.fillRect(22, 44, 8, 8);
    // Green body
    ctx.fillStyle = '#15803d';
    ctx.fillRect(8, 22, 36, 22);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(10, 24, 32, 16);
    // Yellow canopy top
    ctx.fillStyle = '#eab308';
    ctx.fillRect(8, 6, 36, 18);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(10, 4, 32, 10);
    // Windshield
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(12, 14, 28, 12);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(14, 16, 10, 4);
    // Headlight
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(23, 30, 6, 6);
  });

  // Multi-arm directional signpost (48x52)
  makeTex(scene, 'prop-signpost', 48, 52, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    ctx.fillRect(18, 46, 14, 5);
    ctx.fillStyle = '#334155';
    ctx.fillRect(22, 6, 5, 42);
    // White arrow blades
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(24, 8, 22, 8);
    ctx.fillRect(2, 18, 22, 8);
    ctx.fillRect(24, 28, 20, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 11, 14, 2);
    ctx.fillRect(6, 21, 14, 2);
    ctx.fillRect(28, 31, 12, 2);
  });

  // Wooden bench (48x24)
  makeTex(scene, 'prop-bench', 48, 24, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.25)';
    ctx.fillRect(4, 18, 40, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(8, 10, 4, 11);
    ctx.fillRect(36, 10, 4, 11);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(4, 4, 40, 6);
    ctx.fillRect(4, 12, 40, 5);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(4, 4, 40, 2);
    ctx.fillRect(4, 12, 40, 2);
  });

  // Streetlamp (24x56)
  makeTex(scene, 'prop-lamp', 24, 56, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.26)';
    ctx.fillRect(6, 50, 12, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 12, 4, 40);
    ctx.fillRect(7, 48, 10, 4);
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 4, 12, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, 6, 8, 6);
  });

  // Hedge bush (36x24)
  makeTex(scene, 'prop-bush', 36, 24, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.25)';
    ctx.fillRect(4, 18, 28, 5);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(2, 8, 32, 12);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(4, 6, 28, 10);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(8, 6, 12, 4);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(10, 10, 3, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(22, 8, 3, 3);
  });

  // Flag / Banner pole (24x56)
  makeTex(scene, 'prop-banner-orange', 24, 56, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, 4, 3, 50);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(7, 6, 15, 22);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(10, 10, 9, 10);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(12, 12, 5, 6);
  });
  makeTex(scene, 'prop-banner-teal', 24, 56, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, 4, 3, 50);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(7, 6, 15, 22);
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(10, 10, 9, 10);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(12, 12, 5, 6);
  });

  // Fountain (64x64)
  makeTex(scene, 'prop-fountain', 64, 64, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.3)';
    ctx.fillRect(4, 48, 56, 12);
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 22, 56, 30);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(8, 18, 48, 28);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(12, 22, 40, 20);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(16, 26, 12, 2);
    ctx.fillRect(36, 34, 12, 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(26, 8, 12, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(28, 4, 8, 6);
  });

  // Interactive Terminal Kiosk (32x42)
  makeTex(scene, 'prop-terminal', 32, 42, (ctx) => {
    ctx.fillStyle = 'rgba(15,23,42,0.32)';
    ctx.fillRect(4, 36, 24, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, 6, 24, 32);
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 8, 20, 28);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(8, 10, 16, 14);
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(10, 12, 8, 2);
    ctx.fillRect(10, 16, 12, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(10, 28, 4, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(18, 28, 4, 3);
  });

  // Lily pad (20x16)
  makeTex(scene, 'prop-lily', 20, 16, (ctx) => {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(2, 4, 14, 10);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(4, 6, 10, 6);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(8, 3, 4, 4);
  });

  // Cute wandering pixel cat & pigeon
  makeTex(scene, 'prop-pet', 22, 18, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(3, 14, 16, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 7, 13, 7);
    ctx.fillRect(13, 3, 6, 6);
    ctx.fillRect(13, 1, 2, 2);
    ctx.fillRect(17, 1, 2, 2);
    ctx.fillRect(2, 5, 2, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(15, 5, 1, 1);
    ctx.fillRect(18, 5, 1, 1);
  });
  makeTex(scene, 'prop-bird', 14, 12, (ctx) => {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(2, 4, 8, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(8, 2, 4, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(12, 4, 2, 1);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 3, 1, 1);
  });

  // ─────────────────────────
  // 4. DISTINCT PIXEL-ART NPC CAST (8 unique characters)
  // ─────────────────────────
  const npcCast = [
    { key: 'npc-host', skin: '#d49a6a', hair: '#1e1b18', shirt: '#f97316', pants: '#1e293b', acc: '#facc15' },
    { key: 'npc-ai', skin: '#f1c29b', hair: '#0f172a', shirt: '#06b6d4', pants: '#334155', acc: '#a5f3fc' },
    { key: 'npc-creator', skin: '#c68642', hair: '#4c1d95', shirt: '#e879f9', pants: '#1e1b4b', acc: '#fef08a' },
    { key: 'npc-ach', skin: '#e0ac69', hair: '#3f2e21', shirt: '#fbbf24', pants: '#0f172a', acc: '#ffffff' },
    { key: 'npc-student1', skin: '#8d5524', hair: '#0f172a', shirt: '#3b82f6', pants: '#1e293b', acc: '#93c5fd' },
    { key: 'npc-student2', skin: '#f1c29b', hair: '#78350f', shirt: '#22c55e', pants: '#334155', acc: '#bbf7d0' },
    { key: 'npc-tech', skin: '#c68642', hair: '#1e293b', shirt: '#a3e635', pants: '#1f2937', acc: '#111827' },
    { key: 'npc-visitor', skin: '#e0ac69', hair: '#581c87', shirt: '#fb7185', pants: '#312e81', acc: '#fde047' },
  ];

  for (const n of npcCast) {
    makeTex(scene, n.key, 28, 38, (ctx) => {
      // Soft ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(6, 32, 16, 4);
      // Outline silhouette
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, 4, 14, 29);
      // Hair
      ctx.fillStyle = n.hair;
      ctx.fillRect(6, 2, 16, 8);
      // Face
      ctx.fillStyle = n.skin;
      ctx.fillRect(8, 9, 12, 8);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(10, 12, 2, 2);
      ctx.fillRect(16, 12, 2, 2);
      // Smile
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(12, 15, 4, 1);
      // Shirt + accent badge/scarf
      ctx.fillStyle = n.shirt;
      ctx.fillRect(7, 17, 14, 10);
      ctx.fillStyle = n.acc;
      ctx.fillRect(11, 18, 6, 3);
      // Arms
      ctx.fillStyle = n.skin;
      ctx.fillRect(5, 19, 2, 7);
      ctx.fillRect(21, 19, 2, 7);
      // Legs
      ctx.fillStyle = n.pants;
      ctx.fillRect(8, 27, 5, 7);
      ctx.fillRect(15, 27, 5, 7);
    });
  }
}
