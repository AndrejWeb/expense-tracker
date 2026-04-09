import { useState } from 'react';
import { classNames } from '../utils/format';
import MonthlyReportView from '../components/reports/MonthlyReportView';
import YearlyReportView from '../components/reports/YearlyReportView';
import CategoryReportView from '../components/reports/CategoryReportView';

const tabs = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'category', label: 'By Category' },
] as const;

type TabId = typeof tabs[number]['id'];

export default function Reports() {
  const [activeTab, setActiveTab] = useState<TabId>('monthly');

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-slate-500 mt-1">Analyze your financial data</p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={classNames(
              'px-4 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'monthly' && <MonthlyReportView />}
      {activeTab === 'yearly' && <YearlyReportView />}
      {activeTab === 'category' && <CategoryReportView />}
    </div>
  );
}
