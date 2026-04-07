'use client';

import { useState } from 'react';
import { useBills } from '@/hooks/useBills';
import { useCategories } from '@/hooks/useCategories';
import { useApp } from '@/components/providers/AppProvider';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatCurrency, formatDateForInput } from '@/lib/utils';
import { CATEGORY_ICONS, BILL_FREQUENCIES } from '@/lib/constants';
import { Plus, Receipt, Calendar, Trash2, Edit2, Power } from 'lucide-react';
import type { BillFormData } from '@/types';

export default function BillsPage() {
  const { bills, loading, refetch } = useBills();
  const { categories } = useCategories('expense');
  const { addToast } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState<BillFormData>({
    name: '',
    amount: 0,
    frequency: 'monthly',
    dueDay: 1,
    isActive: true,
    categoryId: '',
    nextDueDate: formatDateForInput(new Date()),
  });

  const resetForm = () => {
    setFormData({
      name: '', amount: 0, frequency: 'monthly', dueDay: 1,
      isActive: true, categoryId: '', nextDueDate: formatDateForInput(new Date()),
    });
    setEditingId(null);
  };

  const openEdit = (bill: typeof bills[0]) => {
    setFormData({
      name: bill.name,
      amount: bill.amount,
      frequency: bill.frequency,
      dueDay: bill.dueDay,
      isActive: bill.isActive,
      categoryId: bill.categoryId,
      nextDueDate: formatDateForInput(bill.nextDueDate),
    });
    setEditingId(bill.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/bills/${editingId}` : '/api/bills';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, amount: Number(formData.amount), dueDay: Number(formData.dueDay) }),
      });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: editingId ? 'Bill updated!' : 'Bill added!' });
        setShowForm(false);
        resetForm();
        refetch();
      } else {
        addToast({ type: 'error', message: data.error || 'Something went wrong' });
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to save bill' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/bills/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: 'Bill deleted' });
        refetch();
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to delete bill' });
    }
  };

  const toggleActive = async (bill: typeof bills[0]) => {
    try {
      const res = await fetch(`/api/bills/${bill.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !bill.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: bill.isActive ? 'Bill paused' : 'Bill activated' });
        refetch();
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to update bill' });
    }
  };

  const totalMonthly = bills
    .filter(b => b.isActive)
    .reduce((sum, b) => {
      switch (b.frequency) {
        case 'daily': return sum + b.amount * 30;
        case 'weekly': return sum + b.amount * 4;
        case 'monthly': return sum + b.amount;
        case 'quarterly': return sum + b.amount / 3;
        case 'yearly': return sum + b.amount / 12;
        default: return sum + b.amount;
      }
    }, 0);

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Recurring Bills</h1>
          <p className="page-subtitle">
            {bills.filter(b => b.isActive).length} active bills · Est. {formatCurrency(totalMonthly)}/month
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus size={16} /> Add Bill
        </button>
      </div>

      {loading ? (
        <div className="grid-auto">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 180 }} />
          ))}
        </div>
      ) : bills.length > 0 ? (
        <div className="grid-auto">
          {bills.map(bill => {
            const dueDate = new Date(bill.nextDueDate);
            const now = new Date();
            const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            const badgeClass = daysUntil < 0 ? 'overdue' : daysUntil <= 3 ? 'soon' : 'upcoming';
            const badgeText = daysUntil < 0 ? 'Overdue' : daysUntil === 0 ? 'Due today' : `${daysUntil} days left`;

            return (
              <div key={bill.id} className={`bill-card ${!bill.isActive ? 'bill-card-inactive' : ''}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="category-icon-wrapper"
                      style={{ background: `${bill.category.color}20` }}
                    >
                      {CATEGORY_ICONS[bill.category.icon] || '📋'}
                    </div>
                    <div>
                      <div className="font-semibold">{bill.name}</div>
                      <div className="text-xs text-muted">{bill.category.name}</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-icon sm" onClick={() => toggleActive(bill)} title={bill.isActive ? 'Pause' : 'Activate'}>
                      <Power size={14} style={{ color: bill.isActive ? 'var(--color-success)' : 'var(--color-text-muted)' }} />
                    </button>
                    <button className="btn btn-ghost btn-icon sm" onClick={() => openEdit(bill)} title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-ghost btn-icon sm" onClick={() => setConfirmDelete(bill.id)} title="Delete" style={{ color: 'var(--color-danger)' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold">{formatCurrency(bill.amount)}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge badge-neutral">
                        <Calendar size={10} /> {BILL_FREQUENCIES.find(f => f.value === bill.frequency)?.label}
                      </span>
                    </div>
                  </div>
                  {bill.isActive && (
                    <span className={`bill-due-badge ${badgeClass}`}>{badgeText}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Receipt size={28} />
            </div>
            <h3 className="empty-state-title">No bills yet</h3>
            <p className="empty-state-text">Track your recurring bills and subscriptions</p>
            <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
              <Plus size={16} /> Add Bill
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); resetForm(); }} title={editingId ? 'Edit Bill' : 'New Bill'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Bill Name *</label>
            <input className="form-input" required placeholder="e.g., Netflix, Electricity" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input className="form-input" type="number" step="0.01" min="0" required value={formData.amount || ''} onChange={e => setFormData(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select className="form-select" value={formData.frequency} onChange={e => setFormData(p => ({ ...p, frequency: e.target.value }))}>
                {BILL_FREQUENCIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" required value={formData.categoryId} onChange={e => setFormData(p => ({ ...p, categoryId: e.target.value }))}>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{CATEGORY_ICONS[c.icon]} {c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Next Due Date *</label>
              <input className="form-input" type="date" required value={formData.nextDueDate} onChange={e => setFormData(p => ({ ...p, nextDueDate: e.target.value }))} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Add Bill'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Bill"
        message="Are you sure you want to delete this bill?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
