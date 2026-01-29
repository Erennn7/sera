import mongoose, { Schema, Model } from 'mongoose';
import { ISale, ISaleItem, IPayment } from '../types';

const saleItemSchema = new Schema<ISaleItem>({
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
  serviceName: { type: String, required: true },
  quantity: { type: Number, default: 1, min: 1 },
  unitPrice: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  discountType: { type: String, enum: ['percent', 'flat'], default: 'flat' },
  finalPrice: { type: Number, required: true },
  actualCost: { type: Number, default: 0 }
}, { _id: true });

const paymentSchema = new Schema<IPayment>({
  amount: { type: Number, required: true, min: 0 },
  mode: { type: String, enum: ['cash', 'upi', 'card', 'advance'], default: 'cash' },
  reference: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  notes: String
}, { _id: true });

const saleSchema = new Schema<ISale>({
  billNumber: { type: String, unique: true },
  clientId: { type: Schema.Types.ObjectId, ref: 'Client' },
  clientName: { type: String, trim: true },
  clientPhone: { type: String, trim: true },
  items: [saleItemSchema],
  subtotal: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  totalCost: { type: Number, default: 0 },
  profit: { type: Number, default: 0 },
  payments: [paymentSchema],
  amountPaid: { type: Number, default: 0 },
  amountDue: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'partial', 'paid', 'refunded'], default: 'pending' },
  inventoryDeducted: { type: Boolean, default: false },
  refundAmount: { type: Number, default: 0 },
  refundDate: Date,
  refundReason: String,
  notes: String,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Generate bill number before saving
saleSchema.pre('save', async function(next) {
  if (!this.billNumber) {
    const date = new Date();
    const prefix = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = await mongoose.model('Sale').countDocuments({
      createdAt: {
        $gte: new Date(date.getFullYear(), date.getMonth(), 1),
        $lt: new Date(date.getFullYear(), date.getMonth() + 1, 1)
      }
    });
    this.billNumber = `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Method to add payment
saleSchema.methods.addPayment = function(amount: number, mode = 'cash', reference = '', notes = ''): Promise<ISale> {
  this.payments.push({ amount, mode, reference, notes, date: new Date() });
  this.amountPaid += amount;
  this.amountDue = Math.max(0, this.totalAmount - this.amountPaid);
  
  if (this.amountDue === 0) {
    this.status = 'paid';
  } else if (this.amountPaid > 0) {
    this.status = 'partial';
  }
  
  return this.save();
};

// Method to process refund
saleSchema.methods.processRefund = function(amount: number, reason = ''): Promise<ISale> {
  this.refundAmount = amount;
  this.refundDate = new Date();
  this.refundReason = reason;
  this.status = 'refunded';
  this.totalAmount -= amount;
  this.amountDue = Math.max(0, this.totalAmount - this.amountPaid);
  return this.save();
};

// Virtual for is paid
saleSchema.virtual('isPaid').get(function(): boolean {
  return this.status === 'paid';
});

saleSchema.set('toJSON', { virtuals: true });
saleSchema.set('toObject', { virtuals: true });

const Sale: Model<ISale> = mongoose.model<ISale>('Sale', saleSchema);

export default Sale;
