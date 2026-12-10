import { test, expect } from '../../src/fixtures';

test.describe('Register', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.goto();
  });

  test('TC37 - Bỏ trống tất cả các field trong form đăng ký', async ({ registerPage }) => {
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

  test('TC38 - Bỏ trống tất cả các field username, password, confirm', async ({ registerPage }) => {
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

  test('TC39 - Giá trị trường confirm không trùng khớp với password', async ({ registerPage }) => {
    await registerPage.register({
      repeatPassword: '123',
    });

    await expect(registerPage.repeatedPasswordError).toHaveText('Passwords did not match.');
    await expect(registerPage.successMessage).toBeHidden();
  });

  test('TC40 - Register thành công', { tag: '@smoke' }, async ({ registerPage, page }) => {
    const user = await registerPage.register();

    await expect(registerPage.successMessage).toHaveText(
      'Your account was created successfully. You are now logged in.',
    );
    await expect(page.getByRole('heading', { name: 'Account Services' })).toBeVisible();
    await expect(page.getByRole('heading', { name: `Welcome ${user.username}` })).toBeVisible();
  });

  test(
    'TC41 - Sai định dạng phone',
    {
      tag: '@known-bug',
      annotation: { type: 'bug', description: 'Đăng ký vẫn thành công khi phone sai định dạng' },
    },
    async ({ registerPage }) => {
      test.fail();
      await registerPage.register({
        phone: '03648886abcd',
      });

      await expect(registerPage.phoneError).toBeVisible();
      await expect(registerPage.successMessage).toBeHidden();
    },
  );

  test('TC42 - Tạo account đã tồn tại trong hệ thống', async ({ registerPage, testUser }) => {
    await registerPage.register({
      username: testUser.username,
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
    async ({ registerPage, page }) => {
      test.fail();
      await registerPage.register({ username: 'u'.repeat(21) });

      await expect(page.getByText('This username already exists.')).toBeHidden();
    },
  );
});
