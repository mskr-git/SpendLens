import { z } from 'zod';

export const createBudgetSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2100),
  categoryId: z.string().min(1, 'Category is required'),
});

export const updateBudgetSchema = z.object({
  amount: z.number().positive('Amount must be positive').optional(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
