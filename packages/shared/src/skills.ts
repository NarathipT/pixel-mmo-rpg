import type { MasteryId, StatKey } from './types';

export type SkillDefinition = {
  id: string;
  name: string;
  mastery: MasteryId;
  kind: 'combat' | 'utility' | 'life';
  cooldownMs: number;
  requirements: Partial<Record<StatKey, number>>;
};

export const SKILLS: SkillDefinition[] = [
  { id: 'slash', name: 'Slash', mastery: 'sword', kind: 'combat', cooldownMs: 1200, requirements: { str: 4 } },
  { id: 'power-strike', name: 'Power Strike', mastery: 'sword', kind: 'combat', cooldownMs: 3500, requirements: { str: 7 } },
  { id: 'fire-bolt', name: 'Fire Bolt', mastery: 'fire-magic', kind: 'combat', cooldownMs: 1800, requirements: { int: 6 } },
  { id: 'heal', name: 'Heal', mastery: 'healing', kind: 'combat', cooldownMs: 5000, requirements: { wis: 6 } },
  { id: 'dash', name: 'Dash', mastery: 'guard', kind: 'utility', cooldownMs: 4000, requirements: { agi: 6 } },
  { id: 'guard', name: 'Guard', mastery: 'guard', kind: 'combat', cooldownMs: 3000, requirements: { vit: 6 } },
  { id: 'mine', name: 'Mine', mastery: 'mining', kind: 'life', cooldownMs: 1000, requirements: { str: 4 } },
  { id: 'gather', name: 'Gather', mastery: 'foraging', kind: 'life', cooldownMs: 1000, requirements: { dex: 4 } },
  { id: 'fish', name: 'Fish', mastery: 'fishing', kind: 'life', cooldownMs: 1200, requirements: { dex: 4 } },
  { id: 'cook', name: 'Cook', mastery: 'cooking', kind: 'life', cooldownMs: 1500, requirements: { wis: 4 } }
];