import mongoose, { Schema, Model } from 'mongoose';
import { IInventoryAdjustment } from '../types';

const inventoryAdjustmentSchema = new Schema<IInventoryAdjustment>({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  type: {
    type: String,
    enum: ['wastage', 'correction', 'restock', 'damage', 'expired', 'other'],
    required: true
  },
  quantity: { type: Number, required: true },
  previousQuantity: { type: Number, required: true },
  newQuantity: { type: Number, required: true },
  reason: { type: String, trim: true },
  costImpact: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Index for queries
inventoryAdjustmentSchema.index({ productId: 1, date: -1 });

// Statics
inventoryAdjustmentSchema.statics.getWastageTotal = async function(startDate: Date, endDate: Date) {
  const result = await this.aggregate([
    {
      $match: {
        type: { $in: ['wastage', 'damage', 'expired'] },
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalCost: { $sum: '$costImpact' },
        totalQuantity: { $sum: { $abs: '$quantity' } }
      }
    }
  ]);
  
  return result[0] || { totalCost: 0, totalQuantity: 0 };
};

const InventoryAdjustment: Model<IInventoryAdjustment> = mongoose.model<IInventoryAdjustment>('InventoryAdjustment', inventoryAdjustmentSchema);

export default InventoryAdjustment;
