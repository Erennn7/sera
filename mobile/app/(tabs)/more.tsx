import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Receipt, Wallet, BarChart3, Settings, LogOut, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui';

const menuItems = [
  { icon: Sparkles, label: 'Services', description: 'View all services' },
  { icon: Receipt, label: 'Sales History', description: 'View all bills' },
  { icon: Wallet, label: 'Expenses', description: 'Track expenses' },
  { icon: BarChart3, label: 'Reports', description: 'View reports on web' },
  { icon: Settings, label: 'Settings', description: 'App settings' },
];

export default function MoreScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-rose-50" edges={['top']}>
      <ScrollView className="flex-1 px-4">
        {/* Header */}
        <View className="py-4">
          <Text className="text-2xl font-bold text-rose-900">More</Text>
        </View>

        {/* User Info */}
        <Card className="mb-6">
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 bg-rose-300 rounded-2xl items-center justify-center">
              <Text className="text-white text-2xl font-bold">
                {user?.name?.charAt(0) || 'U'}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-rose-900">{user?.name}</Text>
              <Text className="text-rose-500">{user?.settings?.parlourName}</Text>
            </View>
          </View>
        </Card>

        {/* Menu Items */}
        <Card className="mb-6 p-0 overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.label}
                activeOpacity={0.7}
                className={`flex-row items-center gap-4 p-4 ${
                  index < menuItems.length - 1 ? 'border-b border-rose-100' : ''
                }`}
              >
                <View className="p-2 bg-rose-100 rounded-xl">
                  <Icon color="#A67B72" size={20} />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-rose-900">{item.label}</Text>
                  <Text className="text-sm text-rose-500">{item.description}</Text>
                </View>
                <ChevronRight color="#C4948A" size={20} />
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* Logout */}
        <Card onPress={handleLogout}>
          <View className="flex-row items-center gap-4">
            <View className="p-2 bg-error-100 rounded-xl">
              <LogOut color="#C25050" size={20} />
            </View>
            <Text className="font-semibold text-error-400">Logout</Text>
          </View>
        </Card>

        {/* App Info */}
        <View className="items-center py-8">
          <Text className="text-rose-400 text-sm">Sera v1.0.0</Text>
          <Text className="text-rose-400 text-xs">Beauty Parlour Management</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
