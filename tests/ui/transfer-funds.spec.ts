import { test, expect, AUTH_FILE } from '@fixtures';

test.use({ storageState: AUTH_FILE });

test.describe('Transfer funds', () => {
  test('TC09 - Chuyển tiền thành công', async ({
    transferFundsPage,
    transferAccounts,
    accountsApi,
  }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await expect(transferFundsPage.fromAccountOption(fromAccountId)).toBeAttached();
    await expect(transferFundsPage.fromAccountOption(toAccountId)).toBeAttached();
    await expect(transferFundsPage.toAccountOption(fromAccountId)).toBeAttached();
    await expect(transferFundsPage.toAccountOption(toAccountId)).toBeAttached();

    await transferFundsPage.transfer('50', fromAccountId, toAccountId);

    await expect(transferFundsPage.transferSuccessTitle).toBeVisible();
    await expect(transferFundsPage.amountResult).toHaveText('$50.00');
    await expect(transferFundsPage.fromAccountIdResult).toContainText(fromAccountId);
    await expect(transferFundsPage.toAccountIdResult).toContainText(toAccountId);
    expect(await accountsApi.getBalance(toAccountId)).toBe(150);
    expect(await accountsApi.getBalance(fromAccountId)).toBe(50);
  });

  test(
    'TC10 - Chuyển tiền với amount âm',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Nhập số âm vẫn chuyển thành công, tiền chạy ngược chiều',
      },
    },
    async ({ transferFundsPage, transferAccounts, accountsApi }) => {
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      const status = await transferFundsPage.submitTransfer('-20', fromAccountId, toAccountId);

      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      expect(await accountsApi.getBalance(toAccountId)).toBe(100);
      expect(await accountsApi.getBalance(fromAccountId)).toBe(100);

      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );

  test('TC11 - Chuyển tiền với amount để trống', async ({
    transferFundsPage,
    transferAccounts,
    accountsApi,
  }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await transferFundsPage.submitTransfer('', fromAccountId, toAccountId);

    await expect(transferFundsPage.errorMessage).toBeVisible();
    await expect(transferFundsPage.transferSuccessTitle).toBeHidden();

    expect(await accountsApi.getBalance(toAccountId)).toBe(100);
    expect(await accountsApi.getBalance(fromAccountId)).toBe(100);
  });

  for (const amount of ['abcd', '12cd']) {
    test(`TC12 - Chuyển tiền với amount là chữ (${amount})`, async ({
      transferFundsPage,
      transferAccounts,
      accountsApi,
    }) => {
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      await transferFundsPage.submitTransfer(amount, fromAccountId, toAccountId);

      await expect(transferFundsPage.errorMessage).toBeVisible();
      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      expect(await accountsApi.getBalance(toAccountId)).toBe(100);
      expect(await accountsApi.getBalance(fromAccountId)).toBe(100);
    });
  }

  test(
    'TC13 - Chuyển tiền với fromAccount, toAccount trùng nhau',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Chọn hai tài khoản trùng nhau vẫn chuyển thành công',
      },
    },
    async ({ transferFundsPage, transferAccounts, accountsApi }) => {
      await transferFundsPage.goto();
      const { fromAccountId } = transferAccounts;

      const status = await transferFundsPage.submitTransfer('20', fromAccountId, fromAccountId);

      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      expect(await accountsApi.getBalance(fromAccountId)).toBe(100);

      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );

  test(
    'TC14 - Chuyển tiền quá số dư',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Chuyển tiền quá số dư nhưng vẫn cho chuyển thành công',
      },
    },
    async ({ transferFundsPage, transferAccounts, accountsApi }) => {
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      const status = await transferFundsPage.submitTransfer('150', fromAccountId, toAccountId);

      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      expect(await accountsApi.getBalance(fromAccountId)).toBe(100);
      expect(await accountsApi.getBalance(toAccountId)).toBe(100);

      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );

  test('TC15 - Số dư ở bảng Accounts Overview', async ({
    transferFundsPage,
    transferAccounts,
    accountsApi,
    accountsOverviewPage,
  }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await transferFundsPage.transfer('50', fromAccountId, toAccountId);

    expect(await accountsApi.getBalance(fromAccountId)).toBe(50);
    expect(await accountsApi.getBalance(toAccountId)).toBe(150);

    await expect(transferFundsPage.transferSuccessTitle).toBeVisible();

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.accountLink(fromAccountId)).toBeVisible();
    await expect(accountsOverviewPage.accountLink(toAccountId)).toBeVisible();

    await expect(accountsOverviewPage.availableAmountCell(fromAccountId)).toHaveText('$50.00');
    await expect(accountsOverviewPage.availableAmountCell(toAccountId)).toHaveText('$150.00');
  });

  test(
    'TC47 - Amount bằng 0',
    {
      tag: '@known-bug',
      annotation: { type: 'bug', description: 'Chuyển 0 vẫn báo Transfer Complete! $0.00' },
    },
    async ({ transferFundsPage, transferAccounts }) => {
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      const status = await transferFundsPage.submitTransfer('0', fromAccountId, toAccountId);

      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      await expect(transferFundsPage.errorMessage).toBeVisible();
      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
    },
  );
});

/**
 * TC46 dùng user RIÊNG: sau khi chuyển 10.555, mọi trang liệt kê tài khoản của user đó lỗi
 * "ArithmeticException: Rounding necessary". Nếu dùng user chung, mọi test khác sẽ hỏng theo.
 */
test.describe('Transfer funds - user riêng', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'TC46 - Amount có 3 chữ số thập phân',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description:
          'Chuyển 10.555 vẫn thành công; sau đó API đọc tài khoản trả 500 và các trang tài khoản báo lỗi',
      },
    },
    async ({ newCustomer, transferFundsPage, accountsApi }) => {
      const { id } = await accountsApi.createAccount(
        newCustomer.customerId,
        0,
        newCustomer.accountId,
      );
      const toAccountId = String(id);

      await transferFundsPage.goto();
      const status = await transferFundsPage.submitTransfer(
        '10.555',
        newCustomer.accountId,
        toAccountId,
      );
      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(415.5);
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );
});
