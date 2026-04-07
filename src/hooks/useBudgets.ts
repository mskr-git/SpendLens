'use client';

import { useState, useEffect, useCallback } from 'react';
import type { BudgetWithSpending } from '@/types';

export function useBudgets(month?: number, year?: number) {
  const [budgets, setBudgets] = useState<BudgetWithSpending[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const m = month || now.getMonth() + 1;
  const y = year || now.getFullYear();

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/budgets?month=${m}&year=${y}`);
      const data = await res.json();
      if (data.success) setBudgets(data.data);
    } catch (error) {
      console.error('Error fetching budgets:', error);
    } finally {
      setLoading(false);
    }
  }, [m, y]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  return { budgets, loading, refetch: fetchBudgets };
}
