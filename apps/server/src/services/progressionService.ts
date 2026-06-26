import { addExperience, RECIPES, type MasteryId, type MasteryProgress } from '@pixel-mmo/shared';
import type { GameDb } from '../db/connection';
import { ACTION_MASTERY } from '../domain/progression';
import { CharacterRepository } from '../repositories/characterRepository';
import { InventoryRepository } from '../repositories/inventoryRepository';
import { QuestRepository, type QuestProgressRecord } from '../repositories/questRepository';

type MasteryRow = { mastery_id: MasteryId; level: number; experience: number };

const GATHER_REWARDS: Record<string, { itemId: string; actionId: string; masteryXp: number }> = {
  'wild-herb': { itemId: 'wild-herb', actionId: 'gather:herb', masteryXp: 25 },
  'copper-ore': { itemId: 'copper-ore', actionId: 'gather:ore', masteryXp: 25 },
  'river-fish': { itemId: 'river-fish', actionId: 'gather:fish', masteryXp: 25 }
};

export class ProgressionService {
  private readonly characters: CharacterRepository;
  private readonly inventory: InventoryRepository;
  private readonly quests: QuestRepository;

  constructor(private readonly db: GameDb) {
    this.characters = new CharacterRepository(db);
    this.inventory = new InventoryRepository(db);
    this.quests = new QuestRepository(db);
  }

  grantMasteryXp(accountId: number, characterId: number, actionId: string, amount: number): MasteryProgress | null {
    const character = this.characters.getCharacter(accountId, characterId);
    const masteryId = ACTION_MASTERY[actionId];
    if (!character || !masteryId) return null;
    return this.addMasteryXp(characterId, masteryId, amount);
  }

  gather(accountId: number, characterId: number, nodeId: string, actionId: string) {
    const character = this.characters.getCharacter(accountId, characterId);
    const reward = GATHER_REWARDS[nodeId];
    if (!character || !reward || reward.actionId !== actionId) return null;

    this.inventory.add(characterId, reward.itemId, 1);
    const mastery = this.addMasteryXp(characterId, ACTION_MASTERY[actionId], reward.masteryXp);
    const quest = reward.itemId === 'wild-herb' ? this.incrementQuest(characterId, 'collect:wild-herb') : null;
    return { character: this.characters.getCharacter(accountId, characterId), mastery, quest };
  }

  craft(accountId: number, characterId: number, recipeId: string) {
    const character = this.characters.getCharacter(accountId, characterId);
    const recipe = RECIPES.find((item) => item.id === recipeId);
    if (!character || !recipe) return null;

    for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
      if (this.inventory.quantity(characterId, itemId) < quantity) {
        const error = new Error('Missing ingredients');
        (error as Error & { status?: number }).status = 400;
        throw error;
      }
    }

    for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
      this.inventory.consume(characterId, itemId, quantity);
    }
    this.inventory.add(characterId, recipe.output.itemId, recipe.output.quantity);
    const masteryId: MasteryId = recipe.station === 'kitchen' ? 'cooking' : 'crafting';
    const mastery = this.addMasteryXp(characterId, masteryId, recipe.station === 'forge' ? 40 : 30);
    return { character: this.characters.getCharacter(accountId, characterId), mastery };
  }

  defeatMonster(accountId: number, characterId: number, monsterId: string, usedSkillId: string) {
    const character = this.characters.getCharacter(accountId, characterId);
    if (!character || monsterId !== 'green-slime') return null;

    this.db.prepare('UPDATE characters SET experience = experience + ? WHERE id = ?').run(20, characterId);
    const actionId = `use-skill:${usedSkillId}`;
    const masteryId = ACTION_MASTERY[actionId];
    const mastery = masteryId ? this.addMasteryXp(characterId, masteryId, 20) : null;
    const quest = this.incrementQuest(characterId, 'defeat:green-slime');
    return { character: this.characters.getCharacter(accountId, characterId), mastery, quest };
  }

  private addMasteryXp(characterId: number, masteryId: MasteryId, amount: number): MasteryProgress | null {
    const row = this.db
      .prepare('SELECT mastery_id, level, experience FROM character_masteries WHERE character_id = ? AND mastery_id = ?')
      .get(characterId, masteryId) as MasteryRow | undefined;
    if (!row) return null;

    const updated = addExperience({ id: row.mastery_id, level: row.level, experience: row.experience }, amount);
    this.db
      .prepare('UPDATE character_masteries SET level = ?, experience = ? WHERE character_id = ? AND mastery_id = ?')
      .run(updated.level, updated.experience, characterId, masteryId);
    return updated;
  }

  private incrementQuest(characterId: number, objectiveKey: string): QuestProgressRecord {
    const current = this.quests.load(characterId, 'first-supplies') ?? { questId: 'first-supplies', status: 'accepted', progress: {} };
    const next = {
      ...current,
      progress: { ...current.progress, [objectiveKey]: (current.progress[objectiveKey] ?? 0) + 1 }
    };
    const hasHerbs = (next.progress['collect:wild-herb'] ?? 0) >= 2;
    const hasSlime = (next.progress['defeat:green-slime'] ?? 0) >= 1;
    if (hasHerbs && hasSlime && next.status !== 'completed') {
      next.status = 'completed';
      this.db.prepare('UPDATE characters SET experience = experience + ? WHERE id = ?').run(50, characterId);
      this.inventory.add(characterId, 'minor-potion', 1);
    }
    this.quests.upsert(characterId, next);
    return next;
  }
}