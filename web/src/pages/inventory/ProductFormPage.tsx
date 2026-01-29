import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@/api/client';
import { Card, Button, Input, Select, LoadingSpinner } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Product, ProductCategory } from '@/types';

const categoryOptions = [
  { value: 'facial', label: 'Facial' },
  { value: 'waxing', label: 'Waxing' },
  { value: 'makeup', label: 'Makeup' },
  { value: 'hair', label: 'Hair' },
  { value: 'nails', label: 'Nails' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'tools', label: 'Tools' },
  { value: 'consumables', label: 'Consumables' },
  { value: 'other', label: 'Other' },
];

const unitOptions = [
  { value: 'ml', label: 'ml (milliliters)' },
  { value: 'grams', label: 'grams' },
  { value: 'pieces', label: 'pieces' },
  { value: 'uses', label: 'uses' },
];

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'other' as ProductCategory,
    unit: 'pieces' as 'ml' | 'grams' | 'pieces' | 'uses',
    lowStockThreshold: 10,
    notes: '',
    initialQuantity: 0,
    initialPrice: 0,
  });

  useEffect(() => {
    if (isEdit) loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const { product } = await api.getProduct(id!);
      const p = product as Product;
      setFormData({
        name: p.name,
        brand: p.brand || '',
        category: p.category,
        unit: p.unit,
        lowStockThreshold: p.lowStockThreshold,
        notes: p.notes || '',
        initialQuantity: 0,
        initialPrice: 0,
      });
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEdit) {
        await api.updateProduct(id!, {
          name: formData.name,
          brand: formData.brand,
          category: formData.category,
          unit: formData.unit,
          lowStockThreshold: formData.lowStockThreshold,
          notes: formData.notes,
        });
      } else {
        await api.createProduct(formData);
      }
      navigate('/inventory');
    } catch (error) {
      console.error('Failed to save product:', error);
      alert(error instanceof Error ? error.message : 'Failed to save product');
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

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader
        title={isEdit ? 'Edit Product' : 'Add Product'}
        showBack
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Product Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., O3+ Facial Kit"
            required
          />

          <Input
            label="Brand"
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            placeholder="e.g., O3+"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as ProductCategory })}
              options={categoryOptions}
            />

            <Select
              label="Unit"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value as 'ml' | 'grams' | 'pieces' | 'uses' })}
              options={unitOptions}
            />
          </div>

          <Input
            label="Low Stock Alert"
            type="number"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 0 })}
            hint="Alert when stock falls below this"
          />

          {!isEdit && (
            <>
              <hr className="border-rose-100" />
              <p className="text-sm font-medium text-rose-700">Initial Stock (Optional)</p>
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Quantity"
                  type="number"
                  value={formData.initialQuantity || ''}
                  onChange={(e) => setFormData({ ...formData, initialQuantity: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />

                <Input
                  label="Total Price (₹)"
                  type="number"
                  value={formData.initialPrice || ''}
                  onChange={(e) => setFormData({ ...formData, initialPrice: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
            </>
          )}

          <Input
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Any additional notes..."
          />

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
              {isEdit ? 'Update' : 'Add'} Product
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
