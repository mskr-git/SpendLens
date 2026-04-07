'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Category } from '@/types';

export function useCategories(type?: string) {
  const [categories, setCategories] = useState<(Category & { _count?: { transactions: number; bills: number; budgets: number } })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const url = type ? `/api/categories?type=${type}` : '/api/categories';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) setCategories(data.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, refetch: fetchCategories };
}
