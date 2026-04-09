import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, DollarSign, TrendingUp, TrendingDown, Calculator } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { reportsApi } from '../../api/client';
import type { YearlyReport } from '../../types';
import { formatCurrency } from '../../utils/format';
import Card from '../ui/Card';
import StatCard from '../dashboard/StatCard';

export default function YearlyReportView() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState<YearlyReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportsApi
      .yearly(year)
      .then(setReport)
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [year]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-48 mx-auto" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
        <div className="skeleton h-80 rounded-xl" />
      </div>
    );
  }

  const barData = report?.monthlyBreakdown ? {
    labels: report.monthlyBreakdown.map((d) => d.month),
    datasets: [
      {
        label: 'Income',
        data: report.monthlyBreakdown.map((d) => d.income),
        backgroundColor: '#10b981',
        borderRadius: 6,
        barPercentage: 0.7,
      },
      {
        label: 'Expenses',
        data: report.monthlyBreakdown.map((d) => d.expense),
        backgroundColor: '#f43f5e',
        borderRadius: 6,
        barPercentage: 0.7,
      },
    ],
  } : null;

  const pieData = report?.categoryBreakdown ? {
    labels: report.categoryBreakdown.map((d) => d.category),
    datasets: [{
      data: report.categoryBreakdown.map((d) => d.amount),
      backgroundColor: report.categoryBreakdown.map((d) => d.color || '#94a3b8'),
      borderColor: '#ffffff',
      borderWidth: 3,
    }],
  } : null;

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { usePointStyle: true, padding: 20, font: { size: 12 } } },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        cornerRadius: 8,
        callbacks: { label: (ctx) => ` ${ctx.dataset.label}: $${(ctx.parsed.y ?? 0).toLocaleString()}` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { callback: (v) => `$${Number(v).toLocaleString()}` } },
    },
  };

  const pieOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: { position: 'right', labels: { padding: 14, usePointStyle: true, font: { size: 11 } } },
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

  return (
    <div className="space-y-6 fade-in">
      {/* Year selector */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={() => setYear(year - 1)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold text-slate-900 min-w-32 text-center">{year}</h2>
        <button onClick={() => setYear(year + 1)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {!report ? (
        <div className="text-center py-16 text-slate-500">No report data available for this year.</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<TrendingUp className="h-5 w-5 text-emerald-600" />} label="Total Income" value={report.totalIncome} />
            <StatCard icon={<TrendingDown className="h-5 w-5 text-rose-600" />} label="Total Expenses" value={report.totalExpenses} />
            <StatCard icon={<DollarSign className="h-5 w-5 text-blue-600" />} label="Net Income" value={report.netIncome} />
            <StatCard icon={<Calculator className="h-5 w-5 text-amber-600" />} label="Avg Monthly Expense" value={report.averageMonthlyExpense} />
          </div>

          {barData && (
            <Card title="Monthly Breakdown">
              <div style={{ height: '350px' }}>
                <Bar data={barData} options={barOptions} />
              </div>
            </Card>
          )}

          {pieData && pieData.labels.length > 0 && (
            <Card title="Category Breakdown">
              <div style={{ height: '320px' }}>
                <Doughnut data={pieData} options={pieOptions} />
              </div>
            </Card>
          )}

          {/* Summary table */}
          {report.monthlyBreakdown && (
            <Card title="Monthly Summary">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="pb-3 font-medium">Month</th>
                      <th className="pb-3 font-medium text-right">Income</th>
                      <th className="pb-3 font-medium text-right">Expenses</th>
                      <th className="pb-3 font-medium text-right">Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.monthlyBreakdown.map((m) => {
                      const net = m.income - m.expense;
                      return (
                        <tr key={m.month} className="border-b border-slate-50">
                          <td className="py-3 text-slate-900 font-medium">{m.month}</td>
                          <td className="py-3 text-right text-emerald-600">{formatCurrency(m.income)}</td>
                          <td className="py-3 text-right text-rose-600">{formatCurrency(m.expense)}</td>
                          <td className={`py-3 text-right font-medium ${net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {formatCurrency(net)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
