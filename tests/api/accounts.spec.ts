import { APIResponse } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import { ACCOUNT_TYPE, AccountSchema } from '../../src/api/schemas';

const JSON_HEADERS = { Accept: 'application/json' };

test.describe('API - Accounts', () => {
  test('TC64 - Lấy thông tin một tài khoản', async ({ request, apiUser }) => {
    const response = await request.get(`services/bank/accounts/${apiUser.defaultAccountId}`, {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const account = AccountSchema.parse(await response.json());
    expect(String(account.id)).toBe(apiUser.defaultAccountId);
  });

  test('TC65 - Tài khoản không tồn tại trả 400', async ({ request }) => {
    const response = await request.get('services/bank/accounts/99999999', {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toBe('Could not find account #99999999');
  });

  test('TC66 - Số tài khoản không phải số trả 404', async ({ request }) => {
    const response = await request.get('services/bank/accounts/abc', { headers: JSON_HEADERS });

    expect(response.status()).toBe(404);
  });

  test('TC67 - Không gửi header Accept thì nhận XML', async ({ request, apiUser }) => {
    const response = await request.get(`services/bank/accounts/${apiUser.defaultAccountId}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/xml');
    expect(await response.text()).toContain(`<id>${apiUser.defaultAccountId}</id>`);
  });

  for (const type of ['CHECKING', 'SAVINGS'] as const) {
    test(`TC68 - Tạo tài khoản ${type} và trừ 100 từ tài khoản nguồn`, async ({
      request,
      apiUser,
      accountsApi,
    }) => {
      const sourceBefore = await accountsApi.getBalance(apiUser.defaultAccountId);

      // ParaBank trả 400 khi nhiều request tạo tài khoản chạy đồng thời (lỗi đã biết, không tạo
      // tài khoản nào) → gọi lại tới khi được 200 thay vì để test chập chờn
      let response!: APIResponse;
      await expect(async () => {
        response = await request.post('services/bank/createAccount', {
          params: {
            customerId: apiUser.customerId,
            newAccountType: ACCOUNT_TYPE[type],
            fromAccountId: apiUser.defaultAccountId,
          },
          headers: JSON_HEADERS,
        });
        expect(response.status()).toBe(200);
      }).toPass({ intervals: [100, 200, 400], timeout: 10_000 });

      const account = AccountSchema.parse(await response.json());
      expect(account.type).toBe(type);
      expect(String(account.customerId)).toBe(apiUser.customerId);
      expect(await accountsApi.getBalance(String(account.id))).toBe(100);
      // Tài khoản nguồn dùng chung, test khác cũng rút tiền song song → chỉ chắc chắn đã giảm ít nhất 100
      expect(await accountsApi.getBalance(apiUser.defaultAccountId)).toBeLessThanOrEqual(
        sourceBefore - 100,
      );
    });
  }

  test(
    'TC69 - Response của createAccount trả đúng số dư mới',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'createAccount trả balance 0 trong khi số dư thật của tài khoản mới là 100',
      },
    },
    async ({ accountsApi, apiUser }) => {
      const account = await accountsApi.createAccount(
        apiUser.customerId,
        ACCOUNT_TYPE.CHECKING,
        apiUser.defaultAccountId,
      );
      expect(await accountsApi.getBalance(String(account.id))).toBe(100);

      test.fail();
      expect(account.balance).toBe(100);
    },
  );

  test(
    'TC70 - Loại tài khoản không hợp lệ trả 400',
    {
      tag: '@known-bug',
      annotation: { type: 'bug', description: 'newAccountType=9 làm server lỗi 500 thay vì 400' },
    },
    async ({ request, apiUser }) => {
      test.fail();
      const response = await request.post('services/bank/createAccount', {
        params: {
          customerId: apiUser.customerId,
          newAccountType: 9,
          fromAccountId: apiUser.defaultAccountId,
        },
        headers: JSON_HEADERS,
      });

      expect(response.status()).toBe(400);
    },
  );
});
