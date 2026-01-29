import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User,
  Sparkles,
  Scissors,
  Flame,
  Palette,
  Gift,
  Layers,
  Star,
  Droplet,
  Hand
} from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Modal, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Service, Client, ServiceCategory } from '@/types';

const categoryIcons: Record<string, React.ReactNode> = {
  facial: <Sparkles className="w-5 h-5" />,
  cleanup: <Droplet className="w-5 h-5" />,
  waxing: <Flame className="w-5 h-5" />,
  makeup: <Palette className="w-5 h-5" />,
  hair: <Scissors className="w-5 h-5" />,
  nails: <Hand className="w-5 h-5" />,
  combo: <Layers className="w-5 h-5" />,
  package: <Gift className="w-5 h-5" />,
  other: <Star className="w-5 h-5" />,
};

interface CartItem {
  service: Service;
  quantity: number;
  discount: number;
}

export function BillingPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Record<string, Service[]>>({});
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Client selection
  const [showClientModal, setShowClientModal] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');

  // Checkout
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'card'>('cash');
  const [useAdvance, setUseAdvance] = useState(false);
  const [billDiscount, setBillDiscount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const { categories: cats } = await api.getServicesByCategory();
      setCategories(cats as Record<string, Service[]>);
      const allServices = Object.values(cats as Record<string, Service[]>).flat();
      setServices(allServices);
    } catch (error) {
      console.error('Failed to load services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const searchClients = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const { clients } = await api.searchClients(query);
      setSearchResults(clients as Client[]);
    } catch (error) {
      console.error('Failed to search clients:', error);
    }
  };

  const addToCart = (service: Service) => {
    setCart(prev => {
      const existing = prev.find(item => item.service._id === service._id);
      if (existing) {
        return prev.map(item =>
          item.service._id === service._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { service, quantity: 1, discount: 0 }];
    });
  };

  const updateQuantity = (serviceId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.service._id === serviceId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = (serviceId: string) => {
    setCart(prev => prev.filter(item => item.service._id !== serviceId));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.service.sellingPrice * item.quantity,
    0
  );
  const total = subtotal - billDiscount;

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      const items = cart.map(item => ({
        serviceId: item.service._id,
        quantity: item.quantity,
        unitPrice: item.service.sellingPrice,
        discount: item.discount,
        discountType: 'flat' as const,
      }));

      const payment = paymentAmount
        ? {
            amount: parseFloat(paymentAmount),
            mode: paymentMode,
          }
        : undefined;

      const saleData = {
        items,
        clientId: selectedClient?._id,
        clientName: walkInName || selectedClient?.name,
        clientPhone: walkInPhone || selectedClient?.phone,
        discountAmount: billDiscount,
        payment,
        useAdvance,
      };

      const { sale } = await api.createSale(saleData);
      navigate(`/billing/${(sale as { _id: string })._id}`);
    } catch (error) {
      console.error('Failed to create sale:', error);
      alert(error instanceof Error ? error.message : 'Failed to create bill');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedServices = activeCategory === 'all' 
    ? services 
    : categories[activeCategory] || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <PageHeader 
        title="New Bill" 
        action={
          cart.length > 0 && (
            <Button variant="primary" onClick={() => setShowCheckout(true)}>
              Checkout • ₹{total.toLocaleString()}
            </Button>
          )
        }
      />

      {/* Client Selection */}
      <Card className="mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 rounded-xl">
              <User className="w-5 h-5 text-rose-400" />
            </div>
            {selectedClient ? (
              <div>
                <p className="font-medium text-rose-900">{selectedClient.name}</p>
                <p className="text-sm text-rose-500">{selectedClient.phone}</p>
                {selectedClient.advanceBalance > 0 && (
                  <Badge variant="success">Advance: ₹{selectedClient.advanceBalance}</Badge>
                )}
              </div>
            ) : walkInName || walkInPhone ? (
              <div>
                <p className="font-medium text-rose-900">{walkInName || 'Walk-in'}</p>
                <p className="text-sm text-rose-500">{walkInPhone}</p>
              </div>
            ) : (
              <p className="text-rose-500">Select or add client</p>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowClientModal(true)}
          >
            {selectedClient || walkInName ? 'Change' : 'Select'}
          </Button>
        </div>
      </Card>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-colors ${
            activeCategory === 'all'
              ? 'bg-rose-300 text-white'
              : 'bg-white text-rose-600 hover:bg-rose-100'
          }`}
        >
          All
        </button>
        {Object.keys(categories).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-rose-300 text-white'
                : 'bg-white text-rose-600 hover:bg-rose-100'
            }`}
          >
            {categoryIcons[cat]}
            <span className="capitalize">{cat}</span>
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
        {displayedServices.map(service => {
          const inCart = cart.find(item => item.service._id === service._id);
          return (
            <Card
              key={service._id}
              hover
              onClick={() => addToCart(service)}
              className={`relative ${inCart ? 'ring-2 ring-rose-300' : ''}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-rose-100 rounded-lg">
                  {categoryIcons[service.category] || <Star className="w-4 h-4 text-rose-400" />}
                </div>
              </div>
              <p className="font-medium text-rose-900 text-sm">{service.name}</p>
              <p className="text-lg font-display font-semibold text-rose-700 mt-1">
                ₹{service.sellingPrice}
              </p>
              {inCart && (
                <Badge variant="success" className="absolute top-2 right-2">
                  {inCart.quantity}
                </Badge>
              )}
            </Card>
          );
        })}
      </div>

      {/* Cart */}
      {cart.length > 0 && (
        <Card className="sticky bottom-24 md:bottom-4 border-t-4 border-rose-300">
          <h3 className="font-display font-semibold text-rose-900 mb-3">Cart</h3>
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {cart.map(item => (
              <div key={item.service._id} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-rose-900">{item.service.name}</p>
                  <p className="text-sm text-rose-500">₹{item.service.sellingPrice} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); updateQuantity(item.service._id, -1); }}
                    className="p-1 bg-rose-100 rounded-lg hover:bg-rose-200"
                  >
                    <Minus className="w-4 h-4 text-rose-600" />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); updateQuantity(item.service._id, 1); }}
                    className="p-1 bg-rose-100 rounded-lg hover:bg-rose-200"
                  >
                    <Plus className="w-4 h-4 text-rose-600" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFromCart(item.service._id); }}
                    className="p-1 text-error-400 hover:bg-error-100 rounded-lg ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <hr className="my-3 border-rose-100" />
          <div className="flex justify-between items-center">
            <span className="text-rose-600">Total</span>
            <span className="text-xl font-display font-semibold">₹{total.toLocaleString()}</span>
          </div>
        </Card>
      )}

      {services.length === 0 && (
        <EmptyState
          title="No services found"
          description="Add services to start creating bills"
          action={{
            label: 'Add Service',
            onClick: () => navigate('/more/services/new')
          }}
        />
      )}

      {/* Client Selection Modal */}
      <Modal
        isOpen={showClientModal}
        onClose={() => setShowClientModal(false)}
        title="Select Client"
        size="md"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400" />
            <Input
              placeholder="Search by name or phone"
              value={clientSearch}
              onChange={(e) => {
                setClientSearch(e.target.value);
                searchClients(e.target.value);
              }}
              className="pl-10"
            />
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {searchResults.map(client => (
                <div
                  key={client._id}
                  onClick={() => {
                    setSelectedClient(client);
                    setWalkInName('');
                    setWalkInPhone('');
                    setShowClientModal(false);
                  }}
                  className="flex items-center justify-between p-3 bg-rose-50 rounded-xl cursor-pointer hover:bg-rose-100"
                >
                  <div>
                    <p className="font-medium text-rose-900">{client.name}</p>
                    <p className="text-sm text-rose-500">{client.phone}</p>
                  </div>
                  {client.outstandingDues > 0 && (
                    <Badge variant="error">Due: ₹{client.outstandingDues}</Badge>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-rose-100 pt-4">
            <p className="text-sm font-medium text-rose-700 mb-2">Or add walk-in details:</p>
            <div className="space-y-3">
              <Input
                placeholder="Name (optional)"
                value={walkInName}
                onChange={(e) => {
                  setWalkInName(e.target.value);
                  setSelectedClient(null);
                }}
              />
              <Input
                placeholder="Phone (optional)"
                value={walkInPhone}
                onChange={(e) => {
                  setWalkInPhone(e.target.value);
                  setSelectedClient(null);
                }}
              />
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setShowClientModal(false)}
              >
                Continue as Walk-in
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Checkout Modal */}
      <Modal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        title="Checkout"
        size="md"
      >
        <div className="space-y-4">
          {/* Bill Summary */}
          <div className="bg-rose-50 rounded-xl p-4">
            <div className="space-y-2">
              {cart.map(item => (
                <div key={item.service._id} className="flex justify-between text-sm">
                  <span>{item.service.name} × {item.quantity}</span>
                  <span>₹{(item.service.sellingPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <hr className="my-3 border-rose-200" />
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-medium">₹{subtotal.toLocaleString()}</span>
            </div>
            {billDiscount > 0 && (
              <div className="flex justify-between text-sage-500">
                <span>Discount</span>
                <span>-₹{billDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold mt-2">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>

          {/* Discount */}
          <Input
            label="Discount (₹)"
            type="number"
            value={billDiscount || ''}
            onChange={(e) => setBillDiscount(Math.max(0, parseInt(e.target.value) || 0))}
            placeholder="0"
          />

          {/* Advance Balance */}
          {selectedClient && selectedClient.advanceBalance > 0 && (
            <label className="flex items-center gap-3 p-3 bg-sage-100 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={useAdvance}
                onChange={(e) => setUseAdvance(e.target.checked)}
                className="w-5 h-5 rounded border-sage-300"
              />
              <div>
                <p className="font-medium text-sage-600">Use advance balance</p>
                <p className="text-sm text-sage-500">Available: ₹{selectedClient.advanceBalance}</p>
              </div>
            </label>
          )}

          {/* Payment */}
          <div>
            <label className="label">Payment Amount</label>
            <Input
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder={`Full: ₹${total}`}
            />
            <p className="text-xs text-rose-500 mt-1">Leave empty for unpaid bill</p>
          </div>

          {paymentAmount && (
            <div>
              <label className="label">Payment Mode</label>
              <div className="flex gap-2">
                {(['cash', 'upi', 'card'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setPaymentMode(mode)}
                    className={`flex-1 py-2 rounded-xl font-medium capitalize transition-colors ${
                      paymentMode === mode
                        ? 'bg-rose-300 text-white'
                        : 'bg-rose-100 text-rose-600'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowCheckout(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
              onClick={handleCheckout}
            >
              Create Bill
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
