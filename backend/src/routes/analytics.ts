import { Router, Response } from 'express';
import { auth } from '../middleware/auth';
import { analyticsService } from '../services';
import { AuthRequest } from '../types';

const router = Router();

// Get dashboard data
router.get('/dashboard', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const dashboard = await analyticsService.getDashboard();
    return res.json(dashboard);
  } catch (error) {
    console.error('Get dashboard error:', error);
    return res.status(500).json({ error: 'Could not fetch dashboard data' });
  }
});

// Get revenue report
router.get('/revenue', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { period, month, year } = req.query;
    
    let date: Date | undefined;
    if (month && year) {
      date = new Date(parseInt(year as string), parseInt(month as string) - 1);
    }

    const report = await analyticsService.getRevenueReport(
      (period as string) || 'month',
      date
    );
    return res.json(report);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Invalid period') {
      return res.status(400).json({ error: error.message });
    }
    console.error('Get revenue report error:', error);
    return res.status(500).json({ error: 'Could not fetch revenue report' });
  }
});

// Get service analytics
router.get('/services', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const analytics = await analyticsService.getServiceAnalytics(
      startDate ? new Date(startDate as string) : undefined,
      endDate ? new Date(endDate as string) : undefined
    );
    return res.json({ services: analytics });
  } catch (error) {
    console.error('Get service analytics error:', error);
    return res.status(500).json({ error: 'Could not fetch service analytics' });
  }
});

// Get product ROI
router.get('/products/roi', auth, async (_req: AuthRequest, res: Response) => {
  try {
    const roi = await analyticsService.getProductROI();
    return res.json({ products: roi });
  } catch (error) {
    console.error('Get product ROI error:', error);
    return res.status(500).json({ error: 'Could not fetch product ROI' });
  }
});

// Get daily trends
router.get('/trends/:year/:month', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { year, month } = req.params;
    const trends = await analyticsService.getDailyTrends(
      parseInt(month),
      parseInt(year)
    );
    return res.json({ trends });
  } catch (error) {
    console.error('Get daily trends error:', error);
    return res.status(500).json({ error: 'Could not fetch trends' });
  }
});

// Get expense breakdown
router.get('/expenses', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start and end dates are required' });
    }

    const breakdown = await analyticsService.getExpenseBreakdown(
      new Date(startDate as string),
      new Date(endDate as string)
    );
    return res.json(breakdown);
  } catch (error) {
    console.error('Get expense breakdown error:', error);
    return res.status(500).json({ error: 'Could not fetch expense breakdown' });
  }
});

export default router;
