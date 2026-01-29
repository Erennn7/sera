import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Receipt, 
  Wallet, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronRight,
  Building2
} from 'lucide-react';
import { Card } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';

const menuItems = [
  {
    section: 'Business',
    items: [
      { icon: Sparkles, label: 'Services', description: 'Manage your services', path: '/more/services' },
      { icon: Receipt, label: 'Sales History', description: 'View all bills', path: '/billing/history' },
      { icon: Wallet, label: 'Expenses', description: 'Track expenses', path: '/more/expenses' },
      { icon: BarChart3, label: 'Reports', description: 'Analytics & insights', path: '/more/reports' },
    ]
  },
  {
    section: 'Settings',
    items: [
      { icon: Building2, label: 'Parlour Settings', description: 'Name, contact info', path: '/more/settings' },
    ]
  }
];

export function MorePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader title="More" />

      {/* User Info */}
      <Card className="mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-rose-300 rounded-2xl flex items-center justify-center">
            <span className="text-white font-display text-2xl font-semibold">
              {user?.name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-display font-semibold text-rose-900 text-lg">{user?.name}</p>
            <p className="text-rose-500">{user?.settings?.parlourName}</p>
          </div>
        </div>
      </Card>

      {/* Menu Items */}
      {menuItems.map(section => (
        <div key={section.section} className="mb-6">
          <p className="text-sm font-medium text-rose-500 mb-2 px-2">{section.section}</p>
          <Card className="divide-y divide-rose-100 p-0 overflow-hidden">
            {section.items.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-rose-50 transition-colors"
                >
                  <div className="p-2 bg-rose-100 rounded-xl">
                    <Icon className="w-5 h-5 text-rose-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-rose-900">{item.label}</p>
                    <p className="text-sm text-rose-500">{item.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-rose-400" />
                </div>
              );
            })}
          </Card>
        </div>
      ))}

      {/* Logout */}
      <Card
        onClick={handleLogout}
        className="flex items-center gap-4 cursor-pointer hover:bg-rose-50"
      >
        <div className="p-2 bg-error-100 rounded-xl">
          <LogOut className="w-5 h-5 text-error-400" />
        </div>
        <p className="font-medium text-error-400">Logout</p>
      </Card>
    </div>
  );
}
