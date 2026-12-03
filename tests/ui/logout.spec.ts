import { test, expect } from "@playwright/test";

test.describe('Logout', () => {
    test.beforeEach(async ({page}) => {
        await page.goto('index.htm');
    });

    test('TC35 - Log out thành công', async ({ page }) => {
        await page.locator('input[name="username"]').fill('john');
        await page.locator('input[name="password"]').fill('demo');
        await page.getByRole('button', { name: 'Log In' }).click();

        const logoutLink = page.getByRole('link', { name: 'Log Out' });
        await logoutLink.click();

        await expect(page).toHaveURL(/index\.htm/);
        await expect(logoutLink).toBeHidden();  
        await expect(page.locator('form[name="login"]')).toBeVisible();
    });

    test('TC36 - Logout – truy cập trang Overview sau khi đăng xuất', async ({ page }) => {
        await page.locator('input[name="username"]').fill('john');
        await page.locator('input[name="password"]').fill('demo');
        await page.getByRole('button', { name: 'Log In' }).click();

        const logoutLink = page.getByRole('link', { name: 'Log Out' });
        await logoutLink.click();
        
        await page.goto('overview.htm');
        await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeHidden();
        await expect(page.locator('form[name="login"]')).toBeVisible();
    });
});