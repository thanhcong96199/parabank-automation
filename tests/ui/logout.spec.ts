import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';

test.describe('Logout', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC35 - Log out thành công', { tag: '@smoke' }, async ({ page }) => {
    await loginPage.login('john', 'demo');

    const logoutLink = page.getByRole('link', { name: 'Log Out' });
    await logoutLink.click();

    await expect(page).toHaveURL(/index\.htm/);
    await expect(logoutLink).toBeHidden();
    await expect(loginPage.loginForm).toBeVisible();
  });

  test('TC36 - Logout – truy cập trang Overview sau khi đăng xuất', async ({ page }) => {
    await loginPage.login('john', 'demo');

    const logoutLink = page.getByRole('link', { name: 'Log Out' });
    await logoutLink.click();

    await page.goto('overview.htm');
    await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeHidden();
    await expect(loginPage.loginForm).toBeVisible();
  });
});
