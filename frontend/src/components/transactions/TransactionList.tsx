import { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
} from 'lucide-react';
import { useTransactionStore } from '../../store/transactionStore';
import { categoriesApi, transactionsApi } from '../../api/client';
import type { Category, Transaction } from '../../types';
import { formatCurrency, formatDate, classNames } from '../../utils/format';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Badge from '../ui/Badge';
import EmptyState from '../ui/EmptyState';

interface TransactionListProps {
  onAdd: () => void;
  onEdit: (transaction: Transaction) => void;
}

export default function TransactionList({ onAdd, onEdit }: TransactionListProps) {
  const {
    transactions,
    total,
    page,
    totalPages,
    loading,
    filters,
    setFilters,
    clearFilters,
    setPage,
  } = useTransactionStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchInput, setSearchInput] = useState(filters.search || '');

  useEffect(() => {
    categoriesApi.list().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchInput !== filters.search) {
        setFilters({ search: searchInput });
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput, filters.search, setFilters]);

  const handleExport = async () => {
    try {
      const csv = await transactionsApi.exportCSV(filters);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const hasFilters = filters.type || filters.categoryId || filters.dateFrom || filters.dateTo || filters.search;

  return (
    <div className="space-y-4">
      {/* Actions bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onAdd}>
          <Plus className="h-4 w-4" />
          Add Transaction
        </Button>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl card-shadow p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Input
            placeholder="Search transactions..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            icon={<Search className="h-4 w-4" />}
          />
          <Select
            value={filters.type || ''}
            onChange={(e) => setFilters({ type: e.target.value as '' | 'income' | 'expense' })}
            options={[
              { value: 'income', label: 'Income' },
              { value: 'expense', label: 'Expense' },
            ]}
            placeholder="All types"
          />
          <Select
            value={filters.categoryId || ''}
            onChange={(e) => setFilters({ categoryId: e.target.value })}
            options={categories.map((c) => ({ value: c._id, label: `${c.icon} ${c.name}` }))}
            placeholder="All categories"
          />
          <Input
            type="date"
            placeholder="From"
            value={filters.dateFrom || ''}
            onChange={(e) => setFilters({ dateFrom: e.target.value })}
          />
          <Input
            type="date"
            placeholder="To"
            value={filters.dateTo || ''}
            onChange={(e) => setFilters({ dateTo: e.target.value })}
          />
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setFilters({
                  sortBy: 'date',
                  sortOrder: filters.sortOrder === 'desc' ? 'asc' : 'desc',
                })
              }
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
            >
              <ArrowUpDown className="h-3 w-3" />
              Sort by date ({filters.sortOrder === 'desc' ? 'newest' : 'oldest'})
            </button>
            <button
              onClick={() =>
                setFilters({
                  sortBy: 'amount',
                  sortOrder: filters.sortOrder === 'desc' ? 'asc' : 'desc',
                })
              }
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
            >
              <ArrowUpDown className="h-3 w-3" />
              Sort by amount
            </button>
          </div>
          {hasFilters && (
            <button
              onClick={() => {
                clearFilters();
                setSearchInput('');
              }}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"
            >
              <X className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results info */}
      <div className="text-sm text-slate-500">
        {total} transaction{total !== 1 ? 's' : ''} found
      </div>

      {/* Transaction list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl card-shadow p-4">
              <div className="flex items-center gap-4">
                <div className="skeleton w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-48" />
                  <div className="skeleton h-3 w-32" />
                </div>
                <div className="skeleton h-5 w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Add your first transaction to start tracking your finances."
          actionLabel="Add Transaction"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-2">
          {transactions.map((t) => (
            <button
              key={t._id}
              onClick={() => onEdit(t)}
              className="w-full bg-white rounded-xl card-shadow card-shadow-hover p-4 flex items-center gap-4 text-left transition-all"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-50 text-lg">
                {t.category?.icon || (t.type === 'income' ? '💰' : '💸')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {t.description}
                </p>
                <p className="text-xs text-slate-500">
                  {t.category?.name || 'Uncategorized'} · {formatDate(t.date)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {t.tags && t.tags.length > 0 && (
                  <div className="hidden sm:flex gap-1">
                    {t.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} size="sm">{tag}</Badge>
                    ))}
                  </div>
                )}
                <span
                  className={classNames(
                    'text-sm font-semibold whitespace-nowrap',
                    t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                  )}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatCurrency(t.amount)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
