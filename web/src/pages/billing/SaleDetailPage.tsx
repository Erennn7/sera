import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Check, 
  Clock, 
  AlertCircle,
  IndianRupee,
  Receipt,
  Share2,
  Printer
} from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Badge, Input, Modal, LoadingSpinner } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Sale } from '@/types';
import { format } from 'date-fns';

export function SaleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sale, setSale] = useState<Sale | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'card'>('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) loadSale();
  }, [id]);

  const loadSale = async () => {
    try {
      const { sale: saleData } = await api.getSale(id!);
      setSale(saleData as Sale);
    } catch (error) {
      console.error('Failed to load sale:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) return;
    
    setIsSubmitting(true);
    try {
      const { sale: updatedSale } = await api.addPayment(id!, {
        amount: parseFloat(paymentAmount),
        mode: paymentMode,
      });
      setSale(updatedSale as Sale);
      setShowPaymentModal(false);
      setPaymentAmount('');
    } catch (error) {
      console.error('Failed to add payment:', error);
      alert(error instanceof Error ? error.message : 'Failed to add payment');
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

  if (!sale) {
    return (
      <div className="p-4">
        <p className="text-center text-rose-500">Sale not found</p>
      </div>
    );
  }

  const statusConfig = {
    paid: { icon: Check, color: 'bg-sage-100 text-sage-500', label: 'Paid' },
    partial: { icon: Clock, color: 'bg-gold-100 text-gold-500', label: 'Partial' },
    pending: { icon: AlertCircle, color: 'bg-error-100 text-error-400', label: 'Pending' },
    refunded: { icon: AlertCircle, color: 'bg-rose-100 text-rose-500', label: 'Refunded' },
  };

  const status = statusConfig[sale.status];
  const StatusIcon = status.icon;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader title="Bill Details" showBack />

      {/* Status Banner */}
      <div className={`flex items-center gap-3 p-4 rounded-2xl mb-4 ${status.color}`}>
        <StatusIcon className="w-6 h-6" />
        <div>
          <p className="font-semibold">{status.label}</p>
          {sale.amountDue > 0 && (
            <p className="text-sm">₹{sale.amountDue.toLocaleString()} remaining</p>
          )}
        </div>
      </div>

      {/* Bill Info */}
      <Card className="mb-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm text-rose-500">Bill #{sale.billNumber}</p>
            <p className="text-sm text-rose-500">
              {format(new Date(sale.createdAt), 'dd MMM yyyy, hh:mm a')}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              <Printer className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Client */}
        {(sale.clientName || sale.clientPhone) && (
          <div className="bg-rose-50 rounded-xl p-3 mb-4">
            <p className="font-medium text-rose-900">{sale.clientName || 'Walk-in'}</p>
            {sale.clientPhone && (
              <p className="text-sm text-rose-500">{sale.clientPhone}</p>
            )}
          </div>
        )}

        {/* Items */}
        <div className="space-y-3">
          {sale.items.map((item, index) => (
            <div key={index} className="flex justify-between">
              <div>
                <p className="font-medium text-rose-900">{item.serviceName}</p>
                <p className="text-sm text-rose-500">
                  ₹{item.unitPrice} × {item.quantity}
                  {item.discount > 0 && ` (-₹${item.discount})`}
                </p>
              </div>
              <p className="font-medium">₹{item.finalPrice.toLocaleString()}</p>
            </div>
          ))}
        </div>

        <hr className="my-4 border-rose-100" />

        {/* Totals */}
        <div className="space-y-2">
          <div className="flex justify-between text-rose-600">
            <span>Subtotal</span>
            <span>₹{sale.subtotal.toLocaleString()}</span>
          </div>
          {sale.discountAmount > 0 && (
            <div className="flex justify-between text-sage-500">
              <span>Discount</span>
              <span>-₹{sale.discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-semibold text-rose-900">
            <span>Total</span>
            <span>₹{sale.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* Payments */}
      <Card className="mb-4">
        <h3 className="font-display font-semibold text-rose-900 mb-3">Payments</h3>
        
        {sale.payments.length > 0 ? (
          <div className="space-y-3">
            {sale.payments.map((payment, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-rose-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-sage-100 rounded-lg">
                    <IndianRupee className="w-4 h-4 text-sage-500" />
                  </div>
                  <div>
                    <p className="font-medium text-rose-900">₹{payment.amount.toLocaleString()}</p>
                    <p className="text-xs text-rose-500 capitalize">{payment.mode}</p>
                  </div>
                </div>
                <p className="text-sm text-rose-500">
                  {format(new Date(payment.date), 'dd MMM')}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-rose-500 text-center py-2">No payments yet</p>
        )}

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-rose-100">
          <div>
            <p className="text-rose-600">Amount Paid</p>
            <p className="font-semibold text-sage-500">₹{sale.amountPaid.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-rose-600">Amount Due</p>
            <p className={`font-semibold ${sale.amountDue > 0 ? 'text-error-400' : 'text-sage-500'}`}>
              ₹{sale.amountDue.toLocaleString()}
            </p>
          </div>
        </div>

        {sale.amountDue > 0 && (
          <Button
            variant="primary"
            className="w-full mt-4"
            onClick={() => setShowPaymentModal(true)}
          >
            Record Payment
          </Button>
        )}
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => navigate('/billing')}
        >
          New Bill
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => navigate('/')}
        >
          Dashboard
        </Button>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Record Payment"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-rose-50 rounded-xl p-4 text-center">
            <p className="text-rose-600">Amount Due</p>
            <p className="text-2xl font-display font-semibold text-rose-900">
              ₹{sale.amountDue.toLocaleString()}
            </p>
          </div>

          <Input
            label="Payment Amount"
            type="number"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            placeholder={`Max: ₹${sale.amountDue}`}
          />

          <div>
            <label className="label">Payment Mode</label>
            <div className="flex gap-2">
              {(['cash', 'upi', 'card'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setPaymentMode(mode)}
                  className={`flex-1 py-2 rounded-xl font-medium capitalize transition-colors ${
                    paymentMode === mode
                      ? 'bg-rose-300 text-white'
                      : 'bg-rose-100 text-rose-600'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => {
                setPaymentAmount(sale.amountDue.toString());
              }}
            >
              Full Amount
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
              onClick={handleAddPayment}
            >
              Save Payment
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
