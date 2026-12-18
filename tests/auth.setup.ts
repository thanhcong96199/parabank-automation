import fs from 'fs';
import { AUTH_FILE, CREDENTIALS_FILE, expect, test as setup } from '@fixtures';
import { registerNewUser } from '@flows/registerNewUser';

setup('Setup storageState', async ({ page, customersApi }) => {
  const { user } = await registerNewUser(page, customersApi);
  // Chỉ lưu phiên khi chắc chắn đang đăng nhập
  await expect(page.getByRole('link', { name: 'Log Out', exact: true })).toBeVisible();
  await page.context().storageState({
    path: AUTH_FILE,
  });
  // Test API không dùng cookie trình duyệt → lưu thêm username/password để đăng nhập qua REST
  fs.writeFileSync(
    CREDENTIALS_FILE,
    JSON.stringify({ username: user.username, password: user.password }),
  );
});
