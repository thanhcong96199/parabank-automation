import { test, expect, AUTH_FILE } from '../../src/fixtures';

test.use({ storageState: AUTH_FILE });

test.describe('Transfer funds', () => {
  test('TC09 - Chuyển tiền thành công', async ({
    transferFundsPage,
    transferAccounts,
    bankApi,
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
    expect(await bankApi.getBalance(toAccountId)).toBe(150);
    expect(await bankApi.getBalance(fromAccountId)).toBe(50);
  });

  test(
    'TC10 - Chuyển tiền voi amount am',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Nhập số âm vẫn chuyển thành công, tiền chạy ngược chiều',
      },
    },
    async ({ transferFundsPage, transferAccounts, bankApi }) => {
      test.fail();
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      await transferFundsPage.submitTransfer('-20', fromAccountId, toAccountId);

      expect(await bankApi.getBalance(toAccountId)).toBe(100);
      expect(await bankApi.getBalance(fromAccountId)).toBe(100);

      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );

  test('TC11 - Bo trong amount', async ({ transferFundsPage, transferAccounts, bankApi }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await transferFundsPage.submitTransfer('', fromAccountId, toAccountId);

    await expect(transferFundsPage.errorMessage).toBeVisible();
    await expect(transferFundsPage.transferSuccessTitle).toBeHidden();

    expect(await bankApi.getBalance(toAccountId)).toBe(100);
    expect(await bankApi.getBalance(fromAccountId)).toBe(100);
  });

  test('TC12 - Chuyển tiền với amount là chữ', async ({
    transferFundsPage,
    transferAccounts,
    bankApi,
  }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await transferFundsPage.submitTransfer('12cd', fromAccountId, toAccountId);

    await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
    await expect(transferFundsPage.errorMessage).toBeVisible();
    expect(await bankApi.getBalance(toAccountId)).toBe(100);
    expect(await bankApi.getBalance(fromAccountId)).toBe(100);
  });

  test(
    'TC13 - Chuyển tiền với fromAccount, toAccount trùng nhau',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Chọn hai tài khoản trùng nhau vẫn chuyển thành công',
      },
    },
    async ({ transferFundsPage, transferAccounts, bankApi }) => {
      await transferFundsPage.goto();
      const { fromAccountId } = transferAccounts;

      test.fail();
      await transferFundsPage.submitTransfer('20', fromAccountId, fromAccountId);

      expect(await bankApi.getBalance(fromAccountId)).toBe(100);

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
    async ({ transferFundsPage, transferAccounts, bankApi }) => {
      await transferFundsPage.goto();
      const { fromAccountId, toAccountId } = transferAccounts;

      test.fail();
      await transferFundsPage.submitTransfer('150', fromAccountId, toAccountId);

      expect(await bankApi.getBalance(fromAccountId)).toBe(100);
      expect(await bankApi.getBalance(toAccountId)).toBe(100);

      await expect(transferFundsPage.transferSuccessTitle).toBeHidden();
      await expect(transferFundsPage.errorMessage).toBeVisible();
    },
  );

  test('TC15 - Số dư ở bảng Accounts Overview', async ({
    transferFundsPage,
    transferAccounts,
    bankApi,
    accountsOverviewPage,
  }) => {
    await transferFundsPage.goto();
    const { fromAccountId, toAccountId } = transferAccounts;

    await transferFundsPage.transfer('50', fromAccountId, toAccountId);

    expect(await bankApi.getBalance(fromAccountId)).toBe(50);
    expect(await bankApi.getBalance(toAccountId)).toBe(150);

    await expect(transferFundsPage.transferSuccessTitle).toBeVisible();

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.accountLink(fromAccountId)).toBeVisible();
    await expect(accountsOverviewPage.accountLink(toAccountId)).toBeVisible();

    await expect(accountsOverviewPage.availableAmountCell(fromAccountId)).toHaveText('$50.00');
  });
});
