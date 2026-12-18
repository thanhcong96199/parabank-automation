import { z } from 'zod';

/**
 * Hình dạng dữ liệu mà REST API của ParaBank trả về (khi gửi Accept: application/json).
 * Dùng cho 2 việc: kiểm tra response trong test API (schema.parse ném lỗi nếu sai)
 * và sinh kiểu TypeScript cho lớp API client (z.infer).
 */
export const AddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
});

export const CustomerSchema = z.object({
  id: z.number().int().positive(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  address: AddressSchema,
  phoneNumber: z.string(),
  ssn: z.string(),
});

export const AccountSchema = z.object({
  id: z.number().int().positive(),
  customerId: z.number().int().positive(),
  type: z.enum(['CHECKING', 'SAVINGS', 'LOAN']),
  balance: z.number(),
});

export const TransactionSchema = z.object({
  id: z.number().int().positive(),
  accountId: z.number().int().positive(),
  type: z.enum(['Credit', 'Debit']),
  /** Milliseconds, 00:00 UTC của ngày giao dịch. */
  date: z.number().int(),
  amount: z.number(),
  description: z.string(),
});

export type Customer = z.infer<typeof CustomerSchema>;
export type Account = z.infer<typeof AccountSchema>;
export type Transaction = z.infer<typeof TransactionSchema>;

/** Mã loại tài khoản mà API createAccount nhận. */
export const ACCOUNT_TYPE = { CHECKING: 0, SAVINGS: 1 } as const;
