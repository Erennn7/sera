import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  IndianRupee, 
  ShoppingBag, 
  AlertCircle,
  Plus,
  ChevronRight,
  Package
} from 'lucide-react';
import { api } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { Card, StatCard, Badge, Button, LoadingSpinner } from '@/components/ui';
import type { DashboardData, Sale, Product } from '@/types';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const result = await api.getDashboard();
      setData(result as DashboardData);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold text-rose-900">
            {getGreeting()}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-rose-600 text-sm mt-1">
            {user?.settings?.parlourName}
          </p>
        </div>
        <Button
          variant="primary"
          icon={<Plus className="w-5 h-5" />}
          onClick={() => navigate('/billing')}
        >
          New Bill
        </Button>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Aaj ki kamai"
          value={formatCurrency(data?.today?.revenue || 0)}
          icon={<IndianRupee className="w-5 h-5" />}
        />
        <StatCard
          label="Aaj ka profit"
          value={formatCurrency(data?.today?.profit || 0)}
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <StatCard
          label="Cash received"
          value={formatCurrency(data?.today?.cashReceived || 0)}
          icon={<IndianRupee className="w-5 h-5" />}
        />
        <StatCard
          label="Total bills"
          value={data?.today?.salesCount || 0}
          icon={<ShoppingBag className="w-5 h-5" />}
        />
      </div>

      {/* Alerts */}
      {((data?.alerts?.lowStock?.length || 0) > 0 || (data?.alerts?.pendingDues?.count || 0) > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {(data?.alerts?.lowStock?.length || 0) > 0 && (
            <Card 
              className="border-l-4 border-gold-300 cursor-pointer hover:shadow-soft transition-shadow"
              onClick={() => navigate('/inventory?filter=low-stock')}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gold-100 rounded-xl">
                  <Package className="w-5 h-5 text-gold-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-rose-900">Low Stock Alert</p>
                  <p className="text-sm text-rose-600 mt-1">
                    {data?.alerts?.lowStock?.length} products running low
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data?.alerts?.lowStock?.slice(0, 3).map((product: Product) => (
                      <Badge key={product._id} variant="warning">
                        {product.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-rose-400" />
              </div>
            </Card>
          )}

          {(data?.alerts?.pendingDues?.count || 0) > 0 && (
            <Card 
              className="border-l-4 border-error-300 cursor-pointer hover:shadow-soft transition-shadow"
              onClick={() => navigate('/billing/history?filter=pending')}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-error-100 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-error-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-rose-900">Pending Dues</p>
                  <p className="text-sm text-rose-600 mt-1">
                    {formatCurrency(data?.alerts?.pendingDues?.total || 0)} from {data?.alerts?.pendingDues?.count} bills
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-rose-400" />
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Month Overview & Best Service */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <h3 className="font-display font-semibold text-rose-900 mb-4">This Month</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-rose-600">Revenue</span>
              <span className="font-semibold">{formatCurrency(data?.month?.revenue || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-600">Profit</span>
              <span className="font-semibold text-sage-500">{formatCurrency(data?.month?.profit || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-600">Expenses</span>
              <span className="font-semibold text-error-400">-{formatCurrency(data?.month?.expenses || 0)}</span>
            </div>
            <hr className="border-rose-100" />
            <div className="flex justify-between">
              <span className="text-rose-900 font-medium">Net Profit</span>
              <span className="font-display font-semibold text-lg text-rose-900">
                {formatCurrency(data?.month?.netProfit || 0)}
              </span>
            </div>
          </div>
        </Card>

        {data?.bestService && (
          <Card>
            <h3 className="font-display font-semibold text-rose-900 mb-4">Best Service Today</h3>
            <div className="flex items-center gap-4">
              <div className="p-4 bg-rose-100 rounded-2xl">
                <TrendingUp className="w-8 h-8 text-rose-400" />
              </div>
              <div>
                <p className="font-semibold text-rose-900 text-lg">{data.bestService.serviceName}</p>
                <p className="text-rose-600">{data.bestService.count} times • {formatCurrency(data.bestService.revenue)}</p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Recent Sales */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-rose-900">Recent Sales</h3>
          <button 
            onClick={() => navigate('/billing/history?filter=today')}
            className="text-sm text-rose-500 hover:text-rose-700"
          >
            View All
          </button>
        </div>
        
        {(data?.recentSales?.length || 0) > 0 ? (
          <div className="space-y-3">
            {data?.recentSales?.map((sale: Sale) => (
              <div
                key={sale._id}
                className="flex items-center justify-between p-3 bg-rose-50 rounded-xl cursor-pointer hover:bg-rose-100 transition-colors"
                onClick={() => navigate(`/billing/${sale._id}`)}
              >
                <div>
                  <p className="font-medium text-rose-900">
                    {sale.clientName || 'Walk-in'}
                  </p>
                  <p className="text-sm text-rose-500">#{sale.billNumber}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(sale.totalAmount)}</p>
                  <Badge variant={sale.status === 'paid' ? 'success' : sale.status === 'partial' ? 'warning' : 'error'}>
                    {sale.status === 'paid' ? 'Paid' : sale.status === 'partial' ? 'Partial' : 'Due'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-rose-500 py-4">No sales today yet</p>
        )}
      </Card>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
