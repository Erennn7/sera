import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="min-h-screen bg-rose-50 flex flex-col md:flex-row">
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
