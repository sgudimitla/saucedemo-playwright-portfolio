import { test, expect } from '../fixtures/test';

test.describe('Network mocking', () => {
  test('blocked images: page still works without them', async ({ page, inventoryPage }) => {
    await page.route('**/*', (route) => {
      if (route.request().resourceType() === 'image') {
        return route.abort();
      }
      return route.continue();
    });

    await page.goto('/inventory.html');
    await expect(inventoryPage.title).toHaveText('Products');

    // The image load was attempted and failed: complete is true, naturalWidth is 0
    const firstImage = page.locator('.inventory_item img').first();
    await expect(firstImage).toHaveJSProperty('complete', true);
    await expect(firstImage).toHaveJSProperty('naturalWidth', 0);

    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('image server error: product names and alt text still render', async ({
    page,
    inventoryPage,
  }) => {
    await page.route('**/*', (route) => {
      if (route.request().resourceType() === 'image') {
        return route.fulfill({ status: 500, body: 'Internal Server Error' });
      }
      return route.continue();
    });

    const imageResponse = page.waitForResponse(
      (response) => response.request().resourceType() === 'image' && response.status() === 500,
    );

    await page.goto('/inventory.html');
    expect((await imageResponse).status()).toBe(500);

    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items.first().getByTestId('inventory-item-name')).toBeVisible();

    // Broken images should still carry alt text for screen readers
    await expect(page.locator('.inventory_item img').first()).toHaveAttribute('alt', /.+/);
  });
});