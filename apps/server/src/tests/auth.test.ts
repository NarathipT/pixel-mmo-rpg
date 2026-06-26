import request from 'supertest';
import { expect, it } from 'vitest';
import { createTestApp } from '../app';

it('registers and logs in a local account', async () => {
  const app = createTestApp();

  const registered = await request(app).post('/api/auth/register').send({ username: 'player', password: 'secret123' });
  expect(registered.status).toBe(201);
  expect(registered.body.token).toEqual(expect.any(String));

  const login = await request(app).post('/api/auth/login').send({ username: 'player', password: 'secret123' });
  expect(login.status).toBe(200);
  expect(login.body.token).toEqual(expect.any(String));
});

it('rejects duplicate usernames', async () => {
  const app = createTestApp();

  await request(app).post('/api/auth/register').send({ username: 'player', password: 'secret123' });
  const duplicate = await request(app).post('/api/auth/register').send({ username: 'player', password: 'secret123' });

  expect(duplicate.status).toBe(409);
});