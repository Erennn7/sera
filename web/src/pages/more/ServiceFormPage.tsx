import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Select, LoadingSpinner, Modal } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Service, ServiceCategory, Product } from '@/types';

const categoryOptions = [
  { value: 'facial', label: 'Facial' },
  { value: 'cleanup', label: 'Cleanup' },
  { value: 'waxing', label: 'Waxing' },
  { value: 'makeup', label: 'Makeup' },
  { value: 'hair', label: 'Hair' },
  { value: 'nails', label: 'Nails' },
  { value: 'combo', label: 'Combo' },
  { value: 'package', label: 'Package' },
  { value: 'other', label: 'Other' },
];

interface ProductUsageInput {
  productId: string;
  productName: string;
  estimatedUsage: number;
  unit: string;
}

export function ServiceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'other' as ServiceCategory,
    description: '',
    sellingPrice: 0,
    duration: 0,
  });
  const [productsUsed, setProductsUsed] = useState<ProductUsageInput[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedProductUsage, setSelectedProductUsage] = useState('');

  useEffect(() => {
    loadProducts();
    if (isEdit) loadService();
  }, [id]);

  const loadProducts = async () => {
    try {
      const { products } = await api.getProducts();
      setAllProducts(products as Product[]);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  const loadService = async () => {
    try {
      const { service } = await api.getService(id!);
      const s = service as Service;
      setFormData({
        name: s.name,
        category: s.category,
        description: s.description || '',
        sellingPrice: s.sellingPrice,
        duration: s.duration || 0,
      });
      // Load products used
      if (s.productsUsed) {
        const usedProducts: ProductUsageInput[] = s.productsUsed.map(pu => {
          const product = typeof pu.productId === 'string' 
            ? allProducts.find(p => p._id === pu.productId)
            : pu.productId as Product;
          return {
            productId: typeof pu.productId === 'string' ? pu.productId : (pu.productId as Product)._id,
            productName: product?.name || 'Unknown',
            estimatedUsage: pu.estimatedUsage,
            unit: product?.unit || 'units',
          };
        });
        setProductsUsed(usedProducts);
      }
    } catch (error) {
      console.error('Failed to load service:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProduct = () => {
    if (!selectedProductId || !selectedProductUsage) return;
    
    const product = allProducts.find(p => p._id === selectedProductId);
    if (!product) return;

    setProductsUsed(prev => [
      ...prev,
      {
        productId: product._id,
        productName: product.name,
        estimatedUsage: parseFloat(selectedProductUsage),
        unit: product.unit,
      }
    ]);
    setShowProductModal(false);
    setSelectedProductId('');
    setSelectedProductUsage('');
  };

  const handleRemoveProduct = (productId: string) => {
    setProductsUsed(prev => prev.filter(p => p.productId !== productId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const serviceData = {
        ...formData,
        productsUsed: productsUsed.map(p => ({
          productId: p.productId,
          estimatedUsage: p.estimatedUsage,
        })),
      };

      if (isEdit) {
        await api.updateService(id!, serviceData);
      } else {
        await api.createService(serviceData);
      }
      navigate('/more/services');
    } catch (error) {
      console.error('Failed to save service:', error);
      alert(error instanceof Error ? error.message : 'Failed to save service');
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

  const availableProducts = allProducts.filter(
    p => !productsUsed.some(pu => pu.productId === p._id)
  );

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader
        title={isEdit ? 'Edit Service' : 'Add Service'}
        showBack
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Service Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Gold Facial"
            required
          />

          <Select
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
            options={categoryOptions}
          />

          <Input
            label="Selling Price (₹)"
            type="number"
            value={formData.sellingPrice || ''}
            onChange={(e) => setFormData({ ...formData, sellingPrice: parseInt(e.target.value) || 0 })}
            placeholder="e.g., 1500"
            required
          />

          <Input
            label="Duration (minutes)"
            type="number"
            value={formData.duration || ''}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
            placeholder="e.g., 60"
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Optional description..."
          />

          {/* Products Used */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Products Used</label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setShowProductModal(true)}
              >
                Add
              </Button>
            </div>
            
            {productsUsed.length > 0 ? (
              <div className="space-y-2 bg-rose-50 rounded-xl p-3">
                {productsUsed.map(pu => (
                  <div key={pu.productId} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-rose-900">{pu.productName}</p>
                      <p className="text-sm text-rose-500">{pu.estimatedUsage} {pu.unit}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(pu.productId)}
                      className="p-1 text-error-400 hover:bg-error-100 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-rose-500 bg-rose-50 rounded-xl p-3 text-center">
                No products linked. Add products to track inventory and costs.
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
            >
              {isEdit ? 'Update' : 'Add'} Service
            </Button>
          </div>
        </form>
      </Card>

      {/* Add Product Modal */}
      <Modal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        title="Link Product"
        size="sm"
      >
        <div className="space-y-4">
          <Select
            label="Select Product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            options={[
              { value: '', label: 'Choose a product...' },
              ...availableProducts.map(p => ({
                value: p._id,
                label: `${p.name} (${p.unit})`,
              })),
            ]}
          />
          
          {selectedProductId && (
            <Input
              label={`Usage per service (${allProducts.find(p => p._id === selectedProductId)?.unit || 'units'})`}
              type="number"
              value={selectedProductUsage}
              onChange={(e) => setSelectedProductUsage(e.target.value)}
              placeholder="e.g., 50"
            />
          )}

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowProductModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleAddProduct}
            >
              Add Product
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
