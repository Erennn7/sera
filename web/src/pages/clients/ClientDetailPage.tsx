import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Phone, Calendar, IndianRupee, Edit, Plus, History } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Badge, Input, Modal, LoadingSpinner } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Client, Sale } from '@/types';
import { format } from 'date-fns';

export function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Advance payment modal
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [advanceAmount, setAdvanceAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) loadClient();
  }, [id]);

  const loadClient = async () => {
    try {
      const { client: data, recentSales: sales } = await api.getClient(id!);
      setClient(data as Client);
      setRecentSales(sales as Sale[]);
    } catch (error) {
      console.error('Failed to load client:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAdvance = async () => {
    if (!advanceAmount || parseFloat(advanceAmount) <= 0) return;
    
    setIsSubmitting(true);
    try {
      const { client: updated } = await api.addAdvancePayment(id!, parseFloat(advanceAmount));
      setClient(updated as Client);
      setShowAdvanceModal(false);
      setAdvanceAmount('');
    } catch (error) {
      console.error('Failed to add advance:', error);
      alert(error instanceof Error ? error.message : 'Failed to add advance');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-4">
        <p className="text-center text-rose-500">Client not found</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader
        title={client.name}
        showBack
        action={
          <Button
            variant="ghost"
            icon={<Edit className="w-5 h-5" />}
            onClick={() => navigate(`/clients/${id}/edit`)}
          >
            Edit
          </Button>
        }
      />

      {/* Client Info */}
      <Card className="mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-4 bg-rose-100 rounded-2xl">
            <User className="w-8 h-8 text-rose-400" />
          </div>
          <div>
            <p className="text-xl font-display font-semibold text-rose-900">{client.name}</p>
            <div className="flex items-center gap-1 text-rose-500">
              <Phone className="w-4 h-4" />
              {client.phone}
            </div>
          </div>
        </div>

        {client.notes && (
          <div className="bg-rose-50 rounded-xl p-3 mb-4">
            <p className="text-sm text-rose-700">{client.notes}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => navigate('/billing')}
          >
            New Bill
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => setShowAdvanceModal(true)}
          >
            Add Advance
          </Button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card>
          <p className="text-sm text-rose-500">Total Visits</p>
          <p className="text-2xl font-display font-semibold text-rose-900">
            {client.totalVisits}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-rose-500">Total Spent</p>
          <p className="text-2xl font-display font-semibold text-rose-900">
            ₹{client.totalSpent.toLocaleString()}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-rose-500">Outstanding Dues</p>
          <p className={`text-2xl font-display font-semibold ${
            client.outstandingDues > 0 ? 'text-error-400' : 'text-sage-500'
          }`}>
            ₹{client.outstandingDues.toLocaleString()}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-rose-500">Advance Balance</p>
          <p className={`text-2xl font-display font-semibold ${
            client.advanceBalance > 0 ? 'text-sage-500' : 'text-rose-900'
          }`}>
            ₹{client.advanceBalance.toLocaleString()}
          </p>
        </Card>
      </div>

      {/* Last Visit */}
      {client.lastVisit && (
        <Card className="mb-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-rose-400" />
            <div>
              <p className="text-sm text-rose-500">Last Visit</p>
              <p className="font-medium text-rose-900">
                {format(new Date(client.lastVisit), 'dd MMM yyyy')}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Recent Sales */}
      <Card>
        <h3 className="font-display font-semibold text-rose-900 mb-3 flex items-center gap-2">
          <History className="w-5 h-5 text-rose-400" />
          Recent Visits
        </h3>
        
        {recentSales.length > 0 ? (
          <div className="space-y-3">
            {recentSales.map(sale => (
              <div
                key={sale._id}
                onClick={() => navigate(`/billing/${sale._id}`)}
                className="flex items-center justify-between p-3 bg-rose-50 rounded-xl cursor-pointer hover:bg-rose-100"
              >
                <div>
                  <p className="font-medium text-rose-900">
                    {format(new Date(sale.createdAt), 'dd MMM yyyy')}
                  </p>
                  <p className="text-sm text-rose-500">#{sale.billNumber}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{sale.totalAmount.toLocaleString()}</p>
                  <Badge variant={sale.status === 'paid' ? 'success' : sale.status === 'partial' ? 'warning' : 'error'}>
                    {sale.status === 'paid' ? 'Paid' : sale.status === 'partial' ? 'Partial' : 'Due'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-rose-500 py-4">No visits yet</p>
        )}
      </Card>

      {/* Advance Payment Modal */}
      <Modal
        isOpen={showAdvanceModal}
        onClose={() => setShowAdvanceModal(false)}
        title="Add Advance Payment"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-sage-100 rounded-xl p-4 text-center">
            <p className="text-sage-600">Current Advance Balance</p>
            <p className="text-2xl font-display font-semibold text-sage-600">
              ₹{client.advanceBalance.toLocaleString()}
            </p>
          </div>

          <Input
            label="Advance Amount"
            type="number"
            value={advanceAmount}
            onChange={(e) => setAdvanceAmount(e.target.value)}
            placeholder="Enter amount"
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowAdvanceModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
              onClick={handleAddAdvance}
            >
              Add Advance
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
