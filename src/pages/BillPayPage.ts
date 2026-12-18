import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Payee } from '../data/PayeeFactory';

export class BillPayPage extends BasePage {
  protected readonly path = 'billpay.htm';
  readonly inputs: Record<keyof Payee, Locator>;
  /** Lỗi "bắt buộc nhập" của từng trường (kiểm tra ở trình duyệt, không gửi request). */
  readonly requiredErrors: Record<keyof Payee, Locator>;
  readonly accountMismatchError: Locator;
  readonly accountInvalidError: Locator;
  readonly amountInvalidError: Locator;
  readonly fromAccountSelect: Locator;
  readonly fromAccountOptions: Locator;
  readonly sendPaymentButton: Locator;

  readonly resultTitle: Locator;
  readonly resultPayeeName: Locator;
  readonly resultAmount: Locator;
  readonly resultFromAccountId: Locator;
  readonly errorTitle: Locator;

  constructor(page: Page) {
    super(page);
    const input = (name: string) => page.locator(`input[name="${name}"]`);
    this.inputs = {
      payeeName: input('payee.name'),
      address: input('payee.address.street'),
      city: input('payee.address.city'),
      state: input('payee.address.state'),
      zipCode: input('payee.address.zipCode'),
      phone: input('payee.phoneNumber'),
      account: input('payee.accountNumber'),
      verifyAccount: input('verifyAccount'),
      amount: input('amount'),
    };

    const error = (id: string) => page.locator(`id=validationModel-${id}`);
    this.requiredErrors = {
      payeeName: error('name'),
      address: error('address'),
      city: error('city'),
      state: error('state'),
      zipCode: error('zipCode'),
      phone: error('phoneNumber'),
      account: error('account-empty'),
      verifyAccount: error('verifyAccount-empty'),
      amount: error('amount-empty'),
    };
    this.accountMismatchError = error('verifyAccount-mismatch');
    this.accountInvalidError = error('account-invalid');
    this.amountInvalidError = error('amount-invalid');

    this.fromAccountSelect = page.locator('select[name="fromAccountId"]');
    this.fromAccountOptions = this.fromAccountSelect.locator('option');
    this.sendPaymentButton = page.getByRole('button', { name: 'Send Payment' });

    // Khối kết quả có các span trùng id với tên ô input → luôn giới hạn trong #billpayResult
    const result = page.locator('id=billpayResult');
    this.resultTitle = result.getByRole('heading', { name: 'Bill Payment Complete' });
    this.resultPayeeName = result.locator('id=payeeName');
    this.resultAmount = result.locator('id=amount');
    this.resultFromAccountId = result.locator('id=fromAccountId');
    this.errorTitle = page.locator('id=billpayError').getByRole('heading', { name: 'Error!' });
  }

  /** Chỉ điền các trường được truyền vào (kể cả chuỗi rỗng để xóa trắng). */
  async fillForm(data: Partial<Payee>) {
    for (const [field, value] of Object.entries(data) as [keyof Payee, string][]) {
      await this.inputs[field].fill(value);
    }
  }

  async selectFromAccount(accountId: string) {
    await this.fromAccountOptions.first().waitFor({ state: 'attached' });
    await this.fromAccountSelect.selectOption(accountId);
  }

  /**
   * Điền form, chọn tài khoản nguồn, bấm Send Payment và chờ server trả lời.
   * KHÔNG giả định thành công → dùng được cho test âm mà dữ liệu qua được kiểm tra ở trình duyệt.
   */
  async submitPayment(payee: Payee, fromAccountId: string): Promise<number> {
    await this.fillForm(payee);
    await this.selectFromAccount(fromAccountId);
    const billPayResponse = this.page.waitForResponse((response) =>
      response.url().includes('/billpay'),
    );
    await this.sendPaymentButton.click();
    return (await billPayResponse).status();
  }

  /** Thanh toán thành công: chờ tới khi khối kết quả hiện ra. */
  async payBill(payee: Payee, fromAccountId: string) {
    await this.submitPayment(payee, fromAccountId);
    await this.resultTitle.waitFor();
  }
}
