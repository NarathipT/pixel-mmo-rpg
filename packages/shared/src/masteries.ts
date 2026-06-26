import type { MasteryId } from './types';

export const MASTERIES: { id: MasteryId; name: string; category: 'combat' | 'life' }[] = [
  { id: 'sword', name: 'Sword', category: 'combat' },
  { id: 'bow', name: 'Bow', category: 'combat' },
  { id: 'fire-magic', name: 'Fire Magic', category: 'combat' },
  { id: 'healing', name: 'Healing', category: 'combat' },
  { id: 'guard', name: 'Guard', category: 'combat' },
  { id: 'mining', name: 'Mining', category: 'life' },
  { id: 'foraging', name: 'Foraging', category: 'life' },
  { id: 'crafting', name: 'Crafting', category: 'life' },
  { id: 'cooking', name: 'Cooking', category: 'life' },
  { id: 'fishing', name: 'Fishing', category: 'life' }
];