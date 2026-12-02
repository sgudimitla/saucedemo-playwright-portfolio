import { test, expect } from '../fixtures/test';

test('logged-in user opens inventory directly', async ({ page, inventoryPage }) => {
  await page.goto('/inventory.html');
  await expect(inventoryPage.title).toHaveText('Products');
  await expect(inventoryPage.items).toHaveCount(6);
});