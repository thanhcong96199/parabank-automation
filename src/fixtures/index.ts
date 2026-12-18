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
import { registerNewUser } from '../flows/registerNewUser';
import { BillPayPage } from '../pages/BillPayPage';
import { RequestLoanPage } from '../pages/RequestLoanPage';
import { FindTransactionsPage } from '../pages/FindTransactionsPage';
import { UpdateProfilePage } from '../pages/UpdateProfilePage';
import { AccountActivityPage } from '../pages/AccountActivityPage';
import { CustomerLookupPage } from '../pages/CustomerLookupPage';
import { CustomerCarePage } from '../pages/CustomerCarePage';

export const AUTH_FILE = 'playwright/.auth/user.json';
/** Username/password của user dùng chung, do auth.setup ghi ra (để test API đăng nhập bằng REST). */
export const CREDENTIALS_FILE = 'playwright/.auth/credentials.json';

type TransferAccounts = {
  fromAccountId: string;
  toAccountId: string;
};

/** User dùng chung (do auth.setup tạo), đăng nhập qua REST — dành cho test API. */
export type ApiUser = {
  customerId: string;
  /** Tài khoản đầu tiên của user, dùng làm nguồn tiền khi tạo tài khoản mới. */
  defaultAccountId: string;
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
  accountsApi: AccountsApi;
  customersApi: CustomersApi;
  transferFundsPage: TransferFundsPage;
  transferAccounts: TransferAccounts;
  billPayPage: BillPayPage;
  requestLoanPage: RequestLoanPage;
  findTransactionsPage: FindTransactionsPage;
  updateProfilePage: UpdateProfilePage;
  accountActivityPage: AccountActivityPage;
  customerLookupPage: CustomerLookupPage;
  customerCarePage: CustomerCarePage;
  freshAccountId: string;
  newCustomer: NewCustomer;
  apiUser: ApiUser;
  apiAccountPair: TransferAccounts;
};

/**
 * Tạo các tài khoản CHECKING mới (100 mỗi tài khoản) cho user dùng chung, lấy tiền từ tài khoản
 * mặc định. Làm hoàn toàn bằng API: nhanh và không phụ thuộc trang Open Account.
 * Mỗi test có tài khoản riêng → không ảnh hưởng số dư của test khác.
 */
async function openFreshAccounts(
  accountsApi: AccountsApi,
  apiUser: ApiUser,
  count: number,
): Promise<string[]> {
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const { id } = await accountsApi.createAccount(
      apiUser.customerId,
      ACCOUNT_TYPE.CHECKING,
      apiUser.defaultAccountId,
    );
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
  accountActivityPage: async ({ page }, use) => {
    await use(new AccountActivityPage(page));
  },
  customerLookupPage: async ({ page }, use) => {
    await use(new CustomerLookupPage(page));
  },
  customerCarePage: async ({ page }, use) => {
    await use(new CustomerCarePage(page));
  },
  testUser: async ({ browser, customersApi }, use) => {
    const context = await browser.newContext();
    try {
      const { user } = await registerNewUser(await context.newPage(), customersApi);
      await use(user);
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
  transferAccounts: async ({ accountsApi, apiUser }, use) => {
    const [fromAccountId, toAccountId] = await openFreshAccounts(accountsApi, apiUser, 2);
    await use({ fromAccountId, toAccountId });
  },
  freshAccountId: async ({ accountsApi, apiUser }, use) => {
    const [accountId] = await openFreshAccounts(accountsApi, apiUser, 1);
    await use(accountId);
  },
  newCustomer: async ({ page, customersApi }, use) => {
    const { user, customer } = await registerNewUser(page, customersApi);
    const [account] = await customersApi.getAccounts(String(customer.id));
    await use({ ...user, customerId: String(customer.id), accountId: String(account.id) });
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
    const [fromAccountId, toAccountId] = await openFreshAccounts(accountsApi, apiUser, 2);
    await use({ fromAccountId, toAccountId });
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
