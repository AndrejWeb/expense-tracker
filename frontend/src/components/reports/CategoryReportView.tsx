import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { categoriesApi, reportsApi } from '../../api/client';
import type { Category, CategoryReport } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';
import Card from '../ui/Card';
import Select from '../ui/Select';
import Input from '../ui/Input';
import EmptyState from '../ui/EmptyState';

export default function CategoryReportView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [report, setReport] = useState<CategoryReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    categoriesApi.list().then((cats) => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0]._id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!categoryId) return;
    setLoading(true);
    reportsApi
      .category(categoryId, dateFrom || undefined, dateTo || undefined)
      .then(setReport)
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [categoryId, dateFrom, dateTo]);

  const lineData = report?.monthlyTrend ? {
    labels: report.monthlyTrend.map((d) => d.month),
    datasets: [{
      label: report.categoryName || 'Amount',
      data: report.monthlyTrend.map((d) => d.amount),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#10b981',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
    }],
  } : null;

  const lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 10,
        cornerRadius: 8,
        callbacks: { label: (ctx) => `$${(ctx.parsed.y ?? 0).toLocaleString()}` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { callback: (v) => `$${v}` } },
    },
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Filters */}
      <div className="bg-white rounded-xl card-shadow p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={categories.map((c) => ({ value: c._id, label: `${c.icon} ${c.name}` }))}
            placeholder="Select category"
          />
          <Input
            label="From"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <Input
            label="To"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
          </div>
          <div className="skeleton h-64 rounded-xl" />
        </div>
      ) : !report ? (
        <EmptyState title="No data" description="Select a category to view its report." />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl card-shadow p-4">
              <p className="text-xs text-slate-500 mb-1">Total</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(report.total)}</p>
            </div>
            <div className="bg-white rounded-xl card-shadow p-4">
              <p className="text-xs text-slate-500 mb-1">Count</p>
              <p className="text-lg font-bold text-slate-900">{report.count}</p>
            </div>
            <div className="bg-white rounded-xl card-shadow p-4">
              <p className="text-xs text-slate-500 mb-1">Average</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(report.average)}</p>
            </div>
            <div className="bg-white rounded-xl card-shadow p-4">
              <p className="text-xs text-slate-500 mb-1">Min</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(report.min)}</p>
            </div>
            <div className="bg-white rounded-xl card-shadow p-4">
              <p className="text-xs text-slate-500 mb-1">Max</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(report.max)}</p>
            </div>
          </div>

          {/* Monthly trend */}
          {lineData && lineData.labels.length > 0 && (
            <Card title={`Monthly Trend — ${report.categoryName}`}>
              <div style={{ height: '280px' }}>
                <Line data={lineData} options={lineOptions} />
              </div>
            </Card>
          )}

          {/* Transactions */}
          {report.transactions && report.transactions.length > 0 && (
            <Card title="Transactions">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="pb-3 font-medium">Description</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.map((t) => (
                      <tr key={t._id} className="border-b border-slate-50">
                        <td className="py-3 text-slate-900">{t.description}</td>
                        <td className="py-3 text-slate-500">{formatDate(t.date)}</td>
                        <td className={`py-3 text-right font-medium ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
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
