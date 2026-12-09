import { Page, Locator } from '@playwright/test';

type RegisterData = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  ssn: string;
  phone: string;
  username: string;
  password: string;
  repeatPassword: string;
};

function registerData(): RegisterData {
  const username = 'test_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    firstName: 'test',
    lastName: 'thi',
    address: 'Hoang mai',
    city: 'Ha Noi',
    state: 'Viet Nam',
    zipCode: '10000',
    phone: '03648886325',
    ssn: '124',
    username,
    password: 'test123',
    repeatPassword: 'test123',
  };
}

export class RegisterPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly ssnInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatedPasswordInput: Locator;
  readonly registerButton: Locator;

  readonly firstNameError: Locator;
  readonly lastNameError: Locator;
  readonly streetError: Locator;
  readonly cityError: Locator;
  readonly stateError: Locator;
  readonly zipCodeError: Locator;
  readonly phoneError: Locator;
  readonly ssnError: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly repeatedPasswordError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator('input[name="customer.firstName"]');
    this.lastNameInput = page.locator('input[name="customer.lastName"]');
    this.streetInput = page.locator('input[name="customer.address.street"]');
    this.cityInput = page.locator('input[name="customer.address.city"]');
    this.stateInput = page.locator('input[name="customer.address.state"]');
    this.zipCodeInput = page.locator('input[name="customer.address.zipCode"]');
    this.phoneInput = page.locator('input[name="customer.phoneNumber"]');
    this.ssnInput = page.locator('input[name="customer.ssn"]');
    this.usernameInput = page.locator('input[name="customer.username"]');
    this.passwordInput = page.locator('input[name="customer.password"]');
    this.repeatedPasswordInput = page.locator('input[name="repeatedPassword"]');
    this.registerButton = page.getByRole('button', { name: 'Register' });

    this.firstNameError = page.locator('id=customer.firstName.errors');
    this.lastNameError = page.locator('id=customer.lastName.errors');
    this.streetError = page.locator('id=customer.address.street.errors');
    this.cityError = page.locator('id=customer.address.city.errors');
    this.stateError = page.locator('id=customer.address.state.errors');
    this.zipCodeError = page.locator('id=customer.address.zipCode.errors');
    this.phoneError = page.locator('id=customer.phoneNumber.errors');
    this.ssnError = page.locator('id=customer.ssn.errors');
    this.usernameError = page.locator('id=customer.username.errors');
    this.passwordError = page.locator('id=customer.password.errors');
    this.repeatedPasswordError = page.locator('id=repeatedPassword.errors');
  }

  async goto() {
    await this.page.goto('register.htm');
  }

  async register(overrides: Partial<RegisterData> = {}) {
    const data = { ...registerData(), ...overrides };

    const fields: [Locator, string][] = [
      [this.firstNameInput, data.firstName],
      [this.lastNameInput, data.lastName],
      [this.streetInput, data.address],
      [this.cityInput, data.city],
      [this.stateInput, data.state],
      [this.zipCodeInput, data.zipCode],
      [this.phoneInput, data.phone],
      [this.ssnInput, data.ssn],
      [this.usernameInput, data.username],
      [this.passwordInput, data.password],
      [this.repeatedPasswordInput, data.repeatPassword],
    ];

    for (const [locator, value] of fields) {
      if (value) {
        await locator.fill(value);
      }
    }
    await this.registerButton.click();
    return data;
  }
}
