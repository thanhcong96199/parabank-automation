import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type Profile = {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
};

export type RequiredProfileField = Exclude<keyof Profile, 'phone'>;

export class UpdateProfilePage extends BasePage {
  protected readonly path = 'updateprofile.htm';
  readonly inputs: Record<keyof Profile, Locator>;
  /** Phone không bắt buộc nên không có lỗi riêng. */
  readonly requiredErrors: Record<RequiredProfileField, Locator>;
  readonly updateButton: Locator;
  readonly resultTitle: Locator;
  readonly errorTitle: Locator;

  constructor(page: Page) {
    super(page);
    // id có dấu chấm (customer.firstName) → dùng selector thuộc tính thay vì #id
    const input = (id: string) => page.locator(`[id="customer.${id}"]`);
    this.inputs = {
      firstName: input('firstName'),
      lastName: input('lastName'),
      street: input('address.street'),
      city: input('address.city'),
      state: input('address.state'),
      zipCode: input('address.zipCode'),
      phone: input('phoneNumber'),
    };

    const error = (field: string) => page.locator(`id=${field}-error`);
    this.requiredErrors = {
      firstName: error('firstName'),
      lastName: error('lastName'),
      street: error('street'),
      city: error('city'),
      state: error('state'),
      zipCode: error('zipCode'),
    };
    this.updateButton = page.getByRole('button', { name: 'Update Profile' });
    this.resultTitle = page.getByRole('heading', { name: 'Profile Updated' });
    this.errorTitle = page
      .locator('id=updateProfileError')
      .getByRole('heading', { name: 'Error!' });
  }

  /**
   * Form được JavaScript điền sau khi tải trang. Phải chờ điền xong, nếu không
   * dữ liệu do test gõ vào có thể bị ghi đè bởi dữ liệu cũ từ server.
   */
  override async goto() {
    await super.goto();
    await this.page.waitForFunction(() => {
      const firstName = document.getElementById('customer.firstName') as HTMLInputElement | null;
      return !!firstName && firstName.value !== '';
    });
  }

  async fillForm(data: Partial<Profile>) {
    for (const [field, value] of Object.entries(data) as [keyof Profile, string][]) {
      await this.inputs[field].fill(value);
    }
  }

  /** Điền, bấm Update Profile và chờ server trả lời. */
  async updateProfile(data: Partial<Profile>) {
    await this.fillForm(data);
    const updateResponse = this.page.waitForResponse((response) =>
      response.url().includes('/customers/update/'),
    );
    await this.updateButton.click();
    await updateResponse;
  }
}
