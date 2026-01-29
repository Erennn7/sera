import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { TrendingUp, IndianRupee, ShoppingBag, AlertCircle, Plus, ChevronRight, Package } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/api/client';
import { Card, Button, Badge } from '@/components/ui';

interface DashboardData {
  today: {
    revenue: number;
    profit: number;
    cashReceived: number;
    salesCount: number;
  };
  month: {
    revenue: number;
    profit: number;
    expenses: number;
    netProfit: number;
  };
  alerts: {
    lowStock: Array<{ _id: string; name: string; currentQuantity: number }>;
    pendingDues: { total: number; count: number };
  };
  bestService: { serviceName: string; revenue: number; count: number } | null;
  recentSales: Array<{
    _id: string;
    billNumber: string;
    clientName?: string;
    totalAmount: number;
    status: string;
  }>;
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const result = await api.getDashboard();
      setData(result as DashboardData);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  return (
    <SafeAreaView className="flex-1 bg-rose-50" edges={['top']}>
      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8B4B8" />
        }
      >
        {/* Header */}
        <View className="flex-row items-center justify-between py-4">
          <View>
            <Text className="text-2xl font-bold text-rose-900">
              {getGreeting()}, {user?.name?.split(' ')[0]}
            </Text>
            <Text className="text-rose-600 text-sm mt-1">
              {user?.settings?.parlourName}
            </Text>
          </View>
          <Button onPress={() => router.push('/(tabs)/billing')} icon={<Plus color="#fff" size={20} />}>
            New Bill
          </Button>
        </View>

        {/* Today's Stats */}
        <View className="flex-row flex-wrap gap-3 mb-4">
          <Card className="flex-1 min-w-[45%]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-rose-900">
                  {formatCurrency(data?.today?.revenue || 0)}
                </Text>
                <Text className="text-sm text-rose-500 mt-1">Aaj ki kamai</Text>
              </View>
              <View className="p-3 bg-rose-100 rounded-2xl">
                <IndianRupee color="#D4A574" size={20} />
              </View>
            </View>
          </Card>

          <Card className="flex-1 min-w-[45%]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-rose-900">
                  {formatCurrency(data?.today?.profit || 0)}
                </Text>
                <Text className="text-sm text-rose-500 mt-1">Aaj ka profit</Text>
              </View>
              <View className="p-3 bg-rose-100 rounded-2xl">
                <TrendingUp color="#D4A574" size={20} />
              </View>
            </View>
          </Card>

          <Card className="flex-1 min-w-[45%]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-rose-900">
                  {formatCurrency(data?.today?.cashReceived || 0)}
                </Text>
                <Text className="text-sm text-rose-500 mt-1">Cash received</Text>
              </View>
              <View className="p-3 bg-rose-100 rounded-2xl">
                <IndianRupee color="#D4A574" size={20} />
              </View>
            </View>
          </Card>

          <Card className="flex-1 min-w-[45%]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-rose-900">
                  {data?.today?.salesCount || 0}
                </Text>
                <Text className="text-sm text-rose-500 mt-1">Total bills</Text>
              </View>
              <View className="p-3 bg-rose-100 rounded-2xl">
                <ShoppingBag color="#D4A574" size={20} />
              </View>
            </View>
          </Card>
        </View>

        {/* Alerts */}
        {((data?.alerts?.lowStock?.length || 0) > 0 || (data?.alerts?.pendingDues?.count || 0) > 0) && (
          <View className="gap-3 mb-4">
            {(data?.alerts?.lowStock?.length || 0) > 0 && (
              <TouchableOpacity activeOpacity={0.8}>
                <Card className="border-l-4 border-gold-300">
                  <View className="flex-row items-center gap-3">
                    <View className="p-2 bg-gold-100 rounded-xl">
                      <Package color="#B8922F" size={20} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-rose-900">Low Stock Alert</Text>
                      <Text className="text-sm text-rose-500 mt-1">
                        {data?.alerts?.lowStock?.length} products running low
                      </Text>
                    </View>
                    <ChevronRight color="#C4948A" size={20} />
                  </View>
                </Card>
              </TouchableOpacity>
            )}

            {(data?.alerts?.pendingDues?.count || 0) > 0 && (
              <TouchableOpacity activeOpacity={0.8}>
                <Card className="border-l-4 border-error-300">
                  <View className="flex-row items-center gap-3">
                    <View className="p-2 bg-error-100 rounded-xl">
                      <AlertCircle color="#C25050" size={20} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-rose-900">Pending Dues</Text>
                      <Text className="text-sm text-rose-500 mt-1">
                        {formatCurrency(data?.alerts?.pendingDues?.total || 0)} from{' '}
                        {data?.alerts?.pendingDues?.count} bills
                      </Text>
                    </View>
                    <ChevronRight color="#C4948A" size={20} />
                  </View>
                </Card>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Month Overview */}
        <Card className="mb-4">
          <Text className="font-bold text-rose-900 text-lg mb-4">This Month</Text>
          <View className="gap-3">
            <View className="flex-row justify-between">
              <Text className="text-rose-600">Revenue</Text>
              <Text className="font-semibold">{formatCurrency(data?.month?.revenue || 0)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-rose-600">Profit</Text>
              <Text className="font-semibold text-sage-500">{formatCurrency(data?.month?.profit || 0)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-rose-600">Expenses</Text>
              <Text className="font-semibold text-error-400">
                -{formatCurrency(data?.month?.expenses || 0)}
              </Text>
            </View>
            <View className="h-px bg-rose-100" />
            <View className="flex-row justify-between">
              <Text className="font-semibold text-rose-900">Net Profit</Text>
              <Text className="text-xl font-bold text-rose-900">
                {formatCurrency(data?.month?.netProfit || 0)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Recent Sales */}
        <Card className="mb-6">
          <Text className="font-bold text-rose-900 text-lg mb-4">Recent Sales</Text>
          {(data?.recentSales?.length || 0) > 0 ? (
            <View className="gap-3">
              {data?.recentSales?.map((sale) => (
                <TouchableOpacity
                  key={sale._id}
                  activeOpacity={0.8}
                  className="flex-row items-center justify-between p-3 bg-rose-50 rounded-xl"
                >
                  <View>
                    <Text className="font-semibold text-rose-900">
                      {sale.clientName || 'Walk-in'}
                    </Text>
                    <Text className="text-sm text-rose-500">#{sale.billNumber}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="font-semibold">{formatCurrency(sale.totalAmount)}</Text>
                    <Badge
                      variant={
                        sale.status === 'paid' ? 'success' : sale.status === 'partial' ? 'warning' : 'error'
                      }
                    >
                      {sale.status === 'paid' ? 'Paid' : sale.status === 'partial' ? 'Partial' : 'Due'}
                    </Badge>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text className="text-center text-rose-500 py-4">No sales today yet</Text>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
