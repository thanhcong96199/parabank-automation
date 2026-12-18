import { APIRequestContext, APIResponse } from '@playwright/test';
import { Account, Customer, Transaction } from './schemas';

export type { Account, Customer, Transaction } from './schemas';

const JSON_HEADERS = { Accept: 'application/json' };

/** "400 Could not find account #1" — mã trạng thái kèm nội dung server trả về, để dễ debug. */
async function describe(response: APIResponse): Promise<string> {
  const body = (await response.text()).replace(/\s+/g, ' ').slice(0, 200);
  return `${response.status()} ${body}`;
}

/**
 * Gọi REST API của ParaBank để CHUẨN BỊ hoặc KIỂM TRA dữ liệu nhanh,
 * không phải đi qua giao diện. Thứ đang được test vẫn làm qua UI.
 */
export class BankApi {
  constructor(private readonly request: APIRequestContext) {}

  private async getJson<T>(path: string, what: string): Promise<T> {
    const response = await this.request.get(path, { headers: JSON_HEADERS });
    if (!response.ok()) {
      throw new Error(`GET ${what} thất bại: ${await describe(response)}`);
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

  /**
   * Gửi POST, gọi lại khi gặp 400. Dưới tải song song, HSQLDB của ParaBank hủy giao dịch
   * ("serialization failure", trùng khóa chính) và ParaBank trả 400 với câu báo lỗi chung chung.
   * Giao dịch đã bị rollback nên không có tiền nào bị chuyển → gọi lại an toàn.
   */
  private async postWithRetry(
    path: string,
    params: Record<string, string | number>,
    what: string,
  ): Promise<APIResponse> {
    let failure = '';
    for (let attempt = 1; attempt <= 5; attempt++) {
      const response = await this.request.post(path, { params, headers: JSON_HEADERS });
      if (response.ok()) return response;

      failure = await describe(response);
      if (response.status() !== 400) break;
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
    throw new Error(`${what} thất bại: ${failure}`);
  }

  /** API trả về một câu chữ ("Successfully transferred..."), không phải JSON → không đọc body. */
  async transfer(fromAccountId: string, toAccountId: string, amount: number) {
    await this.postWithRetry(
      'services/bank/transfer',
      { fromAccountId, toAccountId, amount },
      `Transfer ${fromAccountId} → ${toAccountId}`,
    );
  }

  async createAccount(customerId: string | number, type: number, fromAccountId: string | number) {
    const response = await this.postWithRetry(
      'services/bank/createAccount',
      { customerId, newAccountType: type, fromAccountId },
      'Create account',
    );
    return (await response.json()) as Account;
  }
}
