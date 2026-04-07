'use client';

import { useState, useEffect, useCallback } from 'react';
import type { DashboardStats, SpendingByCategory, MonthlyTrend } from '@/types';

export function useAnalytics() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [spendingByCategory, setSpendingByCategory] = useState<SpendingByCategory[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, catRes, trendRes] = await Promise.all([
        fetch('/api/analytics?metric=dashboard'),
        fetch('/api/analytics?metric=byCategory'),
        fetch('/api/analytics?metric=monthlyTrend'),
      ]);
      const [statsData, catData, trendData] = await Promise.all([
        statsRes.json(),
        catRes.json(),
        trendRes.json(),
      ]);
      if (statsData.success) setDashboardStats(statsData.data);
      if (catData.success) setSpendingByCategory(catData.data);
      if (trendData.success) setMonthlyTrend(trendData.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { dashboardStats, spendingByCategory, monthlyTrend, loading, refetch: fetchDashboard };
}
