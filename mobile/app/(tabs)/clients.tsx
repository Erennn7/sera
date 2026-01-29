import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Plus, User, Phone, X } from 'lucide-react-native';
import { api } from '@/api/client';
import { Card, Button, Badge, Input } from '@/components/ui';

interface Client {
  _id: string;
  name: string;
  phone: string;
  totalVisits: number;
  totalSpent: number;
  outstandingDues: number;
  advanceBalance: number;
}

export default function ClientsScreen() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  
  // Add client modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', phone: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadClients = useCallback(async () => {
    try {
      const { clients: data } = await api.getClients();
      setClients(data as Client[]);
    } catch (error) {
      console.error('Failed to load clients:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const onRefresh = () => {
    setRefreshing(true);
    loadClients();
  };

  const handleAddClient = async () => {
    if (!newClient.name || !newClient.phone) {
      Alert.alert('Error', 'Name and phone are required');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.createClient(newClient);
      setShowAddModal(false);
      setNewClient({ name: '', phone: '', notes: '' });
      loadClients();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to add client');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <SafeAreaView className="flex-1 bg-rose-50" edges={['top']}>
      <View className="flex-1 px-4">
        {/* Header */}
        <View className="flex-row items-center justify-between py-4">
          <View>
            <Text className="text-2xl font-bold text-rose-900">Clients</Text>
            <Text className="text-sm text-rose-500">{clients.length} clients</Text>
          </View>
          <Button
            onPress={() => setShowAddModal(true)}
            icon={<Plus color="#fff" size={20} />}
          >
            Add
          </Button>
        </View>

        {/* Search */}
        <View className="flex-row items-center bg-white rounded-2xl px-4 mb-4">
          <Search color="#C4948A" size={20} />
          <TextInput
            className="flex-1 py-3 px-3"
            placeholder="Search by name or phone..."
            placeholderTextColor="#C4948A"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Clients List */}
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8B4B8" />
          }
        >
          {filteredClients.length > 0 ? (
            <View className="gap-3 pb-4">
              {filteredClients.map(client => (
                <Card key={client._id}>
                  <View className="flex-row items-center gap-4">
                    <View className="p-3 bg-rose-100 rounded-2xl">
                      <User color="#D4A574" size={24} />
                    </View>
                    
                    <View className="flex-1">
                      <Text className="font-semibold text-rose-900">{client.name}</Text>
                      <View className="flex-row items-center gap-1 mt-1">
                        <Phone color="#C4948A" size={12} />
                        <Text className="text-sm text-rose-500">{client.phone}</Text>
                      </View>
                    </View>

                    <View className="items-end">
                      {client.outstandingDues > 0 ? (
                        <>
                          <Text className="text-xs text-rose-500">Due</Text>
                          <Text className="font-semibold text-error-400">
                            ₹{client.outstandingDues.toLocaleString()}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text className="text-xs text-rose-500">Total Spent</Text>
                          <Text className="font-semibold text-rose-900">
                            ₹{client.totalSpent.toLocaleString()}
                          </Text>
                        </>
                      )}
                    </View>

                    <Badge variant={client.outstandingDues > 0 ? 'error' : 'success'}>
                      {client.totalVisits} visits
                    </Badge>
                  </View>
                </Card>
              ))}
            </View>
          ) : (
            <View className="items-center py-12">
              <View className="p-4 bg-rose-100 rounded-full mb-4">
                <User color="#D4A574" size={32} />
              </View>
              <Text className="text-lg font-medium text-rose-900 mb-1">No clients found</Text>
              <Text className="text-sm text-rose-500 text-center">
                {search ? 'Try a different search term' : 'Add your first client to get started'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Add Client Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/20 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-rose-900">Add New Client</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X color="#A67B72" size={24} />
              </TouchableOpacity>
            </View>

            <View className="gap-4">
              <Input
                label="Name"
                value={newClient.name}
                onChangeText={(text) => setNewClient({ ...newClient, name: text })}
                placeholder="Enter client name"
              />
              <Input
                label="Phone Number"
                value={newClient.phone}
                onChangeText={(text) => setNewClient({ ...newClient, phone: text })}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
              />
              <Input
                label="Notes (optional)"
                value={newClient.notes}
                onChangeText={(text) => setNewClient({ ...newClient, notes: text })}
                placeholder="e.g., Sensitive skin, prefers organic"
                multiline
              />

              <View className="flex-row gap-3 mt-2">
                <View className="flex-1">
                  <Button variant="secondary" onPress={() => setShowAddModal(false)}>
                    Cancel
                  </Button>
                </View>
                <View className="flex-1">
                  <Button onPress={handleAddClient} isLoading={isSubmitting}>
                    Add Client
                  </Button>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
