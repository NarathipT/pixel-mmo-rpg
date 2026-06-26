import Phaser from 'phaser';
import { applyPlayerMovement, createMovementKeys } from '../systems/inputSystem';
import { RESOURCE_ACTIONS } from '../systems/resourceSystem';
import { shouldPeriodicSave } from '../systems/saveSystem';

export type WorldSceneCallbacks = {
  onTargetChange?: (targetName: string | null) => void;
  onZoneChange?: (zoneId: string) => void;
  onGather?: (nodeId: string, actionId: string) => void;
  onMonsterDefeat?: (monsterId: string, usedSkillId: string) => void;
  onCraftRequest?: () => void;
  onPositionSave?: (zoneId: string, x: number, y: number) => void;
};

type ResourceSprite = Phaser.GameObjects.Image & { nodeId?: string; actionId?: string };

export class WorldScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite;
  private keys?: ReturnType<typeof createMovementKeys>;
  private interactKey?: Phaser.Input.Keyboard.Key;
  private currentZone = 'village-hub';
  private resources: ResourceSprite[] = [];
  private cookStation?: Phaser.GameObjects.Image;
  private lastSaveAt = 0;

  constructor(private readonly callbacks: WorldSceneCallbacks = {}) {
    super('WorldScene');
  }

  create() {
    this.physics.world.setBounds(0, 0, 1600, 900);
    this.drawGround();
    this.createVillage();
    this.createWildwood();

    this.player = this.physics.add.sprite(260, 380, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.keys = createMovementKeys(this);
    this.interactKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    this.cameras.main.setBounds(0, 0, 1600, 900);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(1.2);
    this.requestPositionSave();
  }

  update() {
    if (!this.player || !this.keys) return;
    applyPlayerMovement(this.player, this.keys);
    const zone = this.player.x < 760 ? 'village-hub' : 'wildwood-outskirts';
    if (zone !== this.currentZone) {
      this.currentZone = zone;
      this.callbacks.onZoneChange?.(zone);
      this.requestPositionSave();
    }
    if (shouldPeriodicSave(this.time.now, this.lastSaveAt)) {
      this.requestPositionSave();
    }
    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.interactNearby();
    }
  }

  private requestPositionSave() {
    if (!this.player) return;
    this.lastSaveAt = this.time.now;
    this.callbacks.onPositionSave?.(this.currentZone, Math.round(this.player.x), Math.round(this.player.y));
  }

  private interactNearby() {
    if (!this.player) return;
    const nearby = this.resources.find((resource) => Phaser.Math.Distance.Between(this.player!.x, this.player!.y, resource.x, resource.y) < 70);
    if (nearby?.nodeId && nearby.actionId) {
      this.callbacks.onGather?.(nearby.nodeId, nearby.actionId);
      return;
    }
    if (this.cookStation && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.cookStation.x, this.cookStation.y) < 90) {
      this.callbacks.onCraftRequest?.();
    }
  }

  private drawGround() {
    for (let x = 0; x < 1600; x += 16) {
      for (let y = 0; y < 900; y += 16) {
        this.add.image(x, y, x < 760 ? 'village-floor' : 'grass-tile').setOrigin(0);
      }
    }
    this.add.rectangle(760, 450, 8, 900, 0x1b2d27, 0.88);
  }

  private createVillage() {
    this.add.text(32, 28, 'Village Hub', { fontFamily: 'monospace', fontSize: '24px', color: '#fff7e8', backgroundColor: '#18201d' }).setPadding(8);
    this.addNpc(170, 200, 'Guild Clerk');
    this.addNpc(360, 210, 'Blacksmith');
    this.cookStation = this.addNpc(250, 330, 'Herbalist/Cook');
    this.addNpc(520, 270, 'Storage/Shop');
    this.add.rectangle(680, 450, 70, 36, 0xe7b65f, 0.8);
    this.add.text(638, 428, 'Return', { fontFamily: 'monospace', fontSize: '14px', color: '#24170a' });
  }

  private createWildwood() {
    this.add.text(820, 28, 'Wildwood Outskirts', { fontFamily: 'monospace', fontSize: '24px', color: '#fff7e8', backgroundColor: '#18201d' }).setPadding(8);
    this.add.image(900, 200, 'tree');
    this.add.image(1020, 300, 'tree');
    this.addResource(1180, 180, 'ore', RESOURCE_ACTIONS['copper-ore']);
    this.addResource(1260, 390, 'herb', RESOURCE_ACTIONS['wild-herb']);
    this.addResource(1390, 520, 'water', RESOURCE_ACTIONS['river-fish']);
    this.addSlime(1080, 520);
    this.addSlime(1330, 260);
    this.add.image(1480, 160, 'dungeon-door');
    this.add.text(1430, 196, 'Dungeon sealed', { fontFamily: 'monospace', fontSize: '14px', color: '#f4ead7', backgroundColor: '#18201d' }).setPadding(5);
  }

  private addNpc(x: number, y: number, label: string) {
    const npc = this.add.image(x, y, 'npc');
    this.add.text(x - 52, y + 24, label, { fontFamily: 'monospace', fontSize: '14px', color: '#fff7e8', backgroundColor: '#18201d' }).setPadding(4);
    return npc;
  }

  private addResource(x: number, y: number, texture: string, resource: { nodeId: string; actionId: string; label: string }) {
    const sprite = this.add.image(x, y, texture).setInteractive() as ResourceSprite;
    sprite.nodeId = resource.nodeId;
    sprite.actionId = resource.actionId;
    sprite.on('pointerdown', () => this.callbacks.onGather?.(resource.nodeId, resource.actionId));
    this.add.text(x - 34, y + 24, resource.label, { fontFamily: 'monospace', fontSize: '13px', color: '#f4ead7', backgroundColor: '#18201d' }).setPadding(4);
    this.resources.push(sprite);
  }

  private addSlime(x: number, y: number) {
    this.add
      .image(x, y, 'green-slime')
      .setInteractive()
      .on('pointerdown', () => {
        this.callbacks.onTargetChange?.('Green Slime');
        this.callbacks.onMonsterDefeat?.('green-slime', 'slash');
      });
  }
}