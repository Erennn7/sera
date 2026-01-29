import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Badge, LoadingSpinner, EmptyState, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Sale } from '@/types';

export function SalesHistoryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Get filter from URL params
  const initialFilter = searchParams.get('filter') || 'all';
  const [activeTab, setActiveTab] = useState(initialFilter);

  useEffect(() => {
    loadSales();
  }, [activeTab]);

  const loadSales = async () => {
    setIsLoading(true);
    try {
      let data: Sale[] = [];
      
      if (activeTab === 'pending') {
        // Get sales with pending dues
        const result = await api.getPendingDues();
        data = result.sales as Sale[];
      } else if (activeTab === 'today') {
        const result = await api.getTodaysSales();
        data = result.sales as Sale[];
      } else {
        // Get all sales
        const result = await api.getSales({ limit: 100 });
        data = result.sales as Sale[];
      }
      
      setSales(data);
    } catch (error) {
      console.error('Failed to load sales:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSales = sales.filter(sale => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      sale.billNumber?.toLowerCase().includes(searchLower) ||
      sale.clientName?.toLowerCase().includes(searchLower) ||
      sale.clientPhone?.includes(search)
    );
  });

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>;
      case 'partial':
        return <Badge variant="warning"><Clock className="w-3 h-3 mr-1" />Partial</Badge>;
      case 'pending':
        return <Badge variant="error"><AlertCircle className="w-3 h-3 mr-1" />Due</Badge>;
      case 'refunded':
        return <Badge variant="default">Refunded</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  // Calculate totals for pending tab
  const totalPendingDues = activeTab === 'pending' 
    ? sales.reduce((sum, s) => sum + (s.amountDue || 0), 0)
    : 0;

  const tabs = [
    { id: 'all', label: 'All Sales' },
    { id: 'today', label: 'Today' },
    { id: 'pending', label: 'Pending Dues', icon: <AlertCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Sales History"
        subtitle={`${sales.length} sales`}
        showBack
      />

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-4"
      />

      {/* Pending Dues Summary */}
      {activeTab === 'pending' && sales.length > 0 && (
        <Card className="mb-4 bg-error-50 border-error-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-error-600">Total Pending Dues</p>
              <p className="text-2xl font-display font-bold text-error-500">
                {formatCurrency(totalPendingDues)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-error-600">From</p>
              <p className="text-lg font-semibold text-error-500">{sales.length} bills</p>
            </div>
          </div>
        </Card>
      )}

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400" />
        <Input
          placeholder="Search by bill number, name, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredSales.length > 0 ? (
        <div className="space-y-3">
          {filteredSales.map(sale => (
            <Card
              key={sale._id}
              hover
              onClick={() => navigate(`/billing/${sale._id}`)}
              className={sale.amountDue > 0 ? 'border-l-4 border-error-300' : ''}
            >
              <div className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-rose-900">
                      {sale.clientName || 'Walk-in Customer'}
                    </p>
                    {getStatusBadge(sale.status)}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-rose-500 mt-1">
                    <span>#{sale.billNumber}</span>
                    <span>•</span>
                    <span>{formatDate(sale.createdAt)}</span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-rose-900">{formatCurrency(sale.totalAmount)}</p>
                  {sale.amountDue > 0 && (
                    <p className="text-sm text-error-400">
                      Due: {formatCurrency(sale.amountDue)}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar className="w-8 h-8 text-rose-400" />}
          title={activeTab === 'pending' ? 'No pending dues' : 'No sales found'}
          description={
            activeTab === 'pending' 
              ? 'All bills are paid. Great job!' 
              : search 
                ? 'Try a different search term' 
                : 'Sales will appear here'
          }
        />
      )}
    </div>
  );
}
