import request from 'supertest';
import { expect, it } from 'vitest';
import { createTestApp } from '../app';

async function authenticatedApp() {
  const app = createTestApp();
  const res = await request(app).post('/api/auth/register').send({ username: 'player', password: 'secret123' });
  return { app, token: res.body.token as string };
}

it('creates and loads a character from adjusted stats', async () => {
  const ctx = await authenticatedApp();
  const created = await request(ctx.app)
    .post('/api/characters')
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({
      name: 'Mira',
      appearance: 'sprout-01',
      stats: { str: 8, vit: 8, agi: 6, dex: 5, int: 4, wis: 5 }
    });

  expect(created.status).toBe(201);

  const loaded = await request(ctx.app).get(`/api/characters/${created.body.id}`).set('Authorization', `Bearer ${ctx.token}`);

  expect(loaded.status).toBe(200);
  expect(loaded.body.stats.str).toBe(8);
  expect(loaded.body.hotbars.skillSlots).toHaveLength(10);
});