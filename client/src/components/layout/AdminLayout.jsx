import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  PackagePlus,
  Boxes,
  Truck,
  Users,
  FileText,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MENU_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/billing', label: 'POS Billing', icon: Receipt },
  { to: '/admin/purchases', label: 'Purchases', icon: PackagePlus },
  { to: '/admin/stock', label: 'Stock & Expiry', icon: Boxes },
  { to: '/admin/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/admin/customers', label: 'Customers & Udhaar', icon: Users },
  { to: '/admin/inquiries', label: 'Online Inquiries', icon: FileText },
  { to: '/admin/daybook', label: 'Daybook & Reports', icon: BookOpen },
  { to: '/admin/settings', label: 'Staff & Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Fixed Top Navbar */}
      <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="rounded-lg p-2 text-[#0F172A] hover:bg-slate-100 lg:hidden"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <Plus className="h-5 w-5 stroke-[2.75]" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-[#0F172A] sm:text-base">Shri Sai Medical</p>
              <p className="text-[11px] font-medium text-[#0F766E]">Management Portal</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-teal-200 hover:text-[#0F766E] sm:inline-flex"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <div className="hidden text-right sm:block">
            <p className="text-xs font-bold text-[#0F172A]">{user?.name}</p>
            <p className="text-[11px] font-semibold text-[#0F766E]">{user?.role}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Scrollable Left Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-16 z-30 w-64 overflow-y-auto border-r border-slate-200 bg-white px-3 py-5 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="space-y-1" aria-label="Admin sidebar">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'text-[#475569] hover:bg-teal-50/70 hover:text-[#0F766E]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="pt-16 lg:pl-64">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
