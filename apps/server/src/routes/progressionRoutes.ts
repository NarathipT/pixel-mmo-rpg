import { Router } from 'express';
import type { GameDb } from '../db/connection';
import { craftSchema, defeatMonsterSchema, gatherSchema, masteryActionSchema } from '../domain/validators';
import { requireSession, type AuthedRequest } from '../middleware/requireSession';
import { ProgressionService } from '../services/progressionService';

function statusOf(error: unknown): number {
  return typeof error === 'object' && error !== null && 'status' in error ? Number((error as { status: number }).status) : 400;
}

export function progressionRoutes(db: GameDb): Router {
  const router = Router({ mergeParams: true });
  const progression = new ProgressionService(db);
  router.use(requireSession(db));

  router.post('/:characterId/progression/mastery', (req, res) => {
    const parsed = masteryActionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid mastery action' });
      return;
    }
    const mastery = progression.grantMasteryXp((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.actionId, parsed.data.amount);
    if (!mastery) {
      res.status(404).json({ error: 'Character or action not found' });
      return;
    }
    res.json({ mastery });
  });

  router.post('/:characterId/progression/gather', (req, res) => {
    const parsed = gatherSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid gather action' });
      return;
    }
    const result = progression.gather((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.nodeId, parsed.data.actionId);
    if (!result) res.status(404).json({ error: 'Character or resource not found' });
    else res.json(result);
  });

  router.post('/:characterId/progression/craft', (req, res) => {
    const parsed = craftSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid craft action' });
      return;
    }
    try {
      const result = progression.craft((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.recipeId);
      if (!result) res.status(404).json({ error: 'Character or recipe not found' });
      else res.json(result);
    } catch (error) {
      res.status(statusOf(error)).json({ error: error instanceof Error ? error.message : 'Crafting failed' });
    }
  });

  router.post('/:characterId/progression/defeat-monster', (req, res) => {
    const parsed = defeatMonsterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid monster action' });
      return;
    }
    const result = progression.defeatMonster((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.monsterId, parsed.data.usedSkillId);
    if (!result) res.status(404).json({ error: 'Character or monster not found' });
    else res.json(result);
  });

  return router;
}