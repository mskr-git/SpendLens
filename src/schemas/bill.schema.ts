import { z } from 'zod';

export const createBillSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  amount: z.number().positive('Amount must be positive'),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).default('monthly'),
  dueDay: z.number().int().min(1).max(31).default(1),
  isActive: z.boolean().default(true),
  categoryId: z.string().min(1, 'Category is required'),
  nextDueDate: z.string().min(1, 'Next due date is required'),
});

export const updateBillSchema = createBillSchema.partial();

export type CreateBillInput = z.infer<typeof createBillSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
