import React, { useState, useEffect } from 'react';
import { Plus, Search, IndianRupee, Loader2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState({ name: '', mobile: '', address: '' });

  const [history, setHistory] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({
    paymentDate: new Date().toISOString().slice(0, 10),
    amount: '',
    paymentMode: 'Cash',
    notes: '',
  });

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers', { params: { q: query } });
      setCustomers(res.data);
    } catch {
      showToast('Failed to load customers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 200);
    return () => clearTimeout(t);
  }, [query]);

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', form);
      showToast('Customer added!');
      setAddModal(false);
      setForm({ name: '', mobile: '', address: '' });
      fetchCustomers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add customer.', 'error');
    }
  };

  const openHistory = async (id) => {
    try {
      const res = await api.get(`/customers/${id}/history`);
      setHistory(res.data);
    } catch {
      showToast('Could not load customer history.', 'error');
    }
  };

  const handleCreditRecovery = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/customers/${payModal.id}/payments`, payForm);
      showToast('Credit recovery recorded!');
      setPayModal(null);
      setPayForm({
        paymentDate: new Date().toISOString().slice(0, 10),
        amount: '',
        paymentMode: 'Cash',
        notes: '',
      });
      fetchCustomers();
      if (history?.customer?.id === payModal.id) {
        openHistory(payModal.id);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record payment.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Customers &amp; Credit Ledger (Udhaar)</h1>
          <p className="text-sm text-[#475569]">
            Click any customer row to inspect past bills and record credit recovery payments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer name or mobile..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm"
          />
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
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 px-3">Mobile</th>
                  <th className="py-2 px-3">Udhaar Balance</th>
                  <th className="py-2 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => openHistory(c.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#0F172A]">{c.name}</p>
                      <p className="text-xs text-[#475569]">{c.address || 'Baramati'}</p>
                    </td>
                    <td className="py-3 px-3">{c.mobile}</td>
                    <td
                      className={`py-3 px-3 font-bold ${
                        Number(c.credit_balance) > 0 ? 'text-[#DC2626]' : 'text-[#0F766E]'
                      }`}
                    >
                      &#8377;{Number(c.credit_balance).toFixed(2)}
                    </td>
                    <td className="py-3 pl-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {Number(c.credit_balance) > 0 && (
                        <button
                          type="button"
                          onClick={() => setPayModal(c)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 hover:bg-[#0F766E] hover:text-white"
                        >
                          <IndianRupee className="h-3.5 w-3.5" />
                          <span>Recover</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddCustomer}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add Customer</h3>
              <button type="button" onClick={() => setAddModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Customer Name (no digits) *"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="10-Digit Mobile *"
              value={form.mobile}
              onChange={(e) =>
                setForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Save Customer
            </button>
          </form>
        </div>
      )}

      {/* Credit Recovery Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreditRecovery}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Credit Recovery: {payModal.name}</h3>
              <button type="button" onClick={() => setPayModal(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Current Udhaar: <strong>&#8377;{Number(payModal.credit_balance).toFixed(2)}</strong>
            </p>
            <input
              type="date"
              required
              value={payForm.paymentDate}
              onChange={(e) => setPayForm((p) => ({ ...p, paymentDate: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              required
              min="1"
              step="0.01"
              placeholder="Amount Received (&#8377;) *"
              value={payForm.amount}
              onChange={(e) => setPayForm((p) => ({ ...p, amount: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <select
              value={payForm.paymentMode}
              onChange={(e) => setPayForm((p) => ({ ...p, paymentMode: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank">Bank</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Save Recovery Payment
            </button>
          </form>
        </div>
      )}

      {/* Customer History Modal */}
      {history && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setHistory(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold">{history.customer.name}</h3>
                <p className="text-xs text-[#475569]">
                  {history.customer.mobile} &bull; Udhaar: &#8377;
                  {Number(history.customer.credit_balance).toFixed(2)}
                </p>
              </div>
              <button type="button" onClick={() => setHistory(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-[#0F766E]">Past Bills</h4>
              <div className="mt-2 space-y-1 text-xs">
                {history.invoices.length === 0 ? (
                  <p className="text-slate-400">No invoices found.</p>
                ) : (
                  history.invoices.map((inv) => (
                    <div key={inv.id} className="flex justify-between rounded-lg bg-[#F8FAFC] px-3 py-2">
                      <span>
                        {inv.bill_no} ({inv.payment_mode})
                      </span>
                      <span className="font-semibold">
                        &#8377;{inv.grand_total} (Due &#8377;{inv.due_amount})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
