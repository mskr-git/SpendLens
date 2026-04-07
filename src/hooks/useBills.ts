'use client';

import { useState, useEffect, useCallback } from 'react';
import type { BillWithCategory } from '@/types';

export function useBills() {
  const [bills, setBills] = useState<BillWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBills = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bills');
      const data = await res.json();
      if (data.success) setBills(data.data);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  return { bills, loading, refetch: fetchBills };
}
