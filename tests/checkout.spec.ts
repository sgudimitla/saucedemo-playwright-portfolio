import { test, expect } from '../fixtures/test';
import * as fs from 'fs';
import * as path from 'path';

const password = process.env.SAUCE_PASSWORD;
if (!password) {
  throw new Error('SAUCE_PASSWORD is not set yet. Copy .env.example to .env and fill it in.');
}

const users: string[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/users.json'), 'utf-8'),
).users;

// "Item total: $17.98" -> 17.98
const parseMoney = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

// This flow starts from the login page, so it ignores the saved session
test.use({ storageState: { cookies: [], origins: [] } });

for (const username of users) {
  test(`${username} completes checkout with a correct total`, async ({
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    // Login
    await loginPage.goto();
    await loginPage.login(username, password);
        await expect(inventoryPage.title).toHaveText('Products', { timeout: 15_000 });

    // Sort and add two items
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.items.first().getByTestId('inventory-item-name')).toHaveText(
      'Sauce Labs Onesie',
    );

    const onesiePrice = parseMoney(
      await inventoryPage.itemByName('Sauce Labs Onesie').getByTestId('inventory-item-price').innerText(),
    );
    const bikePrice = parseMoney(
      await inventoryPage.itemByName('Sauce Labs Bike Light').getByTestId('inventory-item-price').innerText(),
    );

    await inventoryPage.addToCart('Sauce Labs Onesie');
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Cart
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(2);
    await cartPage.checkout();

    // Checkout form and totals
    await checkoutPage.fillShippingInfo('Test', 'User', '12345');
    await expect(checkoutPage.totalLabel).toBeVisible();

    const itemTotal = parseMoney(await checkoutPage.subtotalLabel.innerText());
    const tax = parseMoney(await checkoutPage.taxLabel.innerText());
    const total = parseMoney(await checkoutPage.totalLabel.innerText());

    expect(itemTotal).toBeCloseTo(onesiePrice + bikePrice, 2);
    expect(total).toBeCloseTo(itemTotal + tax, 2);

    // Finish
    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });
}