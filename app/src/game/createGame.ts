import Phaser from 'phaser';
import { BootScene } from './BootScene';
import { WorldScene } from './WorldScene';
import { InteriorScene } from './InteriorScene';
import { EventBus } from './EventBus';

export function createNatWorldGame(parent: HTMLElement): Phaser.Game | null {
  try {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent,
      width: parent.clientWidth || window.innerWidth,
      height: parent.clientHeight || window.innerHeight,
      backgroundColor: '#0d1117',
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene: [BootScene, WorldScene, InteriorScene],
    };

    return new Phaser.Game(config);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to initialize game renderer.';
    EventBus.emit('webgl-error', msg);
    return null;
  }
}
