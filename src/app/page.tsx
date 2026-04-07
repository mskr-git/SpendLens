'use client';

import { useAnalytics } from '@/hooks/useAnalytics';
import { useEffect, useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { CATEGORY_ICONS } from '@/lib/constants';
import {
  TrendingDown, TrendingUp, Wallet, ArrowLeftRight,
  ChevronRight, Calendar,
} from 'lucide-react';
import Link from 'next/link';
import type { TransactionWithCategory, BillWithCategory } from '@/types';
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
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, BarElement, Title, Tooltip, Legend, Filler
);

export default function DashboardPage() {
  const { dashboardStats, spendingByCategory, monthlyTrend, loading } = useAnalytics();
  const [recentTx, setRecentTx] = useState<TransactionWithCategory[]>([]);
  const [upcomingBills, setUpcomingBills] = useState<BillWithCategory[]>([]);

  useEffect(() => {
    fetch('/api/transactions?pageSize=5&sortBy=date&sortOrder=desc')
      .then(r => r.json())
      .then(d => { if (d.success) setRecentTx(d.data); });
    fetch('/api/bills?active=true')
      .then(r => r.json())
      .then(d => { if (d.success) setUpcomingBills(d.data.slice(0, 4)); });
  }, []);

  if (loading || !dashboardStats) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your financial overview</p>
        </div>
        <div className="kpi-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton skeleton-card" />
          ))}
        </div>
        <div className="grid-2 mt-8">
          <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-xl)' }} />
          <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-xl)' }} />
        </div>
      </div>
    );
  }

  const trendData = {
    labels: monthlyTrend.map(t => t.month),
    datasets: [
      {
        label: 'Income',
        data: monthlyTrend.map(t => t.income),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#22c55e',
      },
      {
        label: 'Expense',
        data: monthlyTrend.map(t => t.expense),
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#f43f5e',
      },
    ],
  };

  const categoryData = {
    labels: spendingByCategory.map(c => c.categoryName),
    datasets: [{
      data: spendingByCategory.map(c => c.total),
      backgroundColor: spendingByCategory.map(c => c.categoryColor),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your financial overview at a glance</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card animate-slide-up stagger-1">
          <div className="kpi-card-icon expense">
            <TrendingDown size={22} />
          </div>
          <div className="kpi-card-label">Total Expenses</div>
          <div className="kpi-card-value">{formatCurrency(dashboardStats.totalExpenseThisMonth)}</div>
          {dashboardStats.expenseChange !== 0 && (
            <div className={`kpi-card-change ${dashboardStats.expenseChange > 0 ? 'negative' : 'positive'}`}>
              {dashboardStats.expenseChange > 0 ? '↑' : '↓'} {Math.abs(dashboardStats.expenseChange)}% from last month
            </div>
          )}
        </div>

        <div className="kpi-card animate-slide-up stagger-2">
          <div className="kpi-card-icon income">
            <TrendingUp size={22} />
          </div>
          <div className="kpi-card-label">Total Income</div>
          <div className="kpi-card-value">{formatCurrency(dashboardStats.totalIncomeThisMonth)}</div>
          {dashboardStats.incomeChange !== 0 && (
            <div className={`kpi-card-change ${dashboardStats.incomeChange > 0 ? 'positive' : 'negative'}`}>
              {dashboardStats.incomeChange > 0 ? '↑' : '↓'} {Math.abs(dashboardStats.incomeChange)}% from last month
            </div>
          )}
        </div>

        <div className="kpi-card animate-slide-up stagger-3">
          <div className="kpi-card-icon balance">
            <Wallet size={22} />
          </div>
          <div className="kpi-card-label">Net Balance</div>
          <div className="kpi-card-value" style={{ color: dashboardStats.netBalance >= 0 ? 'var(--color-income)' : 'var(--color-expense)' }}>
            {dashboardStats.netBalance >= 0 ? '+' : ''}{formatCurrency(dashboardStats.netBalance)}
          </div>
        </div>

        <div className="kpi-card animate-slide-up stagger-4">
          <div className="kpi-card-icon count">
            <ArrowLeftRight size={22} />
          </div>
          <div className="kpi-card-label">Transactions</div>
          <div className="kpi-card-value">{dashboardStats.transactionCount}</div>
          {dashboardStats.topCategory !== 'N/A' && (
            <div className="kpi-card-change" style={{ background: 'var(--color-primary-muted)', color: 'var(--color-primary)' }}>
              Top: {dashboardStats.topCategory}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-8">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Spending Trend</h3>
            <span className="text-xs text-muted">Last 6 months</span>
          </div>
          <div className="chart-container">
            {monthlyTrend.length > 0 ? (
              <Line
                data={trendData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#9898b8', usePointStyle: true, padding: 20 } },
                    tooltip: {
                      backgroundColor: 'rgba(22, 22, 42, 0.9)',
                      titleColor: '#f0f0f8',
                      bodyColor: '#9898b8',
                      borderColor: 'rgba(99, 102, 241, 0.2)',
                      borderWidth: 1,
                      padding: 12,
                      cornerRadius: 8,
                      callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0)}`,
                      },
                    },
                  },
                  scales: {
                    x: { grid: { color: 'rgba(148, 163, 184, 0.06)' }, ticks: { color: '#6868a0' } },
                    y: {
                      grid: { color: 'rgba(148, 163, 184, 0.06)' },
                      ticks: { color: '#6868a0', callback: (v) => formatCurrency(v as number) },
                    },
                  },
                }}
                height={260}
              />
            ) : (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <p className="text-muted text-sm">No data yet. Add transactions to see trends.</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Spending by Category</h3>
            <span className="text-xs text-muted">This month</span>
          </div>
          <div className="chart-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {spendingByCategory.length > 0 ? (
              <div style={{ maxWidth: 280 }}>
                <Doughnut
                  data={categoryData}
                  options={{
                    responsive: true,
                    cutout: '65%',
                    plugins: {
                      legend: { position: 'bottom', labels: { color: '#9898b8', usePointStyle: true, padding: 12, font: { size: 11 } } },
                      tooltip: {
                        backgroundColor: 'rgba(22, 22, 42, 0.9)',
                        titleColor: '#f0f0f8',
                        bodyColor: '#9898b8',
                        borderColor: 'rgba(99, 102, 241, 0.2)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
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
                <p className="text-muted text-sm">No expenses this month yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions & Upcoming Bills */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Transactions</h3>
            <Link href="/transactions" className="btn btn-ghost btn-sm">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {recentTx.length > 0 ? (
            <div className="flex flex-col gap-3">
              {recentTx.map(tx => (
                <div key={tx.id} className="flex items-center gap-3" style={{ padding: 'var(--space-2) 0', borderBottom: '1px solid var(--color-divider)' }}>
                  <div
                    className="category-icon-wrapper"
                    style={{ background: `${tx.category.color}20` }}
                  >
                    {CATEGORY_ICONS[tx.category.icon] || CATEGORY_ICONS['other']}
                  </div>
                  <div className="flex-1" style={{ minWidth: 0 }}>
                    <div className="text-sm font-medium truncate">{tx.description}</div>
                    <div className="text-xs text-muted">{tx.category.name}</div>
                  </div>
                  <div className={`table-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <p className="text-muted text-sm">No transactions yet.</p>
              <Link href="/transactions" className="btn btn-primary btn-sm mt-4">
                Add Transaction
              </Link>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Bills</h3>
            <Link href="/bills" className="btn btn-ghost btn-sm">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {upcomingBills.length > 0 ? (
            <div className="flex flex-col gap-3">
              {upcomingBills.map(bill => {
                const dueDate = new Date(bill.nextDueDate);
                const now = new Date();
                const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const badgeClass = daysUntil < 0 ? 'overdue' : daysUntil <= 3 ? 'soon' : 'upcoming';
                const badgeText = daysUntil < 0 ? 'Overdue' : daysUntil === 0 ? 'Due today' : `${daysUntil}d left`;

                return (
                  <div key={bill.id} className="flex items-center gap-3" style={{ padding: 'var(--space-2) 0', borderBottom: '1px solid var(--color-divider)' }}>
                    <div
                      className="category-icon-wrapper"
                      style={{ background: `${bill.category.color}20` }}
                    >
                      {CATEGORY_ICONS[bill.category.icon] || '📋'}
                    </div>
                    <div className="flex-1" style={{ minWidth: 0 }}>
                      <div className="text-sm font-medium truncate">{bill.name}</div>
                      <div className="text-xs text-muted flex items-center gap-1">
                        <Calendar size={10} /> {bill.frequency}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="table-amount expense">{formatCurrency(bill.amount)}</div>
                      <span className={`bill-due-badge ${badgeClass}`}>{badgeText}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <p className="text-muted text-sm">No bills set up yet.</p>
              <Link href="/bills" className="btn btn-primary btn-sm mt-4">
                Add Bill
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
