import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { createUser, User } from '../data/UserFactory';

export class RegisterPage extends BasePage {
  protected readonly path = 'register.htm';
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
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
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

    this.successMessage = page.getByText('Your account was created successfully');
  }

  async register(overrides: Partial<User> = {}) {
    const data = { ...createUser(), ...overrides };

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
