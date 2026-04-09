import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { reportsApi } from '../api/client';
import type { DashboardData } from '../types';
import { useAuthStore } from '../store/authStore';
import { formatCurrency, formatDate, classNames } from '../utils/format';
import StatCard from '../components/dashboard/StatCard';
import ExpensePieChart from '../components/dashboard/ExpensePieChart';
import MonthlyTrendChart from '../components/dashboard/MonthlyTrendChart';
import DailySpendingChart from '../components/dashboard/DailySpendingChart';
import BudgetAlertCard from '../components/dashboard/BudgetAlertCard';
import Card from '../components/ui/Card';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi
      .dashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 fade-in">
        <div className="skeleton h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-80 rounded-xl" />
        </div>
        <div className="skeleton h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.name?.split(' ')[0] || 'there'}! 👋
        </h1>
        <p className="text-slate-500 mt-1">Here&apos;s your financial overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<TrendingUp className="h-6 w-6 text-emerald-600" />}
          label="Total Income"
          value={data?.totalIncome ?? 0}
          change={data?.incomeChange}
          currency={user?.currency}
        />
        <StatCard
          icon={<TrendingDown className="h-6 w-6 text-rose-600" />}
          label="Total Expenses"
          value={data?.totalExpenses ?? 0}
          change={data?.expenseChange}
          currency={user?.currency}
        />
        <StatCard
          icon={<DollarSign className="h-6 w-6 text-blue-600" />}
          label="Net Balance"
          value={data?.netBalance ?? 0}
          currency={user?.currency}
        />
        <StatCard
          icon={<Wallet className="h-6 w-6 text-amber-600" />}
          label="Total Balance"
          value={data?.totalBalance ?? 0}
          currency={user?.currency}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpensePieChart data={data?.expensesByCategory ?? []} />
        <MonthlyTrendChart data={data?.monthlyTrend ?? []} />
      </div>

      {/* Daily spending */}
      <DailySpendingChart data={data?.dailySpending ?? []} />

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent transactions */}
        <div className="lg:col-span-2">
          <Card title="Recent Transactions">
            {data?.recentTransactions && data.recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {data.recentTransactions.slice(0, 5).map((t) => (
                  <div key={t._id} className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-50 text-base">
                      {t.category?.icon || '💰'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{t.description}</p>
                      <p className="text-xs text-slate-500">{formatDate(t.date)}</p>
                    </div>
                    <span
                      className={classNames(
                        'text-sm font-semibold',
                        t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                      )}
                    >
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, user?.currency)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No recent transactions</p>
            )}
          </Card>
        </div>

        {/* Budget alerts + Top categories */}
        <div className="space-y-6">
          <BudgetAlertCard budgets={data?.budgetAlerts ?? []} />

          {data?.topCategories && data.topCategories.length > 0 && (
            <Card title="Top Spending">
              <div className="space-y-3">
                {data.topCategories.slice(0, 5).map((cat, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-lg">{cat.icon || '📊'}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-700">{cat.category}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatCurrency(cat.amount, user?.currency)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
