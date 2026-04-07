'use client';

import { useState } from 'react';
import { useBudgets } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { useApp } from '@/components/providers/AppProvider';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatCurrency } from '@/lib/utils';
import { CATEGORY_ICONS, MONTHS } from '@/lib/constants';
import { Plus, PiggyBank, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BudgetFormData } from '@/types';

export default function BudgetsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const { budgets, loading, refetch } = useBudgets(month, year);
  const { categories } = useCategories('expense');
  const { addToast } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState<BudgetFormData>({
    amount: 0,
    month,
    year,
    categoryId: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, amount: Number(formData.amount), month, year }),
      });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: 'Budget set!' });
        setShowForm(false);
        setFormData({ amount: 0, month, year, categoryId: '' });
        refetch();
      } else {
        addToast({ type: 'error', message: data.error || 'Something went wrong' });
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to set budget' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/budgets/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: 'Budget removed' });
        refetch();
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to delete budget' });
    }
  };

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const existingCategoryIds = new Set(budgets.map(b => b.categoryId));
  const availableCategories = categories.filter(c => !existingCategoryIds.has(c.id));

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">
            {formatCurrency(totalSpent)} of {formatCurrency(totalBudget)} spent ({overallPercentage}%)
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button className="btn btn-ghost btn-icon" onClick={prevMonth}>
              <ChevronLeft size={18} />
            </button>
            <span className="font-semibold" style={{ minWidth: 120, textAlign: 'center' }}>
              {MONTHS[month - 1]} {year}
            </span>
            <button className="btn btn-ghost btn-icon" onClick={nextMonth}>
              <ChevronRight size={18} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={availableCategories.length === 0}>
            <Plus size={16} /> Set Budget
          </button>
        </div>
      </div>

      {/* Overall Progress */}
      {budgets.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold">Overall Budget</span>
            <span className="text-sm text-muted">{formatCurrency(totalSpent)} / {formatCurrency(totalBudget)}</span>
          </div>
          <div className="progress-bar-track" style={{ height: 12 }}>
            <div
              className={`progress-bar-fill ${overallPercentage < 70 ? 'safe' : overallPercentage < 90 ? 'warning' : 'danger'}`}
              style={{ width: `${Math.min(overallPercentage, 100)}%` }}
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="budget-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 160 }} />
          ))}
        </div>
      ) : budgets.length > 0 ? (
        <div className="budget-grid">
          {budgets.map(budget => {
            const pct = budget.percentage;
            const status = pct < 70 ? 'safe' : pct < 90 ? 'warning' : 'danger';
            return (
              <div key={budget.id} className={`budget-card ${pct >= 100 ? 'over-budget' : ''}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="category-icon-wrapper"
                      style={{ background: `${budget.category.color}20` }}
                    >
                      {CATEGORY_ICONS[budget.category.icon] || '📌'}
                    </div>
                    <div>
                      <div className="font-semibold">{budget.category.name}</div>
                      <div className="text-xs text-muted">{formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}</div>
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon sm"
                    onClick={() => setConfirmDelete(budget.id)}
                    style={{ color: 'var(--color-danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="progress-bar-container">
                  <div className="progress-bar-track">
                    <div
                      className={`progress-bar-fill ${status}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="progress-bar-label">
                    <span>{pct}% used</span>
                    <span>{formatCurrency(Math.max(budget.amount - budget.spent, 0))} left</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <PiggyBank size={28} />
            </div>
            <h3 className="empty-state-title">No budgets set</h3>
            <p className="empty-state-text">Set spending limits for your categories to stay on track</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Set Budget
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Set Budget">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              required
              value={formData.categoryId}
              onChange={e => setFormData(p => ({ ...p, categoryId: e.target.value }))}
            >
              <option value="">Select category</option>
              {availableCategories.map(c => (
                <option key={c.id} value={c.id}>{CATEGORY_ICONS[c.icon]} {c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Budget Limit (₹) *</label>
            <input
              className="form-input"
              type="number"
              step="100"
              min="0"
              required
              placeholder="e.g., 5000"
              value={formData.amount || ''}
              onChange={e => setFormData(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))}
            />
          </div>

          <div className="text-sm text-muted mb-4">
            Budget for <strong>{MONTHS[month - 1]} {year}</strong>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Set Budget</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Remove Budget"
        message="Are you sure you want to remove this budget?"
        confirmLabel="Remove"
        danger
      />
    </div>
  );
}
