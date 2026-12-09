import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { AccountsOverviewPage } from '../../src/pages/AccountsOverviewPage';
import cases from '../../src/data/login-invalid.json';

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

  for (const loginCase of cases) {
    test(`${loginCase.id} - ${loginCase.title}`, async () => {
      await loginPage.login(loginCase.username, loginCase.password);

      await expect(loginPage.errorMessage).toHaveText(loginCase.expectedError);
      await expect(accountsOverviewPage.logoutLink).toBeHidden();
    });
  }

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
