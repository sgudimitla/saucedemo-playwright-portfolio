import { test, expect } from '../../fixtures/test';

test.describe('Visual regression', () => {
  test('inventory page matches the baseline screenshot', async ({ page, inventoryPage }) => {
    await page.goto('/inventory.html');
    await expect(inventoryPage.title).toHaveText('Products');

    await expect(page).toHaveScreenshot('inventory.png', {
      fullPage: true,
      animations: 'disabled',
      maxDiffPixelRatio: 0.01,
    });
  });
});

test.describe('Reflow at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const [name, url, titleText] of [
    ['inventory', '/inventory.html', 'Products'],
    ['cart', '/cart.html', 'Your Cart'],
  ] as const) {
    test(`${name} page has no horizontal scroll at 390px`, async ({ page }) => {
      await page.goto(url);
      await expect(page.getByTestId('title')).toHaveText(titleText);

      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(390);
    });
  }
});