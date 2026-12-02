import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.locator('.cart_item');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async itemNames(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allTextContents();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}