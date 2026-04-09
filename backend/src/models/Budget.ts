import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBudget extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  categoryId: Types.ObjectId;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    amount: { type: Number, required: true, min: 0 },
    period: { type: String, enum: ['weekly', 'monthly', 'yearly'], required: true },
    startDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, categoryId: 1, period: 1 }, { unique: true });

export const Budget = mongoose.model<IBudget>('Budget', budgetSchema);
