import { Types } from 'mongoose';
import Product from '../models/Product';
import InventoryAdjustment from '../models/InventoryAdjustment';
import { IProduct } from '../types';

interface ProductFilters {
  category?: string;
  lowStock?: boolean;
}

interface ProductUsageInput {
  productId: string | Types.ObjectId;
  serviceId?: string | Types.ObjectId;
  quantity: number;
}

const inventoryService = {
  async getAllProducts(filters: ProductFilters = {}) {
    const query: Record<string, unknown> = { isActive: true };
    
    if (filters.category) {
      query.category = filters.category;
    }
    
    if (filters.lowStock) {
      query.$expr = { $lte: ['$currentQuantity', '$lowStockThreshold'] };
    }
    
    const products = await Product.find(query).sort({ name: 1 }).lean();
    
    return products.map(p => ({
      ...p,
      stockStatus: p.currentQuantity <= 0 ? 'out_of_stock' : 
                   p.currentQuantity <= p.lowStockThreshold ? 'low_stock' : 'in_stock',
      isLowStock: p.currentQuantity <= p.lowStockThreshold
    }));
  },

  async getLowStockProducts() {
    return Product.find({
      isActive: true,
      $expr: { $lte: ['$currentQuantity', '$lowStockThreshold'] }
    }).sort({ currentQuantity: 1 });
  },

  async getProductById(productId: string) {
    return Product.findById(productId);
  },

  async createProduct(data: {
    name: string;
    brand?: string;
    category?: string;
    unit: string;
    lowStockThreshold?: number;
    notes?: string;
    initialQuantity?: number;
    initialPrice?: number;
  }) {
    const product = new Product({
      name: data.name,
      brand: data.brand,
      category: data.category,
      unit: data.unit,
      lowStockThreshold: data.lowStockThreshold || 10,
      notes: data.notes
    });
    
    if (data.initialQuantity && data.initialPrice) {
      product.purchaseHistory.push({
        quantity: data.initialQuantity,
        price: data.initialPrice,
        notes: 'Initial stock',
        date: new Date()
      });
      product.currentQuantity = data.initialQuantity;
      product.totalPurchased = data.initialQuantity;
      product.totalSpent = data.initialPrice;
      product.costPerUnit = data.initialPrice / data.initialQuantity;
    }
    
    return product.save();
  },

  async updateProduct(productId: string, data: Partial<IProduct>) {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found');
    
    const allowedUpdates = ['name', 'brand', 'category', 'unit', 'lowStockThreshold', 'notes', 'isActive'];
    allowedUpdates.forEach(field => {
      if (data[field as keyof typeof data] !== undefined) {
        (product as unknown as Record<string, unknown>)[field] = data[field as keyof typeof data];
      }
    });
    
    return product.save();
  },

  async restockProduct(productId: string, quantity: number, price: number, notes = '', userId?: Types.ObjectId) {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found');
    
    const previousQuantity = product.currentQuantity;
    await product.addStock(quantity, price, notes);
    
    await InventoryAdjustment.create({
      productId,
      type: 'restock',
      quantity,
      previousQuantity,
      newQuantity: product.currentQuantity,
      reason: notes || 'Restock',
      createdBy: userId
    });
    
    return product;
  },

  async adjustStock(productId: string, type: string, quantity: number, reason?: string, userId?: Types.ObjectId) {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found');
    
    const previousQuantity = product.currentQuantity;
    const costImpact = ['wastage', 'damage', 'expired'].includes(type)
      ? Math.abs(quantity) * product.costPerUnit
      : 0;
    
    await product.adjustStock(quantity);
    
    await InventoryAdjustment.create({
      productId,
      type,
      quantity,
      previousQuantity,
      newQuantity: product.currentQuantity,
      reason,
      costImpact,
      createdBy: userId
    });
    
    return product;
  },

  async deductForSale(productUsages: ProductUsageInput[], saleId: Types.ObjectId) {
    const results = [];
    
    for (const usage of productUsages) {
      const product = await Product.findById(usage.productId);
      if (!product) continue;
      
      const previousQuantity = product.currentQuantity;
      product.currentQuantity = Math.max(0, product.currentQuantity - usage.quantity);
      product.totalUsed += usage.quantity;
      product.servicesCompleted += 1;
      product.averageUsagePerService = product.totalUsed / product.servicesCompleted;
      product.usageLog.push({
        saleId,
        serviceId: usage.serviceId ? new Types.ObjectId(usage.serviceId) : undefined,
        quantityUsed: usage.quantity,
        date: new Date()
      });
      
      await product.save();
      
      results.push({
        productId: product._id,
        name: product.name,
        quantityUsed: usage.quantity,
        previousQuantity,
        newQuantity: product.currentQuantity,
        costPerUnit: product.costPerUnit,
        totalCost: usage.quantity * product.costPerUnit
      });
    }
    
    return results;
  },

  async calculateServiceCost(productsUsed: ProductUsageInput[]) {
    let totalCost = 0;
    
    for (const usage of productsUsed) {
      const product = await Product.findById(usage.productId);
      if (product) {
        totalCost += product.costPerUnit * usage.quantity;
      }
    }
    
    return totalCost;
  },

  async getInventoryStats() {
    const products = await Product.find({ isActive: true });
    
    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.currentQuantity <= p.lowStockThreshold).length;
    const outOfStockCount = products.filter(p => p.currentQuantity <= 0).length;
    const totalInventoryValue = products.reduce((sum, p) => sum + (p.currentQuantity * p.costPerUnit), 0);
    
    return {
      totalProducts,
      lowStockCount,
      outOfStockCount,
      totalInventoryValue: Math.round(totalInventoryValue * 100) / 100
    };
  },

  async getAdjustmentHistory(productId?: string, limit = 50) {
    const query = productId ? { productId } : {};
    return InventoryAdjustment.find(query)
      .populate('productId', 'name unit')
      .sort({ date: -1 })
      .limit(limit);
  }
};

export default inventoryService;
