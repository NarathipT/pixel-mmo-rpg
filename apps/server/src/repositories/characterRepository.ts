import { MASTERIES, type MasteryProgress, type Stats } from '@pixel-mmo/shared';
import type { GameDb } from '../db/connection';

const DEFAULT_SKILL_SLOTS = ['slash', 'fire-bolt', 'heal', 'dash', 'guard', 'mine', 'gather', 'fish', 'cook', null];
const DEFAULT_ITEM_SLOTS = ['minor-potion', 'grilled-fish', null, null, null, null];

export type HotbarState = {
  skillSlots: (string | null)[];
  itemSlots: (string | null)[];
};

export type InventoryItemRecord = {
  id: number;
  itemId: string;
  quantity: number;
  slot: string | null;
  equipped: boolean;
};

export type CharacterRecord = {
  id: number;
  accountId: number;
  name: string;
  appearance: string;
  level: number;
  experience: number;
  statPoints: number;
  currentZone: string;
  x: number;
  y: number;
  stats: Stats;
  masteries: MasteryProgress[];
  inventory: InventoryItemRecord[];
  hotbars: HotbarState;
};

type CharacterRow = {
  id: number;
  account_id: number;
  name: string;
  appearance: string;
  level: number;
  experience: number;
  stat_points: number;
  current_zone: string;
  x: number;
  y: number;
};

type StatsRow = Stats;
type MasteryRow = { mastery_id: MasteryProgress['id']; level: number; experience: number };
type InventoryRow = { id: number; item_id: string; quantity: number; slot: string | null; equipped: number };
type HotbarRow = { skill_slots: string; item_slots: string };

export class CharacterRepository {
  constructor(private readonly db: GameDb) {}

  createCharacter(input: { accountId: number; name: string; appearance: string; stats: Stats }): CharacterRecord {
    let characterId: number;
    this.db.exec('BEGIN');
    try {
      const result = this.db
        .prepare('INSERT INTO characters (account_id, name, appearance) VALUES (?, ?, ?)')
        .run(input.accountId, input.name, input.appearance);
      characterId = Number(result.lastInsertRowid);

      this.db
        .prepare('INSERT INTO character_stats (character_id, str, vit, agi, dex, int, wis) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(characterId, input.stats.str, input.stats.vit, input.stats.agi, input.stats.dex, input.stats.int, input.stats.wis);

      const masteryInsert = this.db.prepare('INSERT INTO character_masteries (character_id, mastery_id, level, experience) VALUES (?, ?, 1, 0)');
      for (const mastery of MASTERIES) {
        masteryInsert.run(characterId, mastery.id);
      }

      this.db
        .prepare('INSERT INTO hotbars (character_id, skill_slots, item_slots) VALUES (?, ?, ?)')
        .run(characterId, JSON.stringify(DEFAULT_SKILL_SLOTS), JSON.stringify(DEFAULT_ITEM_SLOTS));
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }

    const character = this.getCharacter(input.accountId, characterId);
    if (!character) {
      throw new Error('Character was created but could not be loaded');
    }
    return character;
  }

  listCharacters(accountId: number): CharacterRecord[] {
    const rows = this.db.prepare('SELECT * FROM characters WHERE account_id = ? ORDER BY id').all(accountId) as CharacterRow[];
    return rows.map((row) => this.hydrate(row)).filter((character): character is CharacterRecord => character !== null);
  }

  getCharacter(accountId: number, characterId: number): CharacterRecord | null {
    const row = this.db.prepare('SELECT * FROM characters WHERE account_id = ? AND id = ?').get(accountId, characterId) as CharacterRow | undefined;
    return row ? this.hydrate(row) : null;
  }

  updateStats(accountId: number, characterId: number, stats: Stats, statPoints: number): CharacterRecord | null {
    const character = this.getCharacter(accountId, characterId);
    if (!character) return null;
    this.db
      .prepare('UPDATE character_stats SET str = ?, vit = ?, agi = ?, dex = ?, int = ?, wis = ? WHERE character_id = ?')
      .run(stats.str, stats.vit, stats.agi, stats.dex, stats.int, stats.wis, characterId);
    this.db.prepare('UPDATE characters SET stat_points = ? WHERE id = ?').run(statPoints, characterId);
    return this.getCharacter(accountId, characterId);
  }

  savePosition(accountId: number, characterId: number, zoneId: string, x: number, y: number): CharacterRecord | null {
    const character = this.getCharacter(accountId, characterId);
    if (!character) return null;
    this.db.prepare('UPDATE characters SET current_zone = ?, x = ?, y = ? WHERE id = ?').run(zoneId, x, y, characterId);
    this.db
      .prepare('INSERT INTO world_state (character_id, zone_id, x, y) VALUES (?, ?, ?, ?) ON CONFLICT(character_id) DO UPDATE SET zone_id = excluded.zone_id, x = excluded.x, y = excluded.y, saved_at = CURRENT_TIMESTAMP')
      .run(characterId, zoneId, x, y);
    return this.getCharacter(accountId, characterId);
  }

  private hydrate(row: CharacterRow): CharacterRecord | null {
    const stats = this.db.prepare('SELECT str, vit, agi, dex, int, wis FROM character_stats WHERE character_id = ?').get(row.id) as StatsRow | undefined;
    const hotbars = this.db.prepare('SELECT skill_slots, item_slots FROM hotbars WHERE character_id = ?').get(row.id) as HotbarRow | undefined;
    if (!stats || !hotbars) return null;

    const masteries = this.db
      .prepare('SELECT mastery_id, level, experience FROM character_masteries WHERE character_id = ? ORDER BY mastery_id')
      .all(row.id) as MasteryRow[];
    const inventoryRows = this.db
      .prepare('SELECT id, item_id, quantity, slot, equipped FROM inventory_items WHERE character_id = ? ORDER BY id')
      .all(row.id) as InventoryRow[];

    return {
      id: row.id,
      accountId: row.account_id,
      name: row.name,
      appearance: row.appearance,
      level: row.level,
      experience: row.experience,
      statPoints: row.stat_points,
      currentZone: row.current_zone,
      x: row.x,
      y: row.y,
      stats,
      masteries: masteries.map((mastery) => ({ id: mastery.mastery_id, level: mastery.level, experience: mastery.experience })),
      inventory: inventoryRows.map((item) => ({ id: item.id, itemId: item.item_id, quantity: item.quantity, slot: item.slot, equipped: item.equipped === 1 })),
      hotbars: {
        skillSlots: JSON.parse(hotbars.skill_slots) as (string | null)[],
        itemSlots: JSON.parse(hotbars.item_slots) as (string | null)[]
      }
    };
  }
}