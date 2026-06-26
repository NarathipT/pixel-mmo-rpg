import { Router } from 'express';
import type { GameDb } from '../db/connection';
import { allocateStatsSchema, createCharacterSchema, hotbarSaveSchema, inventoryUpdateSchema, questUpdateSchema, savePositionSchema } from '../domain/validators';
import { requireSession, type AuthedRequest } from '../middleware/requireSession';
import { CharacterService } from '../services/characterService';

export function characterRoutes(db: GameDb): Router {
  const router = Router();
  const service = new CharacterService(db);
  router.use(requireSession(db));

  router.get('/', (req, res) => {
    res.json(service.list((req as unknown as AuthedRequest).accountId));
  });

  router.post('/', (req, res) => {
    const parsed = createCharacterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid character' });
      return;
    }
    res.status(201).json(service.create((req as unknown as AuthedRequest).accountId, parsed.data));
  });

  router.get('/:characterId', (req, res) => {
    const character = service.get((req as unknown as AuthedRequest).accountId, Number(req.params.characterId));
    if (!character) {
      res.status(404).json({ error: 'Character not found' });
      return;
    }
    res.json(character);
  });

  router.post('/:characterId/save-position', (req, res) => {
    const parsed = savePositionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid position' });
      return;
    }
    const character = service.savePosition((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.zoneId, parsed.data.x, parsed.data.y);
    if (!character) res.status(404).json({ error: 'Character not found' });
    else res.json(character);
  });

  router.post('/:characterId/stats/allocate', (req, res) => {
    const parsed = allocateStatsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid stats' });
      return;
    }
    const character = service.allocateStats((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.stats, parsed.data.statPoints);
    if (!character) res.status(404).json({ error: 'Character not found' });
    else res.json(character);
  });

  router.post('/:characterId/inventory', (req, res) => {
    const parsed = inventoryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid inventory update' });
      return;
    }
    const character = service.updateInventory((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data.itemId, parsed.data.quantity);
    if (!character) res.status(404).json({ error: 'Character not found' });
    else res.json(character);
  });

  router.post('/:characterId/hotbars', (req, res) => {
    const parsed = hotbarSaveSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid hotbars' });
      return;
    }
    const character = service.saveHotbars((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), parsed.data);
    if (!character) res.status(404).json({ error: 'Character not found' });
    else res.json(character);
  });

  router.post('/:characterId/quests/:questId', (req, res) => {
    const parsed = questUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid quest update' });
      return;
    }
    const quest = service.updateQuest((req as unknown as AuthedRequest).accountId, Number(req.params.characterId), {
      questId: req.params.questId,
      status: parsed.data.status,
      progress: parsed.data.progress
    });
    if (!quest) res.status(404).json({ error: 'Character not found' });
    else res.json(quest);
  });

  return router;
}