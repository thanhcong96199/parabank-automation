import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountsOverviewPage extends BasePage {
  protected readonly path = 'overview.htm';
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
  /** Khối lỗi trang hiện khi gọi API danh sách tài khoản thất bại. */
  readonly errorTitle: Locator;
  readonly errorMessage: Locator;
  /** Ô tổng số dư (dòng "Total"). */
  readonly totalBalanceCell: Locator;

  constructor(page: Page) {
    super(page);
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
    this.errorTitle = page.locator('#showError').getByRole('heading', { name: 'Error!' });
    this.errorMessage = page.locator('#showError .error');
    this.totalBalanceCell = this.accountOverviewTable
      .getByRole('row')
      .filter({ hasText: 'Total' })
      .getByRole('cell')
      .nth(1);
  }

  /** Link số tài khoản trong bảng Accounts Overview (so khớp chính xác). */
  accountLink(accountId: string): Locator {
    return this.accountOverviewTable.getByRole('link', { name: accountId, exact: true });
  }

  /** Dòng của một tài khoản trong bảng (so khớp đúng số tài khoản, không phải chuỗi con). */
  accountRow(accountId: string): Locator {
    return this.accountOverviewTable
      .getByRole('row')
      .filter({ has: this.page.getByRole('link', { name: accountId, exact: true }) });
  }

  /** Cột Balance* của tài khoản. */
  balanceCell(accountId: string): Locator {
    return this.accountRow(accountId).getByRole('cell').nth(1);
  }

  /** Cột Available Amount của tài khoản. */
  availableAmountCell(accountId: string): Locator {
    return this.accountRow(accountId).getByRole('cell').nth(2);
  }

  async logout() {
    await this.logoutLink.click();
  }
}
