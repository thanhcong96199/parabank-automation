import { test, expect, Page } from '@playwright/test';

type RegisterData = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  ssn: string;
  phone: string;
  username: string;
  password: string;
  repeatPassword: string;
};

function registerData(): RegisterData {
  const username = 'test_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    firstName: 'test',
    lastName: 'thi',
    address: 'Hoang mai',
    city: 'Ha Noi',
    state: 'Viet Nam',
    zipCode: '10000',
    phone: '03648886325',
    ssn: '124',
    username,
    password: 'test123',
    repeatPassword: 'test123',
  };
}

async function submitRegisterForm(page: Page, overrides: Partial<RegisterData> = {}) {
  const data = { ...registerData(), ...overrides };

  const {
    firstName,
    lastName,
    address,
    city,
    state,
    zipCode,
    phone,
    username,
    ssn,
    password,
    repeatPassword,
  } = data;

  if (firstName) {
    await page.locator('input[name="customer.firstName"]').fill(firstName);
  }
  if (lastName) {
    await page.locator('input[name="customer.lastName"]').fill(lastName);
  }
  if (address) {
    await page.locator('input[name="customer.address.street"]').fill(address);
  }
  if (city) {
    await page.locator('input[name="customer.address.city"]').fill(city);
  }
  if (state) {
    await page.locator('input[name="customer.address.state"]').fill(state);
  }
  if (zipCode) {
    await page.locator('input[name="customer.address.zipCode"]').fill(zipCode);
  }
  if (phone) {
    await page.locator('input[name="customer.phoneNumber"]').fill(phone);
  }
  if (ssn) {
    await page.locator('input[name="customer.ssn"]').fill(ssn);
  }
  if (username) {
    await page.locator('input[name="customer.username"]').fill(username);
  }
  if (password) {
    await page.locator('input[name="customer.password"]').fill(password);
  }
  if (repeatPassword) {
    await page.locator('input[name="repeatedPassword"]').fill(repeatPassword);
  }
  await page.getByRole('button', { name: 'Register' }).click();
  return data;
}

test.describe('Register', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('register.htm');
  });

  test('TC37 - Bỏ trống tất cả các field trong form đăng ký', async ({ page }) => {
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page.locator('id=customer.firstName.errors')).toHaveText(
      'First name is required.',
    );
    await expect(page.locator('id=customer.lastName.errors')).toHaveText('Last name is required.');
    await expect(page.locator('id=customer.address.street.errors')).toHaveText(
      'Address is required.',
    );
    await expect(page.locator('id=customer.address.city.errors')).toHaveText('City is required.');
    await expect(page.locator('id=customer.address.state.errors')).toHaveText('State is required.');
    await expect(page.locator('id=customer.address.zipCode.errors')).toHaveText(
      'Zip Code is required.',
    );
    await expect(page.locator('id=customer.ssn.errors')).toHaveText(
      'Social Security Number is required.',
    );
    await expect(page.locator('id=customer.username.errors')).toHaveText('Username is required.');
    await expect(page.locator('id=customer.password.errors')).toHaveText('Password is required.');
    await expect(page.locator('id=repeatedPassword.errors')).toHaveText(
      'Password confirmation is required.',
    );
  });

  test('TC38 - Bỏ trống tất cả các field username, password, confirm', async ({ page }) => {
    await submitRegisterForm(page, {
      username: '',
      password: '',
      repeatPassword: '',
    });

    await expect(page.locator('id=customer.username.errors')).toHaveText('Username is required.');
    await expect(page.locator('id=customer.password.errors')).toHaveText('Password is required.');
    await expect(page.locator('id=repeatedPassword.errors')).toHaveText(
      'Password confirmation is required.',
    );
  });

  test('TC39 - Giá trị trường confirm không trùng khớp với password', async ({ page }) => {
    await submitRegisterForm(page, {
      repeatPassword: '123',
    });

    await expect(page.locator('id=repeatedPassword.errors')).toHaveText('Passwords did not match.');
    await expect(page.getByText('Your account was created successfully')).toBeHidden();
  });

  test('TC40 - Register thành công', { tag: '@smoke' }, async ({ page }) => {
    const user = await submitRegisterForm(page);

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
      await submitRegisterForm(page, {
        phone: '03648886abcd',
      });

      await expect(page.locator('id=customer.phoneNumber.errors')).toBeVisible();
      await expect(page.getByText('Your account was created successfully')).toBeHidden();
    },
  );

  test('TC42 - Tạo account đã tồn tại trong hệ thống', async ({ page }) => {
    await submitRegisterForm(page, {
      username: 'john',
    });

    await expect(page.locator('id=customer.username.errors')).toHaveText(
      'This username already exists.',
    );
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
      await submitRegisterForm(page, { username: 'u'.repeat(21) });

      await expect(page.getByText('This username already exists.')).toBeHidden();
    },
  );
});
