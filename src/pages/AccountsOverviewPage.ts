import { Locator, Page } from '@playwright/test';

export class AccountsOverviewPage {
  readonly page: Page;
  readonly accountsOverviewHeading: Locator;
  readonly logoutLink: Locator;
  readonly openNewAccountLink: Locator;
  readonly accountsOverviewLink: Locator;
  readonly transferFundsLink: Locator;
  readonly billPayLink: Locator;
  readonly findTransactionsLink: Locator;
  readonly updateContactLink: Locator;
  readonly requestLoanLink: Locator;
  readonly menuLinks: Locator;
  readonly accountOverviewTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountsOverviewHeading = page.getByRole('heading', { name: 'Accounts Overview' });
    this.logoutLink = page.getByRole('link', { name: 'Log Out', exact: true });
    this.openNewAccountLink = page.getByRole('link', { name: 'Open New Account' });
    this.transferFundsLink = page.getByRole('link', { name: 'Transfer Funds' });
    this.accountsOverviewLink = page.getByRole('link', { name: 'Accounts Overview' });
    this.billPayLink = page.getByRole('link', { name: 'Bill Pay' });
    this.findTransactionsLink = page.getByRole('link', { name: 'Find Transactions' });
    this.updateContactLink = page.getByRole('link', { name: 'Update Contact Info' });
    this.requestLoanLink = page.getByRole('link', { name: 'Request Loan' });
    this.menuLinks = page.locator('id=leftPanel').getByRole('link');
    this.accountOverviewTable = page.locator('id=accountTable');
  }

  async goto() {
    await this.page.goto('overview.htm');
  }

  /** Link số tài khoản trong bảng Accounts Overview (so khớp chính xác). */
  accountLink(accountId: string): Locator {
    return this.accountOverviewTable.getByRole('link', { name: accountId, exact: true });
  }

  availableAmountCell(accountId: string): Locator {
    return this.accountOverviewTable
      .getByRole('row')
      .filter({ has: this.page.getByRole('link', { name: accountId, exact: true }) })
      .getByRole('cell')
      .nth(2);
  }

  async logout() {
    await this.logoutLink.click();
  }
}
