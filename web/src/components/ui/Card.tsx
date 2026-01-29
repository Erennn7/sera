import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function Card({ children, className = '', onClick, hover = false }: CardProps) {
  return (
    <div
      className={`bg-white rounded-3xl p-6 shadow-card ${
        hover ? 'hover:shadow-soft transition-shadow cursor-pointer' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({ label, value, icon, trend, className = '' }: StatCardProps) {
  return (
    <Card className={`${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl font-display font-semibold text-rose-900">{value}</p>
          <p className="text-sm text-rose-600 mt-1">{label}</p>
          {trend && (
            <p className={`text-xs mt-2 ${trend.isPositive ? 'text-sage-500' : 'text-error-400'}`}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-rose-100 rounded-2xl text-rose-400">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
