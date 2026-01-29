import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Search, Plus, Minus, Trash2, User, X, Sparkles } from 'lucide-react-native';
import { api } from '@/api/client';
import { Card, Button, Badge, Input } from '@/components/ui';

interface Service {
  _id: string;
  name: string;
  category: string;
  sellingPrice: number;
}

interface Client {
  _id: string;
  name: string;
  phone: string;
  advanceBalance?: number;
  outstandingDues?: number;
}

interface CartItem {
  service: Service;
  quantity: number;
}

export default function BillingScreen() {
  const [services, setServices] = useState<Service[]>([]);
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
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const searchClients = useCallback(async (query: string) => {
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
  }, []);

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
      return [...prev, { service, quantity: 1 }];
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

  const total = cart.reduce((sum, item) => sum + item.service.sellingPrice * item.quantity, 0);

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      const items = cart.map(item => ({
        serviceId: item.service._id,
        quantity: item.quantity,
        unitPrice: item.service.sellingPrice,
      }));

      const payment = paymentAmount
        ? { amount: parseFloat(paymentAmount), mode: paymentMode }
        : undefined;

      const saleData = {
        items,
        clientId: selectedClient?._id,
        clientName: walkInName || selectedClient?.name,
        clientPhone: walkInPhone || selectedClient?.phone,
        payment,
      };

      await api.createSale(saleData);
      
      // Reset state
      setCart([]);
      setSelectedClient(null);
      setWalkInName('');
      setWalkInPhone('');
      setPaymentAmount('');
      setShowCheckout(false);
      
      Alert.alert('Success', 'Bill created successfully!');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to create bill');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-rose-50" edges={['top']}>
      <View className="flex-1 px-4">
        {/* Header */}
        <View className="flex-row items-center justify-between py-4">
          <Text className="text-2xl font-bold text-rose-900">New Bill</Text>
          {cart.length > 0 && (
            <Button onPress={() => setShowCheckout(true)}>
              Checkout • ₹{total.toLocaleString()}
            </Button>
          )}
        </View>

        {/* Client Selection */}
        <Card className="mb-4">
          <TouchableOpacity 
            onPress={() => setShowClientModal(true)}
            className="flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-3">
              <View className="p-2 bg-rose-100 rounded-xl">
                <User color="#D4A574" size={20} />
              </View>
              {selectedClient ? (
                <View>
                  <Text className="font-semibold text-rose-900">{selectedClient.name}</Text>
                  <Text className="text-sm text-rose-500">{selectedClient.phone}</Text>
                </View>
              ) : walkInName || walkInPhone ? (
                <View>
                  <Text className="font-semibold text-rose-900">{walkInName || 'Walk-in'}</Text>
                  <Text className="text-sm text-rose-500">{walkInPhone}</Text>
                </View>
              ) : (
                <Text className="text-rose-500">Select or add client</Text>
              )}
            </View>
            <Text className="text-rose-500 font-medium">
              {selectedClient || walkInName ? 'Change' : 'Select'}
            </Text>
          </TouchableOpacity>
        </Card>

        {/* Services Grid */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-row flex-wrap gap-3 pb-4">
            {services.map(service => {
              const inCart = cart.find(item => item.service._id === service._id);
              return (
                <TouchableOpacity
                  key={service._id}
                  onPress={() => addToCart(service)}
                  activeOpacity={0.8}
                  className={`w-[48%] bg-white rounded-2xl p-4 ${
                    inCart ? 'border-2 border-rose-300' : ''
                  }`}
                >
                  <View className="flex-row items-center gap-2 mb-2">
                    <View className="p-2 bg-rose-100 rounded-lg">
                      <Sparkles color="#D4A574" size={16} />
                    </View>
                    {inCart && (
                      <Badge variant="success">{inCart.quantity}</Badge>
                    )}
                  </View>
                  <Text className="font-semibold text-rose-900 text-sm">{service.name}</Text>
                  <Text className="text-lg font-bold text-rose-700 mt-1">
                    ₹{service.sellingPrice}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Cart */}
        {cart.length > 0 && (
          <Card className="border-t-4 border-rose-300">
            <Text className="font-bold text-rose-900 mb-3">Cart</Text>
            <ScrollView style={{ maxHeight: 150 }}>
              {cart.map(item => (
                <View key={item.service._id} className="flex-row items-center justify-between mb-3">
                  <View className="flex-1">
                    <Text className="font-semibold text-rose-900">{item.service.name}</Text>
                    <Text className="text-sm text-rose-500">₹{item.service.sellingPrice} each</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.service._id, -1)}
                      className="p-2 bg-rose-100 rounded-lg"
                    >
                      <Minus color="#A67B72" size={16} />
                    </TouchableOpacity>
                    <Text className="w-8 text-center font-semibold">{item.quantity}</Text>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.service._id, 1)}
                      className="p-2 bg-rose-100 rounded-lg"
                    >
                      <Plus color="#A67B72" size={16} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => removeFromCart(item.service._id)}
                      className="p-2 ml-2"
                    >
                      <Trash2 color="#C25050" size={18} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
            <View className="h-px bg-rose-100 my-3" />
            <View className="flex-row justify-between items-center">
              <Text className="text-rose-600">Total</Text>
              <Text className="text-xl font-bold">₹{total.toLocaleString()}</Text>
            </View>
          </Card>
        )}
      </View>

      {/* Client Selection Modal */}
      <Modal visible={showClientModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/20 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-rose-900">Select Client</Text>
              <TouchableOpacity onPress={() => setShowClientModal(false)}>
                <X color="#A67B72" size={24} />
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center bg-rose-50 rounded-xl px-3 mb-4">
              <Search color="#C4948A" size={20} />
              <TextInput
                className="flex-1 py-3 px-2"
                placeholder="Search by name or phone"
                placeholderTextColor="#C4948A"
                value={clientSearch}
                onChangeText={(text) => {
                  setClientSearch(text);
                  searchClients(text);
                }}
              />
            </View>

            {searchResults.length > 0 && (
              <ScrollView style={{ maxHeight: 150 }} className="mb-4">
                {searchResults.map(client => (
                  <TouchableOpacity
                    key={client._id}
                    onPress={() => {
                      setSelectedClient(client);
                      setWalkInName('');
                      setWalkInPhone('');
                      setShowClientModal(false);
                    }}
                    className="flex-row items-center justify-between p-3 bg-rose-50 rounded-xl mb-2"
                  >
                    <View>
                      <Text className="font-semibold text-rose-900">{client.name}</Text>
                      <Text className="text-sm text-rose-500">{client.phone}</Text>
                    </View>
                    {(client.outstandingDues || 0) > 0 && (
                      <Badge variant="error">Due: ₹{client.outstandingDues}</Badge>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <View className="border-t border-rose-100 pt-4">
              <Text className="text-sm font-medium text-rose-700 mb-2">Or add walk-in details:</Text>
              <Input
                placeholder="Name (optional)"
                value={walkInName}
                onChangeText={(text) => {
                  setWalkInName(text);
                  setSelectedClient(null);
                }}
                className="mb-3"
              />
              <Input
                placeholder="Phone (optional)"
                value={walkInPhone}
                onChangeText={(text) => {
                  setWalkInPhone(text);
                  setSelectedClient(null);
                }}
                keyboardType="phone-pad"
                className="mb-4"
              />
              <Button variant="secondary" onPress={() => setShowClientModal(false)}>
                Continue as Walk-in
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {/* Checkout Modal */}
      <Modal visible={showCheckout} animationType="slide" transparent>
        <View className="flex-1 bg-black/20 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-rose-900">Checkout</Text>
              <TouchableOpacity onPress={() => setShowCheckout(false)}>
                <X color="#A67B72" size={24} />
              </TouchableOpacity>
            </View>

            {/* Bill Summary */}
            <View className="bg-rose-50 rounded-xl p-4 mb-4">
              {cart.map(item => (
                <View key={item.service._id} className="flex-row justify-between mb-2">
                  <Text className="text-sm text-rose-700">
                    {item.service.name} × {item.quantity}
                  </Text>
                  <Text className="text-sm">
                    ₹{(item.service.sellingPrice * item.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
              <View className="h-px bg-rose-200 my-2" />
              <View className="flex-row justify-between">
                <Text className="font-bold text-rose-900">Total</Text>
                <Text className="font-bold text-rose-900">₹{total.toLocaleString()}</Text>
              </View>
            </View>

            {/* Payment */}
            <Input
              label="Payment Amount"
              value={paymentAmount}
              onChangeText={setPaymentAmount}
              placeholder={`Full: ₹${total}`}
              keyboardType="number-pad"
              className="mb-2"
            />
            <Text className="text-xs text-rose-500 mb-4">Leave empty for unpaid bill</Text>

            {paymentAmount ? (
              <View className="mb-4">
                <Text className="text-sm font-medium text-rose-700 mb-2">Payment Mode</Text>
                <View className="flex-row gap-2">
                  {(['cash', 'upi', 'card'] as const).map(mode => (
                    <TouchableOpacity
                      key={mode}
                      onPress={() => setPaymentMode(mode)}
                      className={`flex-1 py-2 rounded-xl ${
                        paymentMode === mode ? 'bg-rose-300' : 'bg-rose-100'
                      }`}
                    >
                      <Text
                        className={`text-center font-semibold capitalize ${
                          paymentMode === mode ? 'text-white' : 'text-rose-600'
                        }`}
                      >
                        {mode}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button variant="secondary" onPress={() => setShowCheckout(false)}>
                  Cancel
                </Button>
              </View>
              <View className="flex-1">
                <Button onPress={handleCheckout} isLoading={isSubmitting}>
                  Create Bill
                </Button>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
