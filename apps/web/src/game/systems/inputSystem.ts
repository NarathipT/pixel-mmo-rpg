import Phaser from 'phaser';

export function createMovementKeys(scene: Phaser.Scene) {
  const cursors = scene.input.keyboard?.createCursorKeys();
  const wasd = scene.input.keyboard?.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key> | undefined;
  return { cursors, wasd };
}

export function applyPlayerMovement(player: Phaser.Physics.Arcade.Sprite, keys: ReturnType<typeof createMovementKeys>, speed = 130) {
  const left = keys.cursors?.left.isDown || keys.wasd?.A.isDown;
  const right = keys.cursors?.right.isDown || keys.wasd?.D.isDown;
  const up = keys.cursors?.up.isDown || keys.wasd?.W.isDown;
  const down = keys.cursors?.down.isDown || keys.wasd?.S.isDown;
  const x = (left ? -1 : 0) + (right ? 1 : 0);
  const y = (up ? -1 : 0) + (down ? 1 : 0);
  const vector = new Phaser.Math.Vector2(x, y).normalize().scale(speed);
  player.setVelocity(Number.isFinite(vector.x) ? vector.x : 0, Number.isFinite(vector.y) ? vector.y : 0);
}