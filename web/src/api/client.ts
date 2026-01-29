const API_BASE = import.meta.env.VITE_API_URL || '/api';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('sera_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('sera_token', token);
    } else {
      localStorage.removeItem('sera_token');
    }
  }

  getToken() {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (this.token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${this.token}`,
      };
    }

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  }

  // Auth
  async checkSetup() {
    return this.request<{ setupRequired: boolean }>('/auth/check');
  }

  async setup(data: { name: string; pin: string; parlourName?: string }) {
    const result = await this.request<{ user: unknown; token: string }>('/auth/setup', {
      method: 'POST',
      body: data,
    });
    this.setToken(result.token);
    return result;
  }

  async login(pin: string) {
    const result = await this.request<{ user: unknown; token: string }>('/auth/login', {
      method: 'POST',
      body: { pin },
    });
    this.setToken(result.token);
    return result;
  }

  async getMe() {
    return this.request<{ user: unknown }>('/auth/me');
  }

  async updateSettings(data: { parlourName?: string; currency?: string; phone?: string; address?: string }) {
    return this.request<{ user: unknown }>('/auth/settings', {
      method: 'PUT',
      body: data,
    });
  }

  // Products
  async getProducts(filters?: { category?: string; lowStock?: boolean }) {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.lowStock) params.append('lowStock', 'true');
    return this.request<{ products: unknown[] }>(`/products?${params}`);
  }

  async getProduct(id: string) {
    return this.request<{ product: unknown }>(`/products/${id}`);
  }

  async createProduct(data: unknown) {
    return this.request<{ product: unknown }>('/products', {
      method: 'POST',
      body: data,
    });
  }

  async updateProduct(id: string, data: unknown) {
    return this.request<{ product: unknown }>(`/products/${id}`, {
      method: 'PUT',
      body: data,
    });
  }

  async restockProduct(id: string, data: { quantity: number; price: number; notes?: string }) {
    return this.request<{ product: unknown }>(`/products/${id}/restock`, {
      method: 'POST',
      body: data,
    });
  }

  async adjustStock(id: string, data: { type: string; quantity: number; reason?: string }) {
    return this.request<{ product: unknown }>(`/products/${id}/adjust`, {
      method: 'POST',
      body: data,
    });
  }

  async getLowStockProducts() {
    return this.request<{ products: unknown[] }>('/products/low-stock');
  }

  async getInventoryStats() {
    return this.request<unknown>('/products/stats');
  }

  // Services
  async getServices(filters?: { category?: string }) {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    return this.request<{ services: unknown[] }>(`/services?${params}`);
  }

  async getService(id: string) {
    return this.request<{ service: unknown }>(`/services/${id}`);
  }

  async createService(data: unknown) {
    return this.request<{ service: unknown }>('/services', {
      method: 'POST',
      body: data,
    });
  }

  async updateService(id: string, data: unknown) {
    return this.request<{ service: unknown }>(`/services/${id}`, {
      method: 'PUT',
      body: data,
    });
  }

  async getServicesByCategory() {
    return this.request<{ categories: Record<string, unknown[]> }>('/services/by-category');
  }

  async getServiceProfitability() {
    return this.request<{ services: unknown[] }>('/services/profitability');
  }

  // Clients
  async getClients(filters?: { search?: string; withDues?: boolean }) {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.withDues) params.append('withDues', 'true');
    return this.request<{ clients: unknown[] }>(`/clients?${params}`);
  }

  async searchClients(query: string) {
    return this.request<{ clients: unknown[] }>(`/clients/search?q=${encodeURIComponent(query)}`);
  }

  async getClient(id: string) {
    return this.request<{ client: unknown; recentSales: unknown[] }>(`/clients/${id}`);
  }

  async createClient(data: unknown) {
    return this.request<{ client: unknown }>('/clients', {
      method: 'POST',
      body: data,
    });
  }

  async updateClient(id: string, data: unknown) {
    return this.request<{ client: unknown }>(`/clients/${id}`, {
      method: 'PUT',
      body: data,
    });
  }

  async getClientsWithDues() {
    return this.request<{ clients: unknown[] }>('/clients/with-dues');
  }

  async addAdvancePayment(clientId: string, amount: number) {
    return this.request<{ client: unknown }>(`/clients/${clientId}/advance`, {
      method: 'POST',
      body: { amount },
    });
  }

  // Sales
  async getSales(filters?: { startDate?: string; endDate?: string; status?: string; clientId?: string }) {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.clientId) params.append('clientId', filters.clientId);
    return this.request<{ sales: unknown[] }>(`/sales?${params}`);
  }

  async getTodaysSales() {
    return this.request<{ sales: unknown[] }>('/sales/today');
  }

  async getSale(id: string) {
    return this.request<{ sale: unknown }>(`/sales/${id}`);
  }

  async createSale(data: unknown) {
    return this.request<{ sale: unknown }>('/sales', {
      method: 'POST',
      body: data,
    });
  }

  async addPayment(saleId: string, data: { amount: number; mode?: string; reference?: string; notes?: string }) {
    return this.request<{ sale: unknown }>(`/sales/${saleId}/payment`, {
      method: 'POST',
      body: data,
    });
  }

  async processRefund(saleId: string, data: { amount: number; reason?: string }) {
    return this.request<{ sale: unknown }>(`/sales/${saleId}/refund`, {
      method: 'POST',
      body: data,
    });
  }

  async getPendingDues() {
    return this.request<{ sales: unknown[] }>('/sales/pending');
  }

  // Expenses
  async getExpenses(filters?: { type?: string; category?: string; month?: number; year?: number }) {
    const params = new URLSearchParams();
    if (filters?.type) params.append('type', filters.type);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.month) params.append('month', filters.month.toString());
    if (filters?.year) params.append('year', filters.year.toString());
    return this.request<{ expenses: unknown[] }>(`/expenses?${params}`);
  }

  async createExpense(data: unknown) {
    return this.request<{ expense: unknown }>('/expenses', {
      method: 'POST',
      body: data,
    });
  }

  async updateExpense(id: string, data: unknown) {
    return this.request<{ expense: unknown }>(`/expenses/${id}`, {
      method: 'PUT',
      body: data,
    });
  }

  async deleteExpense(id: string) {
    return this.request<{ message: string }>(`/expenses/${id}`, {
      method: 'DELETE',
    });
  }

  async getMonthlySummary(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return this.request<unknown>(`/expenses/summary/monthly?${params}`);
  }

  async getExpenseCategories() {
    return this.request<{ categories: unknown }>('/expenses/categories');
  }

  // Analytics
  async getDashboard() {
    return this.request<unknown>('/analytics/dashboard');
  }

  async getRevenueReport(period?: string, date?: string) {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (date) params.append('date', date);
    return this.request<unknown>(`/analytics/revenue?${params}`);
  }

  async getServiceAnalytics(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return this.request<{ services: unknown[] }>(`/analytics/services?${params}`);
  }

  async getProductROI() {
    return this.request<{ products: unknown[] }>('/analytics/products');
  }

  async getDailyTrends(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return this.request<{ trends: unknown[] }>(`/analytics/trends/daily?${params}`);
  }
}

export const api = new ApiClient();
export default api;
