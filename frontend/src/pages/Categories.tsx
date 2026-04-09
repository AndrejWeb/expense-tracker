import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { categoriesApi } from '../api/client';
import type { Category } from '../types';
import { classNames } from '../utils/format';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Category | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formIcon, setFormIcon] = useState('📊');
  const [formColor, setFormColor] = useState('#10b981');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const data = await categoriesApi.list();
      setCategories(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setFormName('');
    setFormType(activeTab);
    setFormIcon('📊');
    setFormColor('#10b981');
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setFormName(cat.name);
    setFormType(cat.type);
    setFormIcon(cat.icon);
    setFormColor(cat.color);
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('Name is required');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await categoriesApi.update(editing._id, {
          name: formName,
          type: formType,
          icon: formIcon,
          color: formColor,
        });
      } else {
        await categoriesApi.create({
          name: formName,
          type: formType,
          icon: formIcon,
          color: formColor,
        });
      }
      setShowForm(false);
      fetchCategories();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await categoriesApi.delete(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchCategories();
    } catch {
      // ignore
    }
  };

  const filtered = categories.filter((c) => c.type === activeTab);

  const presetColors = ['#10b981', '#f43f5e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'];

  if (loading) {
    return (
      <div className="space-y-6 fade-in">
        <div className="skeleton h-8 w-48" />
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
          <p className="text-slate-500 mt-1">Organize your transactions</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab('expense')}
          className={classNames(
            'px-4 py-2 text-sm font-medium rounded-md transition-colors',
            activeTab === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'
          )}
        >
          Expense
        </button>
        <button
          onClick={() => setActiveTab('income')}
          className={classNames(
            'px-4 py-2 text-sm font-medium rounded-md transition-colors',
            activeTab === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600'
          )}
        >
          Income
        </button>
      </div>

      {/* Category list */}
      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab} categories`}
          description="Create a category to organize your transactions."
          actionLabel="Add Category"
          onAction={openCreate}
        />
      ) : (
        <div className="bg-white rounded-xl card-shadow divide-y divide-slate-100">
          {filtered.map((cat) => (
            <div key={cat._id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
              <span className="text-xl">{cat.icon}</span>
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{cat.name}</p>
              </div>
              {cat.isDefault && <Badge variant="info" size="sm">Default</Badge>}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(cat)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(cat)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? 'Edit Category' : 'New Category'}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-lg">{formError}</div>
          )}
          <Input
            label="Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="Category name"
            required
          />
          <Select
            label="Type"
            value={formType}
            onChange={(e) => setFormType(e.target.value as 'income' | 'expense')}
            options={[
              { value: 'expense', label: 'Expense' },
              { value: 'income', label: 'Income' },
            ]}
          />
          <Input
            label="Icon (emoji)"
            value={formIcon}
            onChange={(e) => setFormIcon(e.target.value)}
            placeholder="📊"
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {presetColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFormColor(c)}
                  className={classNames(
                    'w-8 h-8 rounded-full border-2 transition-transform',
                    formColor === c ? 'border-slate-900 scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={formColor}
                onChange={(e) => setFormColor(e.target.value)}
                className="w-8 h-8 rounded-full cursor-pointer border-0"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Category"
        size="sm"
      >
        <p className="text-sm text-slate-600 mb-4">
          Are you sure you want to delete &quot;{deleteConfirm?.name}&quot;?
          {deleteConfirm?.isDefault && ' This is a default category and may have associated transactions.'}
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 text-sm bg-rose-600 text-white hover:bg-rose-700 rounded-lg">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
