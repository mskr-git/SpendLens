export const APP_NAME = 'SpendLens';
export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';
export const CURRENCY_LOCALE = 'en-IN';

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', icon: 'banknote' },
  { value: 'card', label: 'Card', icon: 'credit-card' },
  { value: 'upi', label: 'UPI', icon: 'smartphone' },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: 'landmark' },
  { value: 'other', label: 'Other', icon: 'wallet' },
] as const;

export const TRANSACTION_TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
] as const;

export const BILL_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  food: '🍔',
  transport: '🚗',
  shopping: '🛍️',
  entertainment: '🎬',
  health: '🏥',
  education: '📚',
  utilities: '💡',
  rent: '🏠',
  insurance: '🛡️',
  subscriptions: '📱',
  travel: '✈️',
  groceries: '🛒',
  salary: '💰',
  freelance: '💻',
  investment: '📈',
  gifts: '🎁',
  personal: '👤',
  other: '📌',
};

export const CATEGORY_COLORS: string[] = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f43f5e', // rose
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#a855f7', // purple
];

export const ITEMS_PER_PAGE = 15;

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
