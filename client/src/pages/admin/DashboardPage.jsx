import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  PackagePlus,
  AlertTriangle,
  Clock,
  FileText,
  Plus,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/overview')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-[#0F766E]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-[#DC2626]">
        {error}
      </div>
    );
  }

  const { todaySales, todayPurchases, todayExpenses, lowStockItems, expirySummary, expiringBatches, pendingInquiries } = data;

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard Overview</h1>
          <p className="text-sm text-[#475569]">
            Live summary of sales, purchases, stock alerts, and expiring batches.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/billing"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0D9488]"
          >
            <Plus className="h-4 w-4" />
            <span>New Bill</span>
          </Link>
          <Link
            to="/admin/purchases"
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F766E] hover:bg-teal-50"
          >
            <PackagePlus className="h-4 w-4" />
            <span>Add Purchase</span>
          </Link>
          <Link
            to="/admin/stock?filter=expiring_30"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-[#D97706] hover:bg-amber-100"
          >
            <Clock className="h-4 w-4" />
            <span>View Expiring Stock</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Today's Sales */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Today&apos;s Sales
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">
            &#8377;{Number(todaySales.total_sales || 0).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Cash: &#8377;{Number(todaySales.cash_sales || 0).toFixed(0)} &bull; UPI: &#8377;
            {Number(todaySales.upi_sales || 0).toFixed(0)} &bull; Credit: &#8377;
            {Number(todaySales.credit_sales || 0).toFixed(0)}
          </p>
        </div>

        {/* Today's Purchases & Expenses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Purchases &amp; Expenses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
              <PackagePlus className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">
            &#8377;{Number(todayPurchases.total_purchases || 0).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            {todayPurchases.purchase_count} invoices &bull; Daybook Outflow: &#8377;
            {Number(todayExpenses || 0).toFixed(0)}
          </p>
        </div>

        {/* Expiry Alerts Summary */}
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
              Expiry Alerts
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">
            {expirySummary.expiring30 + expirySummary.expired} Urgent
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Expired: <span className="font-semibold text-[#DC2626]">{expirySummary.expired}</span>{' '}
            &bull; 30d: {expirySummary.expiring30} &bull; 60d: {expirySummary.expiring60} &bull; 90d:{' '}
            {expirySummary.expiring90}
          </p>
        </div>

        {/* Pending Inquiries */}
        <Link
          to="/admin/inquiries"
          className="rounded-2xl border border-teal-200 bg-white p-5 shadow-sm transition-colors hover:border-[#0F766E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Pending Inquiries
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">{pendingInquiries}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
            <span>Review Website Prescriptions</span>
            <ArrowRight className="h-3 w-3" />
          </p>
        </Link>
      </div>

      {/* Low Stock & Expiring Batches Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Low Stock Alerts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-base font-bold text-[#0F172A]">Low Stock Alerts</h2>
            </div>
            <Link to="/admin/stock?filter=low" className="text-xs font-semibold text-[#0F766E] hover:underline">
              View All
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            {lowStockItems.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#475569]">All medicines are adequately stocked.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                    <th className="py-2 pr-3">Medicine</th>
                    <th className="py-2 px-3">Stock</th>
                    <th className="py-2 pl-3">Min Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStockItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#0F172A]">{item.name}</td>
                      <td className="py-2.5 px-3 font-bold text-[#DC2626]">
                        {item.total_stock} {item.unit_type}
                      </td>
                      <td className="py-2.5 pl-3 text-[#475569]">{item.min_stock_alert}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Expiring & Expired Batches */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#DC2626]" />
              <h2 className="text-base font-bold text-[#0F172A]">Expiring &amp; Expired Batches</h2>
            </div>
            <Link to="/admin/stock?filter=expiring_90" className="text-xs font-semibold text-[#0F766E] hover:underline">
              Manage Expiry
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            {expiringBatches.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#475569]">No batches expiring in the next 90 days.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                    <th className="py-2 pr-3">Medicine / Batch</th>
                    <th className="py-2 px-3">Expiry</th>
                    <th className="py-2 pl-3">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expiringBatches.map((b) => {
                    const isExpired = b.days_left < 0;
                    return (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-medium text-[#0F172A]">{b.medicine_name}</p>
                          <p className="text-xs text-[#475569]">Batch: {b.batch_no}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isExpired
                                ? 'bg-red-50 text-[#DC2626]'
                                : 'bg-amber-50 text-[#D97706]'
                            }`}
                          >
                            {isExpired ? 'Expired' : `${b.days_left}d left`} ({b.expiry_date})
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 font-semibold text-[#0F172A]">
                          {b.current_stock_qty}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
