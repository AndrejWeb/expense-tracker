import { create } from 'zustand';
import { transactionsApi } from '../api/client';
import type { Transaction, TransactionFilters } from '../types';

interface TransactionState {
  transactions: Transaction[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  filters: TransactionFilters;
  fetchTransactions: () => Promise<void>;
  createTransaction: (data: Partial<Transaction>) => Promise<Transaction>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
  setPage: (page: number) => void;
}

const defaultFilters: TransactionFilters = {
  type: '',
  categoryId: '',
  dateFrom: '',
  dateTo: '',
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
};

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
  filters: { ...defaultFilters },

  fetchTransactions: async () => {
    set({ loading: true, error: null });
    try {
      const { filters } = get();
      const result = await transactionsApi.list(filters);
      set({
        transactions: result.data,
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        loading: false,
      });
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Failed to fetch transactions' });
    }
  },

  createTransaction: async (data) => {
    const transaction = await transactionsApi.create(data);
    get().fetchTransactions();
    return transaction;
  },

  updateTransaction: async (id, data) => {
    const transaction = await transactionsApi.update(id, data);
    get().fetchTransactions();
    return transaction;
  },

  deleteTransaction: async (id) => {
    await transactionsApi.delete(id);
    get().fetchTransactions();
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters, page: 1 },
    }));
    get().fetchTransactions();
  },

  clearFilters: () => {
    set({ filters: { ...defaultFilters } });
    get().fetchTransactions();
  },

  setPage: (page) => {
    set((state) => ({
      filters: { ...state.filters, page },
    }));
    get().fetchTransactions();
  },
}));
