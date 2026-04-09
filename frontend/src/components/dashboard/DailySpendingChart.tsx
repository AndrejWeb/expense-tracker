import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import Card from '../ui/Card';

interface DailySpendingChartProps {
  data: { date: string; amount: number }[];
}

export default function DailySpendingChart({ data }: DailySpendingChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card title="Daily Spending">
        <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
          No spending data available
        </div>
      </Card>
    );
  }

  const chartData = {
    labels: data.map((d) => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Spending',
        data: data.map((d) => d.amount),
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: '#f43f5e',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `Spent: $${(ctx.parsed.y ?? 0).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#64748b', maxTicksLimit: 10 },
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
    <Card title="Daily Spending">
      <div className="chart-container" style={{ height: '250px' }}>
        <Line data={chartData} options={options} />
      </div>
    </Card>
  );
}
