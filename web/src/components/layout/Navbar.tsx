import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Sparkles, Users, Package, MoreHorizontal } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/billing', icon: Sparkles, label: 'New Bill' },
  { path: '/clients', icon: Users, label: 'Clients' },
  { path: '/inventory', icon: Package, label: 'Inventory' },
  { path: '/more', icon: MoreHorizontal, label: 'More' },
];

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-rose-100 px-2 py-2 md:relative md:border-t-0 md:border-r md:h-screen md:w-20 md:flex-col md:py-6">
      <div className="flex justify-around md:flex-col md:items-center md:gap-4 md:h-full">
        {/* Logo for desktop */}
        <div className="hidden md:flex md:items-center md:justify-center md:mb-8">
          <div className="w-10 h-10 bg-rose-300 rounded-xl flex items-center justify-center">
            <span className="text-white font-display text-xl font-semibold">S</span>
          </div>
        </div>

        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path || 
            (path !== '/' && location.pathname.startsWith(path));

          return (
            <NavLink
              key={path}
              to={path}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors ${
                isActive
                  ? 'bg-rose-300 text-white'
                  : 'text-rose-600 hover:bg-rose-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
