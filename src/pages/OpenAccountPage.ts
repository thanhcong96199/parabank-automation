import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type AccountType = 'CHECKING' | 'SAVINGS';

export class OpenAccountPage extends BasePage {
  protected readonly path = 'openaccount.htm';
  readonly accountTypeSelect: Locator;
  readonly fromAccountSelect: Locator;
  readonly fromAccountOptions: Locator;
  readonly openNewAccountButton: Locator;
  readonly openedAccountSuccessTitle: Locator;
  readonly newAccountIdLink: Locator;

  constructor(page: Page) {
    super(page);
    this.accountTypeSelect = page.locator('id=type');
    this.fromAccountSelect = page.locator('id=fromAccountId');
    this.fromAccountOptions = this.fromAccountSelect.locator('option');
    this.openNewAccountButton = page.getByRole('button', { name: 'Open New Account' });
    this.openedAccountSuccessTitle = page.getByRole('heading', { name: 'Account Opened!' });
    this.newAccountIdLink = page.locator('id=newAccountId');
  }

  /** Option có value đúng bằng số tài khoản (so khớp chính xác, không phải chuỗi con). */
  fromAccountOption(accountId: string): Locator {
    return this.fromAccountSelect.locator(`option[value="${accountId}"]`);
  }

  /** Dropdown tài khoản nguồn được JavaScript nạp sau khi trang tải xong → phải chờ có option. */
  async waitForFromAccounts() {
    await this.fromAccountOptions.first().waitFor({ state: 'attached' });
  }

  /** Số tài khoản nguồn đang được chọn mặc định. */
  async getSelectedFromAccountId(): Promise<string> {
    await this.waitForFromAccounts();
    return this.fromAccountSelect.inputValue();
  }

  /**
   * Chọn loại tài khoản, tài khoản nguồn rồi bấm nút.
   * Chỉ chờ server xử lý xong, KHÔNG giả định kết quả thành công (dùng cho test âm).
   */
  async submitOpenAccount(type: AccountType, fromAccountId?: string) {
    await this.waitForFromAccounts();
    await this.accountTypeSelect.selectOption(type);
    if (fromAccountId) {
      await this.fromAccountSelect.selectOption(fromAccountId);
    }

    const createAccountResponse = this.page.waitForResponse((response) =>
      response.url().includes('/createAccount'),
    );
    await this.openNewAccountButton.click();
    await createAccountResponse;
  }

  /** Mở tài khoản thành công và trả về số tài khoản mới do server sinh ra. */
  async openAccount(type: AccountType, fromAccountId?: string): Promise<string> {
    await this.submitOpenAccount(type, fromAccountId);
    await this.openedAccountSuccessTitle.waitFor();
    await this.newAccountIdLink.waitFor();

    const newAccountId = (await this.newAccountIdLink.textContent())?.trim();
    if (!newAccountId) {
      throw new Error('Không đọc được số tài khoản mới trên trang Account Opened');
    }
    return newAccountId;
  }
}
