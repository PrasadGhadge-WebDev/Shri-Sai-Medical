import React, { useState, useEffect } from 'react';
import { Plus, Download, Loader2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function DaybookPage() {
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [data, setData] = useState({ entries: [], summary: { totalIncome: 0, totalExpense: 0, netBalance: 0 } });
  const [loading, setLoading] = useState(true);

  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState({
    entryDate: new Date().toISOString().slice(0, 10),
    type: 'EXPENSE',
    category: 'Shop Expense',
    description: '',
    paymentMode: 'Cash',
    amount: '',
  });

  const fetchDaybook = async () => {
    setLoading(true);
    try {
      const res = await api.get('/daybook', {
        params: { fromDate, toDate, type: typeFilter },
      });
      setData(res.data);
    } catch {
      showToast('Failed to load daybook.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDaybook();
  }, [fromDate, toDate, typeFilter]);

  const handleAddEntry = async (e) => {
    e.preventDefault();
    try {
      await api.post('/daybook', form);
      showToast('Daybook entry added!');
      setAddModal(false);
      setForm({
        entryDate: new Date().toISOString().slice(0, 10),
        type: 'EXPENSE',
        category: 'Shop Expense',
        description: '',
        paymentMode: 'Cash',
        amount: '',
      });
      fetchDaybook();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add entry.', 'error');
    }
  };

  const exportCsv = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Mode', 'Amount'];
    const rows = data.entries.map((e) => [
      e.entry_date,
      e.type,
      `"${(e.category || '').replace(/"/g, '""')}"`,
      `"${(e.description || '').replace(/"/g, '""')}"`,
      e.payment_mode,
      e.amount,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shri-sai-medical-daybook-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Daily Daybook &amp; Reports</h1>
          <p className="text-sm text-[#475569]">
            Unified Cash/UPI/Bank ledger for sales, purchases, supplier payments, and shop expenses.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D9488]"
          >
            <Plus className="h-4 w-4" />
            <span>Manual Entry</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-[#475569]">Total Income</p>
          <p className="mt-1 text-2xl font-bold text-[#0F766E]">
            &#8377;{Number(data.summary.totalIncome).toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-[#475569]">Total Expense</p>
          <p className="mt-1 text-2xl font-bold text-[#DC2626]">
            &#8377;{Number(data.summary.totalExpense).toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-[#475569]">Net Profit / Balance</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">
            &#8377;{Number(data.summary.netBalance).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="">All Types</option>
            <option value="INCOME">Income Only</option>
            <option value="EXPENSE">Expense Only</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-10 text-[#0F766E]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Description</th>
                  <th className="py-2 px-3">Mode</th>
                  <th className="py-2 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-3 text-xs text-[#475569]">{entry.entry_date}</td>
                    <td className="py-2.5 px-3 text-xs font-semibold">{entry.category}</td>
                    <td className="py-2.5 px-3 text-xs">{entry.description}</td>
                    <td className="py-2.5 px-3 text-xs">{entry.payment_mode}</td>
                    <td
                      className={`py-2.5 pl-3 text-right font-bold ${
                        entry.type === 'INCOME' ? 'text-[#0F766E]' : 'text-[#DC2626]'
                      }`}
                    >
                      {entry.type === 'INCOME' ? '+' : '-'}&#8377;{Number(entry.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddEntry}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add Manual Daybook Entry</h3>
              <button type="button" onClick={() => setAddModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="date"
              required
              value={form.entryDate}
              onChange={(e) => setForm((p) => ({ ...p, entryDate: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm((p) => ({ ...p, paymentMode: e.target.value }))}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank">Bank</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Category (e.g. Electricity / Rent / Salary)"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              required
              min="1"
              step="0.01"
              placeholder="Amount (&#8377;)"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Save Entry
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
