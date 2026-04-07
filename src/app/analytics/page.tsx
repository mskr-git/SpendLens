'use client';

import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/utils';
import { MONTHS } from '@/lib/constants';
import type { SpendingByCategory, MonthlyTrend } from '@/types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, BarElement, Title, Tooltip, Legend, Filler
);

export default function AnalyticsPage() {
  const [spendingByCategory, setSpendingByCategory] = useState<SpendingByCategory[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(6);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/analytics?metric=byCategory').then(r => r.json()),
      fetch(`/api/analytics?metric=monthlyTrend&months=${months}`).then(r => r.json()),
    ]).then(([catData, trendData]) => {
      if (catData.success) setSpendingByCategory(catData.data);
      if (trendData.success) setMonthlyTrend(trendData.data);
    }).finally(() => setLoading(false));
  }, [months]);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Detailed spending insights</p>
        </div>
        <div className="grid-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 350, borderRadius: 'var(--radius-xl)' }} />
          ))}
        </div>
      </div>
    );
  }

  const barData = {
    labels: monthlyTrend.map(t => `${t.month} ${t.year}`),
    datasets: [
      {
        label: 'Income',
        data: monthlyTrend.map(t => t.income),
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderRadius: 6,
        borderSkipped: false,
      },
      {
        label: 'Expense',
        data: monthlyTrend.map(t => t.expense),
        backgroundColor: 'rgba(244, 63, 94, 0.7)',
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const netData = {
    labels: monthlyTrend.map(t => t.month),
    datasets: [{
      label: 'Net Savings',
      data: monthlyTrend.map(t => t.net),
      borderColor: '#6366f1',
      backgroundColor: (context: { chart: { ctx: CanvasRenderingContext2D; chartArea?: { top?: number; bottom?: number } } }) => {
        const ctx = context.chart.ctx;
        const area = context.chart.chartArea;
        if (!area) return 'rgba(99, 102, 241, 0.1)';
        const gradient = ctx.createLinearGradient(0, area.top ?? 0, 0, area.bottom ?? 300);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0.01)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointBackgroundColor: '#6366f1',
      pointBorderColor: '#1a1a2e',
      pointBorderWidth: 2,
    }],
  };

  const categoryPieData = {
    labels: spendingByCategory.map(c => c.categoryName),
    datasets: [{
      data: spendingByCategory.map(c => c.total),
      backgroundColor: spendingByCategory.map(c => c.categoryColor),
      borderWidth: 0,
      hoverOffset: 10,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: '#9898b8', usePointStyle: true, padding: 16 } },
      tooltip: {
        backgroundColor: 'rgba(22, 22, 42, 0.95)',
        titleColor: '#f0f0f8',
        bodyColor: '#9898b8',
        borderColor: 'rgba(99, 102, 241, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(148, 163, 184, 0.06)' }, ticks: { color: '#6868a0' } },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.06)' },
        ticks: { color: '#6868a0', callback: (v: string | number) => formatCurrency(Number(v)) },
      },
    },
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Detailed spending insights & trends</p>
        </div>
        <div className="tabs">
          {[3, 6, 12].map(m => (
            <button key={m} className={`tab ${months === m ? 'active' : ''}`} onClick={() => setMonths(m)}>
              {m}M
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2 mb-8">
        {/* Income vs Expense */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Income vs Expense</h3>
          </div>
          <div className="chart-container">
            {monthlyTrend.length > 0 ? (
              <Bar data={barData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    ...chartOptions.plugins.tooltip,
                    callbacks: {
                      label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0)}`,
                    },
                  },
                },
              }} height={280} />
            ) : (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <p className="text-muted text-sm">No data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Net Savings Trend */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Net Savings Trend</h3>
          </div>
          <div className="chart-container">
            {monthlyTrend.length > 0 ? (
              <Line data={netData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    ...chartOptions.plugins.tooltip,
                    callbacks: {
                      label: (ctx) => `Net: ${formatCurrency(ctx.parsed.y ?? 0)}`,
                    },
                  },
                },
              }} height={280} />
            ) : (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <p className="text-muted text-sm">No data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Spending by Category */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Spending by Category</h3>
            <span className="text-xs text-muted">This month</span>
          </div>
          <div className="chart-container" style={{ display: 'flex', justifyContent: 'center' }}>
            {spendingByCategory.length > 0 ? (
              <div style={{ maxWidth: 300 }}>
                <Doughnut
                  data={categoryPieData}
                  options={{
                    responsive: true,
                    cutout: '60%',
                    plugins: {
                      legend: { position: 'bottom', labels: { color: '#9898b8', usePointStyle: true, padding: 12, font: { size: 11 } } },
                      tooltip: {
                        ...chartOptions.plugins.tooltip,
                        callbacks: {
                          label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed)} (${spendingByCategory[ctx.dataIndex]?.percentage}%)`,
                        },
                      },
                    },
                  }}
                />
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <p className="text-muted text-sm">No expenses this month</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Categories Table */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Spending Categories</h3>
          </div>
          {spendingByCategory.length > 0 ? (
            <div className="flex flex-col gap-3">
              {spendingByCategory.slice(0, 8).map((cat, idx) => (
                <div key={cat.categoryId} className="flex items-center gap-3">
                  <span className="text-xs text-muted" style={{ width: 20, textAlign: 'center' }}>#{idx + 1}</span>
                  <div className="category-dot" style={{ background: cat.categoryColor }} />
                  <span className="flex-1 text-sm font-medium">{cat.categoryName}</span>
                  <span className="text-sm font-semibold">{formatCurrency(cat.total)}</span>
                  <span className="badge badge-neutral" style={{ minWidth: 44, justifyContent: 'center' }}>{cat.percentage}%</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <p className="text-muted text-sm">No spending data yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
