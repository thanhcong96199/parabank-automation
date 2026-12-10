import { AUTH_FILE, expect, test as setup } from '../src/fixtures';

setup('Setup storageState', async ({ page, registerPage }) => {
  await registerPage.goto();
  await registerPage.register();
  await expect(registerPage.successMessage).toBeVisible();
  await page.context().storageState({
    path: AUTH_FILE,
  });
});
