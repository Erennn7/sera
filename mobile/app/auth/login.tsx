import React, { useState, useRef } from 'react';
import { View, Text, TextInput, ActivityIndicator, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui';

export default function LoginScreen() {
  const { login } = useAuth();
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError('');

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === 3 && value) {
      const fullPin = [...newPin.slice(0, 3), value.slice(-1)].join('');
      if (fullPin.length === 4) {
        handleLogin(fullPin);
      }
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleLogin = async (fullPin: string) => {
    setIsLoading(true);
    try {
      await login(fullPin);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid PIN');
      setPin(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-rose-50 justify-center items-center p-4">
      <Card className="w-full max-w-sm items-center">
        <View className="w-24 h-24 bg-rose-300 rounded-3xl items-center justify-center mb-4 shadow-lg">
          <Text className="text-white text-5xl font-bold">S</Text>
        </View>
        <Text className="text-3xl font-bold text-rose-900">Sera</Text>
        <Text className="text-rose-600 mt-2 mb-6">Enter your PIN to continue</Text>

        <View className="flex-row gap-3 mb-6">
          {pin.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              value={digit}
              onChangeText={(text) => handleChange(index, text)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              secureTextEntry
              editable={!isLoading}
              className="w-14 h-14 text-center text-2xl font-bold rounded-2xl border-2 border-rose-200 bg-white"
              style={{ fontSize: 24 }}
            />
          ))}
        </View>

        {error ? (
          <Text className="text-error-400 text-sm mb-4">{error}</Text>
        ) : null}

        {isLoading && <ActivityIndicator size="small" color="#E8B4B8" />}
      </Card>
    </SafeAreaView>
  );
}
