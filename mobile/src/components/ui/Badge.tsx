import React from 'react';
import { View, Text } from 'react-native';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-rose-100',
    success: 'bg-sage-100',
    warning: 'bg-gold-100',
    error: 'bg-error-100',
  };

  const textVariants = {
    default: 'text-rose-600',
    success: 'text-sage-500',
    warning: 'text-gold-500',
    error: 'text-error-400',
  };

  return (
    <View className={`px-2.5 py-1 rounded-full ${variants[variant]}`}>
      <Text className={`text-xs font-medium ${textVariants[variant]}`}>
        {children}
      </Text>
    </View>
  );
}
