import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Sparkles, TrendingUp } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Service } from '@/types';

export function ServicesPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const { services: data } = await api.getServices();
      setServices(data as Service[]);
    } catch (error) {
      console.error('Failed to load services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredServices = services.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Services"
        subtitle={`${services.length} services`}
        showBack
        action={
          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/more/services/new')}
          >
            Add Service
          </Button>
        }
      />

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400" />
        <Input
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredServices.length > 0 ? (
        <div className="space-y-3">
          {filteredServices.map(service => (
            <Card
              key={service._id}
              hover
              onClick={() => navigate(`/more/services/${service._id}`)}
              className="flex items-center gap-4"
            >
              <div className="p-3 bg-rose-100 rounded-2xl">
                <Sparkles className="w-6 h-6 text-rose-400" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-rose-900 truncate">{service.name}</p>
                  <Badge variant="default" className="capitalize">{service.category}</Badge>
                </div>
                <p className="text-sm text-rose-500">
                  {service.timesPerformed} times performed
                </p>
              </div>

              <div className="text-right">
                <p className="text-lg font-display font-semibold text-rose-900">
                  ₹{service.sellingPrice}
                </p>
                {service.profitMargin > 0 && (
                  <div className="flex items-center gap-1 text-sage-500 text-sm">
                    <TrendingUp className="w-3 h-3" />
                    {service.profitMargin}% margin
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Sparkles className="w-8 h-8 text-rose-400" />}
          title="No services found"
          description={search ? 'Try a different search term' : 'Add your first service to get started'}
          action={!search ? {
            label: 'Add Service',
            onClick: () => navigate('/more/services/new')
          } : undefined}
        />
      )}
    </div>
  );
}
