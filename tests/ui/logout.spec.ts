import { test, expect } from '../../src/fixtures';

test.describe('Logout', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC35 - Log out thành công',
    { tag: '@smoke' },
    async ({ loginPage, accountsOverviewPage, page, testUser }) => {
      await loginPage.login(testUser.username, testUser.password);
      await accountsOverviewPage.logout();

      await expect(page).toHaveURL(/index\.htm/);
      await expect(accountsOverviewPage.logoutLink).toBeHidden();
      await expect(loginPage.loginForm).toBeVisible();
    },
  );

  test('TC36 - Logout – truy cập trang Overview sau khi đăng xuất', async ({
    loginPage,
    accountsOverviewPage,
    testUser,
    page,
  }) => {
    await loginPage.login(testUser.username, testUser.password);
    await accountsOverviewPage.logout();
    await page.goto('overview.htm');

    await expect(accountsOverviewPage.accountsOverviewHeading).toBeHidden();
    await expect(loginPage.loginForm).toBeVisible();
  });
});
