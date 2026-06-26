import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.makeTile('grass-tile', 0x3f8f5f, 0x326f4b);
    this.makeTile('village-floor', 0x8b7048, 0x765d3a);
    this.makeBlock('tree', 0x2f7047, 0x1d4c32, 28, 34);
    this.makeBlock('ore', 0x8d98a8, 0x56606e, 22, 18);
    this.makeBlock('herb', 0x7fbd68, 0x3f8f5f, 18, 18);
    this.makeBlock('water', 0x3b82a0, 0x245a72, 44, 26);
    this.makeBlock('npc', 0xd6a24c, 0x583e2b, 22, 30);
    this.makeBlock('dungeon-door', 0x4c3a32, 0x211815, 34, 42);
    this.makeActor('player', 0xe7b65f, 0x46745c, 0x253d35);
    this.makeActor('green-slime', 0x92d16f, 0x4d9b4b, 0x286037);
    this.scene.start('WorldScene');
  }

  private makeTile(key: string, primary: number, secondary: number) {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(primary).fillRect(0, 0, 16, 16);
    graphics.fillStyle(secondary).fillRect(0, 14, 16, 2).fillRect(14, 0, 2, 16);
    graphics.generateTexture(key, 16, 16);
    graphics.destroy();
  }

  private makeBlock(key: string, primary: number, secondary: number, width: number, height: number) {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(secondary).fillRect(2, 4, width - 2, height - 4);
    graphics.fillStyle(primary).fillRect(0, 0, width - 4, height - 6);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }

  private makeActor(key: string, head: number, body: number, feet: number) {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(head).fillRect(6, 0, 16, 10);
    graphics.fillStyle(body).fillRect(4, 10, 20, 18);
    graphics.fillStyle(feet).fillRect(4, 28, 8, 6).fillRect(16, 28, 8, 6);
    graphics.generateTexture(key, 28, 34);
    graphics.destroy();
  }
}