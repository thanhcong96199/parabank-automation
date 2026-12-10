import { test, expect } from '../../src/fixtures';
import cases from '../../src/data/login-invalid.json';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC01 - Đăng nhập thành công',
    { tag: '@smoke' },
    async ({ loginPage, accountsOverviewPage, page, testUser }) => {
      await loginPage.login(testUser.username, testUser.password);

      await expect(page).toHaveURL(/overview\.htm/);
      await expect(accountsOverviewPage.accountsOverviewHeading).toBeVisible();
    },
  );

  for (const loginCase of cases) {
    test(`${loginCase.id} - ${loginCase.title}`, async ({ loginPage, accountsOverviewPage }) => {
      await loginPage.login(loginCase.username, loginCase.password);

      await expect(loginPage.errorMessage).toHaveText(loginCase.expectedError);
      await expect(accountsOverviewPage.logoutLink).toBeHidden();
    });
  }
});
