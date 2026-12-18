import { test, expect, AUTH_FILE } from '../../src/fixtures';
import { Locator } from '@playwright/test';
import { Transaction } from '../../src/api/schemas';
import { FindTransactionsPage } from '../../src/pages/FindTransactionsPage';
import { toParabankDate } from '../../src/utils/date';

test.use({ storageState: AUTH_FILE });

/** Số tiền "lạ" để tìm theo amount chỉ ra đúng giao dịch của test này. */
const TRANSFER_AMOUNT = 37;

/**
 * Tài khoản nguồn mới có đúng 2 giao dịch trong ngày:
 *   - "Funds Transfer Received" 100 (lúc tạo tài khoản)
 *   - "Funds Transfer Sent" 37 (chuyển đi bằng API)
 */
test.describe('Find Transactions', () => {
  let sentTransaction: Transaction;

  test.beforeEach(async ({ transferAccounts, accountsApi, findTransactionsPage }) => {
    const { fromAccountId, toAccountId } = transferAccounts;
    await accountsApi.transfer(fromAccountId, toAccountId, TRANSFER_AMOUNT);
    const transactions = await accountsApi.getTransactions(fromAccountId);
    sentTransaction = transactions.find((t) => t.description === 'Funds Transfer Sent')!;
    expect(sentTransaction.amount).toBe(TRANSFER_AMOUNT);

    await findTransactionsPage.goto();
    await findTransactionsPage.selectAccount(fromAccountId);
  });

  test('TC49 - Tìm theo số tiền', async ({ findTransactionsPage }) => {
    await findTransactionsPage.findByAmount(String(TRANSFER_AMOUNT));

    await expect(findTransactionsPage.resultsTitle).toBeVisible();
    await expect(findTransactionsPage.resultRows).toHaveCount(1);
    await expect(findTransactionsPage.resultRow('Funds Transfer Sent')).toContainText('$37.00');
  });

  test('TC50 - Tìm theo mã giao dịch', async ({ findTransactionsPage }) => {
    await findTransactionsPage.findByTransactionId(String(sentTransaction.id));

    await expect(findTransactionsPage.resultRows).toHaveCount(1);
    await expect(findTransactionsPage.resultRow('Funds Transfer Sent')).toBeVisible();
  });

  test('TC51 - Tìm theo ngày', async ({ findTransactionsPage }) => {
    await findTransactionsPage.findByDate(toParabankDate(sentTransaction.date));

    await expect(findTransactionsPage.resultRows).toHaveCount(2);
    await expect(findTransactionsPage.resultRow('Funds Transfer Received')).toBeVisible();
    await expect(findTransactionsPage.resultRow('Funds Transfer Sent')).toBeVisible();
  });

  test('TC52 - Tìm theo khoảng ngày', async ({ findTransactionsPage }) => {
    const date = toParabankDate(sentTransaction.date);
    await findTransactionsPage.findByDateRange(date, date);

    await expect(findTransactionsPage.resultRows).toHaveCount(2);
  });

  test('TC53 - Không có giao dịch khớp', async ({ findTransactionsPage }) => {
    await findTransactionsPage.findByAmount('777');

    // Chờ bảng kết quả hiện ra trước, nếu không toHaveCount(0) có thể đúng "ăn may"
    await expect(findTransactionsPage.resultsTitle).toBeVisible();
    await expect(findTransactionsPage.resultRows).toHaveCount(0);
  });

  test.describe('Nhập sai định dạng', () => {
    const invalidInputs: {
      id: string;
      field: string;
      value: string;
      message: string;
      search: (page: FindTransactionsPage, value: string) => Promise<void>;
      error: (page: FindTransactionsPage) => Locator;
    }[] = [
      {
        id: 'TC54',
        field: 'mã giao dịch',
        value: 'abc',
        message: 'Invalid transaction ID',
        search: (page, value) => page.findByTransactionId(value),
        error: (page) => page.transactionIdError,
      },
      {
        id: 'TC55',
        field: 'ngày',
        value: '2026/12/18',
        message: 'Invalid date format',
        search: (page, value) => page.findByDate(value),
        error: (page) => page.dateError,
      },
      {
        id: 'TC56',
        field: 'số tiền',
        value: 'abc',
        message: 'Invalid amount',
        search: (page, value) => page.findByAmount(value),
        error: (page) => page.amountError,
      },
    ];

    for (const { id, field, value, message, search, error } of invalidInputs) {
      test(`${id} - Nhập ${field} sai định dạng`, async ({ findTransactionsPage }) => {
        await search(findTransactionsPage, value);

        await expect(error(findTransactionsPage)).toHaveText(message);
        await expect(findTransactionsPage.resultsTitle).toBeHidden();
      });
    }
  });
});
