import request from 'supertest';
import { expect, it } from 'vitest';
import { createTestApp } from '../app';

async function createCharacter() {
  const app = createTestApp();
  const auth = await request(app).post('/api/auth/register').send({ username: `player-${Math.random()}`, password: 'secret123' });
  const token = auth.body.token as string;
  const character = await request(app)
    .post('/api/characters')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Mira', appearance: 'sprout-01', stats: { str: 9, vit: 8, agi: 5, dex: 5, int: 4, wis: 5 } });
  return { app, token, characterId: character.body.id as number };
}

it('grants mastery XP through a validated action', async () => {
  const ctx = await createCharacter();

  const result = await request(ctx.app)
    .post(`/api/characters/${ctx.characterId}/progression/mastery`)
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({ actionId: 'use-skill:slash', amount: 120 });

  expect(result.status).toBe(200);
  expect(result.body.mastery.id).toBe('sword');
  expect(result.body.mastery.level).toBe(2);
});

it('adds inventory from a gathering action', async () => {
  const ctx = await createCharacter();

  const result = await request(ctx.app)
    .post(`/api/characters/${ctx.characterId}/progression/gather`)
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({ nodeId: 'wild-herb', actionId: 'gather:herb' });

  expect(result.status).toBe(200);
  expect(result.body.character.inventory).toEqual(expect.arrayContaining([expect.objectContaining({ itemId: 'wild-herb', quantity: 1 })]));
  expect(result.body.mastery).toEqual(expect.objectContaining({ id: 'foraging', experience: 25 }));
});

it('crafts a minor potion when ingredients exist', async () => {
  const ctx = await createCharacter();
  await request(ctx.app)
    .post(`/api/characters/${ctx.characterId}/inventory`)
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({ itemId: 'wild-herb', quantity: 2 });

  const result = await request(ctx.app)
    .post(`/api/characters/${ctx.characterId}/progression/craft`)
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({ recipeId: 'minor-potion' });

  expect(result.status).toBe(200);
  expect(result.body.character.inventory).toEqual(expect.arrayContaining([expect.objectContaining({ itemId: 'minor-potion', quantity: 1 })]));
  expect(result.body.character.inventory.some((item: { itemId: string }) => item.itemId === 'wild-herb')).toBe(false);
});

it('updates quest progress and base XP when a monster is defeated', async () => {
  const ctx = await createCharacter();

  const result = await request(ctx.app)
    .post(`/api/characters/${ctx.characterId}/progression/defeat-monster`)
    .set('Authorization', `Bearer ${ctx.token}`)
    .send({ monsterId: 'green-slime', usedSkillId: 'slash' });

  expect(result.status).toBe(200);
  expect(result.body.character.experience).toBe(20);
  expect(result.body.quest).toEqual(expect.objectContaining({ questId: 'first-supplies', progress: expect.objectContaining({ 'defeat:green-slime': 1 }) }));
});