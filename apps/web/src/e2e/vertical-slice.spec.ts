import { expect, test } from '@playwright/test';

test('registers, creates a character, and enters the world', async ({ page }) => {
  const username = `player-${Date.now()}`;

  await page.goto('/');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill('secret123');
  await page.locator('form').getByRole('button', { name: 'Register' }).click();

  await expect(page.getByLabel('Create character')).toBeVisible();
  await page.getByLabel('Character name').fill('Mira');
  await page.getByRole('button', { name: /Blade Trainee/ }).click();
  await page.getByRole('button', { name: 'Create character' }).click();

  await expect(page.getByRole('heading', { name: 'Mira' })).toBeVisible();
  await expect(page.getByText(/village hub/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'skill slot 1', exact: true })).toBeVisible();
});