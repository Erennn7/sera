import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { auth } from '../middleware/auth';
import { billingService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Get today's sales
router.get('/today', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const sales = await billingService.getTodaysSales();
    return res.json({ sales });
  } catch (error) {
    console.error('Get today sales error:', error);
    return res.status(500).json({ error: 'Could not fetch sales' });
  }
});

// Get pending dues
router.get('/pending', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const sales = await billingService.getPendingDues();
    return res.json({ sales });
  } catch (error) {
    console.error('Get pending dues error:', error);
    return res.status(500).json({ error: 'Could not fetch pending dues' });
  }
});

// Get sales with filters
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, status, clientId, limit } = req.query;
    const sales = await billingService.getSales({
      startDate: startDate as string,
      endDate: endDate as string,
      status: status as string,
      clientId: clientId as string,
      limit: limit ? parseInt(limit as string) : undefined
    });
    return res.json({ sales });
  } catch (error) {
    console.error('Get sales error:', error);
    return res.status(500).json({ error: 'Could not fetch sales' });
  }
});

// Get single sale
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const sale = await billingService.getSaleById(req.params.id);
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    return res.json({ sale });
  } catch (error) {
    console.error('Get sale error:', error);
    return res.status(500).json({ error: 'Could not fetch sale' });
  }
});

// Create new sale (bill)
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'At least one item is required' });
    }

    const sale = await billingService.createSale(req.body, req.user?._id as Types.ObjectId);
    return res.status(201).json({
      message: 'Sale created successfully',
      sale
    });
  } catch (error) {
    console.error('Create sale error:', error);
    return res.status(500).json({ error: 'Could not create sale' });
  }
});

// Add payment to existing sale
router.post('/:id/payment', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, mode, reference, notes } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const sale = await billingService.addPayment(req.params.id, {
      amount,
      mode,
      reference,
      notes
    });

    return res.json({
      message: 'Payment recorded successfully',
      sale
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Sale not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error instanceof Error && error.message.includes('already fully paid')) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Add payment error:', error);
    return res.status(500).json({ error: 'Could not record payment' });
  }
});

// Process refund
router.post('/:id/refund', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, reason } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const sale = await billingService.processRefund(req.params.id, amount, reason);
    return res.json({
      message: 'Refund processed successfully',
      sale
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Sale not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error instanceof Error && error.message.includes('exceed')) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Process refund error:', error);
    return res.status(500).json({ error: 'Could not process refund' });
  }
});

// Get sales stats for date range
router.get('/stats/range', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start and end dates are required' });
    }

    const stats = await billingService.getSalesStats(
      new Date(startDate as string),
      new Date(endDate as string)
    );
    return res.json(stats);
  } catch (error) {
    console.error('Get sales stats error:', error);
    return res.status(500).json({ error: 'Could not fetch stats' });
  }
});

export default router;
