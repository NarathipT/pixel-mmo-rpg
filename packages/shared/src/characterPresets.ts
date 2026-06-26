import type { Stats } from './types';

export const STARTING_STAT_TOTAL = 36;

export type StarterPreset = {
  id: string;
  name: string;
  description: string;
  stats: Stats;
};

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'blade-trainee',
    name: 'Blade Trainee',
    description: 'A sturdy melee start with strong STR and VIT.',
    stats: { str: 9, vit: 8, agi: 5, dex: 5, int: 4, wis: 5 }
  },
  {
    id: 'arcane-student',
    name: 'Arcane Student',
    description: 'A magic-leaning start with INT and WIS.',
    stats: { str: 4, vit: 5, agi: 5, dex: 5, int: 10, wis: 7 }
  },
  {
    id: 'forest-scout',
    name: 'Forest Scout',
    description: 'A mobile ranged and gathering start.',
    stats: { str: 5, vit: 5, agi: 8, dex: 9, int: 4, wis: 5 }
  },
  {
    id: 'village-crafter',
    name: 'Village Crafter',
    description: 'A practical start for crafting, cooking, and support.',
    stats: { str: 6, vit: 6, agi: 4, dex: 8, int: 5, wis: 7 }
  }
];