import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { User } from '../data/UserFactory';
import { OpenAccountPage } from '../pages/OpenAccountPage';
import { BankApi } from '../api/BankApi';
import { TransferFundsPage } from '../pages/TransferFundsPage';
import { BillPayPage } from '../pages/BillPayPage';
import { RequestLoanPage } from '../pages/RequestLoanPage';
import { FindTransactionsPage } from '../pages/FindTransactionsPage';
import { UpdateProfilePage } from '../pages/UpdateProfilePage';

export const AUTH_FILE = 'playwright/.auth/user.json';

type TransferAccounts = {
  fromAccountId: string;
  toAccountId: string;
};

/** User vừa đăng ký, đang đăng nhập trên `page` của test, kèm id khách hàng và tài khoản mặc định. */
export type NewCustomer = User & {
  customerId: string;
  accountId: string;
};

type Pages = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountsOverviewPage: AccountsOverviewPage;
  testUser: User;
  loggedInPage: AccountsOverviewPage;
  openAccountPage: OpenAccountPage;
  bankApi: BankApi;
  transferFundsPage: TransferFundsPage;
  transferAccounts: TransferAccounts;
  billPayPage: BillPayPage;
  requestLoanPage: RequestLoanPage;
  findTransactionsPage: FindTransactionsPage;
  updateProfilePage: UpdateProfilePage;
  freshAccountId: string;
  newCustomer: NewCustomer;
};

const newAccountType = {
  CHECKING: 0,
  SAVINGS: 1,
};

/**
 * Tạo một tài khoản CHECKING mới (số dư 100) cho user đang đăng nhập, lấy tiền từ tài khoản
 * mặc định của user đó. Mỗi test có tài khoản riêng → không ảnh hưởng số dư của test khác.
 */
async function openFreshAccounts(
  bankApi: BankApi,
  openAccountPage: OpenAccountPage,
  count: number,
): Promise<string[]> {
  await openAccountPage.goto();
  const sourceId = await openAccountPage.getSelectedFromAccountId();
  const { customerId } = await bankApi.getAccount(sourceId);
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const { id } = await bankApi.createAccount(customerId, newAccountType.CHECKING, sourceId);
    ids.push(String(id));
  }
  return ids;
}

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  accountsOverviewPage: async ({ page }, use) => {
    await use(new AccountsOverviewPage(page));
  },
  testUser: async ({ browser }, use) => {
    const context = await browser.newContext();
    try {
      const page = await context.newPage();

      const registerPage = new RegisterPage(page);
      await registerPage.goto();
      const userData = await registerPage.register();

      await expect(registerPage.successMessage).toBeVisible();

      await use(userData);
    } finally {
      await context.close();
    }
  },
  loggedInPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_FILE,
    });
    try {
      const page = await context.newPage();

      await page.goto('overview.htm');

      const accountsOverviewPage = new AccountsOverviewPage(page);
      await expect(accountsOverviewPage.accountsOverviewHeading).toBeVisible();

      await use(accountsOverviewPage);
    } finally {
      await context.close();
    }
  },
  openAccountPage: async ({ page }, use) => {
    await use(new OpenAccountPage(page));
  },
  bankApi: async ({ request }, use) => {
    await use(new BankApi(request));
  },
  transferFundsPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },
  transferAccounts: async ({ bankApi, openAccountPage }, use) => {
    const [fromAccountId, toAccountId] = await openFreshAccounts(bankApi, openAccountPage, 2);
    await use({ fromAccountId, toAccountId });
  },
  freshAccountId: async ({ bankApi, openAccountPage }, use) => {
    const [accountId] = await openFreshAccounts(bankApi, openAccountPage, 1);
    await use(accountId);
  },
  newCustomer: async ({ page, bankApi }, use) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    const user = await registerPage.register();
    await expect(registerPage.successMessage).toBeVisible();

    const { id: customerId } = await bankApi.login(user.username, user.password);
    const [account] = await bankApi.getAccounts(String(customerId));
    await use({ ...user, customerId: String(customerId), accountId: String(account.id) });
  },
  billPayPage: async ({ page }, use) => {
    await use(new BillPayPage(page));
  },
  requestLoanPage: async ({ page }, use) => {
    await use(new RequestLoanPage(page));
  },
  findTransactionsPage: async ({ page }, use) => {
    await use(new FindTransactionsPage(page));
  },
  updateProfilePage: async ({ page }, use) => {
    await use(new UpdateProfilePage(page));
  },
});

export { expect } from '@playwright/test';
