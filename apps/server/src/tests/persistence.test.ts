import { beforeEach, expect, it } from 'vitest';
import { createTestDb, type GameDb } from '../db/connection';
import { migrate } from '../db/migrate';
import { AccountRepository } from '../repositories/accountRepository';
import { CharacterRepository } from '../repositories/characterRepository';
import { HotbarRepository } from '../repositories/hotbarRepository';
import { InventoryRepository } from '../repositories/inventoryRepository';
import { ProgressionService } from '../services/progressionService';

let db: GameDb;

beforeEach(() => {
  db = createTestDb();
  migrate(db);
});

it('persists an account and character with stats', () => {
  const accounts = new AccountRepository(db);
  const characters = new CharacterRepository(db);
  const account = accounts.createAccount('player-one', 'hash-value');
  const character = characters.createCharacter({
    accountId: account.id,
    name: 'Mira',
    appearance: 'sprout-01',
    stats: { str: 9, vit: 8, agi: 5, dex: 5, int: 4, wis: 5 }
  });

  const loaded = characters.getCharacter(account.id, character.id);

  expect(loaded?.name).toBe('Mira');
  expect(loaded?.stats.str).toBe(9);
  expect(loaded?.hotbars.skillSlots).toHaveLength(10);
  expect(loaded?.hotbars.itemSlots).toHaveLength(6);
});

it('reloads saved position, hotbars, mastery, and inventory', () => {
  const accounts = new AccountRepository(db);
  const characters = new CharacterRepository(db);
  const hotbars = new HotbarRepository(db);
  const inventory = new InventoryRepository(db);
  const progression = new ProgressionService(db);
  const account = accounts.createAccount('player-two', 'hash-value');
  const character = characters.createCharacter({
    accountId: account.id,
    name: 'Mira',
    appearance: 'sprout-01',
    stats: { str: 9, vit: 8, agi: 5, dex: 5, int: 4, wis: 5 }
  });

  characters.savePosition(account.id, character.id, 'wildwood-outskirts', 520, 220);
  hotbars.save(character.id, {
    skillSlots: ['power-strike', 'slash', 'guard', null, null, null, null, null, null, null],
    itemSlots: ['minor-potion', null, null, null, null, null]
  });
  progression.grantMasteryXp(account.id, character.id, 'use-skill:slash', 120);
  inventory.add(character.id, 'wild-herb', 3);

  const reloaded = characters.getCharacter(account.id, character.id);

  expect(reloaded?.currentZone).toBe('wildwood-outskirts');
  expect(reloaded?.x).toBe(520);
  expect(reloaded?.y).toBe(220);
  expect(reloaded?.hotbars.skillSlots[0]).toBe('power-strike');
  expect(reloaded?.masteries.find((mastery) => mastery.id === 'sword')).toMatchObject({ level: 2, experience: 20 });
  expect(reloaded?.inventory.find((item) => item.itemId === 'wild-herb')).toMatchObject({ quantity: 3 });
});