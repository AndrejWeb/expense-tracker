import { Types } from 'mongoose';
import { Transaction } from '../models/Transaction';
import { BudgetService } from './BudgetService';
import { AppError } from '../middleware/errorHandler';

function getMonthRange(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 1);
  return { start, end };
}

export const ReportService = {
  async getDashboard(userId: string) {
    const uid = new Types.ObjectId(userId);
    const now = new Date();
    const { start: curStart, end: curEnd } = getMonthRange(now.getFullYear(), now.getMonth());
    const { start: prevStart, end: prevEnd } = getMonthRange(
      now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(),
      now.getMonth() === 0 ? 11 : now.getMonth() - 1
    );

    const [curMonth, prevMonth, allTime, recentTransactions, expensesByCategory, monthlyTrend, dailySpending, topCategories] =
      await Promise.all([
        // Current month totals
        Transaction.aggregate([
          { $match: { userId: uid, date: { $gte: curStart, $lt: curEnd } } },
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ]),
        // Previous month totals
        Transaction.aggregate([
          { $match: { userId: uid, date: { $gte: prevStart, $lt: prevEnd } } },
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ]),
        // All time totals
        Transaction.aggregate([
          { $match: { userId: uid } },
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ]),
        // Recent transactions
        Transaction.find({ userId: uid })
          .populate('categoryId', 'name icon color type')
          .sort({ date: -1 })
          .limit(5),
        // Expenses by category (current month)
        Transaction.aggregate([
          { $match: { userId: uid, type: 'expense', date: { $gte: curStart, $lt: curEnd } } },
          { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
          {
            $lookup: {
              from: 'categories',
              localField: '_id',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          { $project: { _id: 0, categoryId: '$_id', name: '$category.name', icon: '$category.icon', color: '$category.color', amount: '$total' } },
          { $sort: { amount: -1 } },
        ]),
        // Monthly trend (last 6 months)
        (async () => {
          const months: { month: string; income: number; expense: number }[] = [];
          for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const { start, end } = getMonthRange(d.getFullYear(), d.getMonth());
            const agg = await Transaction.aggregate([
              { $match: { userId: uid, date: { $gte: start, $lt: end } } },
              { $group: { _id: '$type', total: { $sum: '$amount' } } },
            ]);
            const income = agg.find((a) => a._id === 'income')?.total || 0;
            const expense = agg.find((a) => a._id === 'expense')?.total || 0;
            months.push({
              month: d.toLocaleString('default', { month: 'short', year: 'numeric' }),
              income,
              expense,
            });
          }
          return months;
        })(),
        // Daily spending (current month)
        Transaction.aggregate([
          { $match: { userId: uid, type: 'expense', date: { $gte: curStart, $lt: curEnd } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
              amount: { $sum: '$amount' },
            },
          },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, date: '$_id', amount: 1 } },
        ]),
        // Top 5 expense categories this month
        Transaction.aggregate([
          { $match: { userId: uid, type: 'expense', date: { $gte: curStart, $lt: curEnd } } },
          { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
          {
            $lookup: {
              from: 'categories',
              localField: '_id',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          { $project: { _id: 0, categoryId: '$_id', name: '$category.name', icon: '$category.icon', color: '$category.color', amount: '$total', count: 1 } },
          { $sort: { amount: -1 } },
          { $limit: 5 },
        ]),
      ]);

    const curIncome = curMonth.find((a) => a._id === 'income')?.total || 0;
    const curExpense = curMonth.find((a) => a._id === 'expense')?.total || 0;
    const prevIncome = prevMonth.find((a) => a._id === 'income')?.total || 0;
    const prevExpense = prevMonth.find((a) => a._id === 'expense')?.total || 0;
    const allIncome = allTime.find((a) => a._id === 'income')?.total || 0;
    const allExpense = allTime.find((a) => a._id === 'expense')?.total || 0;

    const incomeChange = prevIncome > 0 ? Math.round(((curIncome - prevIncome) / prevIncome) * 100) : 0;
    const expenseChange = prevExpense > 0 ? Math.round(((curExpense - prevExpense) / prevExpense) * 100) : 0;

    let budgetAlerts: any[] = [];
    try {
      budgetAlerts = await BudgetService.getBudgetAlerts(userId);
    } catch {
      // ignore budget errors in dashboard
    }

    return {
      totalIncome: curIncome,
      totalExpenses: curExpense,
      netBalance: curIncome - curExpense,
      incomeChange,
      expenseChange,
      totalBalance: allIncome - allExpense,
      recentTransactions,
      expensesByCategory: expensesByCategory.map((c: any) => ({
        category: c.name,
        amount: c.amount,
        color: c.color,
      })),
      monthlyTrend,
      dailySpending,
      topCategories: topCategories.map((c: any) => ({
        category: c.name,
        amount: c.amount,
        icon: c.icon,
      })),
      budgetAlerts,
    };
  },

  async getMonthlyReport(userId: string, year: number, month: number) {
    const uid = new Types.ObjectId(userId);
    // month is 1-based from the API but 0-based for Date
    const monthIdx = month - 1;
    const { start, end } = getMonthRange(year, monthIdx);
    const { start: prevStart, end: prevEnd } = getMonthRange(
      monthIdx === 0 ? year - 1 : year,
      monthIdx === 0 ? 11 : monthIdx - 1
    );

    const [summary, prevSummary, expensesByCategory, incomeByCategory, dailyBreakdown, topExpenses] =
      await Promise.all([
        Transaction.aggregate([
          { $match: { userId: uid, date: { $gte: start, $lt: end } } },
          { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        ]),
        Transaction.aggregate([
          { $match: { userId: uid, date: { $gte: prevStart, $lt: prevEnd } } },
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ]),
        Transaction.aggregate([
          { $match: { userId: uid, type: 'expense', date: { $gte: start, $lt: end } } },
          { $group: { _id: '$categoryId', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
          {
            $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' },
          },
          { $unwind: '$cat' },
          { $project: { _id: 0, category: { name: '$cat.name', icon: '$cat.icon', color: '$cat.color' }, amount: 1, count: 1 } },
          { $sort: { amount: -1 } },
        ]),
        Transaction.aggregate([
          { $match: { userId: uid, type: 'income', date: { $gte: start, $lt: end } } },
          { $group: { _id: '$categoryId', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
          {
            $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' },
          },
          { $unwind: '$cat' },
          { $project: { _id: 0, category: { name: '$cat.name', icon: '$cat.icon', color: '$cat.color' }, amount: 1, count: 1 } },
          { $sort: { amount: -1 } },
        ]),
        Transaction.aggregate([
          { $match: { userId: uid, date: { $gte: start, $lt: end } } },
          {
            $group: {
              _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, type: '$type' },
              total: { $sum: '$amount' },
            },
          },
          { $sort: { '_id.date': 1 } },
        ]),
        Transaction.find({ userId: uid, type: 'expense', date: { $gte: start, $lt: end } })
          .populate('categoryId', 'name icon color')
          .sort({ amount: -1 })
          .limit(10),
      ]);

    const income = summary.find((s) => s._id === 'income')?.total || 0;
    const expenses = summary.find((s) => s._id === 'expense')?.total || 0;
    const net = income - expenses;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    const totalExpenses = expensesByCategory.reduce((sum, c) => sum + c.amount, 0);
    const expCatWithPct = expensesByCategory.map((c) => ({
      ...c,
      percentage: totalExpenses > 0 ? Math.round((c.amount / totalExpenses) * 100) : 0,
    }));
    const totalIncome = incomeByCategory.reduce((sum, c) => sum + c.amount, 0);
    const incCatWithPct = incomeByCategory.map((c) => ({
      ...c,
      percentage: totalIncome > 0 ? Math.round((c.amount / totalIncome) * 100) : 0,
    }));

    // Build daily breakdown map
    const dayMap: Record<string, { income: number; expense: number }> = {};
    for (const item of dailyBreakdown) {
      const d = item._id.date as string;
      if (!dayMap[d]) dayMap[d] = { income: 0, expense: 0 };
      dayMap[d][item._id.type as 'income' | 'expense'] = item.total;
    }
    const dailyResult = Object.entries(dayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({ date, ...vals }));

    const prevIncome = prevSummary.find((s) => s._id === 'income')?.total || 0;
    const prevExpense = prevSummary.find((s) => s._id === 'expense')?.total || 0;

    return {
      totalIncome: income,
      totalExpenses: expenses,
      netIncome: net,
      savingsRate,
      expensesByCategory: expCatWithPct.map((c) => ({
        category: c.category.name,
        amount: c.amount,
        color: c.category.color,
        percentage: c.percentage,
      })),
      incomeByCategory: incCatWithPct.map((c) => ({
        category: c.category.name,
        amount: c.amount,
        color: c.category.color,
        percentage: c.percentage,
      })),
      dailyBreakdown: dailyResult,
      topExpenses: topExpenses.map((t: any) => {
        const cat = t.categoryId;
        return {
          ...t.toObject(),
          category: typeof cat === 'object' ? { _id: cat._id, name: cat.name, icon: cat.icon, color: cat.color } : undefined,
          categoryId: typeof cat === 'object' ? cat._id : cat,
        };
      }),
      comparisonWithLastMonth: {
        incomeChange: prevIncome > 0 ? Math.round(((income - prevIncome) / prevIncome) * 100) : 0,
        expenseChange: prevExpense > 0 ? Math.round(((expenses - prevExpense) / prevExpense) * 100) : 0,
        netChange: (() => {
          const prevNet = prevIncome - prevExpense;
          return prevNet !== 0 ? Math.round(((net - prevNet) / Math.abs(prevNet)) * 100) : 0;
        })(),
      },
    };
  },

  async getYearlyReport(userId: string, year: number) {
    const uid = new Types.ObjectId(userId);
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);

    const [totals, monthlyBreakdown, categoryBreakdown] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId: uid, date: { $gte: start, $lt: end } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { userId: uid, date: { $gte: start, $lt: end } } },
        {
          $group: {
            _id: { month: { $month: '$date' }, type: '$type' },
            total: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { userId: uid, type: 'expense', date: { $gte: start, $lt: end } } },
        { $group: { _id: '$categoryId', amount: { $sum: '$amount' } } },
        {
          $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' },
        },
        { $unwind: '$cat' },
        { $project: { _id: 0, category: { name: '$cat.name', icon: '$cat.icon', color: '$cat.color' }, amount: 1 } },
        { $sort: { amount: -1 } },
      ]),
    ]);

    const totalIncome = totals.find((t) => t._id === 'income')?.total || 0;
    const totalExpenses = totals.find((t) => t._id === 'expense')?.total || 0;
    const net = totalIncome - totalExpenses;

    // Build monthly breakdown
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyResult = monthNames.map((month, idx) => {
      const mIncome = monthlyBreakdown.find((m) => m._id.month === idx + 1 && m._id.type === 'income')?.total || 0;
      const mExpense = monthlyBreakdown.find((m) => m._id.month === idx + 1 && m._id.type === 'expense')?.total || 0;
      return { month, income: mIncome, expense: mExpense, net: mIncome - mExpense };
    });

    const totalCatExpenses = categoryBreakdown.reduce((sum, c) => sum + c.amount, 0);
    const catWithPct = categoryBreakdown.map((c) => ({
      ...c,
      percentage: totalCatExpenses > 0 ? Math.round((c.amount / totalCatExpenses) * 100) : 0,
    }));

    return {
      totalIncome,
      totalExpenses,
      netIncome: net,
      averageMonthlyIncome: Math.round(totalIncome / 12),
      averageMonthlyExpense: Math.round(totalExpenses / 12),
      monthlyBreakdown: monthlyResult,
      categoryBreakdown: catWithPct.map((c) => ({
        category: c.category.name,
        amount: c.amount,
        color: c.category.color,
        percentage: c.percentage,
      })),
    };
  },

  async getCategoryReport(userId: string, categoryId: string, dateFrom?: string, dateTo?: string) {
    const uid = new Types.ObjectId(userId);
    const catId = new Types.ObjectId(categoryId);

    const match: Record<string, any> = { userId: uid, categoryId: catId };
    if (dateFrom || dateTo) {
      match.date = {};
      if (dateFrom) match.date.$gte = new Date(dateFrom);
      if (dateTo) match.date.$lte = new Date(dateTo);
    }

    const [stats, monthlyTrend, transactions] = await Promise.all([
      Transaction.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
            count: { $sum: 1 },
            average: { $avg: '$amount' },
            min: { $min: '$amount' },
            max: { $max: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
            amount: { $sum: '$amount' },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: '$_id', amount: 1 } },
      ]),
      Transaction.find(match).populate('categoryId', 'name icon color type').sort({ date: -1 }),
    ]);

    const stat = stats[0] || { total: 0, count: 0, average: 0, min: 0, max: 0 };

    return {
      total: stat.total,
      count: stat.count,
      average: Math.round(stat.average * 100) / 100,
      min: stat.min,
      max: stat.max,
      monthlyTrend,
      transactions,
    };
  },

  async exportCSV(userId: string, filters: Record<string, any>) {
    const uid = new Types.ObjectId(userId);
    const match: Record<string, any> = { userId: uid };

    if (filters.type) match.type = filters.type;
    if (filters.categoryId) match.categoryId = new Types.ObjectId(filters.categoryId);
    if (filters.dateFrom || filters.dateTo) {
      match.date = {};
      if (filters.dateFrom) match.date.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) match.date.$lte = new Date(filters.dateTo);
    }

    const transactions = await Transaction.find(match)
      .populate('categoryId', 'name')
      .sort({ date: -1 });

    const escapeCSV = (val: string): string => {
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    };

    const header = 'Date,Type,Category,Amount,Description,Tags,Notes';
    const rows = transactions.map((t) => {
      const cat = t.categoryId as any;
      return [
        escapeCSV(t.date.toISOString().split('T')[0]),
        escapeCSV(t.type),
        escapeCSV(cat?.name || ''),
        t.amount.toString(),
        escapeCSV(t.description || ''),
        escapeCSV((t.tags || []).join('; ')),
        escapeCSV(t.notes || ''),
      ].join(',');
    });

    return [header, ...rows].join('\n');
  },
};
