import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Plus, Minus, Edit, TrendingUp, IndianRupee, Sparkles } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Badge, Input, Modal, Select, LoadingSpinner } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Product } from '@/types';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Restock modal
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [restockQuantity, setRestockQuantity] = useState('');
  const [restockPrice, setRestockPrice] = useState('');
  const [restockNotes, setRestockNotes] = useState('');
  const [isRestocking, setIsRestocking] = useState(false);

  // Adjust modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustType, setAdjustType] = useState<'wastage' | 'correction' | 'damage' | 'expired'>('wastage');
  const [adjustQuantity, setAdjustQuantity] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);

  useEffect(() => {
    if (id) loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const { product: data } = await api.getProduct(id!);
      setProduct(data as Product);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestock = async () => {
    if (!restockQuantity || !restockPrice) return;
    
    setIsRestocking(true);
    try {
      const { product: updated } = await api.restockProduct(id!, {
        quantity: parseFloat(restockQuantity),
        price: parseFloat(restockPrice),
        notes: restockNotes,
      });
      setProduct(updated as Product);
      setShowRestockModal(false);
      setRestockQuantity('');
      setRestockPrice('');
      setRestockNotes('');
    } catch (error) {
      console.error('Failed to restock:', error);
      alert(error instanceof Error ? error.message : 'Failed to restock');
    } finally {
      setIsRestocking(false);
    }
  };

  const handleAdjust = async () => {
    if (!adjustQuantity) return;
    
    setIsAdjusting(true);
    try {
      const { product: updated } = await api.adjustStock(id!, {
        type: adjustType,
        quantity: -Math.abs(parseFloat(adjustQuantity)), // Always negative for deduction
        reason: adjustReason,
      });
      setProduct(updated as Product);
      setShowAdjustModal(false);
      setAdjustQuantity('');
      setAdjustReason('');
    } catch (error) {
      console.error('Failed to adjust:', error);
      alert(error instanceof Error ? error.message : 'Failed to adjust');
    } finally {
      setIsAdjusting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-4">
        <p className="text-center text-rose-500">Product not found</p>
      </div>
    );
  }

  // Calculate profitability metrics
  const totalCostUsed = product.totalUsed * product.costPerUnit;
  const costPerService = product.servicesCompleted > 0 
    ? totalCostUsed / product.servicesCompleted 
    : product.costPerUnit;
  const expectedServices = product.totalPurchased; // Assuming 1 unit = 1 service by default
  const efficiency = product.servicesCompleted > 0 && product.totalUsed > 0
    ? (product.servicesCompleted / product.totalUsed) * 100
    : 100;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader
        title={product.name}
        subtitle={product.brand}
        showBack
        action={
          <Button
            variant="ghost"
            icon={<Edit className="w-5 h-5" />}
            onClick={() => navigate(`/inventory/${id}/edit`)}
          >
            Edit
          </Button>
        }
      />

      {/* Stock Status */}
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <div className={`p-4 rounded-2xl ${
            product.stockStatus === 'out_of_stock' ? 'bg-error-100' :
            product.stockStatus === 'low_stock' ? 'bg-gold-100' :
            'bg-sage-100'
          }`}>
            <Package className={`w-8 h-8 ${
              product.stockStatus === 'out_of_stock' ? 'text-error-400' :
              product.stockStatus === 'low_stock' ? 'text-gold-500' :
              'text-sage-500'
            }`} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-rose-500">Current Stock</p>
            <p className={`text-3xl font-display font-semibold ${
              product.stockStatus === 'out_of_stock' ? 'text-error-400' :
              product.stockStatus === 'low_stock' ? 'text-gold-500' :
              'text-rose-900'
            }`}>
              {product.currentQuantity} <span className="text-lg">{product.unit}</span>
            </p>
          </div>
          <Badge
            variant={
              product.stockStatus === 'out_of_stock' ? 'error' :
              product.stockStatus === 'low_stock' ? 'warning' :
              'success'
            }
          >
            {product.stockStatus === 'out_of_stock' ? 'Out of Stock' :
             product.stockStatus === 'low_stock' ? 'Low Stock' :
             'In Stock'}
          </Badge>
        </div>

        <div className="flex gap-3 mt-4">
          <Button
            variant="primary"
            className="flex-1"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => setShowRestockModal(true)}
          >
            Restock
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            icon={<Minus className="w-5 h-5" />}
            onClick={() => setShowAdjustModal(true)}
          >
            Adjust
          </Button>
        </div>
      </Card>

      {/* Cost Breakdown - Key Info */}
      <Card className="mb-4 bg-gradient-to-br from-rose-50 to-white border-rose-200">
        <h3 className="font-display font-semibold text-rose-900 mb-4 flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-rose-400" />
          Cost Breakdown
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-xl border border-rose-100">
            <p className="text-xs text-rose-500 uppercase tracking-wide">Total Spent</p>
            <p className="text-2xl font-display font-bold text-rose-900">
              ₹{product.totalSpent.toLocaleString()}
            </p>
            <p className="text-xs text-rose-400 mt-1">
              on {product.totalPurchased} {product.unit}
            </p>
          </div>
          
          <div className="bg-white p-3 rounded-xl border border-rose-100">
            <p className="text-xs text-rose-500 uppercase tracking-wide">Cost Per {product.unit === 'uses' ? 'Use' : product.unit}</p>
            <p className="text-2xl font-display font-bold text-rose-900">
              ₹{product.costPerUnit.toFixed(0)}
            </p>
            <p className="text-xs text-rose-400 mt-1">
              average cost
            </p>
          </div>
        </div>

        {product.servicesCompleted > 0 && (
          <div className="mt-4 p-3 bg-white rounded-xl border border-rose-100">
            <p className="text-xs text-rose-500 uppercase tracking-wide mb-2">Your Actual Cost Per Service</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-display font-bold text-sage-600">
                ₹{costPerService.toFixed(0)}
              </p>
              <p className="text-sm text-rose-500">
                per facial/service
              </p>
            </div>
            <p className="text-xs text-rose-400 mt-2">
              Based on {product.servicesCompleted} services using {product.totalUsed} {product.unit}
            </p>
          </div>
        )}
      </Card>

      {/* Usage & Performance */}
      <Card className="mb-4">
        <h3 className="font-display font-semibold text-rose-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-rose-400" />
          Usage & Performance
        </h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-rose-100">
            <span className="text-rose-600">Services Completed</span>
            <span className="text-xl font-semibold text-rose-900">{product.servicesCompleted}</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-rose-100">
            <span className="text-rose-600">Total Used</span>
            <span className="text-xl font-semibold text-rose-900">{product.totalUsed} {product.unit}</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-rose-100">
            <span className="text-rose-600">Avg. Usage per Service</span>
            <span className="text-xl font-semibold text-rose-900">
              {product.averageUsagePerService.toFixed(2)} {product.unit}
            </span>
          </div>
          
          {product.servicesCompleted > 0 && (
            <div className="flex justify-between items-center py-2">
              <div>
                <span className="text-rose-600">Efficiency</span>
                <p className="text-xs text-rose-400">
                  {efficiency > 100 ? 'Getting more services than expected!' : 
                   efficiency < 100 ? 'Using more product than expected' : 'As expected'}
                </p>
              </div>
              <span className={`text-xl font-semibold ${
                efficiency >= 100 ? 'text-sage-600' : 'text-gold-600'
              }`}>
                {efficiency.toFixed(0)}%
              </span>
            </div>
          )}
        </div>

        {product.servicesCompleted > 0 && efficiency > 100 && (
          <div className="mt-4 p-3 bg-sage-50 rounded-xl border border-sage-200">
            <p className="text-sm text-sage-700">
              🎉 <strong>Great job!</strong> You're getting {((efficiency - 100) / 100 * product.servicesCompleted).toFixed(0)} extra services from your purchase!
            </p>
          </div>
        )}
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card>
          <p className="text-sm text-rose-500">Stock Remaining</p>
          <p className="text-xl font-semibold text-rose-900">
            {product.currentQuantity} {product.unit}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-rose-500">Low Stock Alert</p>
          <p className="text-xl font-semibold text-rose-900">
            Below {product.lowStockThreshold} {product.unit}
          </p>
        </Card>
      </div>

      {/* Notes */}
      {product.notes && (
        <Card>
          <h3 className="font-display font-semibold text-rose-900 mb-2">Notes</h3>
          <p className="text-rose-600">{product.notes}</p>
        </Card>
      )}

      {/* Restock Modal */}
      <Modal
        isOpen={showRestockModal}
        onClose={() => setShowRestockModal(false)}
        title="Restock Product"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label={`Quantity (${product.unit})`}
            type="number"
            inputMode="decimal"
            value={restockQuantity}
            onChange={(e) => setRestockQuantity(e.target.value)}
            placeholder="e.g., 5 pouches"
            hint="How many units are in this purchase?"
          />
          <Input
            label="Total Price (₹)"
            type="number"
            inputMode="decimal"
            value={restockPrice}
            onChange={(e) => setRestockPrice(e.target.value)}
            placeholder="e.g., 500"
            hint="Total amount you paid"
          />
          {restockQuantity && restockPrice && (
            <div className="p-3 bg-sage-50 rounded-xl">
              <p className="text-sm text-sage-700">
                Cost per {product.unit}: <strong>₹{(parseFloat(restockPrice) / parseFloat(restockQuantity)).toFixed(2)}</strong>
              </p>
            </div>
          )}
          <Input
            label="Notes (optional)"
            value={restockNotes}
            onChange={(e) => setRestockNotes(e.target.value)}
            placeholder="e.g., Bought from Amazon"
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowRestockModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isRestocking}
              onClick={handleRestock}
            >
              Add Stock
            </Button>
          </div>
        </div>
      </Modal>

      {/* Adjust Modal */}
      <Modal
        isOpen={showAdjustModal}
        onClose={() => setShowAdjustModal(false)}
        title="Adjust Stock"
        size="sm"
      >
        <div className="space-y-4">
          <Select
            label="Adjustment Type"
            value={adjustType}
            onChange={(e) => setAdjustType(e.target.value as typeof adjustType)}
            options={[
              { value: 'wastage', label: 'Wastage' },
              { value: 'damage', label: 'Damage' },
              { value: 'expired', label: 'Expired' },
              { value: 'correction', label: 'Correction (count mismatch)' },
            ]}
          />
          <Input
            label={`Quantity to deduct (${product.unit})`}
            type="number"
            inputMode="decimal"
            value={adjustQuantity}
            onChange={(e) => setAdjustQuantity(e.target.value)}
            placeholder="Enter quantity"
          />
          <Input
            label="Reason (optional)"
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
            placeholder="e.g., Dropped and spilled"
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowAdjustModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              isLoading={isAdjusting}
              onClick={handleAdjust}
            >
              Deduct Stock
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
