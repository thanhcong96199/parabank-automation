import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type TransactionTypeFilter = 'All' | 'Credit' | 'Debit';

/** Trang chi tiết một tài khoản (activity.htm?id=...): thông tin tài khoản + lịch sử giao dịch. */
export class AccountActivityPage extends BasePage {
  protected readonly path = 'activity.htm';
  readonly accountDetailsHeading: Locator;
  readonly accountId: Locator;
  readonly accountType: Locator;
  readonly balance: Locator;
  readonly availableBalance: Locator;
  readonly monthSelect: Locator;
  readonly typeSelect: Locator;
  readonly goButton: Locator;
  readonly noTransactions: Locator;
  readonly transactionRows: Locator;

  constructor(page: Page) {
    super(page);
    this.accountDetailsHeading = page.getByRole('heading', { name: 'Account Details' });
    this.accountId = page.locator('#accountId');
    this.accountType = page.locator('#accountType');
    this.balance = page.locator('#balance');
    this.availableBalance = page.locator('#availableBalance');
    this.monthSelect = page.locator('#month');
    this.typeSelect = page.locator('#transactionType');
    this.goButton = page.getByRole('button', { name: 'Go' });
    this.noTransactions = page.getByText('No transactions found.');
    this.transactionRows = page.locator('#transactionTable tbody tr');
  }

  async gotoAccount(accountId: string) {
    await this.page.goto(`${this.path}?id=${accountId}`);
  }

  /** Dòng giao dịch theo mô tả, ví dụ "Funds Transfer Sent". */
  transactionRow(description: string): Locator {
    return this.transactionRows.filter({
      has: this.page.getByRole('link', { name: description, exact: true }),
    });
  }

  /** Các dòng có số tiền ở cột Debit (-) (cột 3). */
  debitRows(): Locator {
    return this.transactionRows.filter({
      has: this.page.locator('td:nth-child(3)', { hasText: '$' }),
    });
  }

  /** Các dòng có số tiền ở cột Credit (+) (cột 4). */
  creditRows(): Locator {
    return this.transactionRows.filter({
      has: this.page.locator('td:nth-child(4)', { hasText: '$' }),
    });
  }

  /** Lọc giao dịch; chờ AJAX .../transactions/month/{month}/type/{type} trả về rồi mới kết thúc. */
  async filter(month: string, type: TransactionTypeFilter) {
    await this.monthSelect.selectOption(month);
    await this.typeSelect.selectOption(type);
    const response = this.page.waitForResponse(
      (r) => r.url().includes(`/transactions/month/${month}/type/${type}`) && r.ok(),
    );
    await this.goButton.click();
    await response;
  }
}
