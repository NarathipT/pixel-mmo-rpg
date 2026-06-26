import type { GameDb } from '../db/connection';
import type { HotbarState } from './characterRepository';

type HotbarRow = { skill_slots: string; item_slots: string };

export class HotbarRepository {
  constructor(private readonly db: GameDb) {}

  load(characterId: number): HotbarState | null {
    const row = this.db.prepare('SELECT skill_slots, item_slots FROM hotbars WHERE character_id = ?').get(characterId) as HotbarRow | undefined;
    return row ? { skillSlots: JSON.parse(row.skill_slots), itemSlots: JSON.parse(row.item_slots) } : null;
  }

  save(characterId: number, hotbars: HotbarState): void {
    this.db
      .prepare('INSERT INTO hotbars (character_id, skill_slots, item_slots) VALUES (?, ?, ?) ON CONFLICT(character_id) DO UPDATE SET skill_slots = excluded.skill_slots, item_slots = excluded.item_slots')
      .run(characterId, JSON.stringify(hotbars.skillSlots), JSON.stringify(hotbars.itemSlots));
  }
}