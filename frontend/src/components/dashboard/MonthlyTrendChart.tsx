import { Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import Card from '../ui/Card';

interface MonthlyTrendChartProps {
  data: { month: string; income: number; expense: number }[];
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card title="Monthly Trend">
        <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
          No trend data available
        </div>
      </Card>
    );
  }

  const chartData = {
    labels: data.map((d) => d.month),
    datasets: [
      {
        label: 'Income',
        data: data.map((d) => d.income),
        backgroundColor: '#10b981',
        borderRadius: 6,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
      {
        label: 'Expenses',
        data: data.map((d) => d.expense),
        backgroundColor: '#f43f5e',
        borderRadius: 6,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: $${(ctx.parsed.y ?? 0).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 12 }, color: '#64748b' },
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: {
          font: { size: 12 },
          color: '#64748b',
          callback: (val) => `$${Number(val).toLocaleString()}`,
        },
      },
    },
  };

  return (
    <Card title="Monthly Trend">
      <div className="chart-container" style={{ height: '300px' }}>
        <Bar data={chartData} options={options} />
      </div>
    </Card>
  );
}
