import { ApiClient } from './ApiClient';
import { Account, Transaction } from './schemas';

/** Các endpoint về tài khoản: số dư, giao dịch, mở tài khoản, chuyển tiền. */
export class AccountsApi extends ApiClient {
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

  async createAccount(
    customerId: string | number,
    type: number,
    fromAccountId: string | number,
  ): Promise<Account> {
    const response = await this.postWithRetry(
      'services/bank/createAccount',
      { customerId, newAccountType: type, fromAccountId },
      'Create account',
    );
    return (await response.json()) as Account;
  }

  /** API trả về một câu chữ ("Successfully transferred..."), không phải JSON → không đọc body. */
  async transfer(fromAccountId: string, toAccountId: string, amount: number) {
    await this.postWithRetry(
      'services/bank/transfer',
      { fromAccountId, toAccountId, amount },
      `Transfer ${fromAccountId} → ${toAccountId}`,
    );
  }
}
