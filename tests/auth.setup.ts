import { test as setup, expect } from '../fixtures/test';
import * as path from 'path';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('log in as standard user', async ({ page, loginPage, inventoryPage }) => {
  const password = process.env.SAUCE_PASSWORD;
  if (!password) {
    throw new Error('SAUCE_PASSWORD is not set. Copy .env.example to .env and fill it in.');
  }

  await loginPage.goto();
  await loginPage.login('standard_user', password);
  await expect(inventoryPage.title).toHaveText('Products');

  await page.context().storageState({ path: authFile });
});