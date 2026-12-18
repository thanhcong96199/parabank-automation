import { expect, test } from '@fixtures';
import { LookupInfo } from '@pages/CustomerLookupPage';

test.describe('Customer Lookup (Forgot login info?)', () => {
  test.beforeEach(async ({ customerLookupPage }) => {
    await customerLookupPage.goto();
  });

  test('TC86 - Tra cứu đúng thông tin thì hiện lại username/password và đăng nhập luôn', async ({
    customerLookupPage,
    accountsOverviewPage,
    testUser,
  }) => {
    await customerLookupPage.lookup({
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      address: testUser.address,
      city: testUser.city,
      state: testUser.state,
      zipCode: testUser.zipCode,
      ssn: testUser.ssn,
    });

    await expect(customerLookupPage.resultPanel).toContainText(
      'Your login information was located successfully. You are now logged in.',
    );
    await expect(customerLookupPage.resultPanel).toContainText(`Username: ${testUser.username}`);
    await expect(customerLookupPage.resultPanel).toContainText(`Password: ${testUser.password}`);
    await expect(accountsOverviewPage.logoutLink).toBeVisible();
  });

  test('TC87 - Để trống toàn bộ thì báo lỗi bắt buộc ở từng trường', async ({
    customerLookupPage,
  }) => {
    await customerLookupPage.lookup({});

    const expected: Record<keyof LookupInfo, string> = {
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
      address: 'Address is required.',
      city: 'City is required.',
      state: 'State is required.',
      zipCode: 'Zip Code is required.',
      ssn: 'Social Security Number is required.',
    };
    for (const [field, message] of Object.entries(expected) as [keyof LookupInfo, string][]) {
      await expect(customerLookupPage.requiredErrors[field]).toHaveText(message);
    }
  });

  test('TC88 - Thông tin không khớp khách hàng nào thì báo không tìm thấy', async ({
    customerLookupPage,
  }) => {
    await customerLookupPage.lookup({
      firstName: 'No',
      lastName: 'Body',
      address: '1 Nowhere St',
      city: 'Nowhere',
      state: 'NA',
      zipCode: '00000',
      ssn: `000${Date.now()}`.slice(-9),
    });

    await expect(customerLookupPage.errorTitle).toBeVisible();
    await expect(customerLookupPage.errorMessage).toHaveText(
      'The customer information provided could not be found.',
    );
  });
});
