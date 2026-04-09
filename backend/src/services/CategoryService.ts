import { Category } from '../models/Category';
import { Transaction } from '../models/Transaction';
import { AppError } from '../middleware/errorHandler';

export const CategoryService = {
  async getCategories(userId: string, type?: string) {
    const filter: Record<string, any> = { userId };
    if (type) {
      filter.type = type;
    }
    return Category.find(filter).sort({ isDefault: -1, name: 1 });
  },

  async createCategory(userId: string, data: { name: string; type: 'income' | 'expense'; icon?: string; color?: string }) {
    return Category.create({ ...data, userId, isDefault: false });
  },

  async updateCategory(categoryId: string, userId: string, data: { name?: string; icon?: string; color?: string }) {
    const category = await Category.findOneAndUpdate(
      { _id: categoryId, userId },
      data,
      { new: true }
    );
    if (!category) {
      throw new AppError(404, 'Category not found');
    }
    return category;
  },

  async deleteCategory(categoryId: string, userId: string) {
    const category = await Category.findOne({ _id: categoryId, userId });
    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    const txCount = await Transaction.countDocuments({ categoryId, userId });
    if (txCount > 0) {
      throw new AppError(400, 'Cannot delete category with existing transactions');
    }

    await Category.deleteOne({ _id: categoryId, userId });
    return { message: 'Category deleted' };
  },
};
