import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Budget } from '../../types';
import { formatCurrency, classNames } from '../../utils/format';
import Badge from '../ui/Badge';

interface BudgetCardProps {
  budget: Budget;
  onEdit: (budget: Budget) => void;
  onDelete: (budget: Budget) => void;
}

function getProgressColor(pct: number): string {
  if (pct >= 80) return 'bg-rose-500';
  if (pct >= 60) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function getBadgeVariant(period: string): 'info' | 'success' | 'warning' {
  if (period === 'weekly') return 'info';
  if (period === 'yearly') return 'warning';
  return 'success';
}

export default function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pct = budget.percentage ?? 0;
  const spent = budget.spent ?? 0;
  const remaining = budget.remaining ?? budget.amount - spent;

  return (
    <div className="bg-white rounded-xl card-shadow card-shadow-hover p-5 relative">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-50 text-lg">
            {budget.category?.icon || '📊'}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {budget.category?.name || 'Budget'}
            </h3>
            <Badge variant={getBadgeVariant(budget.period)} size="sm">
              {budget.period}
            </Badge>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 bg-white rounded-lg shadow-lg border border-slate-200 py-1 w-32">
                <button
                  onClick={() => { setMenuOpen(false); onEdit(budget); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onDelete(budget); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Spent</span>
          <span className={classNames('font-semibold', pct >= 80 ? 'text-rose-600' : 'text-slate-900')}>
            {pct.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5">
          <div
            className={classNames('h-2.5 rounded-full progress-bar', getProgressColor(pct))}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>{formatCurrency(spent)} spent</span>
          <span>{formatCurrency(budget.amount)} budget</span>
        </div>
      </div>

      {/* Remaining */}
      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-500">Remaining</span>
          <span className={classNames(
            'text-sm font-semibold',
            remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
          )}>
            {formatCurrency(Math.abs(remaining))}
            {remaining < 0 && ' over'}
          </span>
        </div>
      </div>
    </div>
  );
}
