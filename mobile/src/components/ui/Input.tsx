import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <View className="w-full">
      {label && (
        <Text className="text-sm font-medium text-rose-700 mb-2">{label}</Text>
      )}
      <TextInput
        className={`w-full px-4 py-3 rounded-2xl border bg-white ${
          error ? 'border-error-300' : 'border-rose-200'
        } ${className}`}
        placeholderTextColor="#C4948A"
        {...props}
      />
      {error && <Text className="mt-1 text-sm text-error-400">{error}</Text>}
    </View>
  );
}
