import * as fs from 'fs';
import * as path from 'path';
import { test, expect, type Page, type TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASELINE_FILE = path.join(__dirname, 'baseline.json');
const UPDATE_BASELINE = process.env.UPDATE_A11Y_BASELINE === '1';

const baseline: { known: string[] } = JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf-8'));
const collected: string[] = [];

// Keys look like "inventory|color-contrast"
async function scan(page: Page, testInfo: TestInfo, name: string): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze();

  await testInfo.attach(`${name}-axe-results.json`, {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });
    const outDir = path.join(__dirname, '../../a11y-results');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(results, null, 2));

  const blocking = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  const keys = blocking.map((v) => `${name}|${v.id}`);
  collected.push(...keys);
  return keys;
}

function newViolations(keys: string[]): string[] {
  if (UPDATE_BASELINE) return [];
  return keys.filter((k) => !baseline.known.includes(k));
}

test.describe.configure({ mode: 'serial' });

test.afterAll(() => {
  if (UPDATE_BASELINE) {
    const known = [...new Set(collected)].sort();
    fs.writeFileSync(BASELINE_FILE, JSON.stringify({ known }, null, 2));
  }
});

test.describe('login page', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login page has no new serious or critical violations', { tag: '@a11y' }, async ({ page }, testInfo) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'LOGIN' })).toBeVisible();

    const found = await scan(page, testInfo, 'login');
    expect(newViolations(found), 'New serious/critical a11y violations').toEqual([]);
  });
});

test.describe('authenticated pages', () => {
  const pages = [
    { name: 'inventory', path: '/inventory.html' },
    { name: 'cart', path: '/cart.html' },
    { name: 'checkout', path: '/checkout-step-one.html' },
  ];

  for (const p of pages) {
    test(`${p.name} page has no new serious or critical violations`, { tag: '@a11y' }, async ({ page }, testInfo) => {
      await page.goto(p.path);
      await expect(page.getByTestId('title')).toBeVisible();

      const found = await scan(page, testInfo, p.name);
      expect(newViolations(found), 'New serious/critical a11y violations').toEqual([]);
    });
  }
});