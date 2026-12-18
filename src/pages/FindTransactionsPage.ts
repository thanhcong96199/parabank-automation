import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Trang Find Transactions. Các hàm tìm kiếm chỉ điền và bấm nút: nhập sai định dạng thì
 * trình duyệt báo lỗi mà không gửi request, nên test tự chờ bằng web-first assertion.
 */
export class FindTransactionsPage extends BasePage {
  protected readonly path = 'findtrans.htm';
  readonly accountSelect: Locator;
  readonly accountOptions: Locator;
  readonly transactionIdInput: Locator;
  readonly findByIdButton: Locator;
  readonly dateInput: Locator;
  readonly findByDateButton: Locator;
  readonly fromDateInput: Locator;
  readonly toDateInput: Locator;
  readonly findByDateRangeButton: Locator;
  readonly amountInput: Locator;
  readonly findByAmountButton: Locator;

  readonly transactionIdError: Locator;
  readonly dateError: Locator;
  readonly dateRangeError: Locator;
  readonly amountError: Locator;

  readonly resultsTitle: Locator;
  readonly resultRows: Locator;
  readonly errorTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.accountSelect = page.locator('id=accountId');
    this.accountOptions = this.accountSelect.locator('option');
    this.transactionIdInput = page.locator('id=transactionId');
    this.findByIdButton = page.locator('id=findById');
    this.dateInput = page.locator('id=transactionDate');
    this.findByDateButton = page.locator('id=findByDate');
    this.fromDateInput = page.locator('id=fromDate');
    this.toDateInput = page.locator('id=toDate');
    this.findByDateRangeButton = page.locator('id=findByDateRange');
    this.amountInput = page.locator('id=amount');
    this.findByAmountButton = page.locator('id=findByAmount');

    this.transactionIdError = page.locator('id=transactionIdError');
    this.dateError = page.locator('id=transactionDateError');
    this.dateRangeError = page.locator('id=dateRangeError');
    this.amountError = page.locator('id=amountError');

    this.resultsTitle = page.getByRole('heading', { name: 'Transaction Results' });
    this.resultRows = page.locator('#transactionBody tr');
    this.errorTitle = page.locator('id=errorContainer').getByRole('heading', { name: 'Error!' });
  }

  async selectAccount(accountId: string) {
    await this.accountOptions.first().waitFor({ state: 'attached' });
    await this.accountSelect.selectOption(accountId);
  }

  /** Dòng kết quả có link mô tả giao dịch đúng bằng `description`. */
  resultRow(description: string): Locator {
    return this.resultRows.filter({
      has: this.page.getByRole('link', { name: description, exact: true }),
    });
  }

  async findByTransactionId(transactionId: string) {
    await this.transactionIdInput.fill(transactionId);
    await this.findByIdButton.click();
  }

  /** `date` theo định dạng MM-DD-YYYY. */
  async findByDate(date: string) {
    await this.dateInput.fill(date);
    await this.findByDateButton.click();
  }

  async findByDateRange(fromDate: string, toDate: string) {
    await this.fromDateInput.fill(fromDate);
    await this.toDateInput.fill(toDate);
    await this.findByDateRangeButton.click();
  }

  async findByAmount(amount: string) {
    await this.amountInput.fill(amount);
    await this.findByAmountButton.click();
  }
}
