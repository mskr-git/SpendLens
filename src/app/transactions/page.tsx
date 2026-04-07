'use client';

import { useState } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { useApp } from '@/components/providers/AppProvider';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatCurrency, formatDate, formatDateForInput } from '@/lib/utils';
import { CATEGORY_ICONS, PAYMENT_METHODS } from '@/lib/constants';
import {
  Plus, Search, Filter, Download, Trash2, Edit2,
  ChevronLeft, ChevronRight, ArrowLeftRight,
} from 'lucide-react';
import type { TransactionFormData } from '@/types';

export default function TransactionsPage() {
  const { transactions, pagination, filters, loading, updateFilters, setPage, refetch } = useTransactions();
  const { categories } = useCategories();
  const { addToast } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [formData, setFormData] = useState<TransactionFormData>({
    amount: 0,
    type: 'expense',
    description: '',
    notes: '',
    paymentMethod: 'cash',
    date: formatDateForInput(new Date()),
    categoryId: '',
  });

  const resetForm = () => {
    setFormData({
      amount: 0, type: 'expense', description: '', notes: '',
      paymentMethod: 'cash', date: formatDateForInput(new Date()), categoryId: '',
    });
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (tx: typeof transactions[0]) => {
    setFormData({
      amount: tx.amount,
      type: tx.type as 'income' | 'expense',
      description: tx.description,
      notes: tx.notes || '',
      paymentMethod: tx.paymentMethod,
      date: formatDateForInput(tx.date),
      categoryId: tx.categoryId,
    });
    setEditingId(tx.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/transactions/${editingId}` : '/api/transactions';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, amount: Number(formData.amount) }),
      });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: editingId ? 'Transaction updated!' : 'Transaction added!' });
        setShowForm(false);
        resetForm();
        refetch();
      } else {
        addToast({ type: 'error', message: data.error || 'Something went wrong' });
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to save transaction' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: 'Transaction deleted' });
        refetch();
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to delete' });
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (filters.type) params.set('type', filters.type);
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    window.open(`/api/export?${params.toString()}`, '_blank');
  };

  const filteredCategories = categories.filter(c =>
    formData.type === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">{pagination.total} total transactions</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} /> Export
          </button>
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="header-search" style={{ width: 240 }}>
          <Search className="header-search-icon" size={16} />
          <input
            className="header-search-input"
            placeholder="Search transactions..."
            value={filters.search || ''}
            onChange={e => updateFilters({ search: e.target.value })}
          />
        </div>

        <button
          className={`filter-chip ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={12} /> Filters
        </button>

        <button
          className={`filter-chip ${filters.type === 'expense' ? 'active' : ''}`}
          onClick={() => updateFilters({ type: filters.type === 'expense' ? undefined : 'expense' })}
        >
          Expenses
        </button>
        <button
          className={`filter-chip ${filters.type === 'income' ? 'active' : ''}`}
          onClick={() => updateFilters({ type: filters.type === 'income' ? undefined : 'income' })}
        >
          Income
        </button>
      </div>

      {showFilters && (
        <div className="card mb-6 animate-slide-up">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={filters.categoryId || ''}
                onChange={e => updateFilters({ categoryId: e.target.value || undefined })}
              >
                <option value="">All Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select
                className="form-select"
                value={filters.paymentMethod || ''}
                onChange={e => updateFilters({ paymentMethod: e.target.value || undefined })}
              >
                <option value="">All Methods</option>
                {PAYMENT_METHODS.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">From Date</label>
              <input
                className="form-input"
                type="date"
                value={filters.dateFrom || ''}
                onChange={e => updateFilters({ dateFrom: e.target.value || undefined })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">To Date</label>
              <input
                className="form-input"
                type="date"
                value={filters.dateTo || ''}
                onChange={e => updateFilters({ dateTo: e.target.value || undefined })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton" style={{ height: 56, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : transactions.length > 0 ? (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'right', width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td className="text-muted text-sm">{formatDate(tx.date)}</td>
                    <td>
                      <div className="font-medium">{tx.description}</div>
                      {tx.notes && <div className="text-xs text-muted truncate" style={{ maxWidth: 200 }}>{tx.notes}</div>}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span>{CATEGORY_ICONS[tx.category.icon] || '📌'}</span>
                        <span className="text-sm">{tx.category.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {PAYMENT_METHODS.find(m => m.value === tx.paymentMethod)?.label || tx.paymentMethod}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`table-amount ${tx.type}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="btn btn-ghost btn-icon sm" onClick={() => openEdit(tx)} title="Edit">
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-ghost btn-icon sm" onClick={() => setConfirmDelete(tx.id)} title="Delete" style={{ color: 'var(--color-danger)' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                disabled={pagination.page <= 1}
                onClick={() => setPage(pagination.page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === pagination.totalPages || Math.abs(p - pagination.page) <= 1)
                .map((p, idx, arr) => (
                  <span key={p}>
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span className="pagination-info">...</span>
                    )}
                    <button
                      className={`pagination-btn ${p === pagination.page ? 'active' : ''}`}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  </span>
                ))}
              <button
                className="pagination-btn"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage(pagination.page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <ArrowLeftRight size={28} />
            </div>
            <h3 className="empty-state-title">No transactions found</h3>
            <p className="empty-state-text">
              {filters.search || filters.type || filters.categoryId
                ? 'Try adjusting your filters'
                : 'Add your first transaction to start tracking'}
            </p>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Transaction
            </button>
          </div>
        </div>
      )}

      {/* Transaction Form Modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); resetForm(); }} title={editingId ? 'Edit Transaction' : 'New Transaction'}>
        <form onSubmit={handleSubmit}>
          {/* Type Toggle */}
          <div className="form-group">
            <div className="tabs">
              <button
                type="button"
                className={`tab ${formData.type === 'expense' ? 'active' : ''}`}
                onClick={() => setFormData(p => ({ ...p, type: 'expense', categoryId: '' }))}
              >
                Expense
              </button>
              <button
                type="button"
                className={`tab ${formData.type === 'income' ? 'active' : ''}`}
                onClick={() => setFormData(p => ({ ...p, type: 'income', categoryId: '' }))}
              >
                Income
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                value={formData.amount || ''}
                onChange={e => setFormData(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                className="form-input"
                type="date"
                required
                value={formData.date}
                onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <input
              className="form-input"
              type="text"
              required
              placeholder="What was this for?"
              value={formData.description}
              onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                required
                value={formData.categoryId}
                onChange={e => setFormData(p => ({ ...p, categoryId: e.target.value }))}
              >
                <option value="">Select category</option>
                {filteredCategories.map(c => (
                  <option key={c.id} value={c.id}>{CATEGORY_ICONS[c.icon] || '📌'} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select
                className="form-select"
                value={formData.paymentMethod}
                onChange={e => setFormData(p => ({ ...p, paymentMethod: e.target.value }))}
              >
                {PAYMENT_METHODS.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              className="form-textarea"
              placeholder="Optional notes..."
              value={formData.notes || ''}
              onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); resetForm(); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
