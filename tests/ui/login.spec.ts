import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { AccountsOverviewPage } from '../../src/pages/AccountsOverviewPage';

test.describe('Login', () => {
  let loginPage: LoginPage;
  let accountsOverviewPage: AccountsOverviewPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    accountsOverviewPage = new AccountsOverviewPage(page);
    await loginPage.goto();
  });

  test('TC01 - Đăng nhập thành công', { tag: '@smoke' }, async ({ page }) => {
    await loginPage.login('john', 'demo');

    await expect(page).toHaveURL(/overview\.htm/);
    await expect(accountsOverviewPage.accountsOverviewHeading).toBeVisible();
  });

  test('TC02 - Điền sai username', async () => {
    const username = 'nouser_' + Date.now();
    await loginPage.login(username, 'demo');

    await expect(loginPage.errorMessage).toHaveText(
      'The username and password could not be verified.',
    );
    await expect(accountsOverviewPage.logoutLink).toBeHidden();
  });

  test('TC03 - Điền sai password', async () => {
    const password = 'demo_' + Date.now();
    await loginPage.login('john', password);

    await expect(loginPage.errorMessage).toHaveText(
      'The username and password could not be verified.',
    );
    await expect(accountsOverviewPage.logoutLink).toBeHidden();
  });

  test('TC04 - Để trống username/password', async () => {
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toHaveText('Please enter a username and password.');
    await expect(accountsOverviewPage.logoutLink).toBeHidden();
  });

  test(
    'TC44 - Menu Account Services hiển thị đủ các link sau khi đăng nhập',
    { tag: '@smoke' },
    async () => {
      await loginPage.login('john', 'demo');

      await expect(accountsOverviewPage.menuLinks).toHaveText([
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
