import type {
  User,
  Category,
  Transaction,
  Budget,
  DashboardData,
  MonthlyReport,
  YearlyReport,
  CategoryReport,
  PaginatedResponse,
  TransactionFilters,
} from '../types';

const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || 'An error occurred');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

async function requestBlob(endpoint: string): Promise<string> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetch(`${BASE_URL}${endpoint}`, { headers });
  if (!response.ok) {
    throw new Error('Export failed');
  }
  return response.text();
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  me: () => request<User>('/auth/me'),
  updateProfile: (data: { name?: string; currency?: string; currentPassword?: string; newPassword?: string }) =>
    request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Categories
export const categoriesApi = {
  list: (type?: string) =>
    request<Category[]>(`/categories${type ? `?type=${type}` : ''}`),
  create: (data: Partial<Category>) =>
    request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Category>) =>
    request<Category>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<void>(`/categories/${id}`, { method: 'DELETE' }),
};

// Transactions
function transformTransaction(raw: any): Transaction {
  const category = typeof raw.categoryId === 'object' ? raw.categoryId : undefined;
  return { ...raw, category, categoryId: category?._id || raw.categoryId };
}

export const transactionsApi = {
  list: async (filters: TransactionFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.categoryId) params.append('categoryId', filters.categoryId);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    if (filters.search) params.append('search', filters.search);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    const qs = params.toString();
    const raw = await request<{ transactions: any[]; pagination: { page: number; limit: number; total: number; pages: number } }>(`/transactions${qs ? `?${qs}` : ''}`);
    return {
      data: raw.transactions.map(transformTransaction),
      total: raw.pagination.total,
      page: raw.pagination.page,
      limit: raw.pagination.limit,
      totalPages: raw.pagination.pages,
    } as PaginatedResponse<Transaction>;
  },
  get: (id: string) => request<Transaction>(`/transactions/${id}`),
  create: (data: Partial<Transaction>) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Transaction>) =>
    request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<void>(`/transactions/${id}`, { method: 'DELETE' }),
  exportCSV: (filters: TransactionFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    return requestBlob(`/transactions/export/csv?${params.toString()}`);
  },
};

// Budgets
function transformBudget(raw: any): Budget {
  const category = typeof raw.categoryId === 'object' ? raw.categoryId : undefined;
  return { ...raw, category, categoryId: category?._id || raw.categoryId };
}

export const budgetsApi = {
  list: async () => {
    const raw = await request<any[]>('/budgets');
    return raw.map(transformBudget);
  },
  create: (data: Partial<Budget>) =>
    request<Budget>('/budgets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Budget>) =>
    request<Budget>(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<void>(`/budgets/${id}`, { method: 'DELETE' }),
  alerts: () => request<Budget[]>('/budgets/alerts'),
};

// Reports
export const reportsApi = {
  dashboard: async () => {
    const data = await request<any>('/reports/dashboard');
    if (data.recentTransactions) {
      data.recentTransactions = data.recentTransactions.map(transformTransaction);
    }
    return data as DashboardData;
  },
  monthly: (month: number, year: number) =>
    request<MonthlyReport>(`/reports/monthly?month=${month}&year=${year}`),
  yearly: (year: number) =>
    request<YearlyReport>(`/reports/yearly?year=${year}`),
  category: (categoryId: string, dateFrom?: string, dateTo?: string) => {
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    const qs = params.toString();
    return request<CategoryReport>(`/reports/category/${categoryId}${qs ? `?${qs}` : ''}`);
  },
};
