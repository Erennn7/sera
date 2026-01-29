import { Request } from 'express';
import { Document, Types } from 'mongoose';

// Extend Express Request
export interface AuthRequest extends Request {
  user?: IUser;
  token?: string;
}

// User
export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email?: string;
  pin: string;
  role: 'admin' | 'staff';
  settings: {
    parlourName: string;
    currency: string;
    phone?: string;
    address?: string;
  };
  isActive: boolean;
  lastLogin?: Date;
  comparePin(candidatePin: string): Promise<boolean>;
}

// Product
export interface IPurchaseHistory {
  quantity: number;
  price: number;
  date: Date;
  notes?: string;
}

export interface IUsageLog {
  saleId?: Types.ObjectId;
  serviceId?: Types.ObjectId;
  quantityUsed: number;
  date: Date;
}

export interface IProduct extends Document {
  _id: Types.ObjectId;
  name: string;
  brand?: string;
  category: 'facial' | 'waxing' | 'makeup' | 'hair' | 'nails' | 'skincare' | 'tools' | 'consumables' | 'other';
  unit: 'ml' | 'grams' | 'pieces' | 'uses';
  currentQuantity: number;
  totalPurchased: number;
  totalUsed: number;
  totalSpent: number;
  costPerUnit: number;
  lowStockThreshold: number;
  purchaseHistory: IPurchaseHistory[];
  usageLog: IUsageLog[];
  servicesCompleted: number;
  averageUsagePerService: number;
  isActive: boolean;
  notes?: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  isLowStock: boolean;
  addStock(quantity: number, price: number, notes?: string): Promise<IProduct>;
  useStock(quantity: number, saleId?: Types.ObjectId, serviceId?: Types.ObjectId): Promise<IProduct>;
  adjustStock(quantity: number, reason?: string): Promise<IProduct>;
}

// Service
export interface IProductUsage {
  productId: Types.ObjectId;
  estimatedUsage: number;
}

export interface ICostHistory {
  saleId?: Types.ObjectId;
  actualCost: number;
  date: Date;
}

export interface IService extends Document {
  _id: Types.ObjectId;
  name: string;
  category: 'facial' | 'cleanup' | 'waxing' | 'makeup' | 'hair' | 'nails' | 'combo' | 'package' | 'other';
  description?: string;
  sellingPrice: number;
  productsUsed: IProductUsage[];
  estimatedCost: number;
  costHistory: ICostHistory[];
  timesPerformed: number;
  totalRevenue: number;
  totalActualCost: number;
  averageActualCost: number;
  duration?: number;
  includedServices?: Types.ObjectId[];
  displayOrder: number;
  icon: string;
  isActive: boolean;
  profitPerService: number;
  profitMargin: number;
  totalProfit: number;
  calculateEstimatedCost(): Promise<IService>;
  recordCompletion(actualCost: number, saleId?: Types.ObjectId): Promise<IService>;
}

// Client
export interface IFavoriteService {
  serviceId: Types.ObjectId;
  count: number;
}

export interface IClient extends Document {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  totalVisits: number;
  totalSpent: number;
  totalPaid: number;
  outstandingDues: number;
  lastVisit?: Date;
  favoriteServices: IFavoriteService[];
  advanceBalance: number;
  tags?: string[];
  birthday?: Date;
  isActive: boolean;
  hasDues: boolean;
  recordSale(amount: number, paid: number): Promise<IClient>;
  recordPayment(amount: number): Promise<IClient>;
  addAdvance(amount: number): Promise<IClient>;
  useAdvance(amount: number): { used: number; remaining: number };
  trackService(serviceId: Types.ObjectId): Promise<IClient>;
}

// Sale
export interface ISaleItem {
  serviceId: Types.ObjectId;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  discountType: 'percent' | 'flat';
  finalPrice: number;
  actualCost: number;
}

export interface IPayment {
  amount: number;
  mode: 'cash' | 'upi' | 'card' | 'advance';
  reference?: string;
  date: Date;
  notes?: string;
}

export interface ISale extends Document {
  _id: Types.ObjectId;
  billNumber: string;
  clientId?: Types.ObjectId;
  clientName?: string;
  clientPhone?: string;
  items: ISaleItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  totalCost: number;
  profit: number;
  payments: IPayment[];
  amountPaid: number;
  amountDue: number;
  status: 'pending' | 'partial' | 'paid' | 'refunded';
  inventoryDeducted: boolean;
  refundAmount?: number;
  refundDate?: Date;
  refundReason?: string;
  notes?: string;
  createdBy?: Types.ObjectId;
  isPaid: boolean;
  addPayment(amount: number, mode?: string, reference?: string, notes?: string): Promise<ISale>;
  processRefund(amount: number, reason?: string): Promise<ISale>;
}

// Expense
export interface IExpense extends Document {
  _id: Types.ObjectId;
  type: 'fixed' | 'variable' | 'withdrawal';
  category: 'rent' | 'electricity' | 'water' | 'internet' | 'phone' | 'supplies' | 'maintenance' | 'salary' | 'owner' | 'other';
  amount: number;
  description?: string;
  date: Date;
  month: number;
  year: number;
  isRecurring: boolean;
  recurringDay?: number;
  paymentMode: 'cash' | 'upi' | 'card' | 'bank';
  reference?: string;
  createdBy?: Types.ObjectId;
  isWithdrawal: boolean;
}

// Inventory Adjustment
export interface IInventoryAdjustment extends Document {
  _id: Types.ObjectId;
  productId: Types.ObjectId;
  type: 'wastage' | 'correction' | 'restock' | 'damage' | 'expired' | 'other';
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  costImpact: number;
  date: Date;
  createdBy?: Types.ObjectId;
}
