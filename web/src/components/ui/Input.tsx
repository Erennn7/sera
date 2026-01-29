import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-rose-700 mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all ${
            error ? 'border-error-300' : 'border-rose-200'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-error-400">{error}</p>}
        {hint && !error && <p className="mt-1 text-sm text-rose-500">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
