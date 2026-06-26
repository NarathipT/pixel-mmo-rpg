import { STAT_KEYS, STARTING_STAT_TOTAL } from '@pixel-mmo/shared';
import { z } from 'zod';

export const credentialsSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128)
});

export const statsSchema = z.object({
  str: z.number().int().min(1),
  vit: z.number().int().min(1),
  agi: z.number().int().min(1),
  dex: z.number().int().min(1),
  int: z.number().int().min(1),
  wis: z.number().int().min(1)
});

export const createCharacterSchema = z.object({
  name: z.string().min(2).max(32),
  appearance: z.string().min(1).max(64),
  stats: statsSchema.refine((stats) => STAT_KEYS.reduce((sum, key) => sum + stats[key], 0) === STARTING_STAT_TOTAL, {
    message: `starting stats must total ${STARTING_STAT_TOTAL}`
  })
});

export const savePositionSchema = z.object({
  zoneId: z.string().min(1),
  x: z.number().int(),
  y: z.number().int()
});

export const allocateStatsSchema = z.object({
  stats: statsSchema,
  statPoints: z.number().int().min(0)
});

export const masteryActionSchema = z.object({
  actionId: z.string().min(1),
  amount: z.number().int().min(1).max(1000)
});

export const gatherSchema = z.object({ nodeId: z.string().min(1), actionId: z.string().min(1) });
export const craftSchema = z.object({ recipeId: z.string().min(1) });
export const defeatMonsterSchema = z.object({ monsterId: z.string().min(1), usedSkillId: z.string().min(1) });
export const inventoryUpdateSchema = z.object({ itemId: z.string().min(1), quantity: z.number().int().min(0) });
export const hotbarSaveSchema = z.object({ skillSlots: z.array(z.string().nullable()).length(10), itemSlots: z.array(z.string().nullable()).length(6) });
export const questUpdateSchema = z.object({ status: z.enum(['accepted', 'completed']), progress: z.record(z.number().int().min(0)) });