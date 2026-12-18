import { test, expect, AUTH_FILE } from '../../src/fixtures';
import { AccountType } from '../../src/pages/OpenAccountPage';

test.use({ storageState: AUTH_FILE });

test.describe('Open New Account', () => {
  test.beforeEach(async ({ openAccountPage }) => {
    await openAccountPage.goto();
  });

  const accountTypes: { id: string; type: AccountType }[] = [
    { id: 'TC05', type: 'CHECKING' },
    { id: 'TC45', type: 'SAVINGS' },
  ];

  for (const { id, type } of accountTypes) {
    test(`${id} - Mở tài khoản ${type} thành công`, async ({ openAccountPage }) => {
      const newAccountId = await openAccountPage.openAccount(type);

      await expect(openAccountPage.openedAccountSuccessTitle).toBeVisible();
      await expect(openAccountPage.newAccountIdLink).toHaveText(/^\d+$/);
      expect(newAccountId).toMatch(/^\d+$/);
    });
  }

  test('TC06 - Tài khoản mới xuất hiện trong dropdown tài khoản nguồn', async ({
    openAccountPage,
  }) => {
    const newAccountId = await openAccountPage.openAccount('SAVINGS');

    await openAccountPage.goto();

    await expect(openAccountPage.fromAccountOption(newAccountId)).toBeAttached();
  });

  test(
    'TC07 - Mở tài khoản từ tài khoản nguồn có số dư bằng 0',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Open New Account vẫn thành công khi tài khoản nguồn không đủ số dư',
      },
    },
    async ({ openAccountPage, accountsApi }) => {
      // Arrange: tạo tài khoản rỗng (UI tạo, API rút sạch tiền về tài khoản gốc)
      const sourceAccountId = await openAccountPage.getSelectedFromAccountId();
      const emptyAccountId = await openAccountPage.openAccount('CHECKING', sourceAccountId);
      const initialBalance = await accountsApi.getBalance(emptyAccountId);
      await accountsApi.transfer(emptyAccountId, sourceAccountId, initialBalance);
      expect(await accountsApi.getBalance(emptyAccountId)).toBe(0);

      test.fail();

      // Act: mở tài khoản mới, lấy tiền từ tài khoản rỗng
      await openAccountPage.goto();
      await openAccountPage.submitOpenAccount('CHECKING', emptyAccountId);

      // Assert: không được trừ tiền tài khoản rỗng, không báo mở thành công
      expect(await accountsApi.getBalance(emptyAccountId)).toBe(0);
      await expect(openAccountPage.openedAccountSuccessTitle).toBeHidden();
    },
  );

  test('TC08 - Tài khoản mới xuất hiện trong bảng Accounts Overview', async ({
    openAccountPage,
    accountsOverviewPage,
  }) => {
    const newAccountId = await openAccountPage.openAccount('SAVINGS');

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.accountLink(newAccountId)).toBeVisible();
  });
});
