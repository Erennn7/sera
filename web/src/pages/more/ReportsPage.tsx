import React, { useState, useEffect } from 'react';
import { TrendingUp, IndianRupee, BarChart3, Package } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Tabs, LoadingSpinner } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { RevenueReport } from '@/types';

type Period = 'day' | 'week' | 'month' | 'year';

export function ReportsPage() {
  const [period, setPeriod] = useState<Period>('month');
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [serviceStats, setServiceStats] = useState<Array<{
    name: string;
    revenue: number;
    profit: number;
    margin: number;
    timesPerformed: number;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, [period]);

  const loadReport = async () => {
    setIsLoading(true);
    try {
      const [revenueData, servicesData] = await Promise.all([
        api.getRevenueReport(period),
        api.getServiceAnalytics(),
      ]);
      setReport(revenueData as RevenueReport);
      setServiceStats(servicesData.services as typeof serviceStats);
    } catch (error) {
      console.error('Failed to load report:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'day', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader title="Reports" showBack />

      <Tabs
        tabs={tabs}
        activeTab={period}
        onChange={(id) => setPeriod(id as Period)}
        className="mb-6"
      />

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : report ? (
        <div className="space-y-6">
          {/* Revenue Overview */}
          <Card>
            <h3 className="font-display font-semibold text-rose-900 mb-4 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-rose-400" />
              Revenue Overview
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-rose-50 rounded-xl">
                <p className="text-2xl font-display font-semibold text-rose-900">
                  ₹{report.revenue.total.toLocaleString()}
                </p>
                <p className="text-sm text-rose-500">Total Revenue</p>
              </div>
              <div className="text-center p-4 bg-sage-100 rounded-xl">
                <p className="text-2xl font-display font-semibold text-sage-500">
                  ₹{report.revenue.cashReceived.toLocaleString()}
                </p>
                <p className="text-sm text-sage-600">Cash Received</p>
              </div>
              <div className="text-center p-4 bg-error-100 rounded-xl">
                <p className="text-2xl font-display font-semibold text-error-400">
                  ₹{report.revenue.pendingDues.toLocaleString()}
                </p>
                <p className="text-sm text-error-400">Pending Dues</p>
              </div>
            </div>
          </Card>

          {/* Profit Breakdown */}
          <Card>
            <h3 className="font-display font-semibold text-rose-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-rose-400" />
              Profit Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-rose-600">Revenue</span>
                <span className="font-semibold">₹{report.revenue.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-error-400">
                <span>- Inventory Cost</span>
                <span>₹{report.costs.inventory.toLocaleString()}</span>
              </div>
              <hr className="border-rose-100" />
              <div className="flex justify-between items-center">
                <span className="text-rose-600">Gross Profit</span>
                <span className="font-semibold text-sage-500">₹{report.profit.gross.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-error-400">
                <span>- Expenses</span>
                <span>₹{report.costs.expenses.toLocaleString()}</span>
              </div>
              <hr className="border-rose-100" />
              <div className="flex justify-between items-center text-lg">
                <span className="font-semibold text-rose-900">Net Profit</span>
                <span className={`font-display font-semibold ${report.profit.net >= 0 ? 'text-sage-500' : 'text-error-400'}`}>
                  ₹{report.profit.net.toLocaleString()}
                </span>
              </div>
              {report.withdrawals > 0 && (
                <div className="flex justify-between items-center text-gold-500 pt-2">
                  <span>Owner Withdrawals (separate)</span>
                  <span>₹{report.withdrawals.toLocaleString()}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Service Performance */}
          <Card>
            <h3 className="font-display font-semibold text-rose-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-rose-400" />
              Service Performance
            </h3>
            {serviceStats.length > 0 ? (
              <div className="space-y-3">
                {serviceStats.slice(0, 10).map((service, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-rose-50 rounded-xl"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-rose-900">{service.name}</p>
                      <p className="text-sm text-rose-500">{service.timesPerformed} times</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{service.revenue.toLocaleString()}</p>
                      <p className="text-sm text-sage-500">{service.margin}% margin</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-rose-500 py-4">No service data available</p>
            )}
          </Card>

          {/* Stats Summary */}
          <Card>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-rose-50 rounded-xl">
                <p className="text-3xl font-display font-semibold text-rose-900">
                  {report.salesCount}
                </p>
                <p className="text-sm text-rose-500">Total Bills</p>
              </div>
              <div className="text-center p-4 bg-rose-50 rounded-xl">
                <p className="text-3xl font-display font-semibold text-rose-900">
                  ₹{report.salesCount > 0 ? Math.round(report.revenue.total / report.salesCount) : 0}
                </p>
                <p className="text-sm text-rose-500">Avg. Bill Value</p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <p className="text-center text-rose-500">Failed to load report</p>
      )}
    </div>
  );
}
