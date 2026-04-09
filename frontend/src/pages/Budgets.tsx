import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { budgetsApi } from '../api/client';
import type { Budget } from '../types';
import { formatCurrency, classNames } from '../utils/format';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetForm from '../components/budgets/BudgetForm';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

export default function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Budget | null>(null);

  const fetchBudgets = async () => {
    try {
      const data = await budgetsApi.list();
      setBudgets(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleCreate = async (data: Partial<Budget>) => {
    await budgetsApi.create(data);
    setShowForm(false);
    fetchBudgets();
  };

  const handleUpdate = async (data: Partial<Budget>) => {
    if (editingBudget) {
      await budgetsApi.update(editingBudget._id, data);
      setEditingBudget(null);
      fetchBudgets();
    }
  };

  const handleDelete = async () => {
    if (deleteConfirm) {
      await budgetsApi.delete(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchBudgets();
    }
  };

  const totalBudgeted = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + (b.spent ?? 0), 0);
  const overallPct = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  if (loading) {
    return (
      <div className="space-y-6 fade-in">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budgets</h1>
          <p className="text-slate-500 mt-1">Set and track spending limits by category</p>
        </div>
        <Button onClick={() => { setEditingBudget(null); setShowForm(true); }}>
          <Plus className="h-4 w-4" />
          Create Budget
        </Button>
      </div>

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl card-shadow p-5">
            <p className="text-sm text-slate-500 mb-1">Total Budgeted</p>
            <p className="text-xl font-bold text-slate-900">{formatCurrency(totalBudgeted)}</p>
          </div>
          <div className="bg-white rounded-xl card-shadow p-5">
            <p className="text-sm text-slate-500 mb-1">Total Spent</p>
            <p className="text-xl font-bold text-slate-900">{formatCurrency(totalSpent)}</p>
          </div>
          <div className="bg-white rounded-xl card-shadow p-5">
            <p className="text-sm text-slate-500 mb-1">Overall Usage</p>
            <div className="flex items-center gap-3">
              <p className={classNames(
                'text-xl font-bold',
                overallPct >= 80 ? 'text-rose-600' : overallPct >= 60 ? 'text-amber-600' : 'text-emerald-600'
              )}>
                {overallPct.toFixed(0)}%
              </p>
              <div className="flex-1 bg-slate-100 rounded-full h-2">
                <div
                  className={classNames(
                    'h-2 rounded-full progress-bar',
                    overallPct >= 80 ? 'bg-rose-500' : overallPct >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
                  )}
                  style={{ width: `${Math.min(overallPct, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Budget grid */}
      {budgets.length === 0 ? (
        <EmptyState
          title="No budgets yet"
          description="Create your first budget to start tracking spending limits."
          actionLabel="Create Budget"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => (
            <BudgetCard
              key={b._id}
              budget={b}
              onEdit={(budget) => { setEditingBudget(budget); setShowForm(true); }}
              onDelete={(budget) => setDeleteConfirm(budget)}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingBudget(null); }}
        title={editingBudget ? 'Edit Budget' : 'New Budget'}
        size="md"
      >
        <BudgetForm
          budget={editingBudget}
          onSubmit={editingBudget ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setEditingBudget(null); }}
        />
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Budget"
        size="sm"
      >
        <p className="text-sm text-slate-600 mb-4">
          Are you sure you want to delete the budget for &quot;{deleteConfirm?.category?.name}&quot;?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
            Cancel
          </button>
          <button onClick={handleDelete} className="px-4 py-2 text-sm bg-rose-600 text-white hover:bg-rose-700 rounded-lg">
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
