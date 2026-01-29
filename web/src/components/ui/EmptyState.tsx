import React from 'react';
import { Package } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="p-4 bg-rose-100 rounded-full mb-4">
        {icon || <Package className="w-8 h-8 text-rose-400" />}
      </div>
      <h3 className="text-lg font-medium text-rose-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-rose-500 mb-4 max-w-sm">{description}</p>
      )}
      {action && (
        <Button variant="primary" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
