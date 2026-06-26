import { addExperience, type MasteryId, type MasteryProgress } from '@pixel-mmo/shared';
import type { GameDb } from '../db/connection';
import { ACTION_MASTERY } from '../domain/progression';
import { CharacterRepository } from '../repositories/characterRepository';

type MasteryRow = { mastery_id: MasteryId; level: number; experience: number };

export class ProgressionService {
  private readonly characters: CharacterRepository;

  constructor(private readonly db: GameDb) {
    this.characters = new CharacterRepository(db);
  }

  grantMasteryXp(accountId: number, characterId: number, actionId: string, amount: number): MasteryProgress | null {
    const character = this.characters.getCharacter(accountId, characterId);
    const masteryId = ACTION_MASTERY[actionId];
    if (!character || !masteryId) return null;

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
}