import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC01 - Đăng nhập thành công', { tag: '@smoke' }, async ({ page }) => {
    await loginPage.login('john', 'demo');

    await expect(page).toHaveURL(/overview\.htm/);
    await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();
  });

  test('TC02 - Điền sai username', async ({ page }) => {
    const username = 'nouser_' + Date.now();
    await loginPage.login(username, 'demo');

    await expect(loginPage.errorMessage).toHaveText(
      'The username and password could not be verified.',
    );
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test('TC03 - Điền sai password', async ({ page }) => {
    const password = 'demo_' + Date.now();
    await loginPage.login('john', password);

    await expect(loginPage.errorMessage).toHaveText(
      'The username and password could not be verified.',
    );
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test('TC04 - Để trống username/password', async ({ page }) => {
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toHaveText('Please enter a username and password.');
    await expect(page.getByRole('link', { name: 'Log Out' })).toBeHidden();
  });

  test(
    'TC44 - Menu Account Services hiển thị đủ các link sau khi đăng nhập',
    { tag: '@smoke' },
    async ({ page }) => {
      await loginPage.login('john', 'demo');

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
