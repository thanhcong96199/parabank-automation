import { test, expect } from '@fixtures';

/**
 * ParaBank xét duyệt khoản vay theo TỔNG tiền của khách hàng. User dùng chung (storageState)
 * bị các test khác rút âm khi tạo tài khoản → mỗi test ở đây đăng ký user riêng (newCustomer),
 * tài khoản mặc định luôn có 515.50.
 */
const INITIAL_BALANCE = 515.5;

test.describe('Request Loan', () => {
  test.beforeEach(async ({ newCustomer, requestLoanPage }) => {
    expect(newCustomer.accountId).toMatch(/^\d+$/);
    await requestLoanPage.goto();
  });

  test('TC30 - Bỏ trống Loan Amount', async ({ requestLoanPage, newCustomer, accountsApi }) => {
    await requestLoanPage.submitLoan('', '20');

    await expect(requestLoanPage.errorTitle).toBeVisible();
    await expect(requestLoanPage.resultTitle).toBeHidden();
    expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE);
  });

  test('TC31 - Bỏ trống Down Payment', async ({ requestLoanPage, newCustomer, accountsApi }) => {
    await requestLoanPage.submitLoan('200', '');

    await expect(requestLoanPage.errorTitle).toBeVisible();
    await expect(requestLoanPage.resultTitle).toBeHidden();
    expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE);
  });

  test(
    'TC32 - Down Payment âm',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description: 'Down payment âm vẫn được duyệt, tài khoản nguồn còn được cộng tiền',
      },
    },
    async ({ requestLoanPage, newCustomer, accountsApi }) => {
      const status = await requestLoanPage.submitLoan('200', '-20');
      expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(200);

      test.fail();

      expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE);
      await expect(requestLoanPage.loanStatus).toHaveText('Denied');
    },
  );

  test('TC33 - Down Payment lớn hơn số dư tài khoản nguồn', async ({
    requestLoanPage,
    newCustomer,
    accountsApi,
  }) => {
    await requestLoanPage.submitLoan('1000', '2000');

    await expect(requestLoanPage.loanStatus).toHaveText('Denied');
    await expect(requestLoanPage.deniedMessage).toHaveText(
      'You do not have sufficient funds for the given down payment.',
    );
    expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE);
  });

  test(
    'TC34 - Vay thành công',
    { tag: '@smoke' },
    async ({ requestLoanPage, newCustomer, accountsApi }) => {
      await requestLoanPage.submitLoan('1000', '100');

      await expect(requestLoanPage.loanStatus).toHaveText('Approved');
      await expect(requestLoanPage.approvedMessage).toBeVisible();
      await expect(requestLoanPage.newAccountIdLink).toHaveText(/^\d+$/);

      const loanAccountId = (await requestLoanPage.newAccountIdLink.textContent())!.trim();
      expect(await accountsApi.getBalance(loanAccountId)).toBe(1000);
      expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE - 100);
    },
  );

  test('TC48 - Khoản vay quá lớn so với tổng tiền hiện có', async ({
    requestLoanPage,
    newCustomer,
    accountsApi,
  }) => {
    await requestLoanPage.submitLoan('100000', '10');

    await expect(requestLoanPage.loanStatus).toHaveText('Denied');
    await expect(requestLoanPage.deniedMessage).toHaveText(
      'We cannot grant a loan in that amount with your available funds.',
    );
    expect(await accountsApi.getBalance(newCustomer.accountId)).toBe(INITIAL_BALANCE);
  });
});
