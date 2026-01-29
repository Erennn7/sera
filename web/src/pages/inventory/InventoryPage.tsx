import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Package, AlertTriangle } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Badge, LoadingSpinner, EmptyState, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Product } from '@/types';

export function InventoryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('filter') === 'low-stock' ? 'low-stock' : 'all');

  useEffect(() => {
    loadProducts();
  }, [activeTab]);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const filters = activeTab === 'low-stock' ? { lowStock: true } : undefined;
      const { products: data } = await api.getProducts(filters);
      setProducts(data as Product[]);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  const tabs = [
    { id: 'all', label: 'All Products' },
    { id: 'low-stock', label: 'Low Stock', icon: <AlertTriangle className="w-4 h-4" /> },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Inventory"
        subtitle={`${products.length} products`}
        action={
          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/inventory/new')}
          >
            Add Product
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
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="space-y-3">
          {filteredProducts.map(product => (
            <Card
              key={product._id}
              hover
              onClick={() => navigate(`/inventory/${product._id}`)}
              className="flex items-center gap-4"
            >
              <div className={`p-3 rounded-2xl ${
                product.stockStatus === 'out_of_stock' ? 'bg-error-100' :
                product.stockStatus === 'low_stock' ? 'bg-gold-100' :
                'bg-rose-100'
              }`}>
                <Package className={`w-6 h-6 ${
                  product.stockStatus === 'out_of_stock' ? 'text-error-400' :
                  product.stockStatus === 'low_stock' ? 'text-gold-500' :
                  'text-rose-400'
                }`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-rose-900 truncate">{product.name}</p>
                  {product.brand && (
                    <Badge variant="default">{product.brand}</Badge>
                  )}
                </div>
                <p className="text-sm text-rose-500 capitalize">{product.category}</p>
              </div>

              <div className="text-right">
                <p className={`font-semibold ${
                  product.stockStatus === 'out_of_stock' ? 'text-error-400' :
                  product.stockStatus === 'low_stock' ? 'text-gold-500' :
                  'text-rose-900'
                }`}>
                  {product.currentQuantity} {product.unit}
                </p>
                <p className="text-xs text-rose-500">
                  ₹{product.costPerUnit.toFixed(2)}/{product.unit}
                </p>
              </div>

              <Badge
                variant={
                  product.stockStatus === 'out_of_stock' ? 'error' :
                  product.stockStatus === 'low_stock' ? 'warning' :
                  'success'
                }
              >
                {product.stockStatus === 'out_of_stock' ? 'Out' :
                 product.stockStatus === 'low_stock' ? 'Low' :
                 'OK'}
              </Badge>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Package className="w-8 h-8 text-rose-400" />}
          title="No products found"
          description={search ? 'Try a different search term' : 'Add your first product to get started'}
          action={!search ? {
            label: 'Add Product',
            onClick: () => navigate('/inventory/new')
          } : undefined}
        />
      )}
    </div>
  );
}
