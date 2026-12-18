import { ApiClient } from './ApiClient';
import { Account, Customer } from './schemas';

/** Các endpoint về khách hàng: đăng nhập, thông tin, danh sách tài khoản. */
export class CustomersApi extends ApiClient {
  async login(username: string, password: string): Promise<Customer> {
    return this.getJson(`services/bank/login/${username}/${password}`, `login ${username}`);
  }

  async getCustomer(customerId: string): Promise<Customer> {
    return this.getJson(`services/bank/customers/${customerId}`, `customer ${customerId}`);
  }

  async getAccounts(customerId: string): Promise<Account[]> {
    return this.getJson(`services/bank/customers/${customerId}/accounts`, 'accounts');
  }
}
