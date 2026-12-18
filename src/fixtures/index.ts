import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { User } from '../data/UserFactory';
import { OpenAccountPage } from '../pages/OpenAccountPage';
import { BankApi } from '../api/BankApi';
import { TransferFundsPage } from '../pages/TransferFundsPage';

export const AUTH_FILE = 'playwright/.auth/user.json';

type TransferAccounts = {
  fromAccountId: string;
  toAccountId: string;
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
};

const newAccountType = {
  CHECKING: 0,
  SAVINGS: 1,
};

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
    await openAccountPage.goto();
    const sourceId = await openAccountPage.getSelectedFromAccountId();
    const { customerId } = await bankApi.getAccount(sourceId);
    const { id: newAccountIdOne } = await bankApi.createAccount(
      customerId,
      newAccountType.CHECKING,
      sourceId,
    );
    const { id: newAccountIdTwo } = await bankApi.createAccount(
      customerId,
      newAccountType.CHECKING,
      sourceId,
    );
    await use({ fromAccountId: String(newAccountIdOne), toAccountId: String(newAccountIdTwo) });
  },
});

export { expect } from '@playwright/test';
