import { AUTH_FILE, expect, test } from '@fixtures';

/*
 * Trang Accounts Overview tải danh sách tài khoản bằng AJAX:
 *   GET services_proxy/bank/customers/{id}/accounts
 * Dùng page.route để chặn request đó và giả lập các tình huống khó tạo trên server thật
 * (server lỗi 500, mất mạng, dữ liệu đặc biệt như số dư âm).
 * Route phải được đăng ký TRƯỚC khi mở trang, nên ở đây dùng `page` + storageState
 * thay cho fixture loggedInPage (fixture đó đã goto sẵn).
 */
const ACCOUNTS_API = '**/services_proxy/bank/customers/*/accounts';

test.use({ storageState: AUTH_FILE });

test.describe('Accounts Overview - giả lập phản hồi API (page.route)', () => {
  test('TC80 - API danh sách tài khoản trả 500 thì hiển thị trang lỗi', async ({
    page,
    accountsOverviewPage,
  }) => {
    await page.route(ACCOUNTS_API, (route) =>
      route.fulfill({ status: 500, contentType: 'text/plain', body: 'Internal Server Error' }),
    );

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.errorTitle).toBeVisible();
    await expect(accountsOverviewPage.errorMessage).toHaveText(
      'An internal error has occurred and has been logged.',
    );
    await expect(accountsOverviewPage.accountsOverviewHeading).toBeHidden();
  });

  test('TC81 - Mất kết nối mạng khi tải tài khoản thì hiển thị trang lỗi', async ({
    page,
    accountsOverviewPage,
  }) => {
    await page.route(ACCOUNTS_API, (route) => route.abort('internetdisconnected'));

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.errorTitle).toBeVisible();
    await expect(accountsOverviewPage.accountsOverviewHeading).toBeHidden();
  });

  test('TC82 - Tài khoản số dư âm: Available Amount là $0.00 và Total cộng cả số âm', async ({
    page,
    accountsOverviewPage,
  }) => {
    // Dữ liệu giả: khó tạo một tài khoản âm trên server thật một cách ổn định
    await page.route(ACCOUNTS_API, (route) =>
      route.fulfill({
        json: [
          { id: 11111, customerId: 1, type: 'CHECKING', balance: -50.25 },
          { id: 22222, customerId: 1, type: 'SAVINGS', balance: 1000 },
        ],
      }),
    );

    await accountsOverviewPage.goto();

    await expect(accountsOverviewPage.balanceCell('11111')).toHaveText('-$50.25');
    await expect(accountsOverviewPage.availableAmountCell('11111')).toHaveText('$0.00');
    await expect(accountsOverviewPage.balanceCell('22222')).toHaveText('$1000.00');
    await expect(accountsOverviewPage.availableAmountCell('22222')).toHaveText('$1000.00');
    await expect(accountsOverviewPage.totalBalanceCell).toHaveText('$949.75');
  });
});
