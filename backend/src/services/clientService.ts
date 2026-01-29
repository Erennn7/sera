import Client from '../models/Client';
import Sale from '../models/Sale';

interface ClientFilters {
  search?: string;
  withDues?: boolean;
  limit?: number;
}

const clientService = {
  async getAllClients(filters: ClientFilters = {}) {
    const query: Record<string, unknown> = { isActive: true };
    
    if (filters.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { name: searchRegex },
        { phone: searchRegex }
      ];
    }
    
    if (filters.withDues) {
      query.outstandingDues = { $gt: 0 };
    }
    
    return Client.find(query)
      .sort({ lastVisit: -1 })
      .limit(filters.limit || 100);
  },

  async getClientById(clientId: string) {
    const client = await Client.findById(clientId)
      .populate('favoriteServices.serviceId', 'name category sellingPrice');
    
    if (!client) throw new Error('Client not found');
    
    const recentSales = await Sale.find({ clientId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('items.serviceId', 'name');
    
    return { client, recentSales };
  },

  async createClient(data: { name: string; phone: string; email?: string; notes?: string; tags?: string[]; birthday?: string }) {
    const existing = await Client.findOne({ phone: data.phone });
    if (existing) {
      throw new Error('Client with this phone number already exists');
    }
    
    const client = new Client({
      name: data.name,
      phone: data.phone,
      email: data.email,
      notes: data.notes,
      tags: data.tags,
      birthday: data.birthday ? new Date(data.birthday) : undefined
    });
    
    return client.save();
  },

  async updateClient(clientId: string, data: Record<string, unknown>) {
    const client = await Client.findById(clientId);
    if (!client) throw new Error('Client not found');
    
    const allowedUpdates = ['name', 'phone', 'email', 'notes', 'tags', 'birthday', 'isActive'];
    allowedUpdates.forEach(field => {
      if (data[field] !== undefined) {
        (client as unknown as Record<string, unknown>)[field] = data[field];
      }
    });
    
    return client.save();
  },

  async getClientsWithDues() {
    return Client.find({
      outstandingDues: { $gt: 0 },
      isActive: true
    }).sort({ outstandingDues: -1 });
  },

  async addAdvancePayment(clientId: string, amount: number) {
    const client = await Client.findById(clientId);
    if (!client) throw new Error('Client not found');
    
    await client.addAdvance(amount);
    return client;
  },

  async searchClients(term: string) {
    if (!term || term.length < 2) return [];
    
    const searchRegex = new RegExp(term, 'i');
    return Client.find({
      isActive: true,
      $or: [
        { name: searchRegex },
        { phone: searchRegex }
      ]
    })
    .limit(10)
    .select('name phone outstandingDues advanceBalance');
  },

  async getClientStats() {
    const totalClients = await Client.countDocuments({ isActive: true });
    const clientsWithDues = await Client.countDocuments({ 
      isActive: true, 
      outstandingDues: { $gt: 0 } 
    });
    
    const totalDues = await Client.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$outstandingDues' } } }
    ]);
    
    const totalAdvances = await Client.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$advanceBalance' } } }
    ]);
    
    return {
      totalClients,
      clientsWithDues,
      totalOutstandingDues: totalDues[0]?.total || 0,
      totalAdvanceBalance: totalAdvances[0]?.total || 0
    };
  },

  async getTopClients(limit = 10) {
    return Client.find({ isActive: true })
      .sort({ totalSpent: -1 })
      .limit(limit)
      .select('name phone totalSpent totalVisits lastVisit');
  },

  async getClientHistory(clientId: string) {
    return Sale.find({ clientId })
      .sort({ createdAt: -1 })
      .populate('items.serviceId', 'name category');
  }
};

export default clientService;
