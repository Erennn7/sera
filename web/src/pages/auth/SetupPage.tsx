import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button, Input, Card } from '@/components/ui';

export function SetupPage() {
  const { setup, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    parlourName: '',
    pin: '',
    confirmPin: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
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
        name: formData.name.trim(),
        pin: formData.pin,
        parlourName: formData.parlourName.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-rose-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-rose-300 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-soft">
            <span className="text-white font-display text-4xl font-semibold">S</span>
          </div>
          <h1 className="text-3xl font-display font-semibold text-rose-900">Welcome to Sera</h1>
          <p className="text-rose-600 mt-2">Let's set up your beauty parlour</p>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm text-center">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Your Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter your name"
            required
          />

          <Input
            label="Parlour Name"
            value={formData.parlourName}
            onChange={(e) => setFormData({ ...formData, parlourName: e.target.value })}
            placeholder="My Beauty Parlour (optional)"
          />

          <div className="pt-2">
            <Input
              label="Create Your PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={formData.pin}
              onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
              placeholder="4 digits"
              required
            />
            <p className="text-xs text-rose-400 mt-1">This PIN is your password to login</p>
          </div>

          <Input
            label="Confirm PIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={formData.confirmPin}
            onChange={(e) => setFormData({ ...formData, confirmPin: e.target.value.replace(/\D/g, '') })}
            placeholder="Re-enter PIN"
            required
          />

          {error && (
            <p className="text-error-400 text-sm text-center">{error}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isLoading}
          >
            Get Started
          </Button>
        </form>

        <p className="text-center text-xs text-rose-400 mt-6">
          You can add staff members later from Settings
        </p>
      </Card>
    </div>
  );
}
