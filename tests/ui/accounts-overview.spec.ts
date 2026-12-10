import { expect, test } from '../../src/fixtures';

test.describe('Accounts Overview', () => {
  test(
    'TC44 - Menu Account Services hiển thị đủ các link sau khi đăng nhập',
    { tag: '@smoke' },
    async ({ loggedInPage }) => {
      await expect(loggedInPage.menuLinks).toHaveText([
        'Open New Account',
        'Accounts Overview',
        'Transfer Funds',
        'Bill Pay',
        'Find Transactions',
        'Update Contact Info',
        'Request Loan',
        'Log Out',
      ]);
    },
  );
});
