import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';
import { AppError } from '../middleware/errorHandler';

function getPeriodDates(period: string, startDate: Date): { start: Date; end: Date } {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (period) {
    case 'weekly': {
      const day = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - day);
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setDate(start.getDate() + 7);
      break;
    }
    case 'monthly': {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      break;
    }
    case 'yearly': {
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear() + 1, 0, 1);
      break;
    }
    default:
      start = new Date(startDate);
      end = new Date(now);
  }
  return { start, end };
}

export const BudgetService = {
  async getBudgets(userId: string) {
    const budgets = await Budget.find({ userId }).populate('categoryId', 'name icon color type');

    const enriched = await Promise.all(
      budgets.map(async (budget) => {
        const { start, end } = getPeriodDates(budget.period, budget.startDate);
        const agg = await Transaction.aggregate([
          {
            $match: {
              userId: budget.userId,
              categoryId: budget.categoryId._id,
              type: 'expense',
              date: { $gte: start, $lt: end },
            },
          },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const spent = agg.length > 0 ? agg[0].total : 0;
        const remaining = Math.max(0, budget.amount - spent);
        const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

        return {
          ...budget.toObject(),
          spent,
          remaining,
          percentage,
          periodStart: start,
          periodEnd: end,
        };
      })
    );

    return enriched;
  },

  async createBudget(userId: string, data: {
    categoryId: string;
    amount: number;
    period: 'weekly' | 'monthly' | 'yearly';
    startDate: string;
  }) {
    return Budget.create({ ...data, userId, startDate: new Date(data.startDate) });
  },

  async updateBudget(budgetId: string, userId: string, data: Record<string, any>) {
    if (data.startDate) {
      data.startDate = new Date(data.startDate);
    }
    const budget = await Budget.findOneAndUpdate(
      { _id: budgetId, userId },
      data,
      { new: true }
    ).populate('categoryId', 'name icon color type');

    if (!budget) {
      throw new AppError(404, 'Budget not found');
    }
    return budget;
  },

  async deleteBudget(budgetId: string, userId: string) {
    const budget = await Budget.findOneAndDelete({ _id: budgetId, userId });
    if (!budget) {
      throw new AppError(404, 'Budget not found');
    }
    return { message: 'Budget deleted' };
  },

  async getBudgetAlerts(userId: string) {
    const budgets = await this.getBudgets(userId);
    return budgets.filter((b) => b.isActive && b.percentage >= 80);
  },
};
