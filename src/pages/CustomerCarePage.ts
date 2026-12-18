import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

/** Trang Customer Care (contact.htm): gửi yêu cầu hỗ trợ. */
export class CustomerCarePage extends BasePage {
  protected readonly path = 'contact.htm';
  readonly inputs: Record<keyof ContactMessage, Locator>;
  readonly requiredErrors: Record<keyof ContactMessage, Locator>;
  readonly sendButton: Locator;
  readonly thankYouMessage: Locator;
  readonly confirmationMessage: Locator;

  constructor(page: Page) {
    super(page);
    const fields: (keyof ContactMessage)[] = ['name', 'email', 'phone', 'message'];
    this.inputs = Object.fromEntries(fields.map((f) => [f, page.locator(`#${f}`)])) as Record<
      keyof ContactMessage,
      Locator
    >;
    this.requiredErrors = Object.fromEntries(
      fields.map((f) => [f, page.locator(`[id="${f}.errors"]`)]),
    ) as Record<keyof ContactMessage, Locator>;
    this.sendButton = page.getByRole('button', { name: 'Send to Customer Care' });
    this.thankYouMessage = page.locator('#rightPanel').getByText(/Thank you /);
    this.confirmationMessage = page.getByText(
      'A Customer Care Representative will be contacting you.',
    );
  }

  async send(contact: Partial<ContactMessage>) {
    for (const [field, value] of Object.entries(contact) as [keyof ContactMessage, string][]) {
      await this.inputs[field].fill(value);
    }
    await this.sendButton.click();
  }
}
