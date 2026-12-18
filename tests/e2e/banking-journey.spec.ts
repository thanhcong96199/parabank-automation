import { test, expect, AUTH_FILE } from '@fixtures';
import { ACCOUNT_TYPE } from '@api/schemas';
import { createPayee } from '@data/PayeeFactory';

/**
 * Test lai UI + API:
 *  - TC78: chuẩn bị bằng API (nhanh, ổn định) → kiểm tra trên UI
 *  - TC79: thao tác trên UI như người dùng thật → kiểm tra kết quả bằng API (chính xác tới từng đồng)
 */
test.describe('Hybrid - Tạo dữ liệu bằng API, kiểm tra trên UI', () => {
  test.use({ storageState: AUTH_FILE });

  test('TC78 - Tài khoản tạo bằng API hiện trên Accounts Overview và Transfer Funds', async ({
    apiUser,
    accountsApi,
    accountsOverviewPage,
    transferFundsPage,
  }) => {
    const account = await accountsApi.createAccount(
      apiUser.customerId,
      ACCOUNT_TYPE.SAVINGS,
      apiUser.defaultAccountId,
    );
    const accountId = String(account.id);

    await accountsOverviewPage.goto();
    await expect(accountsOverviewPage.accountLink(accountId)).toBeVisible();
    await expect(accountsOverviewPage.balanceCell(accountId)).toHaveText('$100.00');

    await transferFundsPage.goto();
    await expect(transferFundsPage.fromAccountOption(accountId)).toBeAttached();
    await expect(transferFundsPage.toAccountOption(accountId)).toBeAttached();
  });
});

test.describe('E2E - Hành trình khách hàng mới', () => {
  test('TC79 - Mở tài khoản, chuyển tiền, thanh toán hóa đơn, tra cứu giao dịch', async ({
    newCustomer,
    openAccountPage,
    transferFundsPage,
    billPayPage,
    findTransactionsPage,
    accountsOverviewPage,
    accountsApi,
  }) => {
    const mainAccountId = newCustomer.accountId; // tài khoản mặc định, 515.50
    let savingsAccountId = '';
    const payee = createPayee({ amount: '20' });

    await test.step('Mở tài khoản SAVINGS trên UI', async () => {
      await openAccountPage.goto();
      savingsAccountId = await openAccountPage.openAccount('SAVINGS', mainAccountId);

      expect(await accountsApi.getBalance(savingsAccountId)).toBe(100);
      expect(await accountsApi.getBalance(mainAccountId)).toBe(415.5);
    });

    await test.step('Chuyển 50 từ tài khoản chính sang tài khoản mới', async () => {
      await transferFundsPage.goto();
      await transferFundsPage.transfer('50', mainAccountId, savingsAccountId);

      await expect(transferFundsPage.transferSuccessTitle).toBeVisible();
      expect(await accountsApi.getBalance(mainAccountId)).toBe(365.5);
      expect(await accountsApi.getBalance(savingsAccountId)).toBe(150);
    });

    await test.step('Thanh toán hóa đơn 20 từ tài khoản mới', async () => {
      await billPayPage.goto();
      await billPayPage.payBill(payee, savingsAccountId);

      await expect(billPayPage.resultTitle).toBeVisible();
      expect(await accountsApi.getBalance(savingsAccountId)).toBe(130);
    });

    await test.step('Tra cứu giao dịch hóa đơn trên Find Transactions', async () => {
      const transactions = await accountsApi.getTransactions(savingsAccountId);
      expect(transactions.map((t) => t.description)).toEqual(
        expect.arrayContaining([`Bill Payment to ${payee.payeeName}`]),
      );

      await findTransactionsPage.goto();
      await findTransactionsPage.selectAccount(savingsAccountId);
      await findTransactionsPage.findByAmount('20');

      await expect(findTransactionsPage.resultRows).toHaveCount(1);
      await expect(
        findTransactionsPage.resultRow(`Bill Payment to ${payee.payeeName}`),
      ).toContainText('$20.00');
    });

    await test.step('Đính kèm số dư và lịch sử giao dịch vào báo cáo', async () => {
      const snapshot = {
        mainAccount: await accountsApi.getAccount(mainAccountId),
        savingsAccount: await accountsApi.getAccount(savingsAccountId),
        savingsTransactions: await accountsApi.getTransactions(savingsAccountId),
      };
      await test.info().attach('accounts-after-journey.json', {
        body: JSON.stringify(snapshot, null, 2),
        contentType: 'application/json',
      });
    });

    await test.step('Accounts Overview hiển thị đúng số dư cuối cùng', async () => {
      await accountsOverviewPage.goto();
      await expect(accountsOverviewPage.balanceCell(mainAccountId)).toHaveText('$365.50');
      await expect(accountsOverviewPage.balanceCell(savingsAccountId)).toHaveText('$130.00');
    });
  });
});
