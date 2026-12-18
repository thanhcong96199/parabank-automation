import { Locator, Page } from '@playwright/test';
import { User } from '../data/UserFactory';
import { BasePage } from './BasePage';

/** Thông tin khách hàng cần nhập để tra cứu lại tài khoản (Forgot login info?). */
export type LookupInfo = Pick<
  User,
  'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zipCode' | 'ssn'
>;

const FIELD_IDS: Record<keyof LookupInfo, string> = {
  firstName: 'firstName',
  lastName: 'lastName',
  address: 'address.street',
  city: 'address.city',
  state: 'address.state',
  zipCode: 'address.zipCode',
  ssn: 'ssn',
};

export class CustomerLookupPage extends BasePage {
  protected readonly path = 'lookup.htm';
  readonly inputs: Record<keyof LookupInfo, Locator>;
  readonly requiredErrors: Record<keyof LookupInfo, Locator>;
  readonly findButton: Locator;
  readonly resultPanel: Locator;
  readonly errorTitle: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    const byId = (id: string) => page.locator(`[id="${id}"]`);
    const fields = Object.keys(FIELD_IDS) as (keyof LookupInfo)[];
    this.inputs = Object.fromEntries(fields.map((f) => [f, byId(FIELD_IDS[f])])) as Record<
      keyof LookupInfo,
      Locator
    >;
    this.requiredErrors = Object.fromEntries(
      fields.map((f) => [f, byId(`${FIELD_IDS[f]}.errors`)]),
    ) as Record<keyof LookupInfo, Locator>;
    this.findButton = page.getByRole('button', { name: 'Find My Login Info' });
    this.resultPanel = page.locator('#rightPanel');
    this.errorTitle = page.getByRole('heading', { name: 'Error!' });
    this.errorMessage = page.locator('#rightPanel .error');
  }

  async lookup(info: Partial<LookupInfo>) {
    for (const [field, value] of Object.entries(info) as [keyof LookupInfo, string][]) {
      await this.inputs[field].fill(value);
    }
    await this.findButton.click();
  }
}
