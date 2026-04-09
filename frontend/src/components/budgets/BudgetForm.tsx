import { useState, useEffect } from 'react';
import { categoriesApi } from '../../api/client';
import type { Budget, Category } from '../../types';
import { toInputDate } from '../../utils/format';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

interface BudgetFormProps {
  budget?: Budget | null;
  onSubmit: (data: Partial<Budget>) => Promise<void>;
  onCancel: () => void;
}

export default function BudgetForm({ budget, onSubmit, onCancel }: BudgetFormProps) {
  const [categoryId, setCategoryId] = useState(budget?.categoryId || '');
  const [amount, setAmount] = useState(budget?.amount?.toString() || '');
  const [period, setPeriod] = useState(budget?.period || 'monthly');
  const [startDate, setStartDate] = useState(
    budget?.startDate ? toInputDate(budget.startDate) : toInputDate(new Date())
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    categoriesApi
      .list('expense')
      .then(setCategories)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !amount) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onSubmit({
        categoryId,
        amount: parseFloat(amount),
        period: period as Budget['period'],
        startDate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-lg">{error}</div>
      )}

      <Select
        label="Category (Expense)"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        options={categories.map((c) => ({
          value: c._id,
          label: `${c.icon} ${c.name}`,
        }))}
        placeholder="Select category"
      />

      <Input
        label="Budget Amount"
        type="number"
        step="0.01"
        min="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="0.00"
        required
      />

      <Select
        label="Period"
        value={period}
        onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly' | 'yearly')}
        options={[
          { value: 'weekly', label: 'Weekly' },
          { value: 'monthly', label: 'Monthly' },
          { value: 'yearly', label: 'Yearly' },
        ]}
      />

      <Input
        label="Start Date"
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        required
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {budget ? 'Update' : 'Create'} Budget
        </Button>
      </div>
    </form>
  );
}
