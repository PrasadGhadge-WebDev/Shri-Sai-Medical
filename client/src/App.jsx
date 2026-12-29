import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import BillingPage from './pages/admin/BillingPage';
import PurchasesPage from './pages/admin/PurchasesPage';
import StockExpiryPage from './pages/admin/StockExpiryPage';
import SuppliersPage from './pages/admin/SuppliersPage';
import CustomersPage from './pages/admin/CustomersPage';
import InquiriesPage from './pages/admin/InquiriesPage';
import DaybookPage from './pages/admin/DaybookPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Phase 1 Public Storefront */}
            <Route path="/" element={<HomePage />} />

            {/* Phase 2 Staff / Admin Login */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Phase 2 Management Portal */}
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="billing" element={<BillingPage />} />
                <Route path="purchases" element={<PurchasesPage />} />
                <Route path="stock" element={<StockExpiryPage />} />
                <Route path="suppliers" element={<SuppliersPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="inquiries" element={<InquiriesPage />} />
                <Route path="daybook" element={<DaybookPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
