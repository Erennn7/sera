import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { auth } from '../middleware/auth';
import { expenseService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Get expense categories
router.get('/categories', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const categories = expenseService.getExpenseCategories();
    return res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ error: 'Could not fetch categories' });
  }
});

// Get monthly summary
router.get('/summary/:year/:month', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { year, month } = req.params;
    const summary = await expenseService.getMonthlySummary(
      parseInt(month),
      parseInt(year)
    );
    return res.json(summary);
  } catch (error) {
    console.error('Get summary error:', error);
    return res.status(500).json({ error: 'Could not fetch summary' });
  }
});

// Get all expenses
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { type, category, month, year, startDate, endDate, limit } = req.query;
    const expenses = await expenseService.getAllExpenses({
      type: type as string,
      category: category as string,
      month: month ? parseInt(month as string) : undefined,
      year: year ? parseInt(year as string) : undefined,
      startDate: startDate as string,
      endDate: endDate as string,
      limit: limit ? parseInt(limit as string) : undefined
    });
    return res.json({ expenses });
  } catch (error) {
    console.error('Get expenses error:', error);
    return res.status(500).json({ error: 'Could not fetch expenses' });
  }
});

// Get single expense
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const expense = await expenseService.getExpenseById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    return res.json({ expense });
  } catch (error) {
    console.error('Get expense error:', error);
    return res.status(500).json({ error: 'Could not fetch expense' });
  }
});

// Create expense
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { type, category, amount } = req.body;
    
    if (!type || !category || !amount) {
      return res.status(400).json({ error: 'Type, category, and amount are required' });
    }

    const expense = await expenseService.createExpense(req.body, req.user?._id as Types.ObjectId);
    return res.status(201).json({
      message: 'Expense recorded successfully',
      expense
    });
  } catch (error) {
    console.error('Create expense error:', error);
    return res.status(500).json({ error: 'Could not create expense' });
  }
});

// Update expense
router.patch('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const expense = await expenseService.updateExpense(req.params.id, req.body);
    return res.json({
      message: 'Expense updated successfully',
      expense
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Expense not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Update expense error:', error);
    return res.status(500).json({ error: 'Could not update expense' });
  }
});

// Delete expense
router.delete('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    await expenseService.deleteExpense(req.params.id);
    return res.json({ message: 'Expense deleted successfully' });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Expense not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Delete expense error:', error);
    return res.status(500).json({ error: 'Could not delete expense' });
  }
});

// Record owner withdrawal
router.post('/withdrawal', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, description, paymentMode } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const expense = await expenseService.createExpense({
      type: 'withdrawal',
      category: 'owner',
      amount,
      description: description || 'Owner withdrawal',
      paymentMode: paymentMode || 'cash'
    }, req.user?._id as Types.ObjectId);

    return res.status(201).json({
      message: 'Withdrawal recorded successfully',
      expense
    });
  } catch (error) {
    console.error('Record withdrawal error:', error);
    return res.status(500).json({ error: 'Could not record withdrawal' });
  }
});

export default router;
