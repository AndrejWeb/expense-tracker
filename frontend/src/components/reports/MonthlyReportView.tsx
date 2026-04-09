import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { reportsApi } from '../../api/client';
import type { MonthlyReport } from '../../types';
import { formatCurrency, formatPercent, formatMonthYear } from '../../utils/format';
import Card from '../ui/Card';
import StatCard from '../dashboard/StatCard';
import { DollarSign, TrendingUp, TrendingDown, Percent } from 'lucide-react';

export default function MonthlyReportView() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportsApi
      .monthly(month, year)
      .then(setReport)
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [month, year]);

  const goToPrev = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNext = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-64 mx-auto" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const expensePieData = report?.expensesByCategory ? {
    labels: report.expensesByCategory.map((d) => d.category),
    datasets: [{
      data: report.expensesByCategory.map((d) => d.amount),
      backgroundColor: report.expensesByCategory.map((d) => d.color || '#94a3b8'),
      borderColor: '#ffffff',
      borderWidth: 3,
    }],
  } : null;

  const incomePieData = report?.incomeByCategory ? {
    labels: report.incomeByCategory.map((d) => d.category),
    datasets: [{
      data: report.incomeByCategory.map((d) => d.amount),
      backgroundColor: report.incomeByCategory.map((d) => d.color || '#94a3b8'),
      borderColor: '#ffffff',
      borderWidth: 3,
    }],
  } : null;

  const dailyBarData = report?.dailyBreakdown ? {
    labels: report.dailyBreakdown.map((d) => {
      const dt = new Date(d.date);
      return dt.getDate().toString();
    }),
    datasets: [
      {
        label: 'Income',
        data: report.dailyBreakdown.map((d) => d.income),
        backgroundColor: '#10b981',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: report.dailyBreakdown.map((d) => d.expense),
        backgroundColor: '#f43f5e',
        borderRadius: 4,
      },
    ],
  } : null;

  const pieOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, font: { size: 11 } } },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a: number, b) => a + (b as number), 0);
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return ` ${ctx.label}: $${ctx.parsed.toLocaleString()} (${pct}%)`;
          },
        },
      },
    },
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { usePointStyle: true, font: { size: 11 } } },
      tooltip: { backgroundColor: '#1e293b', padding: 10, cornerRadius: 8 },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { callback: (v) => `$${v}` } },
    },
  };

  const comp = report?.comparisonWithLastMonth;

  return (
    <div className="space-y-6 fade-in">
      {/* Month selector */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={goToPrev} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold text-slate-900 min-w-48 text-center">
          {formatMonthYear(month, year)}
        </h2>
        <button onClick={goToNext} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {!report ? (
        <div className="text-center py-16 text-slate-500">No report data available for this month.</div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<TrendingUp className="h-5 w-5 text-emerald-600" />} label="Income" value={report.totalIncome} change={comp?.incomeChange} />
            <StatCard icon={<TrendingDown className="h-5 w-5 text-rose-600" />} label="Expenses" value={report.totalExpenses} change={comp?.expenseChange} />
            <StatCard icon={<DollarSign className="h-5 w-5 text-blue-600" />} label="Net Income" value={report.netIncome} change={comp?.netChange} />
            <StatCard icon={<Percent className="h-5 w-5 text-amber-600" />} label="Savings Rate" value={report.savingsRate} />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {expensePieData && expensePieData.labels.length > 0 && (
              <Card title="Expense Breakdown">
                <div style={{ height: '280px' }}>
                  <Doughnut data={expensePieData} options={pieOptions} />
                </div>
              </Card>
            )}
            {incomePieData && incomePieData.labels.length > 0 && (
              <Card title="Income Breakdown">
                <div style={{ height: '280px' }}>
                  <Doughnut data={incomePieData} options={pieOptions} />
                </div>
              </Card>
            )}
          </div>

          {/* Daily breakdown */}
          {dailyBarData && (
            <Card title="Daily Breakdown">
              <div style={{ height: '300px' }}>
                <Bar data={dailyBarData} options={barOptions} />
              </div>
            </Card>
          )}

          {/* Top expenses */}
          {report.topExpenses && report.topExpenses.length > 0 && (
            <Card title="Top Expenses">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="pb-3 font-medium">Description</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topExpenses.slice(0, 10).map((t) => (
                      <tr key={t._id} className="border-b border-slate-50">
                        <td className="py-3 text-slate-900">{t.description}</td>
                        <td className="py-3 text-slate-500">{t.category?.name || 'N/A'}</td>
                        <td className="py-3 text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="py-3 text-right text-rose-600 font-medium">{formatCurrency(t.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Comparison */}
          {comp && (
            <Card title="Comparison with Last Month">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-slate-500">Income Change</p>
                  <p className={`text-lg font-bold ${comp.incomeChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {formatPercent(comp.incomeChange)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Expense Change</p>
                  <p className={`text-lg font-bold ${comp.expenseChange <= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {formatPercent(comp.expenseChange)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Net Change</p>
                  <p className={`text-lg font-bold ${comp.netChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {formatPercent(comp.netChange)}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
