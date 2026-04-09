import { AlertTriangle } from 'lucide-react';
import Card from '../ui/Card';
import type { Budget } from '../../types';
import { formatCurrency, classNames } from '../../utils/format';

interface BudgetAlertCardProps {
  budgets: Budget[];
}

function getProgressColor(percentage: number): string {
  if (percentage >= 90) return 'bg-rose-500';
  if (percentage >= 75) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function getTextColor(percentage: number): string {
  if (percentage >= 90) return 'text-rose-600';
  if (percentage >= 75) return 'text-amber-600';
  return 'text-emerald-600';
}

export default function BudgetAlertCard({ budgets }: BudgetAlertCardProps) {
  if (!budgets || budgets.length === 0) {
    return null;
  }

  return (
    <Card
      title="Budget Alerts"
      action={
        <div className="flex items-center gap-1 text-amber-600">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-xs font-medium">{budgets.length} alert{budgets.length !== 1 ? 's' : ''}</span>
        </div>
      }
    >
      <div className="space-y-4">
        {budgets.map((budget) => {
          const pct = budget.percentage ?? 0;
          const spent = budget.spent ?? 0;
          return (
            <div key={budget._id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{budget.category?.icon || '📊'}</span>
                  <span className="text-sm font-medium text-slate-700">
                    {budget.category?.name || 'Budget'}
                  </span>
                </div>
                <span className={classNames('text-sm font-semibold', getTextColor(pct))}>
                  {pct.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className={classNames('h-2 rounded-full progress-bar', getProgressColor(pct))}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>{formatCurrency(spent)} spent</span>
                <span>{formatCurrency(budget.amount)} budget</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
