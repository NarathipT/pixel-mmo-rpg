import { Router } from 'express';
import type { GameDb } from '../db/connection';
import { masteryActionSchema } from '../domain/validators';
import { requireSession, type AuthedRequest } from '../middleware/requireSession';
import { ProgressionService } from '../services/progressionService';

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

  router.post('/:characterId/progression/gather', (_req, res) => {
    res.status(501).json({ error: 'Gathering is planned for the gameplay loop task' });
  });

  router.post('/:characterId/progression/craft', (_req, res) => {
    res.status(501).json({ error: 'Crafting is planned for the gameplay loop task' });
  });

  router.post('/:characterId/progression/defeat-monster', (_req, res) => {
    res.status(501).json({ error: 'Monster defeat is planned for the gameplay loop task' });
  });

  return router;
}