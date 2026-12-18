import fs from 'fs';
import { AUTH_FILE, CREDENTIALS_FILE, test as setup } from '../src/fixtures';
import { registerNewUser } from '../src/flows/registerNewUser';

setup('Setup storageState', async ({ page, customersApi }) => {
  const { user } = await registerNewUser(page, customersApi);
  await page.context().storageState({
    path: AUTH_FILE,
  });
  // Test API không dùng cookie trình duyệt → lưu thêm username/password để đăng nhập qua REST
  fs.writeFileSync(
    CREDENTIALS_FILE,
    JSON.stringify({ username: user.username, password: user.password }),
  );
});
