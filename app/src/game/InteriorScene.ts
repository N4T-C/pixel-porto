import Phaser from 'phaser';
import { DISTRICTS, DistrictId } from '../data/portfolio';
import { EventBus, InteractablePayload, MobileInputState } from './EventBus';
import { soundEngine } from '../audio/soundEngine';
import { diagnosticsStore } from '../diagnostics/diagnosticsStore';

const ROOM_W = 760;
const ROOM_H = 500;

interface Station {
  x: number;
  y: number;
  radius: number;
  payload: InteractablePayload;
}

export class InteriorScene extends Phaser.Scene {
  private district: DistrictId = 'projects';
  private returnX = 32 * 32;
  private returnY = 28 * 32;
  private player!: Phaser.Physics.Arcade.Sprite;
  private shadow!: Phaser.GameObjects.Ellipse;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private shiftKey!: Phaser.Input.Keyboard.Key;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private escKey!: Phaser.Input.Keyboard.Key;
  private facing: 'down' | 'right' | 'left' | 'up' = 'up';
  private modalOpen = false;
  private mobileInput: MobileInputState = { dx: 0, dy: 0 };
  private mobileSprint = false;
  private stations: Station[] = [];
  private current: InteractablePayload | null = null;
  private unsubs: Array<() => void> = [];
  private diagTimer = 0;

  constructor() {
    super('InteriorScene');
  }

  create(data: { district: DistrictId; returnX: number; returnY: number }) {
    this.district = data.district;
    this.returnX = data.returnX;
    this.returnY = data.returnY;
    this.stations = [];
    this.current = null;
    this.modalOpen = false;

    const info = DISTRICTS.find((d) => d.id === this.district) ?? DISTRICTS[0];
    const accentNum = Phaser.Display.Color.HexStringToColor(info.color).color;
    const isLab = this.district === 'ai-lab';
    const isHall = this.district === 'achievements';

    this.cameras.main.setBackgroundColor('#1a1410');
    this.solids = this.physics.add.staticGroup();

    // 1. Exterior timber/stone frame
    this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, 0x2b1d12).setStrokeStyle(6, 0x120d08);

    // 2. Back wall (warm cream plaster for studio/hall, cool slate for AI Lab)
    const wallColor = isLab ? 0x334155 : isHall ? 0xf3e5c0 : 0xdfd3be;
    const trimColor = isLab ? 0x0f172a : 0x5c3d22;
    this.add.rectangle(ROOM_W / 2, 86, ROOM_W - 24, 128, wallColor);
    this.add.rectangle(ROOM_W / 2, 146, ROOM_W - 24, 10, trimColor); // Baseboard trim
    this.add.rectangle(ROOM_W / 2, 24, ROOM_W - 24, 10, trimColor);  // Crown molding

    // 3. Detailed Plank / Tile Floor (strictly clamped inside exterior wall frame)
    for (let y = 152; y + 24 <= ROOM_H - 12; y += 24) {
      for (let x = 16; x < ROOM_W - 16; x += 48) {
        const fw = Math.min(46, ROOM_W - 18 - x);
        if (fw <= 0) continue;
        const alt = ((x / 48) + (y / 24)) % 2 === 0;
        const fc = isLab ? (alt ? 0x475569 : 0x3f4c5e) : isHall ? (alt ? 0xc29b68 : 0xb38a56) : (alt ? 0x9c6e44 : 0x8d6139);
        this.add.rectangle(x + fw / 2, y + 11, fw, 22, fc).setDepth(0);
      }
    }

    // 4. Sunlit Windows casting warm angled light beams on floor
    for (const wx of [150, 380, 610]) {
      this.add.rectangle(wx, 78, 76, 52, 0x1e140c);
      this.add.rectangle(wx, 78, 66, 42, isLab ? 0x38bdf8 : 0x93c5fd);
      this.add.rectangle(wx - 12, 68, 22, 18, 0xfef08a, 0.8);
      this.add.rectangle(wx, 78, 4, 42, 0x1e140c);
      this.add.rectangle(wx, 78, 66, 4, 0x1e140c);
      // Warm light beam across floor
      this.add.rectangle(wx, 210, 74, 118, 0xfef08a, isLab ? 0.08 : 0.14).setDepth(1);
    }

    // 5. Wall Props: Bookshelves, Whiteboard, Framed Certificates & Potted Plants
    const addShelf = (x: number, y: number, solid = true) => {
      this.add.rectangle(x, y, 76, 56, 0x5c3a21).setStrokeStyle(3, 0x2b1d12).setDepth(y);
      const bookCols = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xa855f7, 0xf97316];
      for (const sy of [y - 16, y + 4]) {
        this.add.rectangle(x, sy + 6, 68, 4, 0x3b281a).setDepth(y + 1);
        for (let i = 0; i < 6; i++) {
          this.add.rectangle(x - 24 + i * 9, sy - 2, 7, 14, bookCols[(i + x) % bookCols.length]).setDepth(y + 1);
        }
      }
      if (solid) {
        const col = this.add.zone(x, y + 18, 76, 26);
        this.physics.add.existing(col, true);
        this.solids.add(col);
      }
    };
    addShelf(68, 126, true);
    addShelf(ROOM_W - 68, 126, true);

    // Framed board / poster on back wall
    this.add.rectangle(265, 86, 68, 40, 0x2b1d12);
    this.add.rectangle(265, 86, 60, 32, isLab ? 0x0f172a : 0xfef3c7);
    this.add.rectangle(265, 80, 44, 4, accentNum);
    this.add.rectangle(256, 90, 26, 3, isLab ? 0x38bdf8 : 0x78350f);

    this.add.rectangle(495, 86, 68, 40, 0x2b1d12);
    this.add.rectangle(495, 86, 60, 32, isHall ? 0xfbbf24 : 0xe2e8f0);
    this.add.rectangle(495, 86, 36, 18, isHall ? 0x92400e : 0x0d9488);

    // Cozy centerpiece woven rug
    this.add.rectangle(ROOM_W / 2, 315, 420, 150, 0x7c2d12).setStrokeStyle(4, 0xfacc15).setDepth(2);
    this.add.rectangle(ROOM_W / 2, 315, 396, 126, 0x9a3412).setStrokeStyle(2, 0xfef3c7).setDepth(2);

    // Corner indoor trees/plants
    for (const [px, py] of [[54, 210], [ROOM_W - 54, 210], [54, ROOM_H - 76], [ROOM_W - 54, ROOM_H - 76]]) {
      this.add.rectangle(px, py + 12, 22, 14, 0x9a3412).setStrokeStyle(2, 0x451a03).setDepth(py);
      this.add.image(px, py - 2, 'prop-bush').setDepth(py + 2);
      const pCol = this.add.zone(px, py + 8, 28, 22);
      this.physics.add.existing(pCol, true);
      this.solids.add(pCol);
    }

    // Room Header Banner
    this.add.rectangle(ROOM_W / 2, 26, 360, 28, 0x1e140c).setStrokeStyle(2, accentNum).setDepth(900);
    this.add.text(ROOM_W / 2, 26, `${info.name.toUpperCase()} — INTERIOR`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: info.color,
    }).setOrigin(0.5).setDepth(901);

    // 6. Furnished Workstations with Desks, Monitors, Keyboards & Glowing Terminals!
    const stationDefs =
      this.district === 'ai-lab'
        ? [
            { x: 195, y: 245, label: 'SHELLY AI', projectId: 'shelly' },
            { x: 380, y: 245, label: 'SpellFolio (#10)', projectId: 'spellfolio' },
            { x: 565, y: 245, label: 'EdTek (AMD)', projectId: 'edtek' },
          ]
        : this.district === 'projects'
        ? [
            { x: 160, y: 245, label: 'EZFOODZ', projectId: 'ezfoodz' },
            { x: 306, y: 245, label: 'Insta Auto-DM', projectId: 'insta-auto-dm' },
            { x: 454, y: 245, label: 'Pixel Pet', projectId: 'pixel-pet' },
            { x: 600, y: 245, label: 'Traffic Sim', projectId: 'traffic-sim' },
          ]
        : [
            { x: 250, y: 245, label: 'District Dossier', projectId: undefined },
            { x: 510, y: 245, label: 'Highlights & Links', projectId: undefined },
          ];

    for (const s of stationDefs) {
      // Wooden Desk with solid collision
      this.add.rectangle(s.x, s.y + 8, 96, 44, 0x000000, 0.25).setDepth(s.y - 4);
      this.add.rectangle(s.x, s.y, 92, 42, 0x78350f).setStrokeStyle(3, 0x2b1d12).setDepth(s.y - 1);
      this.add.rectangle(s.x, s.y - 10, 88, 18, 0xb45309).setDepth(s.y);
      // Glowing Monitor / Terminal on Desk
      const term = this.add.image(s.x, s.y - 20, 'prop-terminal').setScale(0.95).setDepth(s.y + 2);
      // Keyboard + coffee mug
      this.add.rectangle(s.x - 10, s.y - 4, 24, 7, 0x1e293b).setDepth(s.y + 2);
      this.add.rectangle(s.x + 24, s.y - 5, 8, 9, 0xfef3c7).setStrokeStyle(1, 0x78350f).setDepth(s.y + 2);
      // Crisp floating label
      this.add.text(s.x, s.y - 48, s.label, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '9.5px',
        fontStyle: 'bold',
        color: '#fef3c7',
        backgroundColor: '#2b1d12',
        padding: { x: 6, y: 3 },
      }).setOrigin(0.5).setDepth(s.y + 6);

      const dCol = this.add.zone(s.x, s.y + 2, 88, 36);
      this.physics.add.existing(dCol, true);
      this.solids.add(dCol);

      term.setInteractive({ useHandCursor: true });
      term.on('pointerdown', () => {
        if (this.modalOpen) return;
        soundEngine.playInteract();
        EventBus.emit('open-panel', { district: this.district, projectId: s.projectId });
      });

      this.stations.push({
        x: s.x,
        y: s.y + 34,
        radius: 56,
        payload: {
          id: `st-${s.label}`,
          label: s.label,
          actionText: 'Inspect Exhibit',
          kind: 'terminal',
          district: this.district,
          projectId: s.projectId,
        },
      });
    }

    // 7. In-Room NPC Host (using supplied 4x4 animated sprites!)
    const npcKey = isLab ? 'npc-student' : isHall ? 'npc-photographer' : 'npc-engineer';
    const npcName = isLab ? 'AI Lab Host' : isHall ? 'Hall Curator' : 'Studio Engineer';
    const npcLine = isLab
      ? 'Welcome inside the AI Lab! Approach any desk and press [E] to inspect SHELLY, SpellFolio, or EdTek.'
      : isHall
      ? 'Here we celebrate Mahindra Research Valley (safe summary), Dell Ambassador, SSN leadership, and CGPA 8.19!'
      : 'Welcome inside the Project District! Each workstation showcases a real verified project from Nathaniel’s portfolio.';

    const hostX = 128;
    const hostY = 365;
    this.add.ellipse(hostX, hostY + 26, 26, 11, 0x000000, 0.34).setDepth(hostY + 4);
    const host = this.add.sprite(hostX, hostY, npcKey, 0).setScale(0.8).setDepth(hostY + 12);
    host.play(`${npcKey}-idle-down`);
    host.setInteractive({ useHandCursor: true });
    const hostDlg = {
      speaker: npcName,
      title: info.name,
      portrait: `/assets/characters/portraits/${npcKey}.png`,
      lines: [npcLine],
      actionDistrict: this.district,
    };
    host.on('pointerdown', () => {
      if (!this.modalOpen) {
        soundEngine.playInteract();
        EventBus.emit('open-dialogue', hostDlg);
      }
    });
    this.stations.push({
      x: hostX,
      y: hostY + 12,
      radius: 52,
      payload: { id: 'room-npc', label: npcName, actionText: 'Talk', kind: 'npc', dialogue: hostDlg },
    });

    // 8. Exit Door Mat
    const exitMat = this.add.rectangle(ROOM_W / 2, ROOM_H - 36, 126, 28, accentNum).setStrokeStyle(3, 0x1e140c);
    exitMat.setInteractive({ useHandCursor: true });
    exitMat.on('pointerdown', () => this.exitToWorld());
    this.add.text(ROOM_W / 2, ROOM_H - 36, 'EXIT OUTSIDE', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '9.5px',
      fontStyle: 'bold',
      color: '#1e140c',
    }).setOrigin(0.5);

    this.stations.push({
      x: ROOM_W / 2,
      y: ROOM_H - 44,
      radius: 52,
      payload: { id: 'exit-door', label: 'Exit to NAT-WORLD', actionText: 'Go Outside', kind: 'building' },
    });

    // 9. Official NAT player sprite
    this.shadow = this.add.ellipse(ROOM_W / 2, ROOM_H - 72, 28, 12, 0x000000, 0.36).setDepth(ROOM_H - 2);
    this.player = this.physics.add.sprite(ROOM_W / 2, ROOM_H - 102, 'nat', 12);
    this.player.setScale(0.84);
    this.player.setDepth(ROOM_H);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(30, 20);
    body.setOffset(17, 56);
    this.physics.add.collider(this.player, this.solids);
    this.physics.world.setBounds(28, 146, ROOM_W - 56, ROOM_H - 170);
    this.player.setCollideWorldBounds(true);

    this.cameras.main.centerOn(ROOM_W / 2, ROOM_H / 2);
    this.updateZoom();
    this.scale.on('resize', this.updateZoom, this);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.interactKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.escKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.unsubs.push(
      EventBus.on('modal-state', (open) => {
        this.modalOpen = open;
        if (open) this.player.setVelocity(0, 0);
      }),
      EventBus.on('mobile-move', (inp) => { this.mobileInput = inp; }),
      EventBus.on('mobile-sprint', (s) => { this.mobileSprint = s; }),
      EventBus.on('trigger-interact', () => this.executeInteract()),
      EventBus.on('teleport', () => this.exitToWorld())
    );

    this.events.once('shutdown', () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
      this.scale.off('resize', this.updateZoom, this);
    });

    EventBus.emit('scene-changed', { scene: 'interior', district: this.district });
    this.cameras.main.fadeIn(220, 10, 14, 23);
  }

  private updateZoom = () => {
    const zx = this.scale.width / (ROOM_W + 40);
    const zy = this.scale.height / (ROOM_H + 80);
    this.cameras.main.setZoom(Math.min(1.45, Math.max(0.5, Math.min(zx, zy))));
  };

  private exitToWorld() {
    soundEngine.playTransition();
    this.cameras.main.fadeOut(180, 10, 14, 23);
    this.time.delayedCall(190, () => {
      this.scene.start('WorldScene', { returnX: this.returnX, returnY: this.returnY });
    });
  }

  private executeInteract() {
    if (this.modalOpen || !this.current) return;
    soundEngine.playInteract();
    if (this.current.id === 'exit-door') {
      this.exitToWorld();
    } else if (this.current.dialogue) {
      EventBus.emit('open-dialogue', this.current.dialogue);
    } else if (this.current.district) {
      EventBus.emit('open-panel', { district: this.current.district, projectId: this.current.projectId });
    }
  }

  update() {
    if (this.modalOpen) {
      this.player.setVelocity(0, 0);
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.exitToWorld();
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
    const speed = isSprinting ? 265 : 170;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      this.facing = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'down' : 'up';
      this.player.anims.play(`nat-${isSprinting ? 'run' : 'walk'}-${this.facing}`, true);
    } else {
      this.player.setVelocity(0, 0);
      this.player.anims.play(`nat-idle-${this.facing}`, true);
    }
    this.player.setDepth(this.player.y + 24);
    this.shadow.setPosition(this.player.x, this.player.y + 28);
    this.shadow.setDepth(this.player.y + 10);

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.executeInteract();
    }

    let closest: Station | null = null;
    let best = Infinity;
    for (const s of this.stations) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y);
      if (d <= s.radius && d < best) {
        best = d;
        closest = s;
      }
    }
    const next = closest ? closest.payload : null;
    if (next?.id !== this.current?.id) {
      this.current = next;
      EventBus.emit('interact-available', next);
    }

    this.diagTimer += this.game.loop.delta;
    if (this.diagTimer > 250) {
      this.diagTimer = 0;
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      diagnosticsStore.updateSnapshot({
        fps: Math.round(this.game.loop.actualFps),
        scene: `InteriorScene:${this.district}`,
        playerX: this.player.x,
        playerY: this.player.y,
        movementState: this.modalOpen ? 'locked' : (vx !== 0 || vy !== 0) ? (isSprinting ? 'sprinting' : 'walking') : 'idle',
        animation: this.player.anims.currentAnim?.key ?? '-',
        direction: this.facing,
        collisionState: !body.blocked.none ? 'blocked' : 'clear',
        npcCount: 1,
        npcStates: '1 host inside',
        interactionTarget: this.current?.label ?? 'none',
        assetStatus: 'ready',
      });
    }
  }
}
