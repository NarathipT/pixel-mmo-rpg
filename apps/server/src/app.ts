import cors from 'cors';
import express from 'express';
import { createTestDb, type GameDb } from './db/connection';
import { migrate } from './db/migrate';
import { authRoutes } from './routes/authRoutes';
import { characterRoutes } from './routes/characterRoutes';
import { progressionRoutes } from './routes/progressionRoutes';

export function createApp(db: GameDb) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes(db));
  app.use('/api/characters', progressionRoutes(db));
  app.use('/api/characters', characterRoutes(db));
  return app;
}

export function createTestApp() {
  const db = createTestDb();
  migrate(db);
  return createApp(db);
}