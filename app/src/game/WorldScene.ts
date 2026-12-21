import Phaser from 'phaser';
import { DISTRICTS, DistrictId } from '../data/portfolio';
import { EventBus, InteractablePayload, MobileInputState } from './EventBus';
import { soundEngine } from '../audio/soundEngine';
import { diagnosticsStore } from '../diagnostics/diagnosticsStore';

const TILE = 32;
const MAP_W = 64;
const MAP_H = 48;
const WORLD_W = MAP_W * TILE;
const WORLD_H = MAP_H * TILE;

interface WorldInteractable {
  x: number;
  y: number;
  radius: number;
  payload: InteractablePayload;
}

interface WanderingNPC {
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  key: string;
  minX: number;
  maxX: number;
  baseY: number;
  dir: number;
  speed: number;
  pauseTimer: number;
  interactable?: WorldInteractable;
}

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private shiftKey!: Phaser.Input.Keyboard.Key;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private interactables: WorldInteractable[] = [];
  private currentInteractable: InteractablePayload | null = null;
  private facing: 'down' | 'right' | 'left' | 'up' = 'down';
  private modalOpen = false;
  private mobileInput: MobileInputState = { dx: 0, dy: 0 };
  private mobileSprint = false;
  private stepTimer = 0;
  private dustTimer = 0;
  private diagTimer = 0;
  private nightOverlay!: Phaser.GameObjects.Rectangle;
  private isNight = false;
  private pet!: Phaser.GameObjects.Image;
  private petDir = 1;
  private birds: { sprite: Phaser.GameObjects.Image; dir: number; baseX: number }[] = [];
  private waterTiles: Phaser.GameObjects.Image[] = [];
  private waterFrame = 0;
  private waterTimer = 0;
  private banners: Phaser.GameObjects.Image[] = [];
  private wanderingNPCs: WanderingNPC[] = [];
  private lastDistrict: DistrictId = 'home';
  private unsubs: Array<() => void> = [];
  private fireflies: Phaser.GameObjects.Arc[] = [];
  private lampGlows: Phaser.GameObjects.Arc[] = [];

  constructor() {
    super('WorldScene');
  }

  create(data?: { returnX?: number; returnY?: number }) {
    this.interactables = [];
    this.wanderingNPCs = [];
    this.waterTiles = [];
    this.banners = [];
    this.birds = [];
    this.fireflies = [];
    this.lampGlows = [];
    this.currentInteractable = null;
    this.modalOpen = false;
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);

    this.solids = this.physics.add.staticGroup();

    this.drawTerrain();
    this.placeLandmarksAndBuildings();
    this.placeStreetLifeAndNature();
    this.placeNPCsAndWildlife();

    // Player spawn right on the welcoming central square street
    const spawnX = data?.returnX ?? 32 * TILE;
    const spawnY = data?.returnY ?? 28 * TILE;

    this.playerShadow = this.add.ellipse(spawnX, spawnY + 28, 30, 13, 0x000000, 0.38);
    this.playerShadow.setDepth(4);

    // Official NAT sprite (64x80 scaled to crisp 0.78)
    this.player = this.physics.add.sprite(spawnX, spawnY, 'nat', 0);
    this.player.setScale(0.78);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(spawnY);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(30, 20);
    body.setOffset(17, 56);

    this.physics.add.collider(this.player, this.solids);

    // Camera
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setRoundPixels(true);
    this.updateCameraZoom();
    this.scale.on('resize', this.updateCameraZoom, this);

    // Inputs
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.interactKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // Night atmosphere overlay (fillAlpha=1, control visibility via object alpha!)
    this.nightOverlay = this.add.rectangle(0, 0, WORLD_W, WORLD_H, 0x0b1530, 1);
    this.nightOverlay.setOrigin(0, 0);
    this.nightOverlay.setAlpha(0);
    this.nightOverlay.setDepth(4200);

    // Ambient fireflies
    for (let i = 0; i < 30; i++) {
      const f = this.add.circle(
        Phaser.Math.Between(120, WORLD_W - 120),
        Phaser.Math.Between(120, WORLD_H - 120),
        2.5,
        0xfde047,
        0.5
      );
      f.setDepth(4600);
      this.fireflies.push(f);
    }

    // EventBus listeners
    this.unsubs.push(
      EventBus.on('modal-state', (open) => {
        this.modalOpen = open;
        if (open) this.player.setVelocity(0, 0);
      }),
      EventBus.on('mobile-move', (inp) => {
        this.mobileInput = inp;
      }),
      EventBus.on('mobile-sprint', (s) => {
        this.mobileSprint = s;
      }),
      EventBus.on('trigger-interact', () => {
        this.executeInteract();
      }),
      EventBus.on('teleport', (districtId) => {
        const d = DISTRICTS.find((item) => item.id === districtId);
        if (!d) return;
        this.cameras.main.fadeOut(180, 10, 14, 23);
        this.time.delayedCall(190, () => {
          this.player.setPosition(d.spawnX, d.spawnY);
          this.player.setVelocity(0, 0);
          soundEngine.playTransition();
          this.cameras.main.fadeIn(220, 10, 14, 23);
        });
      }),
      EventBus.on('set-night', (night) => {
        this.isNight = night;
        this.tweens.add({
          targets: this.nightOverlay,
          alpha: night ? 0.34 : 0,
          duration: 450,
        });
        this.lampGlows.forEach((g) => g.setAlpha(night ? 0.48 : 0.14));
      })
    );

    this.events.once('shutdown', () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
      this.scale.off('resize', this.updateCameraZoom, this);
    });

    EventBus.emit('scene-changed', { scene: 'world' });
    EventBus.emit('game-ready', undefined);
    this.cameras.main.fadeIn(350, 10, 14, 23);
  }

  private updateCameraZoom = () => {
    const w = this.scale.width;
    const zoom = w < 640 ? 0.88 : w < 1024 ? 1.05 : 1.18;
    this.cameras.main.setZoom(zoom);
  };

  private drawTerrain() {
    // Organic multi-variant grass base
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const v = (x * 11 + y * 17 + (x ^ y)) % 7;
        const key =
          v === 0 ? 'tile-grass-3' : v === 3 ? 'tile-grass-4' : v % 2 === 0 ? 'tile-grass-2' : 'tile-grass-1';
        this.add.image(x * TILE + 16, y * TILE + 16, key).setDepth(0);
      }
    }

    // Warm earthy dirt courtyards under stalls, home yard & district aprons
    const dirtRects = [
      [19, 25, 29, 32], // NAT's home yard
      [35, 25, 42, 32], // Street market / EZFOODZ stall yard
      [27, 9, 37, 13],  // Project District plaza
      [10, 19, 19, 22], // AI Lab apron
      [45, 19, 55, 22], // Hardware yard
    ];
    for (const [x1, y1, x2, y2] of dirtRects) {
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          this.add.image(x * TILE + 16, y * TILE + 16, 'tile-dirt').setDepth(0.5);
        }
      }
    }

    // Sandstone central monument square (around Banyan & Fountain)
    for (let y = 26; y <= 33; y++) {
      for (let x = 28; x <= 36; x++) {
        this.add.image(x * TILE + 16, y * TILE + 16, 'tile-plaza').setDepth(1);
      }
    }

    // Helper for horizontal asphalt street with sidewalks
    const drawRoadH = (yCenter: number, xStart: number, xEnd: number) => {
      for (let x = xStart; x <= xEnd; x++) {
        this.add.image(x * TILE + 16, (yCenter - 2) * TILE + 16, 'tile-sidewalk').setDepth(1);
        this.add.image(x * TILE + 16, (yCenter - 1) * TILE + 16, 'tile-road-h').setDepth(1);
        this.add.image(x * TILE + 16, yCenter * TILE + 16, 'tile-road-h-line').setDepth(1);
        this.add.image(x * TILE + 16, (yCenter + 1) * TILE + 16, 'tile-road-h').setDepth(1);
        this.add.image(x * TILE + 16, (yCenter + 2) * TILE + 16, 'tile-sidewalk').setDepth(1);
      }
    };

    // Helper for vertical asphalt avenue with sidewalks
    const drawRoadV = (xCenter: number, yStart: number, yEnd: number) => {
      for (let y = yStart; y <= yEnd; y++) {
        this.add.image((xCenter - 2) * TILE + 16, y * TILE + 16, 'tile-sidewalk').setDepth(1);
        this.add.image((xCenter - 1) * TILE + 16, y * TILE + 16, 'tile-road-h').setDepth(1);
        this.add.image(xCenter * TILE + 16, y * TILE + 16, 'tile-road-v-line').setDepth(1);
        this.add.image((xCenter + 1) * TILE + 16, y * TILE + 16, 'tile-road-h').setDepth(1);
        this.add.image((xCenter + 2) * TILE + 16, y * TILE + 16, 'tile-sidewalk').setDepth(1);
      }
    };

    // Main street network
    drawRoadH(22, 8, 56);  // Central East-West Main Boulevard
    drawRoadH(11, 10, 54); // Upper Innovation Avenue
    drawRoadV(32, 9, 40);  // Central North-South Avenue

    // Clean intersections & zebra crosswalks
    const drawCrosswalks = (ix: number, iy: number) => {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          this.add.image((ix + dx) * TILE + 16, (iy + dy) * TILE + 16, 'tile-road-h').setDepth(1.2);
        }
        this.add.image((ix + dx) * TILE + 16, (iy - 2) * TILE + 16, 'tile-crosswalk-v').setDepth(1.3);
        this.add.image((ix + dx) * TILE + 16, (iy + 2) * TILE + 16, 'tile-crosswalk-v').setDepth(1.3);
      }
      for (let dy = -1; dy <= 1; dy++) {
        this.add.image((ix - 2) * TILE + 16, (iy + dy) * TILE + 16, 'tile-crosswalk-h').setDepth(1.3);
        this.add.image((ix + 2) * TILE + 16, (iy + dy) * TILE + 16, 'tile-crosswalk-h').setDepth(1.3);
      }
    };
    drawCrosswalks(32, 22);
    drawCrosswalks(32, 11);

    // Sidewalk path to Contact Centre (South-East)
    for (let x = 34; x <= 48; x++) {
      this.add.image(x * TILE + 16, 35 * TILE + 16, 'tile-sidewalk').setDepth(1);
      this.add.image(x * TILE + 16, 36 * TILE + 16, 'tile-sidewalk').setDepth(1);
    }
    for (let y = 24; y <= 36; y++) {
      this.add.image(46 * TILE + 16, y * TILE + 16, 'tile-sidewalk').setDepth(1);
      this.add.image(47 * TILE + 16, y * TILE + 16, 'tile-sidewalk').setDepth(1);
    }

    // Animated Pond (South-West) with solid water collision & lily pads
    for (let y = 34; y <= 41; y++) {
      for (let x = 10; x <= 23; x++) {
        const isCorner = (x === 10 || x === 23) && (y === 34 || y === 41);
        if (isCorner) continue;
        const tile = this.add.image(x * TILE + 16, y * TILE + 16, 'tile-water-0').setDepth(1);
        this.waterTiles.push(tile);
        const blocker = this.solids.create(x * TILE + 16, y * TILE + 16, undefined);
        blocker.setVisible(false);
        (blocker.body as Phaser.Physics.Arcade.StaticBody).setSize(TILE, TILE).updateFromGameObject();
      }
    }
    // Pond lily pads
    for (const [lx, ly] of [[13, 36], [19, 38], [15, 39], [21, 36]]) {
      this.add.image(lx * TILE + 16, ly * TILE + 16, 'prop-lily').setDepth(2);
    }
    // Wooden Bridge across north side
    for (let x = 15; x <= 17; x++) {
      this.add.image(x * TILE + 16, 33 * TILE + 16, 'tile-bridge').setDepth(2);
    }
  }

  private placeBuilding(
    tex: string,
    cx: number,
    cy: number,
    label: string,
    district: DistrictId,
    color: string,
    enterInterior = false
  ) {
    const img = this.add.image(cx, cy, tex);
    img.setDepth(cy + 40);

    // Solid collision footprint
    const colH = 82;
    const colW = img.width - 36;
    const wall = this.add.zone(cx, cy + 20, colW, colH);
    this.physics.add.existing(wall, true);
    this.solids.add(wall);

    // Crisp retro RPG signboard (anchored on upper facade/roof so top-row signs never clip)
    const signY = Math.max(24, cy - img.height / 2 + 26);
    const bgW = Math.max(106, label.length * 7.8 + 20);
    const tagBg = this.add.rectangle(cx, signY, bgW, 22, 0x0f172a, 0.94);
    tagBg.setStrokeStyle(2, Phaser.Display.Color.HexStringToColor(color).color);
    tagBg.setDepth(cy + 65);

    const tagText = this.add.text(cx, signY, label, {
      fontFamily: '"Space Mono", monospace',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#f8fafc',
    });
    tagText.setOrigin(0.5);
    tagText.setDepth(cy + 66);

    img.setInteractive({ useHandCursor: true });
    img.on('pointerdown', () => {
      if (this.modalOpen) return;
      soundEngine.playInteract();
      if (enterInterior) {
        this.enterInterior(district);
      } else {
        EventBus.emit('open-panel', { district });
      }
    });

    this.interactables.push({
      x: cx,
      y: cy + img.height / 2 + 10,
      radius: 64,
      payload: {
        id: `bldg-${district}`,
        label,
        actionText: enterInterior ? 'Enter Building' : 'Inspect District',
        kind: 'building',
        district,
        enterInterior: enterInterior ? district : undefined,
      },
    });
  }

  private enterInterior(district: DistrictId) {
    soundEngine.playTransition();
    this.cameras.main.fadeOut(220, 10, 14, 23);
    this.time.delayedCall(230, () => {
      this.scene.start('InteriorScene', {
        district,
        returnX: this.player.x,
        returnY: this.player.y + 14,
      });
    });
  }

  private placeLandmarksAndBuildings() {
    // 1. NAT'S HOME — Warm brick cottage beside central square
    this.placeBuilding('bldg-home', 23 * TILE, 26.5 * TILE, "NAT'S HOME", 'home', '#facc15', false);
    // 2. AI LABORATORY — Walkable interior
    this.placeBuilding('bldg-ai-lab', 14 * TILE, 17 * TILE, 'AI LABORATORY', 'ai-lab', '#22d3ee', true);
    // 3. PROJECT DISTRICT — Walkable interior
    this.placeBuilding('bldg-projects', 32 * TILE, 5.5 * TILE, 'PROJECT DISTRICT', 'projects', '#f97316', true);
    // 4. HARDWARE WORKSHOP
    this.placeBuilding('bldg-hardware', 50 * TILE, 17 * TILE, 'HARDWARE WORKSHOP', 'hardware', '#a3e635', false);
    // 5. MEDIA & CREATOR STUDIO
    this.placeBuilding('bldg-media', 14 * TILE, 6 * TILE, 'CREATOR STUDIO', 'media', '#e879f9', false);
    // 6. ACHIEVEMENT HALL — Walkable interior
    this.placeBuilding('bldg-achievements', 50 * TILE, 6 * TILE, 'ACHIEVEMENT HALL', 'achievements', '#fbbf24', true);
    // 7. CONTACT CENTRE
    this.placeBuilding('bldg-contact', 47 * TILE, 31.5 * TILE, 'CONTACT CENTRE', 'contact', '#14b8a6', false);

    // Grand centerpiece Banyan tree on east side of plaza
    const banyan = this.add.image(39 * TILE, 28 * TILE, 'prop-banyan');
    banyan.setDepth(28 * TILE + 30);
    const bCol = this.add.zone(39 * TILE, 28 * TILE + 26, 48, 28);
    this.physics.add.existing(bCol, true);
    this.solids.add(bCol);

    // Central Town Fountain
    const ftn = this.add.image(32 * TILE, 31.5 * TILE, 'prop-fountain');
    ftn.setDepth(31.5 * TILE + 12);
    const ftnCol = this.add.zone(32 * TILE, 31.5 * TILE + 6, 48, 30);
    this.physics.add.existing(ftnCol, true);
    this.solids.add(ftnCol);
  }

  private placeStreetLifeAndNature() {
    // Street Stalls — EZFOODZ flagship stall + Chai stall with clear pixel hanging signs!
    const ezStall = this.add.image(37 * TILE, 25.2 * TILE, 'prop-stall-ez').setDepth(25.2 * TILE + 16);
    this.add.text(37 * TILE, 24.4 * TILE, 'EZFOODZ', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '8.5px',
      fontStyle: 'bold',
      color: '#fef3c7',
      backgroundColor: '#9a3412',
      padding: { x: 4, y: 1 },
    }).setOrigin(0.5).setDepth(25.2 * TILE + 20);
    const ezCol = this.add.zone(37 * TILE, 25.2 * TILE + 10, 62, 26);
    this.physics.add.existing(ezCol, true);
    this.solids.add(ezCol);
    ezStall.setInteractive({ useHandCursor: true });
    ezStall.on('pointerdown', () => {
      if (!this.modalOpen) {
        soundEngine.playInteract();
        EventBus.emit('open-panel', { district: 'projects', projectId: 'ezfoodz' });
      }
    });
    this.interactables.push({
      x: 37 * TILE,
      y: 25.2 * TILE + 32,
      radius: 48,
      payload: {
        id: 'stall-ezfoodz',
        label: 'EZFOODZ Campus Stall',
        actionText: 'Inspect EZFOODZ',
        kind: 'terminal',
        district: 'projects',
        projectId: 'ezfoodz',
      },
    });

    const chaiStall = this.add.image(40.5 * TILE, 25.2 * TILE, 'prop-stall-chai').setDepth(25.2 * TILE + 16);
    this.add.text(40.5 * TILE, 24.4 * TILE, 'CHAI STALL', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '8.5px',
      fontStyle: 'bold',
      color: '#ccfbf1',
      backgroundColor: '#115e59',
      padding: { x: 4, y: 1 },
    }).setOrigin(0.5).setDepth(25.2 * TILE + 20);
    const cCol = this.add.zone(40.5 * TILE, 25.2 * TILE + 10, 62, 26);
    this.physics.add.existing(cCol, true);
    this.solids.add(cCol);
    chaiStall.setInteractive({ useHandCursor: true });
    const chaiDlg = {
      speaker: 'Campus Chai Stall',
      title: 'Quick Break',
      lines: [
        'Hot filter coffee & samosas! Students gather here right after classes to brainstorm startup ideas.',
        'Try holding SHIFT to sprint across NAT-WORLD — or press M / click Map to quick-travel!',
      ],
    };
    chaiStall.on('pointerdown', () => {
      if (!this.modalOpen) {
        soundEngine.playInteract();
        EventBus.emit('open-dialogue', chaiDlg);
      }
    });
    this.interactables.push({
      x: 40.5 * TILE,
      y: 25.2 * TILE + 32,
      radius: 48,
      payload: {
        id: 'stall-chai',
        label: 'Campus Chai Stall',
        actionText: 'Chat',
        kind: 'npc',
        dialogue: chaiDlg,
      },
    });

    // Iconic parked Auto-Rickshaws
    for (const [ax, ay] of [[27.5, 24.5], [20.5, 24.5], [44.5, 13.8]]) {
      const auto = this.add.image(ax * TILE, ay * TILE, 'prop-auto').setDepth(ay * TILE + 14);
      const col = this.add.zone(ax * TILE, ay * TILE + 8, 40, 26);
      this.physics.add.existing(col, true);
      this.solids.add(col);
      auto.setInteractive({ useHandCursor: true });
      auto.on('pointerdown', () => {
        if (!this.modalOpen) {
          soundEngine.playInteract();
          EventBus.emit('open-dialogue', {
            speaker: 'Campus Auto-Rickshaw',
            title: 'Local Ride',
            lines: [
              'Beep beep! Classic yellow-and-green campus transport.',
              'Want instant travel across NAT-WORLD? Open the Map in the top bar and click "Walk Here"!',
            ],
          });
        }
      });
    }

    // Directional multi-arm signposts at key intersections
    const signposts = [
      {
        x: 29.5 * TILE,
        y: 24.4 * TILE,
        title: 'Central Crossroads',
        lines: [
          '← AI Laboratory (West)   |   Hardware Workshop (East) →',
          '↑ Project District & Achievement Hall (North)',
          '↓ Pond, EZFOODZ Stall & Contact Centre (South-East)',
        ],
      },
      {
        x: 29.5 * TILE,
        y: 13.5 * TILE,
        title: 'Innovation Avenue',
        lines: [
          '← Media & Creator Studio (West)',
          '↑ Project District (EZFOODZ, Pixel Pet, Auto-DM)',
          '→ Achievement Hall (East)',
        ],
      },
    ];
    for (const sp of signposts) {
      const img = this.add.image(sp.x, sp.y, 'prop-signpost').setDepth(sp.y + 18);
      img.setInteractive({ useHandCursor: true });
      const dlg = { speaker: 'Directional Signpost', title: sp.title, lines: sp.lines };
      img.on('pointerdown', () => {
        if (!this.modalOpen) {
          soundEngine.playInteract();
          EventBus.emit('open-dialogue', dlg);
        }
      });
      this.interactables.push({
        x: sp.x,
        y: sp.y + 10,
        radius: 44,
        payload: {
          id: `sign-${sp.title}`,
          label: sp.title,
          actionText: 'Read Sign',
          kind: 'sign',
          dialogue: dlg,
        },
      });
    }

    // Swaying banners near plaza & districts
    const bannerCoords: [number, number, string][] = [
      [29.5, 29.5, 'prop-banner-orange'],
      [34.5, 29.5, 'prop-banner-teal'],
      [29, 8.2, 'prop-banner-orange'],
      [35, 8.2, 'prop-banner-teal'],
    ];
    for (const [bx, by, tex] of bannerCoords) {
      const b = this.add.image(bx * TILE, by * TILE, tex).setDepth(by * TILE + 20);
      this.banners.push(b);
    }

    // Wooden benches
    for (const [bx, by] of [[29.5, 31.8], [34.5, 31.8], [18, 19.6], [46, 19.6], [30, 14.2]]) {
      this.add.image(bx * TILE, by * TILE, 'prop-bench').setDepth(by * TILE + 8);
    }

    // Glowing Streetlamps along boulevards
    const lamps: [number, number][] = [
      [20, 19.5], [26, 19.5], [38, 19.5], [44, 19.5],
      [20, 24.5], [38, 24.5], [44, 24.5],
      [22, 8.8], [42, 8.8], [29, 26], [35, 26], [42, 34.5],
    ];
    for (const [lx, ly] of lamps) {
      const px = lx * TILE;
      const py = ly * TILE;
      this.add.image(px, py, 'prop-lamp').setDepth(py + 22);
      const glow = this.add.circle(px, py - 14, 42, 0xfde047, 0.14);
      glow.setDepth(4500);
      this.lampGlows.push(glow);
    }

    // Lush Bushes along sidewalks & yards
    const bushes: [number, number][] = [
      [19.5, 28], [26.5, 28], [27, 25], [36, 29], [42, 29], [10.5, 19], [18, 14],
      [26, 7], [38, 7], [44, 16], [54, 16], [42, 32], [52, 32], [24, 34], [26, 37],
    ];
    for (const [bx, by] of bushes) {
      this.add.image(bx * TILE, by * TILE, 'prop-bush').setDepth(by * TILE + 10);
    }

    // Lush Trees bordering the world & framing districts (mix of emerald, cherry-blossom & autumn!)
    const treeCoords: [number, number][] = [];
    for (let x = 2; x < MAP_W - 1; x += 3) {
      treeCoords.push([x, 1.8]);
      treeCoords.push([x, MAP_H - 2]);
    }
    for (let y = 5; y < MAP_H - 3; y += 3) {
      treeCoords.push([2, y]);
      treeCoords.push([MAP_W - 2, y]);
    }
    const groveTrees: [number, number][] = [
      [7, 14], [22, 15], [25, 15], [40, 15], [43, 15], [56, 14],
      [7, 28], [12, 28], [16, 29], [25, 38], [38, 39], [54, 28], [56, 37], [55, 24],
      [22, 5], [42, 5], [8, 7], [57, 7], [42, 41], [48, 41],
    ];
    const allTrees = [...treeCoords, ...groveTrees];
    allTrees.forEach(([tx, ty], i) => {
      const px = tx * TILE;
      const py = ty * TILE;
      const tex = i % 7 === 0 ? 'prop-tree-sakura' : i % 9 === 0 ? 'prop-tree-autumn' : 'prop-tree';
      const t = this.add.image(px, py, tex);
      t.setDepth(py + 28);
      const col = this.add.zone(px, py + 22, 24, 18);
      this.physics.add.existing(col, true);
      this.solids.add(col);
    });

    // Flowerbeds framing sidewalks & district entrances
    for (const [fx, fy] of [
      [20.5, 29.8], [25.5, 29.8], [30.2, 27.2], [33.8, 27.2],
      [11.2, 19.6], [16.8, 19.6], [28.6, 8.6], [35.4, 8.6], [47.2, 19.6], [52.8, 19.6],
    ]) {
      this.add.image(fx * TILE, fy * TILE, 'prop-flowerbed').setDepth(fy * TILE + 8);
    }

    // Interactive Project Terminal near Project Road
    const term = this.add.image(28.5 * TILE, 14.5 * TILE, 'prop-terminal').setDepth(14.5 * TILE + 12);
    term.setInteractive({ useHandCursor: true });
    term.on('pointerdown', () => {
      if (!this.modalOpen) {
        soundEngine.playInteract();
        EventBus.emit('open-panel', { district: 'projects', projectId: 'ezfoodz' });
      }
    });
    this.interactables.push({
      x: 28.5 * TILE,
      y: 14.5 * TILE + 14,
      radius: 48,
      payload: {
        id: 'term-ezfoodz',
        label: 'EZFOODZ Terminal',
        actionText: 'View Flagship Project',
        kind: 'terminal',
        district: 'projects',
        projectId: 'ezfoodz',
      },
    });
  }

  private placeNPCsAndWildlife() {
    // 6 supplied high-craft 4x4 animated NPC spritesheets matching NAT's style!
    const staticNPCs = [
      {
        key: 'npc-shopkeeper', x: 35.5 * TILE, y: 26.6 * TILE,
        id: 'npc-home', label: 'Campus Shopkeeper', speaker: 'Shopkeeper', title: 'EZFOODZ & Chai Square',
        portrait: '/assets/characters/portraits/npc-shopkeeper.png',
        lines: [
          "Welcome to NAT-WORLD! Grab a virtual chai — you're right beside NAT's Home and the central plaza.",
          'Hold SHIFT while moving to SPRINT! Click any building or press [E] near doors, stalls, and NPCs.',
          'Note: NATC Industries is Nathaniel’s long-term entrepreneurial vision, not yet an established company.',
        ],
        actionDistrict: 'home' as DistrictId,
      },
      {
        key: 'npc-student', x: 16 * TILE, y: 23.2 * TILE,
        id: 'npc-ai', label: 'CS Student', speaker: 'CS Student', title: 'AI Lab Guide',
        portrait: '/assets/characters/portraits/npc-student.png',
        lines: [
          'Inside the AI Laboratory you can explore SHELLY — a modular AI assistant with interchangeable providers and MCP tool execution.',
          "You'll also find SpellFolio (Top 10 at Neurathon '26) and EdTek (AMD Hackathon).",
        ],
        actionDistrict: 'ai-lab' as DistrictId,
      },
      {
        key: 'npc-photographer', x: 16 * TILE, y: 12.2 * TILE,
        id: 'npc-media', label: 'Photographer', speaker: 'Studio Photographer', title: 'Creator Studio',
        portrait: '/assets/characters/portraits/npc-photographer.png',
        lines: [
          'Nathaniel achieved 247K views on an Instagram Reel and led Peak Top Vids (3-person team) to ~4.1K subscribers via Shorts automation.',
          'He also grew a separate YouTube channel to ~780 subscribers!',
        ],
        actionDistrict: 'media' as DistrictId,
      },
      {
        key: 'npc-engineer', x: 47 * TILE, y: 23.2 * TILE,
        id: 'npc-hw', label: 'Workshop Engineer', speaker: 'Engineer', title: 'Hardware Workshop',
        portrait: '/assets/characters/portraits/npc-engineer.png',
        lines: [
          'The Hardware Workshop is ready for verified Raspberry Pi, Arduino, and ESP32 builds.',
          "Check out the Achievement Hall up north for Mahindra Research Valley, Dell Ambassador, and SSN leadership (CGPA 8.19)!",
        ],
        actionDistrict: 'hardware' as DistrictId,
      },
    ];

    for (const n of staticNPCs) {
      this.add.ellipse(n.x, n.y + 26, 26, 11, 0x000000, 0.34).setDepth(n.y + 8);
      const sprite = this.add.sprite(n.x, n.y, n.key, 0).setScale(0.76).setDepth(n.y + 14);
      sprite.play(`${n.key}-idle-down`);
      sprite.setInteractive({ useHandCursor: true });
      const dlg = {
        speaker: n.speaker,
        title: n.title,
        portrait: n.portrait,
        lines: n.lines,
        actionDistrict: n.actionDistrict,
      };
      sprite.on('pointerdown', () => {
        if (!this.modalOpen) {
          soundEngine.playInteract();
          EventBus.emit('open-dialogue', dlg);
        }
      });
      this.interactables.push({
        x: n.x, y: n.y + 12, radius: 52,
        payload: { id: n.id, label: n.label, actionText: 'Talk', kind: 'npc', dialogue: dlg },
      });
    }

    // Autonomously wandering supplied NPCs with full directional walk animations!
    const walkers = [
      {
        key: 'npc-gardener', minX: 25 * TILE, maxX: 35 * TILE, y: 29.8 * TILE, speed: 0.55,
        name: 'Plaza Gardener', portrait: '/assets/characters/portraits/npc-gardener.png',
        line: 'Fresh cherry blossoms and flowerbeds keep NAT-WORLD lively! Try walking over to the pond and wooden bridge south-west.',
      },
      {
        key: 'npc-media', minX: 24 * TILE, maxX: 40 * TILE, y: 12.6 * TILE, speed: 0.62,
        name: 'Media Student', portrait: '/assets/characters/portraits/npc-media.png',
        line: "Neurathon '26 Top 10 out of 200–300 teams for SpellFolio — and check out the Project District right behind me!",
      },
      {
        key: 'npc-student', minX: 34 * TILE, maxX: 44 * TILE, y: 23.4 * TILE, speed: 0.58,
        name: 'Campus Developer', portrait: '/assets/characters/portraits/npc-student.png',
        line: 'Heading to inspect EZFOODZ! Remote ordering and pickup verification codes save so much queue time.',
      },
    ];
    for (const w of walkers) {
      const startX = (w.minX + w.maxX) / 2;
      const shadow = this.add.ellipse(startX, w.y + 26, 26, 11, 0x000000, 0.34).setDepth(w.y + 8);
      const sprite = this.add.sprite(startX, w.y, w.key, 4).setScale(0.76).setDepth(w.y + 14);
      sprite.play(`${w.key}-walk-right`);
      sprite.setInteractive({ useHandCursor: true });
      const dlg = { speaker: w.name, portrait: w.portrait, lines: [w.line] };
      sprite.on('pointerdown', () => {
        if (!this.modalOpen) {
          soundEngine.playInteract();
          EventBus.emit('open-dialogue', dlg);
        }
      });
      const inter: WorldInteractable = {
        x: startX, y: w.y + 12, radius: 48,
        payload: { id: `walk-${w.name}`, label: w.name, actionText: 'Talk', kind: 'npc', dialogue: dlg },
      };
      this.interactables.push(inter);
      this.wanderingNPCs.push({
        sprite, shadow, key: w.key, minX: w.minX, maxX: w.maxX, baseY: w.y,
        dir: 1, speed: w.speed, pauseTimer: 0, interactable: inter,
      });
    }

    // Cute wandering pixel cat near fountain
    this.pet = this.add.image(33 * TILE, 32.8 * TILE, 'prop-pet').setDepth(32.8 * TILE + 8);

    // Pecking / fluttering pigeons near banyan plaza
    for (const [bx, by] of [[37.5, 30.8], [39.5, 31.2], [41, 30.5]]) {
      const s = this.add.image(bx * TILE, by * TILE, 'prop-bird').setDepth(by * TILE + 8);
      this.birds.push({ sprite: s, dir: Math.random() > 0.5 ? 1 : -1, baseX: bx * TILE });
    }
  }

  private spawnDust(x: number, y: number) {
    const p = this.add.circle(x, y + 24, 3.5, 0xfef3c7, 0.55).setDepth(3);
    this.tweens.add({
      targets: p,
      alpha: 0,
      scale: 1.8,
      y: y + 18,
      duration: 280,
      onComplete: () => p.destroy(),
    });
  }

  private executeInteract() {
    if (this.modalOpen || !this.currentInteractable) return;
    const item = this.currentInteractable;
    soundEngine.playInteract();
    if (item.enterInterior) {
      this.enterInterior(item.enterInterior);
    } else if (item.dialogue) {
      EventBus.emit('open-dialogue', item.dialogue);
    } else if (item.district) {
      EventBus.emit('open-panel', { district: item.district, projectId: item.projectId });
    }
  }

  update(time: number, delta: number) {
    // Animate pond water frames
    this.waterTimer += delta;
    if (this.waterTimer > 650) {
      this.waterTimer = 0;
      this.waterFrame = 1 - this.waterFrame;
      const texKey = `tile-water-${this.waterFrame}`;
      for (const wt of this.waterTiles) wt.setTexture(texKey);
    }

    // Sway banners gently
    this.banners.forEach((b, i) => {
      b.setAngle(Math.sin(time * 0.004 + i) * 3);
    });

    // Wander supplied 4-direction animated NPCs naturally (face forward when pausing to inspect stalls/plaza!)
    for (const npc of this.wanderingNPCs) {
      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= delta;
        npc.sprite.anims.play(`${npc.key}-idle-down`, true);
        continue;
      }
      npc.sprite.x += npc.dir * npc.speed;
      npc.sprite.y = npc.baseY;
      npc.sprite.anims.play(`${npc.key}-walk-${npc.dir > 0 ? 'right' : 'left'}`, true);
      npc.sprite.setDepth(npc.sprite.y + 14);
      npc.shadow.setPosition(npc.sprite.x, npc.sprite.y + 26);
      npc.shadow.setDepth(npc.sprite.y + 8);
      if (npc.sprite.x > npc.maxX) { npc.dir = -1; npc.pauseTimer = 1800; }
      if (npc.sprite.x < npc.minX) { npc.dir = 1; npc.pauseTimer = 1800; }
      if (npc.interactable) {
        npc.interactable.x = npc.sprite.x;
        npc.interactable.y = npc.sprite.y + 12;
      }
    }

    // Wander cat & birds
    if (this.pet) {
      this.pet.x += this.petDir * 0.45;
      this.pet.setFlipX(this.petDir < 0);
      if (this.pet.x > 36 * TILE) this.petDir = -1;
      if (this.pet.x < 29 * TILE) this.petDir = 1;
      this.pet.setDepth(this.pet.y + 8);
    }
    this.birds.forEach((b, i) => {
      b.sprite.x += b.dir * 0.25;
      b.sprite.y += Math.abs(Math.sin(time * 0.015 + i)) * -0.18;
      if (b.sprite.x > b.baseX + 36) b.dir = -1;
      if (b.sprite.x < b.baseX - 36) b.dir = 1;
      b.sprite.setFlipX(b.dir < 0);
    });

    // Subtle firefly drift
    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      f.y += Math.sin(time * 0.002 + i) * 0.16;
      f.x += Math.cos(time * 0.0015 + i * 2) * 0.14;
      f.setAlpha((this.isNight ? 0.8 : 0.26) * (0.5 + 0.5 * Math.sin(time * 0.004 + i)));
    }

    if (this.modalOpen) {
      this.player.setVelocity(0, 0);
      return;
    }

    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    if (Math.abs(this.mobileInput.dx) > 0.12 || Math.abs(this.mobileInput.dy) > 0.12) {
      vx = this.mobileInput.dx;
      vy = this.mobileInput.dy;
    }

    const isSprinting = this.shiftKey.isDown || this.mobileSprint;
    const speed = isSprinting ? 305 : 185;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx = (vx / len) * speed;
      vy = (vy / len) * speed;
      this.player.setVelocity(vx, vy);

      if (Math.abs(vx) > Math.abs(vy)) {
        this.facing = vx > 0 ? 'right' : 'left';
      } else {
        this.facing = vy > 0 ? 'down' : 'up';
      }
      this.player.anims.play(`nat-${isSprinting ? 'run' : 'walk'}-${this.facing}`, true);

      this.stepTimer += delta;
      if (this.stepTimer > (isSprinting ? 170 : 280)) {
        soundEngine.playStep();
        this.stepTimer = 0;
      }

      if (isSprinting) {
        this.dustTimer += delta;
        if (this.dustTimer > 120) {
          this.spawnDust(this.player.x, this.player.y);
          this.dustTimer = 0;
        }
      }
    } else {
      this.player.setVelocity(0, 0);
      this.player.anims.play(`nat-idle-${this.facing}`, true);
    }

    this.player.setDepth(this.player.y + 24);
    this.playerShadow.setPosition(this.player.x, this.player.y + 28);
    this.playerShadow.setDepth(this.player.y + 10);

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.executeInteract();
    }

    // Proximity check
    let closest: WorldInteractable | null = null;
    let bestDist = Infinity;
    for (const item of this.interactables) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        closest = item;
      }
    }
    const nextPayload = closest ? closest.payload : null;
    if (nextPayload?.id !== this.currentInteractable?.id) {
      this.currentInteractable = nextPayload;
      EventBus.emit('interact-available', nextPayload);
    }

    // Track nearest district
    let nearestD: DistrictId = this.lastDistrict;
    let bestD = Infinity;
    for (const d of DISTRICTS) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, d.spawnX, d.spawnY);
      if (dist < bestD) {
        bestD = dist;
        nearestD = d.id;
      }
    }
    if (nearestD !== this.lastDistrict) {
      this.lastDistrict = nearestD;
      EventBus.emit('player-pos', { x: this.player.x, y: this.player.y, district: nearestD });
    }

    // Throttled live diagnostics snapshot push (~4 Hz so zero FPS overhead)
    this.diagTimer += delta;
    if (this.diagTimer > 250) {
      this.diagTimer = 0;
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      const colliding = !body.blocked.none;
      const moving = vx !== 0 || vy !== 0;
      diagnosticsStore.updateSnapshot({
        fps: Math.round(this.game.loop.actualFps),
        scene: 'WorldScene',
        playerX: this.player.x,
        playerY: this.player.y,
        movementState: this.modalOpen ? 'locked' : moving ? (isSprinting ? 'sprinting' : 'walking') : 'idle',
        animation: this.player.anims.currentAnim?.key ?? '-',
        direction: this.facing,
        collisionState: colliding ? 'blocked' : 'clear',
        npcCount: 4 + this.wanderingNPCs.length,
        npcStates: `4 stationed, ${this.wanderingNPCs.filter((n) => n.pauseTimer <= 0).length}/${this.wanderingNPCs.length} walking`,
        interactionTarget: this.currentInteractable?.label ?? 'none',
        assetStatus: 'ready',
      });
    }
  }
}
