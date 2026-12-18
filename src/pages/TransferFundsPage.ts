import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class TransferFundsPage extends BasePage {
  protected readonly path = 'transfer.htm';
  readonly amountInput: Locator;
  readonly fromAccountId: Locator;
  readonly fromAccountOptions: Locator;
  readonly toAccountId: Locator;
  readonly toAccountOptions: Locator;
  readonly transferButton: Locator;
  readonly transferSuccessTitle: Locator;
  readonly amountResult: Locator;
  readonly fromAccountIdResult: Locator;
  readonly toAccountIdResult: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.amountInput = page.locator('input[id="amount"]');
    this.fromAccountId = page.locator('id=fromAccountId');
    this.fromAccountOptions = this.fromAccountId.locator('option');
    this.toAccountId = page.locator('id=toAccountId');
    this.toAccountOptions = this.toAccountId.locator('option');
    this.transferButton = page.getByRole('button', { name: 'Transfer' });
    this.transferSuccessTitle = page.getByText('Transfer Complete!');
    this.amountResult = page.locator('id=amountResult');
    this.fromAccountIdResult = page.locator('id=fromAccountIdResult');
    this.toAccountIdResult = page.locator('id=toAccountIdResult');
    this.errorMessage = page.locator('id=showError');
  }

  fromAccountOption(accountId: string): Locator {
    return this.fromAccountId.locator(`option[value="${accountId}"]`);
  }

  toAccountOption(accountId: string): Locator {
    return this.toAccountId.locator(`option[value="${accountId}"]`);
  }

  /** Dropdown fromAccount duoc JS nap sau khi tai trang. -> Phai cho co option  */
  async waitForFromAccounts() {
    await this.fromAccountOptions.first().waitFor({ state: 'attached' });
  }

  /** Dropdown toAccount duoc JS nap sau khi tai trang. -> Phai cho co option  */
  async waitForToAccounts() {
    await this.toAccountOptions.first().waitFor({ state: 'attached' });
  }

  /** Số tài khoản nguồn đang được chọn mặc định. */
  async getSelectedFromAccountId(): Promise<string> {
    await this.waitForFromAccounts();
    return this.fromAccountId.inputValue();
  }

  /** Số tài khoản dich đang được chọn mặc định. */
  async getSelectedToAccountId(): Promise<string> {
    await this.waitForFromAccounts();
    await this.waitForToAccounts();
    return this.toAccountId.inputValue();
  }

  /**
   * Nhap amount
   * Chọn loại tài khoản, tài khoản nguồn rồi bấm nút.
   * Chỉ chờ server xử lý xong, KHÔNG giả định kết quả thành công (dùng cho test âm).
   */
  async submitTransfer(amount: string, fromAccountId: string, toAccountId: string) {
    await this.waitForFromAccounts();
    await this.waitForToAccounts();

    await this.amountInput.fill(amount);

    if (fromAccountId) {
      await this.fromAccountId.selectOption(fromAccountId);
    }
    if (toAccountId) {
      await this.toAccountId.selectOption(toAccountId);
    }

    const transferFunds = this.page.waitForResponse((response) =>
      response.url().includes('/transfer'),
    );
    await this.transferButton.click();
    const result = await transferFunds;
    return result.status();
  }

  async transfer(amount: string, fromAccountId: string, toAccountId: string) {
    const statusResult = await this.submitTransfer(amount, fromAccountId, toAccountId);

    if ([200, 201, 204].includes(statusResult)) {
      await this.transferSuccessTitle.waitFor();
      await this.amountResult.waitFor();
      await this.fromAccountIdResult.waitFor();
      await this.toAccountIdResult.waitFor();
      const newAmount = (await this.amountResult.textContent())?.trim();
      const newFromAccountId = (await this.fromAccountIdResult.textContent())?.trim();
      const newToAccountId = (await this.toAccountIdResult.textContent())?.trim();

      return {
        status: statusResult,
        newAmount,
        newFromAccountId,
        newToAccountId,
      };
    }
    return {
      status: statusResult,
    };
  }
}
