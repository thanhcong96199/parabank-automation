import { AUTH_FILE, expect, test } from '@fixtures';

/*
 * Trang Account Details / Account Activity (activity.htm?id=...).
 * Dữ liệu chuẩn bị bằng API: tài khoản mới (100 mỗi tài khoản) và 1 lệnh chuyển 25.
 */
const AMOUNT = 25;

test.use({ storageState: AUTH_FILE });

test.describe('Account Activity', () => {
  test('TC91 - Click số tài khoản ở Overview mở trang chi tiết đúng tài khoản', async ({
    freshAccountId,
    accountsOverviewPage,
    accountActivityPage,
  }) => {
    await accountsOverviewPage.goto();

    await accountsOverviewPage.accountLink(freshAccountId).click();

    await expect(accountActivityPage.accountDetailsHeading).toBeVisible();
    await expect(accountActivityPage.accountId).toHaveText(freshAccountId);
    await expect(accountActivityPage.accountType).toHaveText('CHECKING');
    await expect(accountActivityPage.balance).toHaveText('$100.00');
    await expect(accountActivityPage.availableBalance).toHaveText('$100.00');
  });

  test.describe('Sau một lệnh chuyển tiền', () => {
    test.beforeEach(async ({ apiAccountPair, accountsApi, accountActivityPage }) => {
      const { fromAccountId, toAccountId } = apiAccountPair;
      await accountsApi.transfer(fromAccountId, toAccountId, AMOUNT);
      await accountActivityPage.gotoAccount(fromAccountId);
    });

    test('TC92 - Giao dịch chuyển đi hiện ở cột Debit và số dư giảm tương ứng', async ({
      accountActivityPage,
    }) => {
      await expect(accountActivityPage.balance).toHaveText('$75.00');
      await expect(accountActivityPage.transactionRow('Funds Transfer Sent')).toHaveCount(1);
      await expect(
        accountActivityPage.transactionRow('Funds Transfer Sent').locator('td').nth(2),
      ).toHaveText(`$${AMOUNT}.00`);
    });

    test('TC93 - Lọc theo loại Debit/Credit chỉ hiện đúng loại giao dịch', async ({
      accountActivityPage,
    }) => {
      // Chưa lọc: có cả giao dịch tiền vào (nạp 100 lúc mở) và tiền ra (chuyển 25)
      await expect(accountActivityPage.debitRows()).not.toHaveCount(0);
      await expect(accountActivityPage.creditRows()).not.toHaveCount(0);

      await accountActivityPage.filter('All', 'Debit');
      await expect(accountActivityPage.transactionRow('Funds Transfer Sent')).toBeVisible();
      await expect(accountActivityPage.creditRows()).toHaveCount(0);

      await accountActivityPage.filter('All', 'Credit');
      await expect(accountActivityPage.creditRows()).not.toHaveCount(0);
      await expect(accountActivityPage.debitRows()).toHaveCount(0);
    });
  });
});
