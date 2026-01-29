// User & Auth
export interface User {
  _id: string;
  name: string;
  email?: string;
  role: 'admin' | 'staff';
  settings: {
    parlourName: string;
    currency: string;
    phone?: string;
    address?: string;
  };
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// Product / Inventory
export interface Product {
  _id: string;
  name: string;
  brand?: string;
  category: ProductCategory;
  unit: 'ml' | 'grams' | 'pieces' | 'uses';
  currentQuantity: number;
  totalPurchased: number;
  totalUsed: number;
  totalSpent: number;
  costPerUnit: number;
  lowStockThreshold: number;
  servicesCompleted: number;
  averageUsagePerService: number;
  isActive: boolean;
  notes?: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  isLowStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductCategory = 'facial' | 'waxing' | 'makeup' | 'hair' | 'nails' | 'skincare' | 'tools' | 'consumables' | 'other';

// Service
export interface Service {
  _id: string;
  name: string;
  category: ServiceCategory;
  description?: string;
  sellingPrice: number;
  productsUsed: ProductUsage[];
  estimatedCost: number;
  timesPerformed: number;
  totalRevenue: number;
  totalActualCost: number;
  averageActualCost: number;
  duration?: number;
  includedServices?: Service[];
  displayOrder: number;
  icon: string;
  isActive: boolean;
  profitPerService: number;
  profitMargin: number;
  createdAt: string;
  updatedAt: string;
}

export type ServiceCategory = 'facial' | 'cleanup' | 'waxing' | 'makeup' | 'hair' | 'nails' | 'combo' | 'package' | 'other';

export interface ProductUsage {
  productId: string | Product;
  estimatedUsage: number;
}

// Client
export interface Client {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  totalVisits: number;
  totalSpent: number;
  totalPaid: number;
  outstandingDues: number;
  lastVisit?: string;
  advanceBalance: number;
  tags?: string[];
  birthday?: string;
  isActive: boolean;
  hasDues: boolean;
  createdAt: string;
  updatedAt: string;
}

// Sale / Bill
export interface Sale {
  _id: string;
  billNumber: string;
  clientId?: string | Client;
  clientName?: string;
  clientPhone?: string;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  totalCost: number;
  profit: number;
  payments: Payment[];
  amountPaid: number;
  amountDue: number;
  status: 'pending' | 'partial' | 'paid' | 'refunded';
  inventoryDeducted: boolean;
  refundAmount?: number;
  refundDate?: string;
  refundReason?: string;
  notes?: string;
  createdBy?: string | User;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  _id?: string;
  serviceId: string | Service;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  discountType: 'percent' | 'flat';
  finalPrice: number;
  actualCost: number;
}

export interface Payment {
  _id?: string;
  amount: number;
  mode: 'cash' | 'upi' | 'card' | 'advance';
  reference?: string;
  date: string;
  notes?: string;
}

// Expense
export interface Expense {
  _id: string;
  type: 'fixed' | 'variable' | 'withdrawal';
  category: ExpenseCategory;
  amount: number;
  description?: string;
  date: string;
  month: number;
  year: number;
  isRecurring: boolean;
  recurringDay?: number;
  paymentMode: 'cash' | 'upi' | 'card' | 'bank';
  reference?: string;
  isWithdrawal: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory = 'rent' | 'electricity' | 'water' | 'internet' | 'phone' | 'supplies' | 'maintenance' | 'salary' | 'owner' | 'other';

// Analytics
export interface DashboardData {
  today: {
    revenue: number;
    profit: number;
    cashReceived: number;
    salesCount: number;
  };
  month: {
    revenue: number;
    profit: number;
    expenses: number;
    netProfit: number;
  };
  alerts: {
    lowStock: Product[];
    pendingDues: {
      total: number;
      count: number;
    };
  };
  bestService: {
    serviceName: string;
    revenue: number;
    count: number;
  } | null;
  recentSales: Sale[];
}

export interface RevenueReport {
  period: string;
  startDate: string;
  endDate: string;
  revenue: {
    total: number;
    cashReceived: number;
    pendingDues: number;
  };
  costs: {
    inventory: number;
    expenses: number;
  };
  profit: {
    gross: number;
    net: number;
  };
  withdrawals: number;
  salesCount: number;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}
