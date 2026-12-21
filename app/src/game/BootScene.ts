import Phaser from 'phaser';
import { EventBus } from './EventBus';
import { generateAllWorldArt } from './worldArt';

export const NPC_KEYS = [
  'npc-engineer',
  'npc-photographer',
  'npc-student',
  'npc-shopkeeper',
  'npc-media',
  'npc-gardener',
] as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.on('progress', (val: number) => {
      EventBus.emit('load-progress', Math.round(val * 100));
    });

    // Official processed NAT character spritesheet (4x4, 64x80 per frame)
    this.load.spritesheet('nat', '/assets/characters/nat-spritesheet.png', {
      frameWidth: 64,
      frameHeight: 80,
    });

    // 6 supplied high-craft NPC spritesheets (4x4, 64x80 per frame)
    for (const key of NPC_KEYS) {
      this.load.spritesheet(key, `/assets/characters/npc/${key}.png`, {
        frameWidth: 64,
        frameHeight: 80,
      });
    }
  }

  create() {
    this.textures.get('nat').setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.createWalkAnims('nat', true);

    for (const key of NPC_KEYS) {
      if (this.textures.exists(key)) {
        this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
        this.createWalkAnims(key, false);
      }
    }

    generateAllWorldArt(this);
    EventBus.emit('load-progress', 100);
    this.scene.start('WorldScene');
  }

  private createWalkAnims(prefix: string, includeRun: boolean) {
    const defs = [
      { dir: 'down', frames: [0, 1, 2, 3], idle: 0 },
      { dir: 'right', frames: [4, 5, 6, 7], idle: 4 },
      { dir: 'left', frames: [8, 9, 10, 11], idle: 8 },
      { dir: 'up', frames: [12, 13, 14, 15], idle: 12 },
    ];
    for (const d of defs) {
      const walkKey = `${prefix}-walk-${d.dir}`;
      if (!this.anims.exists(walkKey)) {
        this.anims.create({
          key: walkKey,
          frames: this.anims.generateFrameNumbers(prefix, { frames: d.frames }),
          frameRate: prefix === 'nat' ? 8 : 6,
          repeat: -1,
        });
      }
      if (includeRun) {
        const runKey = `${prefix}-run-${d.dir}`;
        if (!this.anims.exists(runKey)) {
          this.anims.create({
            key: runKey,
            frames: this.anims.generateFrameNumbers(prefix, { frames: d.frames }),
            frameRate: 14,
            repeat: -1,
          });
        }
      }
      const idleKey = `${prefix}-idle-${d.dir}`;
      if (!this.anims.exists(idleKey)) {
        this.anims.create({
          key: idleKey,
          frames: [{ key: prefix, frame: d.idle }],
          frameRate: 1,
        });
      }
    }
  }
}
