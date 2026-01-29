import * as SecureStore from 'expo-secure-store';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private token: string | null = null;

  async init() {
    try {
      this.token = await SecureStore.getItemAsync('sera_token');
    } catch {
      this.token = null;
    }
  }

  async setToken(token: string | null) {
    this.token = token;
    if (token) {
      await SecureStore.setItemAsync('sera_token', token);
    } else {
      await SecureStore.deleteItemAsync('sera_token');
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
    await this.setToken(result.token);
    return result;
  }

  async login(pin: string) {
    const result = await this.request<{ user: unknown; token: string }>('/auth/login', {
      method: 'POST',
      body: { pin },
    });
    await this.setToken(result.token);
    return result;
  }

  async getMe() {
    return this.request<{ user: unknown }>('/auth/me');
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

  async restockProduct(id: string, data: { quantity: number; price: number; notes?: string }) {
    return this.request<{ product: unknown }>(`/products/${id}/restock`, {
      method: 'POST',
      body: data,
    });
  }

  // Services
  async getServices() {
    return this.request<{ services: unknown[] }>('/services');
  }

  async getServicesByCategory() {
    return this.request<{ categories: Record<string, unknown[]> }>('/services/by-category');
  }

  // Clients
  async searchClients(query: string) {
    return this.request<{ clients: unknown[] }>(`/clients/search?q=${encodeURIComponent(query)}`);
  }

  async getClients() {
    return this.request<{ clients: unknown[] }>('/clients');
  }

  async createClient(data: unknown) {
    return this.request<{ client: unknown }>('/clients', {
      method: 'POST',
      body: data,
    });
  }

  // Sales
  async createSale(data: unknown) {
    return this.request<{ sale: unknown }>('/sales', {
      method: 'POST',
      body: data,
    });
  }

  async getTodaysSales() {
    return this.request<{ sales: unknown[] }>('/sales/today');
  }

  async getSale(id: string) {
    return this.request<{ sale: unknown }>(`/sales/${id}`);
  }

  async addPayment(saleId: string, data: { amount: number; mode?: string }) {
    return this.request<{ sale: unknown }>(`/sales/${saleId}/payment`, {
      method: 'POST',
      body: data,
    });
  }

  // Analytics
  async getDashboard() {
    return this.request<unknown>('/analytics/dashboard');
  }

  // Expenses
  async createExpense(data: unknown) {
    return this.request<{ expense: unknown }>('/expenses', {
      method: 'POST',
      body: data,
    });
  }
}

export const api = new ApiClient();
export default api;
