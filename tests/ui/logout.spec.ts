import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { AccountsOverviewPage } from '../../src/pages/AccountsOverviewPage';

test.describe('Logout', () => {
  let loginPage: LoginPage;
  let accountsOverviewPage: AccountsOverviewPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    accountsOverviewPage = new AccountsOverviewPage(page);
    await loginPage.goto();
  });

  test('TC35 - Log out thành công', { tag: '@smoke' }, async ({ page }) => {
    await loginPage.login('john', 'demo');
    await accountsOverviewPage.logout();

    await expect(page).toHaveURL(/index\.htm/);
    await expect(accountsOverviewPage.logoutLink).toBeHidden();
    await expect(loginPage.loginForm).toBeVisible();
  });

  test('TC36 - Logout – truy cập trang Overview sau khi đăng xuất', async ({ page }) => {
    await loginPage.login('john', 'demo');
    await accountsOverviewPage.logout();
    await page.goto('overview.htm');

    await expect(accountsOverviewPage.accountsOverviewHeading).toBeHidden();
    await expect(loginPage.loginForm).toBeVisible();
  });
});
