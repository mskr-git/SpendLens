import { z } from 'zod';

export const createTransactionSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['income', 'expense']),
  description: z.string().min(1, 'Description is required').max(200, 'Description too long'),
  notes: z.string().max(500, 'Notes too long').optional().nullable(),
  paymentMethod: z.enum(['cash', 'card', 'upi', 'bank_transfer', 'other']).default('cash'),
  date: z.string().min(1, 'Date is required'),
  categoryId: z.string().min(1, 'Category is required'),
  billId: z.string().optional().nullable(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
