import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');

export type GameDb = InstanceType<typeof DatabaseSync>;

export function createDb(filename: string): GameDb {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

export function createTestDb(): GameDb {
  return createDb(':memory:');
}