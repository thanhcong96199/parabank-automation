import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../src/pages/RegisterPage';

test.describe('Register', () => {
  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.goto();
  });

  test('TC37 - Bỏ trống tất cả các field trong form đăng ký', async () => {
    await registerPage.registerButton.click();

    await expect(registerPage.firstNameError).toHaveText('First name is required.');
    await expect(registerPage.lastNameError).toHaveText('Last name is required.');
    await expect(registerPage.streetError).toHaveText('Address is required.');
    await expect(registerPage.cityError).toHaveText('City is required.');
    await expect(registerPage.stateError).toHaveText('State is required.');
    await expect(registerPage.zipCodeError).toHaveText('Zip Code is required.');
    await expect(registerPage.ssnError).toHaveText('Social Security Number is required.');
    await expect(registerPage.usernameError).toHaveText('Username is required.');
    await expect(registerPage.passwordError).toHaveText('Password is required.');
    await expect(registerPage.repeatedPasswordError).toHaveText(
      'Password confirmation is required.',
    );
  });

  test('TC38 - Bỏ trống tất cả các field username, password, confirm', async () => {
    await registerPage.register({
      username: '',
      password: '',
      repeatPassword: '',
    });

    await expect(registerPage.usernameError).toHaveText('Username is required.');
    await expect(registerPage.passwordError).toHaveText('Password is required.');
    await expect(registerPage.repeatedPasswordError).toHaveText(
      'Password confirmation is required.',
    );
  });

  test('TC39 - Giá trị trường confirm không trùng khớp với password', async ({ page }) => {
    await registerPage.register({
      repeatPassword: '123',
    });

    await expect(registerPage.repeatedPasswordError).toHaveText('Passwords did not match.');
    await expect(page.getByText('Your account was created successfully')).toBeHidden();
  });

  test('TC40 - Register thành công', { tag: '@smoke' }, async ({ page }) => {
    const user = await registerPage.register();

    await expect(
      page.getByText('Your account was created successfully. You are now logged in.'),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Account Services' })).toBeVisible();
    await expect(page.getByRole('heading', { name: `Welcome ${user.username}` })).toBeVisible();
  });

  test(
    'TC41 - Sai định dạng phone',
    {
      tag: '@known-bug',
      annotation: { type: 'bug', description: 'Đăng ký vẫn thành công khi phone sai định dạng' },
    },
    async ({ page }) => {
      test.fail();
      await registerPage.register({
        phone: '03648886abcd',
      });

      await expect(registerPage.phoneError).toBeVisible();
      await expect(page.getByText('Your account was created successfully')).toBeHidden();
    },
  );

  test('TC42 - Tạo account đã tồn tại trong hệ thống', async () => {
    await registerPage.register({
      username: 'john',
    });

    await expect(registerPage.usernameError).toHaveText('This username already exists.');
  });

  test(
    'TC43 - username dài quá 20 ký tự',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: "Username > 20 ký tự báo sai lỗi 'This username already exists.'",
      },
    },
    async ({ page }) => {
      test.fail();
      await registerPage.register({ username: 'u'.repeat(21) });

      await expect(page.getByText('This username already exists.')).toBeHidden();
    },
  );
});
