import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { Button, Input, Card } from '@/components/ui';

export default function SetupScreen() {
  const { setup } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    parlourName: '',
    pin: '',
    confirmPin: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');

    if (!formData.name) {
      setError('Please enter your name');
      return;
    }

    if (formData.pin !== formData.confirmPin) {
      setError('PINs do not match');
      return;
    }

    if (formData.pin.length !== 4 || !/^\d{4}$/.test(formData.pin)) {
      setError('PIN must be exactly 4 digits');
      return;
    }

    setIsLoading(true);
    try {
      await setup({
        name: formData.name,
        pin: formData.pin,
        parlourName: formData.parlourName || undefined,
      });
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-rose-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center mb-8">
            <View className="w-20 h-20 bg-rose-300 rounded-3xl items-center justify-center mb-4">
              <Text className="text-white text-4xl font-bold">S</Text>
            </View>
            <Text className="text-3xl font-bold text-rose-900">Welcome to Sera</Text>
            <Text className="text-rose-600 mt-2">Let's set up your beauty parlour</Text>
          </View>

          <Card>
            <View className="gap-4">
              <Input
                label="Your Name"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter your name"
              />

              <Input
                label="Parlour Name"
                value={formData.parlourName}
                onChangeText={(text) => setFormData({ ...formData, parlourName: text })}
                placeholder="My Beauty Parlour"
              />

              <Input
                label="Create PIN (4 digits)"
                value={formData.pin}
                onChangeText={(text) => setFormData({ ...formData, pin: text.replace(/\D/g, '').slice(0, 4) })}
                placeholder="••••"
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />

              <Input
                label="Confirm PIN"
                value={formData.confirmPin}
                onChangeText={(text) => setFormData({ ...formData, confirmPin: text.replace(/\D/g, '').slice(0, 4) })}
                placeholder="••••"
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />

              {error ? (
                <Text className="text-error-400 text-sm text-center">{error}</Text>
              ) : null}

              <Button onPress={handleSubmit} isLoading={isLoading}>
                Get Started
              </Button>
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
