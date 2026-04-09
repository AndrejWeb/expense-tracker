export interface User {
  _id: string;
  name: string;
  email: string;
  currency: string;
  createdAt: string;
}

export interface Category {
  _id: string;
  userId: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  isDefault: boolean;
}

export interface Transaction {
  _id: string;
  userId: string;
  categoryId: string;
  category?: Category;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: string;
  notes?: string;
  tags: string[];
  isRecurring: boolean;
  recurringInterval?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: string;
}

export interface Budget {
  _id: string;
  userId: string;
  categoryId: string;
  category?: Category;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  isActive: boolean;
  spent?: number;
  remaining?: number;
  percentage?: number;
}

export interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalBalance: number;
  incomeChange: number;
  expenseChange: number;
  recentTransactions: Transaction[];
  expensesByCategory: { category: string; amount: number; color: string }[];
  monthlyTrend: { month: string; income: number; expense: number }[];
  dailySpending: { date: string; amount: number }[];
  topCategories: { category: string; amount: number; icon: string }[];
  budgetAlerts: Budget[];
}

export interface MonthlyReport {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  netIncome: number;
  savingsRate: number;
  expensesByCategory: { category: string; amount: number; color: string; percentage: number }[];
  incomeByCategory: { category: string; amount: number; color: string; percentage: number }[];
  dailyBreakdown: { date: string; income: number; expense: number }[];
  topExpenses: Transaction[];
  comparisonWithLastMonth: {
    incomeChange: number;
    expenseChange: number;
    netChange: number;
  };
}

export interface YearlyReport {
  year: number;
  totalIncome: number;
  totalExpenses: number;
  netIncome: number;
  averageMonthlyIncome: number;
  averageMonthlyExpense: number;
  monthlyBreakdown: { month: string; income: number; expense: number }[];
  categoryBreakdown: { category: string; amount: number; color: string; percentage: number }[];
}

export interface CategoryReport {
  categoryId: string;
  categoryName: string;
  total: number;
  count: number;
  average: number;
  min: number;
  max: number;
  monthlyTrend: { month: string; amount: number }[];
  transactions: Transaction[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TransactionFilters {
  type?: 'income' | 'expense' | '';
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string>;
}
