import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-rose-900/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative bg-white rounded-3xl shadow-soft w-full ${sizes[size]} max-h-[90vh] overflow-hidden`}
      >
        {title && (
          <div className="flex items-center justify-between p-6 border-b border-rose-100">
            <h2 className="text-xl font-display font-semibold text-rose-900">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-rose-100 rounded-xl transition-colors"
            >
              <X className="w-5 h-5 text-rose-600" />
            </button>
          </div>
        )}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">{children}</div>
      </div>
    </div>
  );
}
