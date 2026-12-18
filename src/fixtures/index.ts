import fs from 'fs';
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { User } from '../data/UserFactory';
import { OpenAccountPage } from '../pages/OpenAccountPage';
import { AccountsApi } from '../api/AccountsApi';
import { CustomersApi } from '../api/CustomersApi';
import { ACCOUNT_TYPE } from '../api/schemas';
import { TransferFundsPage } from '../pages/TransferFundsPage';
import { BillPayPage } from '../pages/BillPayPage';
import { RequestLoanPage } from '../pages/RequestLoanPage';
import { FindTransactionsPage } from '../pages/FindTransactionsPage';
import { UpdateProfilePage } from '../pages/UpdateProfilePage';

export const AUTH_FILE = 'playwright/.auth/user.json';
/** Username/password của user dùng chung, do auth.setup ghi ra (để test API đăng nhập bằng REST). */
export const CREDENTIALS_FILE = 'playwright/.auth/credentials.json';

type TransferAccounts = {
  fromAccountId: string;
  toAccountId: string;
};

/** User vừa đăng ký, đang đăng nhập trên `page` của test, kèm id khách hàng và tài khoản mặc định. */
/** User dùng chung (do auth.setup tạo), đăng nhập qua REST — dành cho test API. */
export type ApiUser = {
  customerId: string;
  /** Tài khoản đầu tiên của user, dùng làm nguồn tiền khi tạo tài khoản mới. */
  defaultAccountId: string;
};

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
  accountsApi: AccountsApi;
  customersApi: CustomersApi;
  transferFundsPage: TransferFundsPage;
  transferAccounts: TransferAccounts;
  billPayPage: BillPayPage;
  requestLoanPage: RequestLoanPage;
  findTransactionsPage: FindTransactionsPage;
  updateProfilePage: UpdateProfilePage;
  freshAccountId: string;
  newCustomer: NewCustomer;
  apiUser: ApiUser;
  apiAccountPair: TransferAccounts;
};

/**
 * Tạo một tài khoản CHECKING mới (số dư 100) cho user đang đăng nhập, lấy tiền từ tài khoản
 * mặc định của user đó. Mỗi test có tài khoản riêng → không ảnh hưởng số dư của test khác.
 */
async function openFreshAccounts(
  accountsApi: AccountsApi,
  openAccountPage: OpenAccountPage,
  count: number,
): Promise<string[]> {
  await openAccountPage.goto();
  const sourceId = await openAccountPage.getSelectedFromAccountId();
  const { customerId } = await accountsApi.getAccount(sourceId);
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const { id } = await accountsApi.createAccount(customerId, ACCOUNT_TYPE.CHECKING, sourceId);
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
  accountsApi: async ({ request }, use) => {
    await use(new AccountsApi(request));
  },
  customersApi: async ({ request }, use) => {
    await use(new CustomersApi(request));
  },
  transferFundsPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },
  transferAccounts: async ({ accountsApi, openAccountPage }, use) => {
    const [fromAccountId, toAccountId] = await openFreshAccounts(accountsApi, openAccountPage, 2);
    await use({ fromAccountId, toAccountId });
  },
  freshAccountId: async ({ accountsApi, openAccountPage }, use) => {
    const [accountId] = await openFreshAccounts(accountsApi, openAccountPage, 1);
    await use(accountId);
  },
  newCustomer: async ({ page, customersApi }, use) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    const user = await registerPage.register();
    await expect(registerPage.successMessage).toBeVisible();

    const { id: customerId } = await customersApi.login(user.username, user.password);
    const [account] = await customersApi.getAccounts(String(customerId));
    await use({ ...user, customerId: String(customerId), accountId: String(account.id) });
  },
  apiUser: async ({ customersApi }, use) => {
    const { username, password } = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf-8')) as {
      username: string;
      password: string;
    };
    const { id } = await customersApi.login(username, password);
    const [defaultAccount] = await customersApi.getAccounts(String(id));
    await use({ customerId: String(id), defaultAccountId: String(defaultAccount.id) });
  },
  /** 2 tài khoản mới (100 mỗi tài khoản) của user dùng chung, tạo hoàn toàn bằng API. */
  apiAccountPair: async ({ accountsApi, apiUser }, use) => {
    const create = () =>
      accountsApi.createAccount(
        apiUser.customerId,
        ACCOUNT_TYPE.CHECKING,
        apiUser.defaultAccountId,
      );
    const from = await create();
    const to = await create();
    await use({ fromAccountId: String(from.id), toAccountId: String(to.id) });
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
