import type { GameDb } from '../db/connection';
import { hashPassword, verifyPassword, createSessionToken } from '../domain/auth';
import { AccountRepository } from '../repositories/accountRepository';

export class AuthService {
  private readonly accounts: AccountRepository;

  constructor(db: GameDb) {
    this.accounts = new AccountRepository(db);
  }

  register(username: string, password: string): { token: string; accountId: number; username: string } {
    if (this.accounts.findByUsername(username)) {
      const error = new Error('Username already exists');
      (error as Error & { status?: number }).status = 409;
      throw error;
    }
    const account = this.accounts.createAccount(username, hashPassword(password));
    const token = createSessionToken();
    this.accounts.createSession(token, account.id);
    return { token, accountId: account.id, username: account.username };
  }

  login(username: string, password: string): { token: string; accountId: number; username: string } {
    const account = this.accounts.findByUsername(username);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      const error = new Error('Invalid username or password');
      (error as Error & { status?: number }).status = 401;
      throw error;
    }
    const token = createSessionToken();
    this.accounts.createSession(token, account.id);
    return { token, accountId: account.id, username: account.username };
  }
}