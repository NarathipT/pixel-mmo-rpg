import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { WorldScene, type WorldSceneCallbacks } from './scenes/WorldScene';

export function createGame(parent: HTMLElement, callbacks: WorldSceneCallbacks = {}) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 960,
    height: 540,
    backgroundColor: '#1f2f2a',
    pixelArt: true,
    physics: {
      default: 'arcade',
      arcade: { debug: false }
    },
    scene: [BootScene, new WorldScene(callbacks)],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  });
}