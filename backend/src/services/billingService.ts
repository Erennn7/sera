import { Types } from 'mongoose';
import Sale from '../models/Sale';
import Client from '../models/Client';
import Service from '../models/Service';
import inventoryService from './inventoryService';
import serviceService from './serviceService';

interface SaleItemInput {
  serviceId: string;
  quantity?: number;
  unitPrice?: number;
  discount?: number;
  discountType?: 'percent' | 'flat';
}

interface PaymentInput {
  amount: number;
  mode?: string;
  reference?: string;
}

interface CreateSaleData {
  items: SaleItemInput[];
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  discountAmount?: number;
  payment?: PaymentInput;
  notes?: string;
  useAdvance?: boolean;
}

interface SaleFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  clientId?: string;
  limit?: number;
}

const billingService = {
  async createSale(data: CreateSaleData, userId?: Types.ObjectId) {
    let client = null;
    if (data.clientId) {
      client = await Client.findById(data.clientId);
    } else if (data.clientPhone) {
      client = await Client.findOne({ phone: data.clientPhone });
    }
    
    const items = [];
    let subtotal = 0;
    let totalCost = 0;
    const productUsages: Array<{ productId: Types.ObjectId; serviceId: Types.ObjectId; quantity: number }> = [];
    
    for (const item of data.items) {
      const service = await Service.findById(item.serviceId)
        .populate('productsUsed.productId');
      
      if (!service) continue;
      
      const quantity = item.quantity || 1;
      const unitPrice = item.unitPrice || service.sellingPrice;
      let discount = item.discount || 0;
      
      if (item.discountType === 'percent') {
        discount = (unitPrice * quantity * (item.discount || 0)) / 100;
      }
      
      const finalPrice = (unitPrice * quantity) - discount;
      
      let itemCost = 0;
      for (const pu of service.productsUsed) {
        const product = pu.productId as unknown as { _id: Types.ObjectId; costPerUnit: number };
        const usage = pu.estimatedUsage * quantity;
        itemCost += product.costPerUnit * usage;
        
        productUsages.push({
          productId: product._id,
          serviceId: service._id,
          quantity: usage
        });
      }
      
      items.push({
        serviceId: service._id,
        serviceName: service.name,
        quantity,
        unitPrice,
        discount: item.discount || 0,
        discountType: item.discountType || 'flat',
        finalPrice,
        actualCost: itemCost
      });
      
      subtotal += unitPrice * quantity;
      totalCost += itemCost;
    }
    
    const discountAmount = data.discountAmount || 0;
    const totalAmount = subtotal - discountAmount;
    const profit = totalAmount - totalCost;
    
    const sale = new Sale({
      clientId: client?._id,
      clientName: data.clientName || client?.name,
      clientPhone: data.clientPhone || client?.phone,
      items,
      subtotal,
      discountAmount,
      totalAmount,
      totalCost,
      profit,
      notes: data.notes,
      createdBy: userId
    });
    
    if (data.payment && data.payment.amount > 0) {
      sale.payments.push({
        amount: data.payment.amount,
        mode: (data.payment.mode as 'cash' | 'upi' | 'card' | 'advance') || 'cash',
        reference: data.payment.reference,
        date: new Date()
      });
      sale.amountPaid = data.payment.amount;
    }
    
    if (client && client.advanceBalance > 0 && data.useAdvance) {
      const advanceUsed = Math.min(client.advanceBalance, totalAmount - sale.amountPaid);
      if (advanceUsed > 0) {
        sale.payments.push({
          amount: advanceUsed,
          mode: 'advance',
          notes: 'Used from advance balance',
          date: new Date()
        });
        sale.amountPaid += advanceUsed;
        client.advanceBalance -= advanceUsed;
        await client.save();
      }
    }
    
    sale.amountDue = Math.max(0, totalAmount - sale.amountPaid);
    sale.status = sale.amountDue === 0 ? 'paid' : 
                  sale.amountPaid > 0 ? 'partial' : 'pending';
    
    await sale.save();
    
    await inventoryService.deductForSale(productUsages, sale._id);
    sale.inventoryDeducted = true;
    await sale.save();
    
    for (const item of items) {
      await serviceService.recordCompletion(item.serviceId.toString(), item.actualCost, sale._id);
    }
    
    if (client) {
      await client.recordSale(totalAmount, sale.amountPaid);
      for (const item of items) {
        await client.trackService(item.serviceId);
      }
    }
    
    return Sale.findById(sale._id)
      .populate('clientId', 'name phone')
      .populate('items.serviceId', 'name category');
  },

  async getSaleById(saleId: string) {
    return Sale.findById(saleId)
      .populate('clientId', 'name phone outstandingDues')
      .populate('items.serviceId', 'name category')
      .populate('createdBy', 'name');
  },

  async getSales(filters: SaleFilters = {}) {
    const query: Record<string, unknown> = {};
    
    if (filters.startDate && filters.endDate) {
      query.createdAt = {
        $gte: new Date(filters.startDate),
        $lte: new Date(filters.endDate)
      };
    }
    
    if (filters.status) {
      query.status = filters.status;
    }
    
    if (filters.clientId) {
      query.clientId = filters.clientId;
    }
    
    return Sale.find(query)
      .populate('clientId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(filters.limit || 100);
  },

  async addPayment(saleId: string, paymentData: { amount: number; mode?: string; reference?: string; notes?: string }) {
    const sale = await Sale.findById(saleId);
    if (!sale) throw new Error('Sale not found');
    
    if (sale.status === 'paid') {
      throw new Error('Sale is already fully paid');
    }
    
    const amount = Math.min(paymentData.amount, sale.amountDue);
    
    await sale.addPayment(
      amount,
      paymentData.mode || 'cash',
      paymentData.reference,
      paymentData.notes
    );
    
    if (sale.clientId) {
      const client = await Client.findById(sale.clientId);
      if (client) {
        await client.recordPayment(amount);
      }
    }
    
    return Sale.findById(saleId).populate('clientId', 'name phone');
  },

  async processRefund(saleId: string, amount: number, reason?: string) {
    const sale = await Sale.findById(saleId);
    if (!sale) throw new Error('Sale not found');
    
    if (amount > sale.totalAmount) {
      throw new Error('Refund amount cannot exceed sale amount');
    }
    
    await sale.processRefund(amount, reason);
    
    return Sale.findById(saleId);
  },

  async getTodaysSales() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    
    return Sale.find({
      createdAt: { $gte: start, $lte: end }
    })
    .populate('clientId', 'name phone')
    .sort({ createdAt: -1 });
  },

  async getSalesStats(startDate: Date, endDate: Date) {
    const sales = await Sale.find({
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $ne: 'refunded' }
    });
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalCost = sales.reduce((sum, s) => sum + s.totalCost, 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
    const totalPaid = sales.reduce((sum, s) => sum + s.amountPaid, 0);
    const totalDue = sales.reduce((sum, s) => sum + s.amountDue, 0);
    const salesCount = sales.length;
    
    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      totalProfit: Math.round(totalProfit * 100) / 100,
      totalPaid: Math.round(totalPaid * 100) / 100,
      totalDue: Math.round(totalDue * 100) / 100,
      salesCount,
      averageTicket: salesCount > 0 ? Math.round((totalRevenue / salesCount) * 100) / 100 : 0
    };
  },

  async getPendingDues() {
    return Sale.find({
      amountDue: { $gt: 0 },
      status: { $in: ['pending', 'partial'] }
    })
    .populate('clientId', 'name phone')
    .sort({ createdAt: -1 });
  }
};

export default billingService;
