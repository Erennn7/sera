import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/ui';
import { Layout } from '@/components/layout/Layout';

// Auth Pages
import { SetupPage } from '@/pages/auth/SetupPage';
import { LoginPage } from '@/pages/auth/LoginPage';

// Main Pages
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { BillingPage } from '@/pages/billing/BillingPage';
import { SaleDetailPage } from '@/pages/billing/SaleDetailPage';
import { SalesHistoryPage } from '@/pages/billing/SalesHistoryPage';
import { InventoryPage } from '@/pages/inventory/InventoryPage';
import { ProductFormPage } from '@/pages/inventory/ProductFormPage';
import { ProductDetailPage } from '@/pages/inventory/ProductDetailPage';
import { ClientsPage } from '@/pages/clients/ClientsPage';
import { ClientDetailPage } from '@/pages/clients/ClientDetailPage';
import { MorePage } from '@/pages/more/MorePage';
import { ServicesPage } from '@/pages/more/ServicesPage';
import { ServiceFormPage } from '@/pages/more/ServiceFormPage';
import { ExpensesPage } from '@/pages/more/ExpensesPage';
import { ReportsPage } from '@/pages/more/ReportsPage';
import { SettingsPage } from '@/pages/more/SettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, setupRequired } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (setupRequired) {
    return <Navigate to="/setup" replace />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, setupRequired } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (setupRequired) {
    return <Navigate to="/setup" replace />;
  }

  return <>{children}</>;
}

function SetupRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, setupRequired } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!setupRequired) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route
        path="/setup"
        element={
          <SetupRoute>
            <SetupPage />
          </SetupRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route path="/" element={<DashboardPage />} />

        {/* Billing */}
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/billing/history" element={<SalesHistoryPage />} />
        <Route path="/billing/:id" element={<SaleDetailPage />} />

        {/* Inventory */}
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/inventory/new" element={<ProductFormPage />} />
        <Route path="/inventory/:id" element={<ProductDetailPage />} />
        <Route path="/inventory/:id/edit" element={<ProductFormPage />} />

        {/* Clients */}
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/:id" element={<ClientDetailPage />} />

        {/* More */}
        <Route path="/more" element={<MorePage />} />
        <Route path="/more/services" element={<ServicesPage />} />
        <Route path="/more/services/new" element={<ServiceFormPage />} />
        <Route path="/more/services/:id" element={<ServiceFormPage />} />
        <Route path="/more/expenses" element={<ExpensesPage />} />
        <Route path="/more/reports" element={<ReportsPage />} />
        <Route path="/more/settings" element={<SettingsPage />} />
        <Route path="/more/sales" element={<BillingPage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
