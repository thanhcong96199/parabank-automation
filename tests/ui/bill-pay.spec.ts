import { test, expect, AUTH_FILE } from '@fixtures';
import { createPayee, Payee } from '@data/PayeeFactory';

test.use({ storageState: AUTH_FILE });

/** Thứ tự các trường trên form và thông báo khi bỏ trống. */
const REQUIRED_FIELDS: { field: keyof Payee; message: string }[] = [
  { field: 'payeeName', message: 'Payee name is required.' },
  { field: 'address', message: 'Address is required.' },
  { field: 'city', message: 'City is required.' },
  { field: 'state', message: 'State is required.' },
  { field: 'zipCode', message: 'Zip Code is required.' },
  { field: 'phone', message: 'Phone number is required.' },
  { field: 'account', message: 'Account number is required.' },
  { field: 'verifyAccount', message: 'Account number is required.' },
  { field: 'amount', message: 'The amount cannot be empty.' },
];

test.describe('Bill Pay', () => {
  test.describe('Kiểm tra trường bắt buộc', () => {
    test.beforeEach(async ({ billPayPage }) => {
      await billPayPage.goto();
    });

    // TC16: bỏ trống tất cả. TC17 → TC23: lần lượt điền thêm 1 trường từ trên xuống.
    for (let filledCount = 0; filledCount <= 7; filledCount++) {
      const filled = REQUIRED_FIELDS.slice(0, filledCount);
      const empty = REQUIRED_FIELDS.slice(filledCount);

      test(`TC${16 + filledCount} - Bỏ trống ${empty.map((f) => f.field).join(', ')}`, async ({
        billPayPage,
      }) => {
        const payee = createPayee();
        await billPayPage.fillForm(
          Object.fromEntries(filled.map(({ field }) => [field, payee[field]])),
        );
        await billPayPage.sendPaymentButton.click();

        for (const { field, message } of empty) {
          await expect(billPayPage.requiredErrors[field]).toHaveText(message);
        }
        for (const { field } of filled) {
          await expect(billPayPage.requiredErrors[field]).toBeHidden();
        }
        await expect(billPayPage.resultTitle).toBeHidden();
      });
    }

    test('TC24 - Account và Verify Account khác nhau', async ({ billPayPage }) => {
      await billPayPage.fillForm(createPayee({ account: '15231', verifyAccount: '17562' }));
      await billPayPage.sendPaymentButton.click();

      await expect(billPayPage.accountMismatchError).toHaveText(
        'The account numbers do not match.',
      );
      await expect(billPayPage.resultTitle).toBeHidden();
    });
  });

  test.describe('Thanh toán', () => {
    // freshAccountId được khai báo ở hook → tạo tài khoản XONG rồi mới mở trang Bill Pay
    // (fixture chỉ khai báo trong test sẽ chạy SAU beforeEach và chuyển trang đi chỗ khác)
    test.beforeEach(async ({ freshAccountId, billPayPage }) => {
      expect(freshAccountId).toMatch(/^\d+$/);
      await billPayPage.goto();
    });

    test(
      'TC25 - Thanh toán thành công',
      { tag: '@smoke' },
      async ({ billPayPage, freshAccountId }) => {
        const payee = createPayee({ amount: '10' });

        await billPayPage.payBill(payee, freshAccountId);

        await expect(billPayPage.resultTitle).toBeVisible();
        await expect(billPayPage.resultPayeeName).toHaveText(payee.payeeName);
        await expect(billPayPage.resultAmount).toHaveText('$10.00');
        await expect(billPayPage.resultFromAccountId).toHaveText(freshAccountId);
      },
    );

    test('TC28 - Số dư tài khoản nguồn giảm đúng bằng số tiền thanh toán', async ({
      billPayPage,
      freshAccountId,
      accountsApi,
      accountsOverviewPage,
    }) => {
      await billPayPage.payBill(createPayee({ amount: '10' }), freshAccountId);

      expect(await accountsApi.getBalance(freshAccountId)).toBe(90);
      await accountsOverviewPage.goto();
      await expect(accountsOverviewPage.balanceCell(freshAccountId)).toHaveText('$90.00');
    });

    const knownBugs: { id: string; title: string; bug: string; payee: Partial<Payee> }[] = [
      {
        id: 'TC26',
        title: 'Phone sai định dạng',
        bug: 'Phone 13 chữ số vẫn thanh toán thành công',
        payee: { phone: '0364889215222' },
      },
      {
        id: 'TC27',
        title: 'Amount âm',
        bug: 'Amount âm vẫn thanh toán thành công, tài khoản nguồn còn được cộng tiền',
        payee: { amount: '-20' },
      },
      {
        id: 'TC29',
        title: 'Account người nhận không tồn tại',
        bug: 'Account người nhận không tồn tại vẫn thanh toán thành công',
        payee: { account: '17562123' },
      },
    ];

    for (const { id, title, bug, payee } of knownBugs) {
      test(
        `${id} - ${title}`,
        { tag: '@known-bug', annotation: { type: 'bug', description: bug } },
        async ({ billPayPage, freshAccountId, accountsApi }) => {
          const status = await billPayPage.submitPayment(createPayee(payee), freshAccountId);
          expect(status, 'server phải xử lý xong yêu cầu, không phải lỗi do tải song song').toBe(
            200,
          );

          test.fail();

          expect(await accountsApi.getBalance(freshAccountId)).toBe(100);
          await expect(billPayPage.resultTitle).toBeHidden();
        },
      );
    }
  });
});
