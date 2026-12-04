import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('index.htm');
  });

  test('TC01 - Đăng nhập thành công', { tag: '@smoke' }, async ({ page }) => {
    await page.locator('input[name="username"]').fill('john');
    await page.locator('input[name="password"]').fill('demo');
    await page.getByRole('button', { name: 'Log In' }).click();

    await expect(page).toHaveURL(/overview\.htm/);
    await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();
  });

  test('TC02 - Điền sai username', async ({ page }) => {
    const username = 'nouser_' + Date.now();
    await page.locator('input[name="username"]').fill(username);
    await page.locator('input[name="password"]').fill('demo');
    await page.getByRole('button', { name: 'Log In' }).click();

    const errorMessage = page.locator('p.error');
    await expect(errorMessage).toHaveText('The username and password could not be verified.');
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test('TC03 - Điền sai password', async ({ page }) => {
    const password = 'demo_' + Date.now();
    await page.locator('input[name="username"]').fill('john');
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole('button', { name: 'Log In' }).click();

    const errorMessage = page.locator('p.error');
    await expect(errorMessage).toHaveText('The username and password could not be verified.');
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test('TC04 - Để trống username/password', async ({ page }) => {
    await page.getByRole('button', { name: 'Log In' }).click();

    const errorMessage = page.locator('p.error');
    await expect(errorMessage).toHaveText('Please enter a username and password.');
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test(
    'TC44 - Menu Account Services hiển thị đủ các link sau khi đăng nhập',
    { tag: '@smoke' },
    async ({ page }) => {
      await page.locator('input[name="username"]').fill('john');
      await page.locator('input[name="password"]').fill('demo');
      await page.getByRole('button', { name: 'Log In' }).click();

      const leftPanel = page.locator('id=leftPanel');
      await expect(leftPanel.getByRole('link')).toHaveText([
        'Open New Account',
        'Accounts Overview',
        'Transfer Funds',
        'Bill Pay',
        'Find Transactions',
        'Update Contact Info',
        'Request Loan',
        'Log Out',
      ]);
    },
  );
});
