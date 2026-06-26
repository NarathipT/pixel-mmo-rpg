export type MonsterState = {
  id: string;
  name: string;
  hp: number;
};

export function damageMonster(monster: MonsterState, damage: number): MonsterState {
  return { ...monster, hp: Math.max(0, monster.hp - Math.max(0, damage)) };
}

export function isDefeated(monster: MonsterState): boolean {
  return monster.hp <= 0;
}