import type { GameDb } from '../db/connection';

export type AccountRecord = {
  id: number;
  username: string;
  passwordHash: string;
};

export type SessionRecord = {
  token: string;
  accountId: number;
};

type AccountRow = { id: number; username: string; password_hash: string };
type SessionRow = { token: string; account_id: number };

export class AccountRepository {
  constructor(private readonly db: GameDb) {}

  createAccount(username: string, passwordHash: string): AccountRecord {
    const result = this.db.prepare('INSERT INTO accounts (username, password_hash) VALUES (?, ?)').run(username, passwordHash);
    return { id: Number(result.lastInsertRowid), username, passwordHash };
  }

  findByUsername(username: string): AccountRecord | null {
    const row = this.db.prepare('SELECT id, username, password_hash FROM accounts WHERE username = ?').get(username) as AccountRow | undefined;
    return row ? { id: row.id, username: row.username, passwordHash: row.password_hash } : null;
  }

  findById(id: number): AccountRecord | null {
    const row = this.db.prepare('SELECT id, username, password_hash FROM accounts WHERE id = ?').get(id) as AccountRow | undefined;
    return row ? { id: row.id, username: row.username, passwordHash: row.password_hash } : null;
  }

  createSession(token: string, accountId: number): SessionRecord {
    this.db.prepare('INSERT INTO sessions (token, account_id) VALUES (?, ?)').run(token, accountId);
    return { token, accountId };
  }

  findSession(token: string): SessionRecord | null {
    const row = this.db.prepare('SELECT token, account_id FROM sessions WHERE token = ?').get(token) as SessionRow | undefined;
    return row ? { token: row.token, accountId: row.account_id } : null;
  }
}