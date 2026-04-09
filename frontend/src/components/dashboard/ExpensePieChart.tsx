import { Doughnut } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import Card from '../ui/Card';

interface ExpensePieChartProps {
  data: { category: string; amount: number; color: string }[];
}

export default function ExpensePieChart({ data }: ExpensePieChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card title="Expenses by Category">
        <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
          No expense data available
        </div>
      </Card>
    );
  }

  const chartData = {
    labels: data.map((d) => d.category),
    datasets: [
      {
        data: data.map((d) => d.amount),
        backgroundColor: data.map((d) => d.color || '#94a3b8'),
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverBorderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          padding: 16,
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
    <Card title="Expenses by Category">
      <div className="chart-container" style={{ height: '300px' }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </Card>
  );
}
