import fs from 'fs';
import { test, expect, CREDENTIALS_FILE } from '../../src/fixtures';
import { AccountSchema, CustomerSchema } from '../../src/api/schemas';

const JSON_HEADERS = { Accept: 'application/json' };

test.describe('API - Customers', () => {
  test('TC59 - Login đúng username/password trả thông tin khách hàng', async ({
    request,
    apiUser,
  }) => {
    const { username, password } = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf-8')) as {
      username: string;
      password: string;
    };

    const response = await request.get(`services/bank/login/${username}/${password}`, {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(200);
    const customer = CustomerSchema.parse(await response.json());
    expect(String(customer.id)).toBe(apiUser.customerId);
  });

  test('TC60 - Login sai password trả 400', async ({ request }) => {
    const response = await request.get('services/bank/login/nobody_here/wrong', {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toBe('Invalid username and/or password');
  });

  test('TC61 - Lấy thông tin khách hàng theo id', async ({ request, apiUser }) => {
    const response = await request.get(`services/bank/customers/${apiUser.customerId}`, {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(200);
    expect(CustomerSchema.parse(await response.json()).id).toBe(Number(apiUser.customerId));
  });

  test('TC62 - Khách hàng không tồn tại trả 400', async ({ request }) => {
    const response = await request.get('services/bank/customers/999999999', {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toBe('Could not find customer #999999999');
  });

  test('TC63 - Danh sách tài khoản của khách hàng', async ({ request, apiUser }) => {
    const response = await request.get(`services/bank/customers/${apiUser.customerId}/accounts`, {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(200);
    const accounts = AccountSchema.array()
      .min(1)
      .parse(await response.json());
    for (const account of accounts) {
      expect(String(account.customerId)).toBe(apiUser.customerId);
    }
    expect(accounts.map((a) => String(a.id))).toContain(apiUser.defaultAccountId);
  });
});
