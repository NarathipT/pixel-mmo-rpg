import type { MasteryId } from '@pixel-mmo/shared';

export const ACTION_MASTERY: Record<string, MasteryId> = {
  'use-skill:slash': 'sword',
  'use-skill:power-strike': 'sword',
  'use-skill:fire-bolt': 'fire-magic',
  'use-skill:heal': 'healing',
  'use-skill:guard': 'guard',
  'gather:ore': 'mining',
  'gather:herb': 'foraging',
  'gather:fish': 'fishing',
  'craft:item': 'crafting',
  'cook:food': 'cooking'
};