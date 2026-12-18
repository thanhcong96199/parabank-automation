import fs from 'fs';
import { AUTH_FILE, CREDENTIALS_FILE, expect, test as setup } from '../src/fixtures';

setup('Setup storageState', async ({ page, registerPage }) => {
  await registerPage.goto();
  const user = await registerPage.register();
  await expect(registerPage.successMessage).toBeVisible();
  await page.context().storageState({
    path: AUTH_FILE,
  });
  // Test API không dùng cookie trình duyệt → lưu thêm username/password để đăng nhập qua REST
  fs.writeFileSync(
    CREDENTIALS_FILE,
    JSON.stringify({ username: user.username, password: user.password }),
  );
});
