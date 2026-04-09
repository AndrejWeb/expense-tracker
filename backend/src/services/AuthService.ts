import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { Category } from '../models/Category';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { Types } from 'mongoose';

const DEFAULT_CATEGORIES = {
  income: [
    { name: 'Salary', icon: '💰', color: '#22c55e' },
    { name: 'Freelance', icon: '💻', color: '#3b82f6' },
    { name: 'Investments', icon: '📈', color: '#8b5cf6' },
    { name: 'Other Income', icon: '💵', color: '#06b6d4' },
  ],
  expense: [
    { name: 'Food', icon: '🍔', color: '#ef4444' },
    { name: 'Transport', icon: '🚗', color: '#f59e0b' },
    { name: 'Housing', icon: '🏠', color: '#6366f1' },
    { name: 'Utilities', icon: '💡', color: '#ec4899' },
    { name: 'Entertainment', icon: '🎬', color: '#14b8a6' },
    { name: 'Shopping', icon: '🛍️', color: '#f97316' },
    { name: 'Healthcare', icon: '🏥', color: '#84cc16' },
    { name: 'Education', icon: '📚', color: '#a855f7' },
    { name: 'Other', icon: '📦', color: '#64748b' },
  ],
};

function generateToken(user: IUser): string {
  return jwt.sign({ id: user._id.toString(), email: user.email }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

function sanitizeUser(user: IUser) {
  const obj = user.toObject();
  const { password, ...rest } = obj;
  return rest;
}

export async function createDefaultCategories(userId: Types.ObjectId): Promise<void> {
  const categories = [
    ...DEFAULT_CATEGORIES.income.map((c) => ({
      userId,
      type: 'income' as const,
      isDefault: true,
      ...c,
    })),
    ...DEFAULT_CATEGORIES.expense.map((c) => ({
      userId,
      type: 'expense' as const,
      isDefault: true,
      ...c,
    })),
  ];
  await Category.insertMany(categories);
}

export const AuthService = {
  async register(name: string, email: string, password: string) {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError(409, 'Email already registered');
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: email.toLowerCase(), password: hashed });

    await createDefaultCategories(user._id);

    const token = generateToken(user);
    return { token, user: sanitizeUser(user) };
  },

  async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError(401, 'Invalid email or password');
    }

    const token = generateToken(user);
    return { token, user: sanitizeUser(user) };
  },

  async getProfile(userId: string) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    return user;
  },

  async updateProfile(userId: string, data: { name?: string; currency?: string }) {
    const allowed: Record<string, any> = {};
    if (data.name !== undefined) allowed.name = data.name;
    if (data.currency !== undefined) allowed.currency = data.currency;

    const user = await User.findByIdAndUpdate(userId, allowed, { new: true }).select('-password');
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    return user;
  },
};
