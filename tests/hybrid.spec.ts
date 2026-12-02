import { test, expect } from '../fixtures/test';

const API = 'https://jsonplaceholder.typicode.com';

test('API user data fills the checkout form', async ({
  request,
  page,
  inventoryPage,
  cartPage,
  checkoutPage,
}) => {
  // API step: fetch a user
  const response = await request.get(`${API}/users/1`);
  expect(response.status()).toBe(200);

  const user = await response.json();
  const [firstName, ...rest] = user.name.split(' ');
  const lastName = rest.join(' ');
  const zip = user.address.zipcode;

  // UI step: the saved session from setup means we start logged in
  await page.goto('/inventory.html');
  await expect(inventoryPage.title).toHaveText('Products');
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await inventoryPage.openCart();
  await cartPage.checkout();
  await checkoutPage.fillShippingInfo(firstName, lastName, zip);

  await expect(page).toHaveURL(/checkout-step-two\.html/);
});