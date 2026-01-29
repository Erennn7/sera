import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, User, Phone, AlertCircle } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Badge, LoadingSpinner, EmptyState, Tabs, Modal } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Client } from '@/types';

export function ClientsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('filter') === 'dues' ? 'dues' : 'all');
  
  // New client modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', phone: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadClients();
  }, [activeTab]);

  const loadClients = async () => {
    setIsLoading(true);
    try {
      const filters = activeTab === 'dues' ? { withDues: true } : undefined;
      const { clients: data } = await api.getClients(filters);
      setClients(data as Client[]);
    } catch (error) {
      console.error('Failed to load clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddClient = async () => {
    if (!newClient.name || !newClient.phone) return;
    
    setIsSubmitting(true);
    try {
      await api.createClient(newClient);
      setShowAddModal(false);
      setNewClient({ name: '', phone: '', notes: '' });
      loadClients();
    } catch (error) {
      console.error('Failed to add client:', error);
      alert(error instanceof Error ? error.message : 'Failed to add client');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const tabs = [
    { id: 'all', label: 'All Clients' },
    { id: 'dues', label: 'With Dues', icon: <AlertCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} clients`}
        action={
          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => setShowAddModal(true)}
          >
            Add Client
          </Button>
        }
      />

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-4"
      />

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400" />
        <Input
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredClients.length > 0 ? (
        <div className="space-y-3">
          {filteredClients.map(client => (
            <Card
              key={client._id}
              hover
              onClick={() => navigate(`/clients/${client._id}`)}
              className="flex items-center gap-4"
            >
              <div className="p-3 bg-rose-100 rounded-2xl">
                <User className="w-6 h-6 text-rose-400" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-rose-900 truncate">{client.name}</p>
                <div className="flex items-center gap-1 text-sm text-rose-500">
                  <Phone className="w-3 h-3" />
                  {client.phone}
                </div>
              </div>

              <div className="text-right">
                {client.outstandingDues > 0 ? (
                  <div>
                    <p className="text-sm text-rose-500">Due</p>
                    <p className="font-semibold text-error-400">
                      ₹{client.outstandingDues.toLocaleString()}
                    </p>
                  </div>
                ) : client.advanceBalance > 0 ? (
                  <div>
                    <p className="text-sm text-rose-500">Advance</p>
                    <p className="font-semibold text-sage-500">
                      ₹{client.advanceBalance.toLocaleString()}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-rose-500">Total Spent</p>
                    <p className="font-semibold text-rose-900">
                      ₹{client.totalSpent.toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              <Badge variant={client.outstandingDues > 0 ? 'error' : 'success'}>
                {client.totalVisits} visits
              </Badge>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<User className="w-8 h-8 text-rose-400" />}
          title="No clients found"
          description={search ? 'Try a different search term' : 'Add your first client to get started'}
          action={!search ? {
            label: 'Add Client',
            onClick: () => setShowAddModal(true)
          } : undefined}
        />
      )}

      {/* Add Client Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Client"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            placeholder="Enter client name"
            required
          />
          <Input
            label="Phone Number"
            value={newClient.phone}
            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            placeholder="Enter phone number"
            required
          />
          <Input
            label="Notes (optional)"
            value={newClient.notes}
            onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
            placeholder="e.g., Sensitive skin, prefers organic products"
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
              onClick={handleAddClient}
            >
              Add Client
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
