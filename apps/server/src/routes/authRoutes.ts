import { Router } from 'express';
import type { GameDb } from '../db/connection';
import { credentialsSchema } from '../domain/validators';
import { AuthService } from '../services/authService';

function statusOf(error: unknown): number {
  return typeof error === 'object' && error !== null && 'status' in error ? Number((error as { status: number }).status) : 400;
}

export function authRoutes(db: GameDb): Router {
  const router = Router();
  const auth = new AuthService(db);

  router.post('/register', (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid credentials' });
      return;
    }
    try {
      res.status(201).json(auth.register(parsed.data.username, parsed.data.password));
    } catch (error) {
      res.status(statusOf(error)).json({ error: error instanceof Error ? error.message : 'Registration failed' });
    }
  });

  router.post('/login', (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid credentials' });
      return;
    }
    try {
      res.status(200).json(auth.login(parsed.data.username, parsed.data.password));
    } catch (error) {
      res.status(statusOf(error)).json({ error: error instanceof Error ? error.message : 'Login failed' });
    }
  });

  return router;
}