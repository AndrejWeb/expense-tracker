import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../utils/format';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  change?: number;
  currency?: string;
  prefix?: string;
}

export default function StatCard({ icon, label, value, change, currency = 'USD', prefix }: StatCardProps) {
  const isPositiveChange = change !== undefined && change >= 0;

  return (
    <div className="bg-white rounded-xl card-shadow card-shadow-hover p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-slate-500">{icon}</div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${isPositiveChange ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isPositiveChange ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {formatPercent(change)}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-900">
        {prefix}{formatCurrency(value, currency)}
      </p>
      <p className="text-sm text-slate-500 mt-1">{label}</p>
    </div>
  );
}
