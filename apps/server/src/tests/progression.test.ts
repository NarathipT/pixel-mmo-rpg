import request from 'supertest';
import { expect, it } from 'vitest';
import { createTestApp } from '../app';

it('grants mastery XP through a validated action', async () => {
  const app = createTestApp();
  const auth = await request(app).post('/api/auth/register').send({ username: 'player', password: 'secret123' });
  const token = auth.body.token as string;
  const character = await request(app)
    .post('/api/characters')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Mira', appearance: 'sprout-01', stats: { str: 9, vit: 8, agi: 5, dex: 5, int: 4, wis: 5 } });

  const result = await request(app)
    .post(`/api/characters/${character.body.id}/progression/mastery`)
    .set('Authorization', `Bearer ${token}`)
    .send({ actionId: 'use-skill:slash', amount: 120 });

  expect(result.status).toBe(200);
  expect(result.body.mastery.id).toBe('sword');
  expect(result.body.mastery.level).toBe(2);
});