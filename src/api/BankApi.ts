import { APIRequestContext } from '@playwright/test';

type Account = {
  id: number;
  customerId: number;
  type: string;
  balance: number;
};

/**
 * Gọi REST API của ParaBank để CHUẨN BỊ hoặc KIỂM TRA dữ liệu nhanh,
 * không phải đi qua giao diện. Thứ đang được test vẫn làm qua UI.
 */
export class BankApi {
  constructor(private readonly request: APIRequestContext) {}

  async getAccount(accountId: string): Promise<Account> {
    const response = await this.request.get(`services/bank/accounts/${accountId}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok()) {
      throw new Error(`GET account ${accountId} thất bại: ${response.status()}`);
    }
    return (await response.json()) as Account;
  }

  async getBalance(accountId: string): Promise<number> {
    return (await this.getAccount(accountId)).balance;
  }

  async transfer(fromAccountId: string, toAccountId: string, amount: number) {
    const response = await this.request.post('services/bank/transfer', {
      params: { fromAccountId, toAccountId, amount },
      headers: { Accept: 'application/json' },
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
        headers: { Accept: 'application/json' },
      });
      if (response.ok()) return (await response.json()) as Account;

      status = response.status();
      if (status !== 400) break;
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
    throw new Error(`create account thất bại: ${status}`);
  }
}
