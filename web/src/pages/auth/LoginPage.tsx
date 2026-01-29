import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui';

export function LoginPage() {
  const { login } = useAuth();
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError('');

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when complete
    if (index === 3 && value) {
      const fullPin = [...newPin.slice(0, 3), value.slice(-1)].join('');
      if (fullPin.length === 4) {
        handleLogin(fullPin);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleLogin = async (fullPin: string) => {
    setIsLoading(true);
    try {
      await login(fullPin);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid PIN');
      setPin(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-rose-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <div className="mb-8">
          <div className="w-20 h-20 bg-rose-300 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-soft">
            <span className="text-white font-display text-4xl font-semibold">S</span>
          </div>
          <h1 className="text-3xl font-display font-semibold text-rose-900">Sera</h1>
          <p className="text-rose-600 mt-2">Enter your PIN to continue</p>
        </div>

        <div className="flex justify-center gap-3 mb-6">
          {pin.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={isLoading}
              className="w-14 h-14 text-center text-2xl font-semibold rounded-2xl border-2 border-rose-200 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all bg-white"
            />
          ))}
        </div>

        {error && (
          <p className="text-error-400 text-sm mb-4">{error}</p>
        )}

        {isLoading && (
          <div className="flex justify-center">
            <div className="w-6 h-6 border-2 border-rose-200 border-t-rose-400 rounded-full animate-spin" />
          </div>
        )}
      </Card>
    </div>
  );
}
