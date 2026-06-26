export type StatKey = 'str' | 'vit' | 'agi' | 'dex' | 'int' | 'wis';
export type Stats = Record<StatKey, number>;

export type MasteryId =
  | 'sword'
  | 'bow'
  | 'fire-magic'
  | 'healing'
  | 'guard'
  | 'mining'
  | 'foraging'
  | 'crafting'
  | 'cooking'
  | 'fishing';

export type MasteryProgress = {
  id: MasteryId;
  level: number;
  experience: number;
};

export type DerivedStats = {
  maxHp: number;
  maxMp: number;
  meleePower: number;
  magicPower: number;
  dodge: number;
  gatherPower: number;
};