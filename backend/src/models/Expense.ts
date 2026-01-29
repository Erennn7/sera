import mongoose, { Schema, Model } from 'mongoose';
import { IExpense } from '../types';

const expenseSchema = new Schema<IExpense>({
  type: {
    type: String,
    enum: ['fixed', 'variable', 'withdrawal'],
    required: true
  },
  category: {
    type: String,
    enum: ['rent', 'electricity', 'water', 'internet', 'phone', 'supplies', 'maintenance', 'salary', 'owner', 'other'],
    required: true
  },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  month: { type: Number, min: 1, max: 12 },
  year: { type: Number },
  isRecurring: { type: Boolean, default: false },
  recurringDay: { type: Number, min: 1, max: 31 },
  paymentMode: { type: String, enum: ['cash', 'upi', 'card', 'bank'], default: 'cash' },
  reference: String,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Set month and year before saving
expenseSchema.pre('save', function(next) {
  if (!this.month) {
    this.month = this.date.getMonth() + 1;
  }
  if (!this.year) {
    this.year = this.date.getFullYear();
  }
  next();
});

// Virtual to check if it's an owner withdrawal
expenseSchema.virtual('isWithdrawal').get(function(): boolean {
  return this.type === 'withdrawal' || this.category === 'owner';
});

// Statics for aggregations
expenseSchema.statics.getMonthlyTotal = async function(month: number, year: number, excludeWithdrawals = true): Promise<number> {
  const match: Record<string, unknown> = { month, year };
  if (excludeWithdrawals) {
    match.type = { $ne: 'withdrawal' };
    match.category = { $ne: 'owner' };
  }
  
  const result = await this.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  return result[0]?.total || 0;
};

expenseSchema.statics.getCategoryBreakdown = async function(month: number, year: number) {
  return this.aggregate([
    { $match: { month, year } },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { total: -1 } }
  ]);
};

expenseSchema.set('toJSON', { virtuals: true });
expenseSchema.set('toObject', { virtuals: true });

const Expense: Model<IExpense> = mongoose.model<IExpense>('Expense', expenseSchema);

export default Expense;
