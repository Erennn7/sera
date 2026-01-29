import mongoose, { Schema, Model, Types } from 'mongoose';
import { IService, IProductUsage, ICostHistory } from '../types';

const productUsageSchema = new Schema<IProductUsage>({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  estimatedUsage: { type: Number, required: true, min: 0 }
}, { _id: false });

const costHistorySchema = new Schema<ICostHistory>({
  saleId: { type: Schema.Types.ObjectId, ref: 'Sale' },
  actualCost: { type: Number, required: true },
  date: { type: Date, default: Date.now }
}, { _id: true });

const serviceSchema = new Schema<IService>({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['facial', 'cleanup', 'waxing', 'makeup', 'hair', 'nails', 'combo', 'package', 'other'],
    required: true
  },
  description: { type: String, trim: true },
  sellingPrice: { type: Number, required: true, min: 0 },
  productsUsed: [productUsageSchema],
  estimatedCost: { type: Number, default: 0 },
  costHistory: [costHistorySchema],
  timesPerformed: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  totalActualCost: { type: Number, default: 0 },
  averageActualCost: { type: Number, default: 0 },
  duration: { type: Number, min: 0 },
  includedServices: [{ type: Schema.Types.ObjectId, ref: 'Service' }],
  displayOrder: { type: Number, default: 0 },
  icon: { type: String, default: 'sparkles' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Virtual for profit per service
serviceSchema.virtual('profitPerService').get(function(): number {
  const cost = this.averageActualCost || this.estimatedCost;
  return this.sellingPrice - cost;
});

// Virtual for profit margin
serviceSchema.virtual('profitMargin').get(function(): number {
  const cost = this.averageActualCost || this.estimatedCost;
  if (this.sellingPrice === 0) return 0;
  return Math.round(((this.sellingPrice - cost) / this.sellingPrice) * 100);
});

// Virtual for total profit
serviceSchema.virtual('totalProfit').get(function(): number {
  return this.totalRevenue - this.totalActualCost;
});

// Method to calculate estimated cost from products
serviceSchema.methods.calculateEstimatedCost = async function(): Promise<IService> {
  const Product = mongoose.model('Product');
  let totalCost = 0;
  
  for (const usage of this.productsUsed) {
    const product = await Product.findById(usage.productId);
    if (product) {
      totalCost += product.costPerUnit * usage.estimatedUsage;
    }
  }
  
  this.estimatedCost = totalCost;
  return this.save();
};

// Method to record a service completion
serviceSchema.methods.recordCompletion = function(actualCost: number, saleId?: Types.ObjectId): Promise<IService> {
  this.costHistory.push({ saleId, actualCost, date: new Date() });
  this.timesPerformed += 1;
  this.totalRevenue += this.sellingPrice;
  this.totalActualCost += actualCost;
  this.averageActualCost = this.totalActualCost / this.timesPerformed;
  return this.save();
};

serviceSchema.set('toJSON', { virtuals: true });
serviceSchema.set('toObject', { virtuals: true });

const Service: Model<IService> = mongoose.model<IService>('Service', serviceSchema);

export default Service;
