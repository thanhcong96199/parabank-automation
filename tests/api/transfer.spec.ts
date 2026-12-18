import { APIResponse } from '@playwright/test';
import { JSON_HEADERS } from '@api/ApiClient';
import { test, expect } from '@fixtures';

test.describe('API - Transfer', () => {
  test(
    'TC71 - Chuyển tiền thành công',
    { tag: '@smoke' },
    async ({ request, accountsApi, apiAccountPair: { fromAccountId, toAccountId } }) => {
      // Dưới tải song song ParaBank có thể trả 400 (giao dịch bị rollback, không chuyển tiền) → gọi lại
      let response!: APIResponse;
      await expect(async () => {
        response = await request.post('services/bank/transfer', {
          params: { fromAccountId, toAccountId, amount: 25 },
          headers: JSON_HEADERS,
        });
        expect(response.status()).toBe(200);
      }).toPass({ intervals: [100, 200, 400], timeout: 10_000 });
      await test.info().attach('transfer-response.txt', {
        body: await response.text(),
        contentType: 'text/plain',
      });

      expect(await response.text()).toBe(
        `Successfully transferred $25 from account #${fromAccountId} to account #${toAccountId}`,
      );
      expect(await accountsApi.getBalance(fromAccountId)).toBe(75);
      expect(await accountsApi.getBalance(toAccountId)).toBe(125);
    },
  );

  test('TC72 - Tài khoản không tồn tại trả 400, không trừ tiền', async ({
    request,
    accountsApi,
    apiAccountPair: { fromAccountId },
  }) => {
    const response = await request.post('services/bank/transfer', {
      params: { fromAccountId, toAccountId: 99999999, amount: 25 },
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toBe(
      `Could not find account number ${fromAccountId} and/or 99999999`,
    );
    expect(await accountsApi.getBalance(fromAccountId)).toBe(100);
  });

  test(
    'TC73 - Thiếu amount trả 400',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Thiếu tham số amount làm server lỗi 500 thay vì 400',
      },
    },
    async ({ request, apiAccountPair: { fromAccountId, toAccountId } }) => {
      test.fail();
      const response = await request.post('services/bank/transfer', {
        params: { fromAccountId, toAccountId },
        headers: JSON_HEADERS,
      });

      expect(response.status()).toBe(400);
    },
  );

  test(
    'TC77 - Chuyển tiền song song từ cùng một tài khoản vẫn trừ đủ tiền',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description:
          'Lost update: 10 lệnh chuyển song song đều trả 200, tài khoản đích nhận đủ nhưng tài khoản nguồn bị trừ thiếu',
      },
    },
    async ({ request, accountsApi, apiAccountPair: { fromAccountId, toAccountId } }) => {
      const transfers = Array.from({ length: 10 }, () =>
        request.post('services/bank/transfer', {
          params: { fromAccountId, toAccountId, amount: 1 },
          headers: JSON_HEADERS,
        }),
      );
      // Một vài lệnh có thể bị từ chối khi chạy đồng thời → chỉ đếm các lệnh thành công
      const succeeded = (await Promise.all(transfers)).filter((response) => response.ok()).length;
      expect(succeeded).toBeGreaterThan(0);
      expect(await accountsApi.getBalance(toAccountId)).toBe(100 + succeeded);

      test.fail();
      expect(await accountsApi.getBalance(fromAccountId)).toBe(100 - succeeded);
    },
  );
});
