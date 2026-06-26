import type { NextFunction, Request, Response } from 'express';
import type { GameDb } from '../db/connection';
import { AccountRepository } from '../repositories/accountRepository';

export type AuthedRequest = Request & { accountId: number };

export function requireSession(db: GameDb) {
  const accounts = new AccountRepository(db);
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('Authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      res.status(401).json({ error: 'Missing session token' });
      return;
    }
    const session = accounts.findSession(token);
    if (!session) {
      res.status(401).json({ error: 'Invalid session token' });
      return;
    }
    (req as AuthedRequest).accountId = session.accountId;
    next();
  };
}