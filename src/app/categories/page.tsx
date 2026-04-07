'use client';

import { useState } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useApp } from '@/components/providers/AppProvider';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '@/lib/constants';
import { Plus, Tags, Trash2, Edit2 } from 'lucide-react';
import type { CategoryFormData } from '@/types';

export default function CategoriesPage() {
  const { categories, loading, refetch } = useCategories();
  const { addToast } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    icon: 'other',
    color: CATEGORY_COLORS[0],
    type: 'expense',
  });

  const resetForm = () => {
    setFormData({ name: '', icon: 'other', color: CATEGORY_COLORS[0], type: 'expense' });
    setEditingId(null);
  };

  const openEdit = (cat: typeof categories[0]) => {
    setFormData({
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      type: cat.type as 'income' | 'expense',
    });
    setEditingId(cat.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: editingId ? 'Category updated!' : 'Category created!' });
        setShowForm(false);
        resetForm();
        refetch();
      } else {
        addToast({ type: 'error', message: data.error || 'Something went wrong' });
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to save category' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addToast({ type: 'success', message: 'Category deleted' });
        refetch();
      } else {
        addToast({ type: 'error', message: data.error || 'Cannot delete category with transactions' });
      }
    } catch {
      addToast({ type: 'error', message: 'Failed to delete category' });
    }
  };

  const iconKeys = Object.keys(CATEGORY_ICONS);
  const filteredCategories = filterType === 'all'
    ? categories
    : categories.filter(c => c.type === filterType);

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">{categories.length} categories</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-3 mb-6">
        <div className="tabs">
          {['all', 'expense', 'income'].map(t => (
            <button
              key={t}
              className={`tab ${filterType === t ? 'active' : ''}`}
              onClick={() => setFilterType(t)}
            >
              {t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid-auto">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 100 }} />
          ))}
        </div>
      ) : filteredCategories.length > 0 ? (
        <div className="grid-auto">
          {filteredCategories.map(cat => (
            <div key={cat.id} className="card" style={{ padding: 'var(--space-4)' }}>
              <div className="flex items-center gap-3">
                <div
                  className="category-icon-wrapper"
                  style={{ background: `${cat.color}20`, fontSize: '1.5rem' }}
                >
                  {CATEGORY_ICONS[cat.icon] || '📌'}
                </div>
                <div className="flex-1" style={{ minWidth: 0 }}>
                  <div className="font-semibold truncate">{cat.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`badge ${cat.type === 'income' ? 'badge-income' : 'badge-expense'}`}>
                      {cat.type}
                    </span>
                    {cat._count && (
                      <span className="text-xs text-muted">
                        {cat._count.transactions} txns
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button className="btn btn-ghost btn-icon sm" onClick={() => openEdit(cat)}>
                    <Edit2 size={14} />
                  </button>
                  <button
                    className="btn btn-ghost btn-icon sm"
                    onClick={() => setConfirmDelete(cat.id)}
                    style={{ color: 'var(--color-danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Tags size={28} />
            </div>
            <h3 className="empty-state-title">No categories found</h3>
            <p className="empty-state-text">Create categories to organize your transactions</p>
            <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
              <Plus size={16} /> Add Category
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); resetForm(); }} title={editingId ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input
              className="form-input"
              required
              placeholder="e.g., Food, Transport"
              value={formData.name}
              onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Type *</label>
            <div className="tabs">
              <button type="button" className={`tab ${formData.type === 'expense' ? 'active' : ''}`} onClick={() => setFormData(p => ({ ...p, type: 'expense' }))}>
                Expense
              </button>
              <button type="button" className={`tab ${formData.type === 'income' ? 'active' : ''}`} onClick={() => setFormData(p => ({ ...p, type: 'income' }))}>
                Income
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Icon</label>
            <div className="flex flex-wrap gap-2">
              {iconKeys.map(key => (
                <button
                  key={key}
                  type="button"
                  className={`btn btn-icon ${formData.icon === key ? '' : 'btn-ghost'}`}
                  style={{
                    background: formData.icon === key ? 'var(--color-primary-muted)' : undefined,
                    border: formData.icon === key ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    fontSize: '1.2rem',
                    width: 40, height: 40,
                  }}
                  onClick={() => setFormData(p => ({ ...p, icon: key }))}
                  title={key}
                >
                  {CATEGORY_ICONS[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-md)',
                    background: color,
                    border: formData.color === color ? '3px solid var(--color-text-primary)' : '2px solid transparent',
                    cursor: 'pointer',
                    transition: 'transform var(--transition-fast)',
                    transform: formData.color === color ? 'scale(1.15)' : 'scale(1)',
                  }}
                  onClick={() => setFormData(p => ({ ...p, color }))}
                />
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Category"
        message="Deleting this category will also delete all associated transactions, bills, and budgets. This cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
