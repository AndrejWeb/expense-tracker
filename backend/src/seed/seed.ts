import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { Transaction } from '../models/Transaction';
import { Budget } from '../models/Budget';
import { createDefaultCategories } from '../services/AuthService';
import { Types } from 'mongoose';

export async function seed(): Promise<void> {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log('Database already has data, skipping seed');
    return;
  }

  console.log('Seeding database...');

  const hashed = await bcrypt.hash('password123', 12);
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@example.com',
    password: hashed,
    currency: 'USD',
  });

  await createDefaultCategories(user._id);

  const categories = await Category.find({ userId: user._id });
  const catMap: Record<string, Types.ObjectId> = {};
  for (const cat of categories) {
    catMap[cat.name] = cat._id;
  }

  const now = new Date();
  const transactions: Array<{
    userId: Types.ObjectId;
    categoryId: Types.ObjectId;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: Date;
    notes?: string;
    tags?: string[];
    isRecurring?: boolean;
    recurringInterval?: 'weekly' | 'monthly' | 'yearly';
  }> = [];

  // Helper to get a date N months ago on a specific day
  function monthsAgo(m: number, day: number = 1): Date {
    const d = new Date(now.getFullYear(), now.getMonth() - m, day);
    return d;
  }

  function randomBetween(min: number, max: number): number {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
  }

  // Generate 6 months of data
  for (let m = 5; m >= 0; m--) {
    // Monthly salary
    transactions.push({
      userId: user._id,
      categoryId: catMap['Salary'],
      type: 'income',
      amount: 5000,
      description: 'Monthly salary',
      date: monthsAgo(m, 1),
      isRecurring: true,
      recurringInterval: 'monthly',
      tags: ['salary', 'regular'],
    });

    // Occasional freelance
    if (m % 2 === 0) {
      transactions.push({
        userId: user._id,
        categoryId: catMap['Freelance'],
        type: 'income',
        amount: randomBetween(500, 2000),
        description: 'Freelance project',
        date: monthsAgo(m, 15),
        tags: ['freelance'],
      });
    }

    // Investment returns (quarterly)
    if (m % 3 === 0) {
      transactions.push({
        userId: user._id,
        categoryId: catMap['Investments'],
        type: 'income',
        amount: randomBetween(100, 500),
        description: 'Dividend payment',
        date: monthsAgo(m, 20),
        tags: ['investments', 'dividend'],
      });
    }

    // Food expenses (multiple per month)
    for (let i = 0; i < 8; i++) {
      const day = Math.min(28, Math.floor(Math.random() * 28) + 1);
      transactions.push({
        userId: user._id,
        categoryId: catMap['Food'],
        type: 'expense',
        amount: randomBetween(10, 75),
        description: ['Grocery shopping', 'Restaurant dinner', 'Lunch takeout', 'Coffee shop', 'Fast food', 'Bakery', 'Sushi place', 'Pizza delivery'][i],
        date: monthsAgo(m, day),
        tags: i < 3 ? ['groceries'] : ['dining'],
        notes: i === 1 ? 'Birthday dinner with friends' : undefined,
      });
    }

    // Transport
    transactions.push({
      userId: user._id,
      categoryId: catMap['Transport'],
      type: 'expense',
      amount: 80,
      description: 'Monthly metro pass',
      date: monthsAgo(m, 1),
      isRecurring: true,
      recurringInterval: 'monthly',
      tags: ['transport', 'metro'],
    });
    transactions.push({
      userId: user._id,
      categoryId: catMap['Transport'],
      type: 'expense',
      amount: randomBetween(20, 60),
      description: 'Uber rides',
      date: monthsAgo(m, 12),
      tags: ['transport', 'rideshare'],
    });

    // Housing
    transactions.push({
      userId: user._id,
      categoryId: catMap['Housing'],
      type: 'expense',
      amount: 1500,
      description: 'Monthly rent',
      date: monthsAgo(m, 1),
      isRecurring: true,
      recurringInterval: 'monthly',
      tags: ['housing', 'rent'],
    });

    // Utilities
    transactions.push({
      userId: user._id,
      categoryId: catMap['Utilities'],
      type: 'expense',
      amount: randomBetween(80, 150),
      description: 'Electricity bill',
      date: monthsAgo(m, 5),
      tags: ['utilities', 'electricity'],
    });
    transactions.push({
      userId: user._id,
      categoryId: catMap['Utilities'],
      type: 'expense',
      amount: randomBetween(40, 70),
      description: 'Internet bill',
      date: monthsAgo(m, 5),
      isRecurring: true,
      recurringInterval: 'monthly',
      tags: ['utilities', 'internet'],
    });

    // Entertainment
    transactions.push({
      userId: user._id,
      categoryId: catMap['Entertainment'],
      type: 'expense',
      amount: 15.99,
      description: 'Netflix subscription',
      date: monthsAgo(m, 10),
      isRecurring: true,
      recurringInterval: 'monthly',
      tags: ['entertainment', 'streaming'],
    });
    if (m % 2 === 1) {
      transactions.push({
        userId: user._id,
        categoryId: catMap['Entertainment'],
        type: 'expense',
        amount: randomBetween(40, 100),
        description: 'Concert tickets',
        date: monthsAgo(m, 18),
        tags: ['entertainment', 'events'],
        notes: 'Live music event',
      });
    }

    // Shopping
    transactions.push({
      userId: user._id,
      categoryId: catMap['Shopping'],
      type: 'expense',
      amount: randomBetween(30, 200),
      description: ['New shoes', 'Clothing', 'Electronics', 'Home decor', 'Books', 'Kitchenware'][m % 6],
      date: monthsAgo(m, 14),
      tags: ['shopping'],
    });

    // Healthcare (every other month)
    if (m % 2 === 0) {
      transactions.push({
        userId: user._id,
        categoryId: catMap['Healthcare'],
        type: 'expense',
        amount: randomBetween(25, 150),
        description: m === 0 ? 'Doctor visit' : 'Pharmacy',
        date: monthsAgo(m, 22),
        tags: ['healthcare'],
      });
    }

    // Education (occasional)
    if (m % 3 === 0) {
      transactions.push({
        userId: user._id,
        categoryId: catMap['Education'],
        type: 'expense',
        amount: randomBetween(20, 100),
        description: 'Online course',
        date: monthsAgo(m, 8),
        tags: ['education', 'learning'],
        notes: 'Udemy course on TypeScript',
      });
    }

    // Other expenses
    transactions.push({
      userId: user._id,
      categoryId: catMap['Other'],
      type: 'expense',
      amount: randomBetween(10, 50),
      description: 'Miscellaneous',
      date: monthsAgo(m, 25),
    });
  }

  await Transaction.insertMany(transactions);
  console.log(`Created ${transactions.length} transactions`);

  // Create budgets
  const budgets = [
    { userId: user._id, categoryId: catMap['Food'], amount: 500, period: 'monthly' as const, startDate: monthsAgo(5, 1), isActive: true },
    { userId: user._id, categoryId: catMap['Transport'], amount: 200, period: 'monthly' as const, startDate: monthsAgo(5, 1), isActive: true },
    { userId: user._id, categoryId: catMap['Entertainment'], amount: 150, period: 'monthly' as const, startDate: monthsAgo(5, 1), isActive: true },
    { userId: user._id, categoryId: catMap['Shopping'], amount: 300, period: 'monthly' as const, startDate: monthsAgo(5, 1), isActive: true },
    { userId: user._id, categoryId: catMap['Utilities'], amount: 200, period: 'monthly' as const, startDate: monthsAgo(5, 1), isActive: true },
  ];

  await Budget.insertMany(budgets);
  console.log(`Created ${budgets.length} budgets`);

  console.log('Seed complete!');
}
