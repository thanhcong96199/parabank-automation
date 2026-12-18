import { test, expect } from '../../src/fixtures';
import { TransactionSchema } from '../../src/api/schemas';

const JSON_HEADERS = { Accept: 'application/json' };
const AMOUNT = 42;

test.describe('API - Transactions', () => {
  test.beforeEach(async ({ accountsApi, apiAccountPair: { fromAccountId, toAccountId } }) => {
    await accountsApi.transfer(fromAccountId, toAccountId, AMOUNT);
  });

  test('TC74 - Lịch sử giao dịch ghi nhận cả 2 phía của lần chuyển tiền', async ({
    request,
    apiAccountPair: { fromAccountId, toAccountId },
  }) => {
    const sent = await request.get(`services/bank/accounts/${fromAccountId}/transactions`, {
      headers: JSON_HEADERS,
    });
    const received = await request.get(`services/bank/accounts/${toAccountId}/transactions`, {
      headers: JSON_HEADERS,
    });

    expect(sent.status()).toBe(200);
    expect(received.status()).toBe(200);
    const sentList = TransactionSchema.array().parse(await sent.json());
    const receivedList = TransactionSchema.array().parse(await received.json());

    expect(sentList).toContainEqual(
      expect.objectContaining({
        type: 'Debit',
        amount: AMOUNT,
        description: 'Funds Transfer Sent',
      }),
    );
    expect(receivedList).toContainEqual(
      expect.objectContaining({
        type: 'Credit',
        amount: AMOUNT,
        description: 'Funds Transfer Received',
      }),
    );
  });

  test('TC75 - Lấy một giao dịch theo id', async ({
    request,
    accountsApi,
    apiAccountPair: { fromAccountId },
  }) => {
    const [first] = await accountsApi.getTransactions(fromAccountId);

    const response = await request.get(`services/bank/transactions/${first.id}`, {
      headers: JSON_HEADERS,
    });

    expect(response.status()).toBe(200);
    expect(TransactionSchema.parse(await response.json())).toEqual(first);
  });

  test('TC76 - Lọc giao dịch theo số tiền', async ({
    request,
    apiAccountPair: { fromAccountId },
  }) => {
    const response = await request.get(
      `services/bank/accounts/${fromAccountId}/transactions/amount/${AMOUNT}`,
      { headers: JSON_HEADERS },
    );

    expect(response.status()).toBe(200);
    const transactions = TransactionSchema.array().parse(await response.json());
    expect(transactions).toHaveLength(1);
    expect(transactions[0]).toMatchObject({ amount: AMOUNT, type: 'Debit' });
  });
});
