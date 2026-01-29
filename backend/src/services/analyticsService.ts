import Sale from '../models/Sale';
import Expense from '../models/Expense';
import Product from '../models/Product';
import { getTodayRange, getMonthRange, getWeekRange, getYearRange } from '../utils/helpers';

const analyticsService = {
  async getDashboard() {
    const { start: todayStart, end: todayEnd } = getTodayRange();
    const { start: monthStart, end: monthEnd } = getMonthRange();
    
    const todaySales = await Sale.find({
      createdAt: { $gte: todayStart, $lte: todayEnd },
      status: { $ne: 'refunded' }
    });
    
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
    const todayProfit = todaySales.reduce((sum, s) => sum + s.profit, 0);
    const todayCashReceived = todaySales.reduce((sum, s) => sum + s.amountPaid, 0);
    const todaySalesCount = todaySales.length;
    
    const monthSales = await Sale.find({
      createdAt: { $gte: monthStart, $lte: monthEnd },
      status: { $ne: 'refunded' }
    });
    
    const monthRevenue = monthSales.reduce((sum, s) => sum + s.totalAmount, 0);
    const monthProfit = monthSales.reduce((sum, s) => sum + s.profit, 0);
    
    const monthExpenses = await Expense.aggregate([
      {
        $match: {
          date: { $gte: monthStart, $lte: monthEnd },
          type: { $ne: 'withdrawal' },
          category: { $ne: 'owner' }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const monthExpenseTotal = monthExpenses[0]?.total || 0;
    const monthNetProfit = monthProfit - monthExpenseTotal;
    
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ['$currentQuantity', '$lowStockThreshold'] }
    }).select('name currentQuantity lowStockThreshold unit').limit(5);
    
    const pendingDues = await Sale.aggregate([
      { $match: { amountDue: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$amountDue' }, count: { $sum: 1 } } }
    ]);
    
    const bestServiceToday = await this.getBestServiceForPeriod(todayStart, todayEnd);
    
    const recentSales = await Sale.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('clientId', 'name')
      .select('billNumber clientName totalAmount status createdAt');
    
    return {
      today: {
        revenue: Math.round(todayRevenue * 100) / 100,
        profit: Math.round(todayProfit * 100) / 100,
        cashReceived: Math.round(todayCashReceived * 100) / 100,
        salesCount: todaySalesCount
      },
      month: {
        revenue: Math.round(monthRevenue * 100) / 100,
        profit: Math.round(monthProfit * 100) / 100,
        expenses: Math.round(monthExpenseTotal * 100) / 100,
        netProfit: Math.round(monthNetProfit * 100) / 100
      },
      alerts: {
        lowStock: lowStockProducts,
        pendingDues: {
          total: pendingDues[0]?.total || 0,
          count: pendingDues[0]?.count || 0
        }
      },
      bestService: bestServiceToday,
      recentSales
    };
  },

  async getRevenueReport(period = 'month', date = new Date()) {
    let startDate: Date, endDate: Date;
    
    switch (period) {
      case 'day':
        ({ start: startDate, end: endDate } = getTodayRange());
        break;
      case 'week':
        ({ start: startDate, end: endDate } = getWeekRange());
        break;
      case 'month':
        ({ start: startDate, end: endDate } = getMonthRange(date));
        break;
      case 'year':
        ({ start: startDate, end: endDate } = getYearRange(date.getFullYear()));
        break;
      default:
        throw new Error('Invalid period');
    }
    
    const sales = await Sale.find({
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $ne: 'refunded' }
    });
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalCost = sales.reduce((sum, s) => sum + s.totalCost, 0);
    const totalPaid = sales.reduce((sum, s) => sum + s.amountPaid, 0);
    const totalDue = sales.reduce((sum, s) => sum + s.amountDue, 0);
    const grossProfit = totalRevenue - totalCost;
    
    const expenses = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
      type: { $ne: 'withdrawal' },
      category: { $ne: 'owner' }
    });
    
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    
    const withdrawals = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
      $or: [{ type: 'withdrawal' }, { category: 'owner' }]
    });
    const totalWithdrawals = withdrawals.reduce((sum, w) => sum + w.amount, 0);
    
    return {
      period,
      startDate,
      endDate,
      revenue: {
        total: Math.round(totalRevenue * 100) / 100,
        cashReceived: Math.round(totalPaid * 100) / 100,
        pendingDues: Math.round(totalDue * 100) / 100
      },
      costs: {
        inventory: Math.round(totalCost * 100) / 100,
        expenses: Math.round(totalExpenses * 100) / 100
      },
      profit: {
        gross: Math.round(grossProfit * 100) / 100,
        net: Math.round(netProfit * 100) / 100
      },
      withdrawals: Math.round(totalWithdrawals * 100) / 100,
      salesCount: sales.length
    };
  },

  async getServiceAnalytics(startDate?: Date, endDate?: Date) {
    if (!startDate) {
      const range = getMonthRange();
      startDate = range.start;
      endDate = range.end;
    }
    
    const serviceStats = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'refunded' }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.serviceId',
          serviceName: { $first: '$items.serviceName' },
          count: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.finalPrice' },
          cost: { $sum: '$items.actualCost' }
        }
      },
      {
        $project: {
          serviceName: 1,
          count: 1,
          revenue: 1,
          cost: 1,
          profit: { $subtract: ['$revenue', '$cost'] }
        }
      },
      { $sort: { revenue: -1 } }
    ]);
    
    return serviceStats.map(s => ({
      serviceId: s._id,
      name: s.serviceName,
      timesPerformed: s.count,
      revenue: Math.round(s.revenue * 100) / 100,
      cost: Math.round(s.cost * 100) / 100,
      profit: Math.round(s.profit * 100) / 100,
      margin: s.revenue > 0 ? Math.round((s.profit / s.revenue) * 100) : 0
    }));
  },

  async getProductROI() {
    const products = await Product.find({ isActive: true }).lean();
    
    return products.map(p => {
      const totalUsedValue = p.totalUsed * p.costPerUnit;
      
      return {
        id: p._id,
        name: p.name,
        brand: p.brand,
        totalPurchased: p.totalPurchased,
        totalUsed: p.totalUsed,
        currentStock: p.currentQuantity,
        totalSpent: Math.round(p.totalSpent * 100) / 100,
        totalUsedValue: Math.round(totalUsedValue * 100) / 100,
        costPerUnit: Math.round(p.costPerUnit * 100) / 100,
        avgUsagePerService: Math.round(p.averageUsagePerService * 100) / 100,
        servicesCompleted: p.servicesCompleted,
        unit: p.unit
      };
    }).sort((a, b) => b.servicesCompleted - a.servicesCompleted);
  },

  async getBestServiceForPeriod(startDate: Date, endDate: Date) {
    const result = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'refunded' }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.serviceId',
          serviceName: { $first: '$items.serviceName' },
          count: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.finalPrice' }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 1 }
    ]);
    
    return result[0] || null;
  },

  async getDailyTrends(month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);
    
    const dailyData = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'refunded' }
        }
      },
      {
        $group: {
          _id: { $dayOfMonth: '$createdAt' },
          revenue: { $sum: '$totalAmount' },
          profit: { $sum: '$profit' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    const daysInMonth = new Date(year, month, 0).getDate();
    const result = [];
    
    for (let day = 1; day <= daysInMonth; day++) {
      const found = dailyData.find(d => d._id === day);
      result.push({
        day,
        date: new Date(year, month - 1, day),
        revenue: found ? Math.round(found.revenue * 100) / 100 : 0,
        profit: found ? Math.round(found.profit * 100) / 100 : 0,
        salesCount: found ? found.count : 0
      });
    }
    
    return result;
  },

  async getExpenseBreakdown(startDate: Date, endDate: Date) {
    const breakdown = await Expense.aggregate([
      { $match: { date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    const result: { fixed: Array<{ category: string; total: number; count: number }>; variable: Array<{ category: string; total: number; count: number }>; withdrawal: Array<{ category: string; total: number; count: number }> } = {
      fixed: [],
      variable: [],
      withdrawal: []
    };
    
    breakdown.forEach(item => {
      const entry = {
        category: item._id.category,
        total: Math.round(item.total * 100) / 100,
        count: item.count
      };
      
      if (item._id.type === 'withdrawal' || item._id.category === 'owner') {
        result.withdrawal.push(entry);
      } else if (item._id.type === 'fixed') {
        result.fixed.push(entry);
      } else {
        result.variable.push(entry);
      }
    });
    
    return {
      breakdown: result,
      totals: {
        fixed: result.fixed.reduce((sum, e) => sum + e.total, 0),
        variable: result.variable.reduce((sum, e) => sum + e.total, 0),
        withdrawal: result.withdrawal.reduce((sum, e) => sum + e.total, 0)
      }
    };
  }
};

export default analyticsService;
