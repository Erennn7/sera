import React from 'react';
import { Tabs } from 'expo-router';
import { Home, Sparkles, Users, Package, MoreHorizontal } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#A67B72',
        tabBarActiveBackgroundColor: '#E8B4B8',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#FBF0EB',
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarItemStyle: {
          borderRadius: 12,
          marginHorizontal: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#FDF8F5',
        },
        headerTitleStyle: {
          fontWeight: '600',
          color: '#3D3D3D',
        },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="billing"
        options={{
          title: 'Services',
          tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="clients"
        options={{
          title: 'Clients',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventory',
          tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, size }) => <MoreHorizontal color={color} size={size} />,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
