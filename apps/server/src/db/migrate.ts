import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { GameDb } from './connection';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function migrate(db: GameDb): void {
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);
}