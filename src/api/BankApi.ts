import { APIRequestContext } from '@playwright/test';

export type Account = {
  id: number;
  customerId: number;
  type: string;
  balance: number;
};

export type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  address: { street: string; city: string; state: string; zipCode: string };
  phoneNumber: string;
  ssn: string;
};

export type Transaction = {
  id: number;
  accountId: number;
  type: 'Credit' | 'Debit';
  /** Ngày giao dịch, dạng milliseconds (00:00 UTC của ngày đó). */
  date: number;
  amount: number;
  description: string;
};

const JSON_HEADERS = { Accept: 'application/json' };

/**
 * Gọi REST API của ParaBank để CHUẨN BỊ hoặc KIỂM TRA dữ liệu nhanh,
 * không phải đi qua giao diện. Thứ đang được test vẫn làm qua UI.
 */
export class BankApi {
  constructor(private readonly request: APIRequestContext) {}

  private async getJson<T>(path: string, what: string): Promise<T> {
    const response = await this.request.get(path, { headers: JSON_HEADERS });
    if (!response.ok()) {
      throw new Error(`GET ${what} thất bại: ${response.status()}`);
    }
    return (await response.json()) as T;
  }

  async login(username: string, password: string): Promise<Customer> {
    return this.getJson(`services/bank/login/${username}/${password}`, `login ${username}`);
  }

  async getCustomer(customerId: string): Promise<Customer> {
    return this.getJson(`services/bank/customers/${customerId}`, `customer ${customerId}`);
  }

  async getAccounts(customerId: string): Promise<Account[]> {
    return this.getJson(`services/bank/customers/${customerId}/accounts`, 'accounts');
  }

  async getAccount(accountId: string): Promise<Account> {
    return this.getJson(`services/bank/accounts/${accountId}`, `account ${accountId}`);
  }

  async getBalance(accountId: string): Promise<number> {
    return (await this.getAccount(accountId)).balance;
  }

  async getTransactions(accountId: string): Promise<Transaction[]> {
    return this.getJson(
      `services/bank/accounts/${accountId}/transactions`,
      `transactions ${accountId}`,
    );
  }

  /** API trả về một câu chữ ("Successfully transferred..."), không phải JSON → không đọc body. */
  async transfer(fromAccountId: string, toAccountId: string, amount: number) {
    const response = await this.request.post('services/bank/transfer', {
      params: { fromAccountId, toAccountId, amount },
      headers: JSON_HEADERS,
    });
    if (!response.ok()) {
      throw new Error(`Transfer ${fromAccountId} → ${toAccountId} thất bại: ${response.status()}`);
    }
  }

  async createAccount(customerId: string | number, type: number, fromAccountId: string | number) {
    let status = 0;
    // ParaBank trả 400 khi nhiều request tạo tài khoản chạy cùng lúc → thử lại
    for (let attempt = 1; attempt <= 5; attempt++) {
      const response = await this.request.post('services/bank/createAccount', {
        params: { customerId, newAccountType: type, fromAccountId },
        headers: JSON_HEADERS,
      });
      if (response.ok()) return (await response.json()) as Account;

      status = response.status();
      if (status !== 400) break;
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
    throw new Error(`create account thất bại: ${status}`);
  }
}
