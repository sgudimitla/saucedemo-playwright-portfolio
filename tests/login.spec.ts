import { test, expect } from '../fixtures/test';

const password = process.env.SAUCE_PASSWORD;
if (!password) {
  throw new Error('SAUCE_PASSWORD is not set. Copy .env.example to .env and fill it in.');
}

test.describe('Login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('valid user lands on the inventory page', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login('standard_user', password);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('locked-out user sees an error and stays on login', async ({ page, loginPage }) => {
    await loginPage.login('locked_out_user', password);

    await expect(loginPage.errorMessage).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password shows a mismatch error', async ({ loginPage }) => {
    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.errorMessage).toContainText('do not match');
  });
});