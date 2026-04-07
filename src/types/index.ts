// Re-export Prisma types
export type { Category, Transaction, Bill, Budget } from '@/generated/prisma/client';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Form/Input types
export interface TransactionFormData {
  amount: number;
  type: 'income' | 'expense';
  description: string;
  notes?: string;
  paymentMethod: string;
  date: string;
  categoryId: string;
  billId?: string;
}

export interface BillFormData {
  name: string;
  amount: number;
  frequency: string;
  dueDay: number;
  isActive: boolean;
  categoryId: string;
  nextDueDate: string;
}

export interface BudgetFormData {
  amount: number;
  month: number;
  year: number;
  categoryId: string;
}

export interface CategoryFormData {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

// Filter types
export interface TransactionFilters {
  search?: string;
  type?: 'income' | 'expense';
  categoryId?: string;
  paymentMethod?: string;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Analytics types
export interface SpendingByCategory {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  year: number;
  monthNum: number;
  income: number;
  expense: number;
  net: number;
}

export interface DailySpending {
  date: string;
  amount: number;
}

export interface DashboardStats {
  totalExpenseThisMonth: number;
  totalIncomeThisMonth: number;
  netBalance: number;
  transactionCount: number;
  expenseChange: number; // % change from last month
  incomeChange: number;
  topCategory: string;
  topCategoryAmount: number;
}

// Transaction with relations
export interface TransactionWithCategory {
  id: string;
  amount: number;
  type: string;
  description: string;
  notes: string | null;
  paymentMethod: string;
  date: string | Date;
  categoryId: string;
  billId: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  category: {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: string;
  };
}

// Bill with relations
export interface BillWithCategory {
  id: string;
  name: string;
  amount: number;
  frequency: string;
  dueDay: number;
  isActive: boolean;
  categoryId: string;
  nextDueDate: string | Date;
  createdAt: string | Date;
  category: {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: string;
  };
}

// Budget with relations and spending
export interface BudgetWithSpending {
  id: string;
  amount: number;
  month: number;
  year: number;
  categoryId: string;
  createdAt: string | Date;
  category: {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: string;
  };
  spent: number;
  percentage: number;
}

// Toast notification type
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

// Theme type
export type Theme = 'dark' | 'light';
