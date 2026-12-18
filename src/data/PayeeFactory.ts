import { faker } from '@faker-js/faker';

/** Dữ liệu form Bill Pay. Mọi giá trị là chuỗi vì được gõ vào ô input. */
export type Payee = {
  payeeName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  account: string;
  verifyAccount: string;
  amount: string;
};

/**
 * Sinh một bộ dữ liệu Bill Pay hợp lệ. verifyAccount mặc định bằng account
 * (kể cả khi account được ghi đè), trừ khi verifyAccount cũng được ghi đè.
 */
export function createPayee(overrides: Partial<Payee> = {}): Payee {
  const account = overrides.account ?? faker.string.numeric(6);
  return {
    payeeName: faker.company.name(),
    address: faker.location.streetAddress(),
    city: faker.location.city(),
    state: faker.location.state(),
    zipCode: faker.location.zipCode(),
    phone: faker.string.numeric(10),
    account,
    verifyAccount: account,
    amount: '10',
    ...overrides,
  };
}
