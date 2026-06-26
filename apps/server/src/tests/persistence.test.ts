import { beforeEach, expect, it } from 'vitest';
import { createTestDb, type GameDb } from '../db/connection';
import { migrate } from '../db/migrate';
import { AccountRepository } from '../repositories/accountRepository';
import { CharacterRepository } from '../repositories/characterRepository';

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