import { Types } from 'mongoose';
import Expense from '../models/Expense';

interface ExpenseFilters {
  type?: string;
  category?: string;
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

interface ExpenseData {
  type: 'fixed' | 'variable' | 'withdrawal';
  category: string;
  amount: number;
  description?: string;
  date?: string;
  isRecurring?: boolean;
  recurringDay?: number;
  paymentMode?: string;
  reference?: string;
}

const expenseService = {
  async getAllExpenses(filters: ExpenseFilters = {}) {
    const query: Record<string, unknown> = {};
    
    if (filters.type) {
      query.type = filters.type;
    }
    
    if (filters.category) {
      query.category = filters.category;
    }
    
    if (filters.month && filters.year) {
      query.month = filters.month;
      query.year = filters.year;
    } else if (filters.startDate && filters.endDate) {
      query.date = {
        $gte: new Date(filters.startDate),
        $lte: new Date(filters.endDate)
      };
    }
    
    return Expense.find(query)
      .sort({ date: -1 })
      .limit(filters.limit || 100);
  },

  async getExpenseById(expenseId: string) {
    return Expense.findById(expenseId);
  },

  async createExpense(data: ExpenseData, userId?: Types.ObjectId) {
    const expense = new Expense({
      type: data.type,
      category: data.category,
      amount: data.amount,
      description: data.description,
      date: data.date ? new Date(data.date) : new Date(),
      isRecurring: data.isRecurring || false,
      recurringDay: data.recurringDay,
      paymentMode: data.paymentMode || 'cash',
      reference: data.reference,
      createdBy: userId
    });
    
    return expense.save();
  },

  async updateExpense(expenseId: string, data: Partial<ExpenseData>) {
    const expense = await Expense.findById(expenseId);
    if (!expense) throw new Error('Expense not found');
    
    const allowedUpdates = [
      'type', 'category', 'amount', 'description', 
      'date', 'isRecurring', 'recurringDay', 'paymentMode', 'reference'
    ];
    
    allowedUpdates.forEach(field => {
      if (data[field as keyof ExpenseData] !== undefined) {
        (expense as unknown as Record<string, unknown>)[field] = data[field as keyof ExpenseData];
      }
    });
    
    if (data.date) {
      const date = new Date(data.date);
      expense.month = date.getMonth() + 1;
      expense.year = date.getFullYear();
    }
    
    return expense.save();
  },

  async deleteExpense(expenseId: string) {
    const expense = await Expense.findById(expenseId);
    if (!expense) throw new Error('Expense not found');
    return Expense.deleteOne({ _id: expenseId });
  },

  async getMonthlySummary(month: number, year: number) {
    const expenses = await Expense.find({ month, year });
    
    let fixedTotal = 0;
    let variableTotal = 0;
    let withdrawalTotal = 0;
    
    const categoryBreakdown: Record<string, number> = {};
    
    expenses.forEach(exp => {
      if (exp.type === 'withdrawal' || exp.category === 'owner') {
        withdrawalTotal += exp.amount;
      } else if (exp.type === 'fixed') {
        fixedTotal += exp.amount;
      } else {
        variableTotal += exp.amount;
      }
      
      if (!categoryBreakdown[exp.category]) {
        categoryBreakdown[exp.category] = 0;
      }
      categoryBreakdown[exp.category] += exp.amount;
    });
    
    return {
      month,
      year,
      fixedExpenses: Math.round(fixedTotal * 100) / 100,
      variableExpenses: Math.round(variableTotal * 100) / 100,
      ownerWithdrawals: Math.round(withdrawalTotal * 100) / 100,
      totalBusinessExpenses: Math.round((fixedTotal + variableTotal) * 100) / 100,
      totalAll: Math.round((fixedTotal + variableTotal + withdrawalTotal) * 100) / 100,
      categoryBreakdown,
      expenseCount: expenses.length
    };
  },

  async getExpenseTotals(startDate: Date, endDate: Date) {
    const result = await Expense.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate },
          type: { $ne: 'withdrawal' },
          category: { $ne: 'owner' }
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);
    
    const totals: { fixed: number; variable: number } = { fixed: 0, variable: 0 };
    result.forEach(r => {
      totals[r._id as 'fixed' | 'variable'] = r.total;
    });
    
    return {
      fixed: Math.round(totals.fixed * 100) / 100,
      variable: Math.round(totals.variable * 100) / 100,
      total: Math.round((totals.fixed + totals.variable) * 100) / 100
    };
  },

  async getWithdrawals(startDate: Date, endDate: Date) {
    return Expense.find({
      date: { $gte: startDate, $lte: endDate },
      $or: [
        { type: 'withdrawal' },
        { category: 'owner' }
      ]
    }).sort({ date: -1 });
  },

  getExpenseCategories() {
    return {
      fixed: [
        { value: 'rent', label: 'Rent' },
        { value: 'electricity', label: 'Electricity' },
        { value: 'water', label: 'Water' },
        { value: 'internet', label: 'Internet' },
        { value: 'phone', label: 'Phone' }
      ],
      variable: [
        { value: 'supplies', label: 'Supplies (Cotton, Towels, etc.)' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'salary', label: 'Staff Salary' },
        { value: 'other', label: 'Other' }
      ],
      withdrawal: [
        { value: 'owner', label: 'Owner Withdrawal' }
      ]
    };
  }
};

export default expenseService;
