import mongoose, { Schema, Model, Types } from 'mongoose';
import { IClient, IFavoriteService } from '../types';

const favoriteServiceSchema = new Schema<IFavoriteService>({
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service' },
  count: { type: Number, default: 1 }
}, { _id: false });

const clientSchema = new Schema<IClient>({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true, index: true },
  email: { type: String, trim: true, lowercase: true },
  notes: { type: String, trim: true },
  totalVisits: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  totalPaid: { type: Number, default: 0 },
  outstandingDues: { type: Number, default: 0 },
  lastVisit: { type: Date },
  favoriteServices: [favoriteServiceSchema],
  advanceBalance: { type: Number, default: 0 },
  tags: [{ type: String, trim: true }],
  birthday: { type: Date },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Index for search
clientSchema.index({ name: 'text', phone: 'text' });

// Virtual for has dues
clientSchema.virtual('hasDues').get(function(): boolean {
  return this.outstandingDues > 0;
});

// Method to update after a sale
clientSchema.methods.recordSale = function(amount: number, paid: number): Promise<IClient> {
  this.totalVisits += 1;
  this.totalSpent += amount;
  this.totalPaid += paid;
  this.outstandingDues = this.totalSpent - this.totalPaid;
  this.lastVisit = new Date();
  return this.save();
};

// Method to record payment
clientSchema.methods.recordPayment = function(amount: number): Promise<IClient> {
  this.totalPaid += amount;
  this.outstandingDues = Math.max(0, this.totalSpent - this.totalPaid);
  return this.save();
};

// Method to add advance
clientSchema.methods.addAdvance = function(amount: number): Promise<IClient> {
  this.advanceBalance += amount;
  this.totalPaid += amount;
  return this.save();
};

// Method to use advance
clientSchema.methods.useAdvance = function(amount: number): { used: number; remaining: number } {
  const used = Math.min(amount, this.advanceBalance);
  this.advanceBalance -= used;
  return { used, remaining: this.advanceBalance };
};

// Method to track favorite service
clientSchema.methods.trackService = function(serviceId: Types.ObjectId): Promise<IClient> {
  const existing = this.favoriteServices.find(
    (f: IFavoriteService) => f.serviceId.toString() === serviceId.toString()
  );
  
  if (existing) {
    existing.count += 1;
  } else {
    this.favoriteServices.push({ serviceId, count: 1 });
  }
  
  // Sort by count and keep top 5
  this.favoriteServices.sort((a: IFavoriteService, b: IFavoriteService) => b.count - a.count);
  if (this.favoriteServices.length > 5) {
    this.favoriteServices = this.favoriteServices.slice(0, 5);
  }
  
  return this.save();
};

clientSchema.set('toJSON', { virtuals: true });
clientSchema.set('toObject', { virtuals: true });

const Client: Model<IClient> = mongoose.model<IClient>('Client', clientSchema);

export default Client;
