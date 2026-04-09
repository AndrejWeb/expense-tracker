import { Transaction } from '../models/Transaction';
import { Category } from '../models/Category';
import { AppError } from '../middleware/errorHandler';

interface TransactionFilters {
  type?: string;
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  tags?: string;
  minAmount?: string;
  maxAmount?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: string;
  limit?: string;
}

export const TransactionService = {
  async getTransactions(userId: string, filters: TransactionFilters) {
    const query: Record<string, any> = { userId };

    if (filters.type) query.type = filters.type;
    if (filters.categoryId) query.categoryId = filters.categoryId;

    if (filters.dateFrom || filters.dateTo) {
      query.date = {};
      if (filters.dateFrom) query.date.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) query.date.$lte = new Date(filters.dateTo);
    }

    if (filters.search) {
      const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { description: { $regex: escaped, $options: 'i' } },
        { notes: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (filters.tags) {
      const tagsArr = filters.tags.split(',').map((t) => t.trim());
      query.tags = { $in: tagsArr };
    }

    if (filters.minAmount || filters.maxAmount) {
      query.amount = {};
      if (filters.minAmount) query.amount.$gte = parseFloat(filters.minAmount);
      if (filters.maxAmount) query.amount.$lte = parseFloat(filters.maxAmount);
    }

    const page = Math.max(1, parseInt(filters.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(filters.limit || '20', 10)));
    const skip = (page - 1) * limit;

    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('categoryId', 'name icon color type')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(query),
    ]);

    return {
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async createTransaction(userId: string, data: {
    categoryId: string;
    type: 'income' | 'expense';
    amount: number;
    description?: string;
    date: string;
    notes?: string;
    tags?: string[];
    isRecurring?: boolean;
    recurringInterval?: 'weekly' | 'monthly' | 'yearly';
  }) {
    const category = await Category.findOne({ _id: data.categoryId, userId });
    if (!category) {
      throw new AppError(400, 'Invalid category');
    }

    return Transaction.create({ ...data, userId, date: new Date(data.date) });
  },

  async getTransaction(transactionId: string, userId: string) {
    const transaction = await Transaction.findOne({ _id: transactionId, userId })
      .populate('categoryId', 'name icon color type');
    if (!transaction) {
      throw new AppError(404, 'Transaction not found');
    }
    return transaction;
  },

  async updateTransaction(transactionId: string, userId: string, data: Record<string, any>) {
    if (data.categoryId) {
      const category = await Category.findOne({ _id: data.categoryId, userId });
      if (!category) {
        throw new AppError(400, 'Invalid category');
      }
    }
    if (data.date) {
      data.date = new Date(data.date);
    }

    const transaction = await Transaction.findOneAndUpdate(
      { _id: transactionId, userId },
      data,
      { new: true }
    ).populate('categoryId', 'name icon color type');

    if (!transaction) {
      throw new AppError(404, 'Transaction not found');
    }
    return transaction;
  },

  async deleteTransaction(transactionId: string, userId: string) {
    const transaction = await Transaction.findOneAndDelete({ _id: transactionId, userId });
    if (!transaction) {
      throw new AppError(404, 'Transaction not found');
    }
    return { message: 'Transaction deleted' };
  },
};
