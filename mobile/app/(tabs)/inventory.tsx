import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Package, AlertTriangle } from 'lucide-react-native';
import { api } from '@/api/client';
import { Card, Badge } from '@/components/ui';

interface Product {
  _id: string;
  name: string;
  brand?: string;
  category: string;
  unit: string;
  currentQuantity: number;
  costPerUnit: number;
  lowStockThreshold: number;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export default function InventoryScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'low-stock'>('all');

  const loadProducts = useCallback(async () => {
    try {
      const filters = activeTab === 'low-stock' ? { lowStock: true } : undefined;
      const { products: data } = await api.getProducts(filters);
      setProducts(data as Product[]);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView className="flex-1 bg-rose-50" edges={['top']}>
      <View className="flex-1 px-4">
        {/* Header */}
        <View className="py-4">
          <Text className="text-2xl font-bold text-rose-900">Inventory</Text>
          <Text className="text-sm text-rose-500">{products.length} products</Text>
        </View>

        {/* Tabs */}
        <View className="flex-row gap-2 p-1 bg-rose-100 rounded-2xl mb-4">
          <TouchableOpacity
            onPress={() => setActiveTab('all')}
            className={`flex-1 py-2 rounded-xl ${activeTab === 'all' ? 'bg-white' : ''}`}
          >
            <Text className={`text-center font-semibold ${activeTab === 'all' ? 'text-rose-700' : 'text-rose-500'}`}>
              All Products
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('low-stock')}
            className={`flex-1 flex-row items-center justify-center gap-1 py-2 rounded-xl ${
              activeTab === 'low-stock' ? 'bg-white' : ''
            }`}
          >
            <AlertTriangle color={activeTab === 'low-stock' ? '#8B7355' : '#C4948A'} size={16} />
            <Text className={`font-semibold ${activeTab === 'low-stock' ? 'text-rose-700' : 'text-rose-500'}`}>
              Low Stock
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View className="flex-row items-center bg-white rounded-2xl px-4 mb-4">
          <Search color="#C4948A" size={20} />
          <TextInput
            className="flex-1 py-3 px-3"
            placeholder="Search products..."
            placeholderTextColor="#C4948A"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Products List */}
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8B4B8" />
          }
        >
          {filteredProducts.length > 0 ? (
            <View className="gap-3 pb-4">
              {filteredProducts.map(product => (
                <Card key={product._id}>
                  <View className="flex-row items-center gap-4">
                    <View className={`p-3 rounded-2xl ${
                      product.stockStatus === 'out_of_stock' ? 'bg-error-100' :
                      product.stockStatus === 'low_stock' ? 'bg-gold-100' :
                      'bg-rose-100'
                    }`}>
                      <Package color={
                        product.stockStatus === 'out_of_stock' ? '#C25050' :
                        product.stockStatus === 'low_stock' ? '#B8922F' :
                        '#D4A574'
                      } size={24} />
                    </View>
                    
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2">
                        <Text className="font-semibold text-rose-900">{product.name}</Text>
                        {product.brand && (
                          <Badge variant="default">{product.brand}</Badge>
                        )}
                      </View>
                      <Text className="text-sm text-rose-500 capitalize">{product.category}</Text>
                    </View>

                    <View className="items-end">
                      <Text className={`font-semibold ${
                        product.stockStatus === 'out_of_stock' ? 'text-error-400' :
                        product.stockStatus === 'low_stock' ? 'text-gold-500' :
                        'text-rose-900'
                      }`}>
                        {product.currentQuantity} {product.unit}
                      </Text>
                      <Text className="text-xs text-rose-500">
                        ₹{product.costPerUnit.toFixed(2)}/{product.unit}
                      </Text>
                    </View>

                    <Badge variant={
                      product.stockStatus === 'out_of_stock' ? 'error' :
                      product.stockStatus === 'low_stock' ? 'warning' :
                      'success'
                    }>
                      {product.stockStatus === 'out_of_stock' ? 'Out' :
                       product.stockStatus === 'low_stock' ? 'Low' :
                       'OK'}
                    </Badge>
                  </View>
                </Card>
              ))}
            </View>
          ) : (
            <View className="items-center py-12">
              <View className="p-4 bg-rose-100 rounded-full mb-4">
                <Package color="#D4A574" size={32} />
              </View>
              <Text className="text-lg font-medium text-rose-900 mb-1">No products found</Text>
              <Text className="text-sm text-rose-500 text-center">
                {search ? 'Try a different search term' : 'Add products via web app'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
