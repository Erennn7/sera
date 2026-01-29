import { Types } from 'mongoose';
import Service from '../models/Service';
import Product from '../models/Product';

interface ServiceFilters {
  category?: string;
}

const serviceService = {
  async getAllServices(filters: ServiceFilters = {}) {
    const query: Record<string, unknown> = { isActive: true };
    
    if (filters.category) {
      query.category = filters.category;
    }
    
    return Service.find(query)
      .populate('productsUsed.productId', 'name unit costPerUnit')
      .populate('includedServices', 'name sellingPrice')
      .sort({ displayOrder: 1, name: 1 });
  },

  async getServiceById(serviceId: string) {
    return Service.findById(serviceId)
      .populate('productsUsed.productId', 'name unit costPerUnit currentQuantity')
      .populate('includedServices', 'name sellingPrice category');
  },

  async createService(data: {
    name: string;
    category: string;
    description?: string;
    sellingPrice: number;
    productsUsed?: Array<{ productId: string; estimatedUsage: number }>;
    duration?: number;
    includedServices?: string[];
    displayOrder?: number;
    icon?: string;
  }) {
    const service = new Service({
      name: data.name,
      category: data.category,
      description: data.description,
      sellingPrice: data.sellingPrice,
      productsUsed: data.productsUsed || [],
      duration: data.duration,
      includedServices: data.includedServices || [],
      displayOrder: data.displayOrder || 0,
      icon: data.icon || 'sparkles'
    });
    
    if (data.productsUsed && data.productsUsed.length > 0) {
      let estimatedCost = 0;
      for (const usage of data.productsUsed) {
        const product = await Product.findById(usage.productId);
        if (product) {
          estimatedCost += product.costPerUnit * usage.estimatedUsage;
        }
      }
      service.estimatedCost = estimatedCost;
    }
    
    return service.save();
  },

  async updateService(serviceId: string, data: Record<string, unknown>) {
    const service = await Service.findById(serviceId);
    if (!service) throw new Error('Service not found');
    
    const allowedUpdates = [
      'name', 'category', 'description', 'sellingPrice', 
      'productsUsed', 'duration', 'includedServices', 
      'displayOrder', 'icon', 'isActive'
    ];
    
    allowedUpdates.forEach(field => {
      if (data[field] !== undefined) {
        (service as unknown as Record<string, unknown>)[field] = data[field];
      }
    });
    
    if (data.productsUsed) {
      let estimatedCost = 0;
      const productsUsed = data.productsUsed as Array<{ productId: string; estimatedUsage: number }>;
      for (const usage of productsUsed) {
        const product = await Product.findById(usage.productId);
        if (product) {
          estimatedCost += product.costPerUnit * usage.estimatedUsage;
        }
      }
      service.estimatedCost = estimatedCost;
    }
    
    return service.save();
  },

  async getServiceProfitability(serviceId: string) {
    const service = await Service.findById(serviceId);
    if (!service) throw new Error('Service not found');
    
    const avgCost = service.averageActualCost || service.estimatedCost;
    const profitPerService = service.sellingPrice - avgCost;
    const profitMargin = service.sellingPrice > 0 
      ? ((profitPerService / service.sellingPrice) * 100) 
      : 0;
    
    return {
      service: {
        id: service._id,
        name: service.name,
        category: service.category,
        sellingPrice: service.sellingPrice
      },
      estimatedCost: Math.round(service.estimatedCost * 100) / 100,
      averageActualCost: Math.round(avgCost * 100) / 100,
      profitPerService: Math.round(profitPerService * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      timesPerformed: service.timesPerformed,
      totalRevenue: Math.round(service.totalRevenue * 100) / 100,
      totalCost: Math.round(service.totalActualCost * 100) / 100,
      totalProfit: Math.round((service.totalRevenue - service.totalActualCost) * 100) / 100
    };
  },

  async getAllServicesProfitability() {
    const services = await Service.find({ isActive: true }).lean();
    
    return services.map(service => {
      const avgCost = service.averageActualCost || service.estimatedCost;
      const profitPerService = service.sellingPrice - avgCost;
      const profitMargin = service.sellingPrice > 0 
        ? ((profitPerService / service.sellingPrice) * 100) 
        : 0;
      
      return {
        id: service._id,
        name: service.name,
        category: service.category,
        sellingPrice: service.sellingPrice,
        avgCost: Math.round(avgCost * 100) / 100,
        profit: Math.round(profitPerService * 100) / 100,
        margin: Math.round(profitMargin * 100) / 100,
        timesPerformed: service.timesPerformed,
        totalProfit: Math.round((service.totalRevenue - service.totalActualCost) * 100) / 100
      };
    }).sort((a, b) => b.totalProfit - a.totalProfit);
  },

  async recordCompletion(serviceId: string, actualCost: number, saleId?: Types.ObjectId) {
    const service = await Service.findById(serviceId);
    if (!service) throw new Error('Service not found');
    
    return service.recordCompletion(actualCost, saleId);
  },

  async getServicesByCategory() {
    const services = await Service.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 });
    
    const categories: Record<string, typeof services> = {};
    
    services.forEach(service => {
      if (!categories[service.category]) {
        categories[service.category] = [];
      }
      categories[service.category].push(service);
    });
    
    return categories;
  },

  async getPopularServices(limit = 5) {
    return Service.find({ isActive: true })
      .sort({ timesPerformed: -1 })
      .limit(limit)
      .select('name category sellingPrice timesPerformed totalRevenue');
  }
};

export default serviceService;
