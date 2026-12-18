import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RequestLoanPage extends BasePage {
  protected readonly path = 'requestloan.htm';
  readonly heading: Locator;
  readonly loanAmountInput: Locator;
  readonly downPaymentInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly fromAccountOptions: Locator;
  readonly applyButton: Locator;

  readonly resultTitle: Locator;
  readonly loanStatus: Locator;
  readonly approvedMessage: Locator;
  readonly deniedMessage: Locator;
  readonly newAccountIdLink: Locator;
  readonly errorTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Apply for a Loan' });
    this.loanAmountInput = page.locator('id=amount');
    this.downPaymentInput = page.locator('id=downPayment');
    this.fromAccountSelect = page.locator('id=fromAccountId');
    this.fromAccountOptions = this.fromAccountSelect.locator('option');
    this.applyButton = page.getByRole('button', { name: 'Apply Now' });

    this.resultTitle = page.getByRole('heading', { name: 'Loan Request Processed' });
    this.loanStatus = page.locator('id=loanStatus');
    this.approvedMessage = page
      .locator('id=loanRequestApproved')
      .getByText('Congratulations, your loan has been approved.');
    this.deniedMessage = page.locator('#loanRequestDenied p.error');
    this.newAccountIdLink = page.locator('id=newAccountId');
    this.errorTitle = page.locator('id=requestLoanError').getByRole('heading', { name: 'Error!' });
  }

  /** Mở trang và xác nhận đúng là trang Apply for a Loan (ParaBank đôi khi dựng nhầm trang). */
  async goto() {
    await this.gotoAndVerify(this.heading);
  }

  /** Gửi yêu cầu vay và chờ server trả lời; KHÔNG giả định được duyệt. */
  async submitLoan(loanAmount: string, downPayment: string, fromAccountId?: string) {
    await this.fromAccountOptions.first().waitFor({ state: 'attached' });
    await this.loanAmountInput.fill(loanAmount);
    await this.downPaymentInput.fill(downPayment);
    if (fromAccountId) {
      await this.fromAccountSelect.selectOption(fromAccountId);
    }

    const loanResponse = this.page.waitForResponse((response) =>
      response.url().includes('/requestLoan'),
    );
    await this.applyButton.click();
    return (await loanResponse).status();
  }
}
