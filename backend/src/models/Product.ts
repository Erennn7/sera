import mongoose, { Schema, Model, Types } from 'mongoose';
import { IProduct, IPurchaseHistory, IUsageLog } from '../types';

const purchaseHistorySchema = new Schema<IPurchaseHistory>({
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  notes: String
}, { _id: true });

const usageLogSchema = new Schema<IUsageLog>({
  saleId: { type: Schema.Types.ObjectId, ref: 'Sale' },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service' },
  quantityUsed: { type: Number, required: true },
  date: { type: Date, default: Date.now }
}, { _id: true });

const productSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true },
  brand: { type: String, trim: true },
  category: {
    type: String,
    enum: ['facial', 'waxing', 'makeup', 'hair', 'nails', 'skincare', 'tools', 'consumables', 'other'],
    default: 'other'
  },
  unit: {
    type: String,
    enum: ['ml', 'grams', 'pieces', 'uses'],
    required: true
  },
  currentQuantity: { type: Number, default: 0, min: 0 },
  totalPurchased: { type: Number, default: 0 },
  totalUsed: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  costPerUnit: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  purchaseHistory: [purchaseHistorySchema],
  usageLog: [usageLogSchema],
  servicesCompleted: { type: Number, default: 0 },
  averageUsagePerService: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  notes: String
}, { timestamps: true });

// Virtual for stock status
productSchema.virtual('stockStatus').get(function(): 'out_of_stock' | 'low_stock' | 'in_stock' {
  if (this.currentQuantity <= 0) return 'out_of_stock';
  if (this.currentQuantity <= this.lowStockThreshold) return 'low_stock';
  return 'in_stock';
});

// Virtual for isLowStock
productSchema.virtual('isLowStock').get(function(): boolean {
  return this.currentQuantity <= this.lowStockThreshold;
});

// Method to add stock (restock)
productSchema.methods.addStock = function(quantity: number, price: number, notes = ''): Promise<IProduct> {
  this.purchaseHistory.push({ quantity, price, notes, date: new Date() });
  this.currentQuantity += quantity;
  this.totalPurchased += quantity;
  this.totalSpent += price;
  this.costPerUnit = this.totalSpent / this.totalPurchased;
  return this.save();
};

// Method to use stock (deduct)
productSchema.methods.useStock = function(quantity: number, saleId?: Types.ObjectId, serviceId?: Types.ObjectId): Promise<IProduct> {
  if (this.currentQuantity < quantity) {
    throw new Error(`Insufficient stock for ${this.name}`);
  }
  
  this.usageLog.push({ saleId, serviceId, quantityUsed: quantity, date: new Date() });
  this.currentQuantity -= quantity;
  this.totalUsed += quantity;
  this.servicesCompleted += 1;
  this.averageUsagePerService = this.totalUsed / this.servicesCompleted;
  
  return this.save();
};

// Method for manual adjustment
productSchema.methods.adjustStock = function(quantity: number): Promise<IProduct> {
  this.currentQuantity += quantity;
  if (this.currentQuantity < 0) this.currentQuantity = 0;
  return this.save();
};

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

const Product: Model<IProduct> = mongoose.model<IProduct>('Product', productSchema);

export default Product;
