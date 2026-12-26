import React, { useState, useEffect } from 'react';
import { Plus, Search, IndianRupee, Loader2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function SuppliersPage() {
  const { showToast } = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    agencyName: '',
    mobile: '',
    gstNumber: '',
    address: '',
    openingBalance: '0',
  });

  const [ledger, setLedger] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null);
  const [payForm, setPayForm] = useState({
    paymentDate: new Date().toISOString().slice(0, 10),
    amount: '',
    paymentMode: 'UPI',
    referenceNo: '',
    notes: '',
  });

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/suppliers', { params: { q: query } });
      setSuppliers(res.data);
    } catch {
      showToast('Failed to load suppliers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchSuppliers, 200);
    return () => clearTimeout(t);
  }, [query]);

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    try {
      await api.post('/suppliers', form);
      showToast('Supplier added!');
      setAddModal(false);
      setForm({ name: '', agencyName: '', mobile: '', gstNumber: '', address: '', openingBalance: '0' });
      fetchSuppliers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add supplier.', 'error');
    }
  };

  const openLedger = async (id) => {
    try {
      const res = await api.get(`/suppliers/${id}/ledger`);
      setLedger(res.data);
    } catch {
      showToast('Could not load supplier ledger.', 'error');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/suppliers/${paymentModal.id}/payments`, payForm);
      showToast('Supplier payment recorded!');
      setPaymentModal(null);
      setPayForm({
        paymentDate: new Date().toISOString().slice(0, 10),
        amount: '',
        paymentMode: 'UPI',
        referenceNo: '',
        notes: '',
      });
      fetchSuppliers();
      if (ledger?.supplier?.id === paymentModal.id) {
        openLedger(paymentModal.id);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Suppliers &amp; Payments</h1>
          <p className="text-sm text-[#475569]">
            Manage Baramati/Pune distributors, track pending dues, and view full payment ledgers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search agency, contact, or mobile..."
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
                  <th className="py-2 pr-3">Agency / Contact</th>
                  <th className="py-2 px-3">Mobile &amp; GST</th>
                  <th className="py-2 px-3">Pending Due</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => openLedger(s.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#0F172A]">{s.agency_name}</p>
                      <p className="text-xs text-[#475569]">{s.name}</p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{s.mobile}</p>
                      <p className="text-[#475569]">{s.gst_number || 'No GST'}</p>
                    </td>
                    <td className="py-3 px-3 font-bold text-[#DC2626]">
                      &#8377;{Number(s.current_balance).toFixed(2)}
                    </td>
                    <td className="py-3 pl-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setPaymentModal(s)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 hover:bg-[#0F766E] hover:text-white"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                        <span>Pay Due</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Supplier Modal */}
      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddSupplier}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add New Supplier</h3>
              <button type="button" onClick={() => setAddModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Agency / Firm Name *"
              value={form.agencyName}
              onChange={(e) => setForm((p) => ({ ...p, agencyName: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Contact Person Name (no digits) *"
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
              placeholder="GST Number"
              value={form.gstNumber}
              onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value }))}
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
              Save Supplier
            </button>
          </form>
        </div>
      )}

      {/* Pay Due Modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleRecordPayment}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Pay {paymentModal.agency_name}</h3>
              <button type="button" onClick={() => setPaymentModal(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Pending Balance: <strong>&#8377;{Number(paymentModal.current_balance).toFixed(2)}</strong>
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
              placeholder="Amount (&#8377;) *"
              value={payForm.amount}
              onChange={(e) => setPayForm((p) => ({ ...p, amount: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <select
              value={payForm.paymentMode}
              onChange={(e) => setPayForm((p) => ({ ...p, paymentMode: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank">Bank Transfer</option>
            </select>
            <input
              type="text"
              placeholder="Reference / UTR No."
              value={payForm.referenceNo}
              onChange={(e) => setPayForm((p) => ({ ...p, referenceNo: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Record Payment
            </button>
          </form>
        </div>
      )}

      {/* Supplier Ledger Modal */}
      {ledger && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setLedger(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold">{ledger.supplier.agency_name} Ledger</h3>
                <p className="text-xs text-[#475569]">
                  Pending Due: &#8377;{Number(ledger.supplier.current_balance).toFixed(2)}
                </p>
              </div>
              <button type="button" onClick={() => setLedger(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-[#0F766E]">Purchase Invoices</h4>
              <div className="mt-2 space-y-1 text-xs">
                {ledger.purchases.length === 0 ? (
                  <p className="text-slate-400">No purchase invoices yet.</p>
                ) : (
                  ledger.purchases.map((p) => (
                    <div key={p.id} className="flex justify-between rounded-lg bg-[#F8FAFC] px-3 py-2">
                      <span>
                        {p.invoice_no} ({p.purchase_date})
                      </span>
                      <span className="font-semibold">
                        Total &#8377;{p.grand_total} (Due &#8377;{p.due_amount})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-[#0F766E]">Payment History</h4>
              <div className="mt-2 space-y-1 text-xs">
                {ledger.payments.length === 0 ? (
                  <p className="text-slate-400">No payments recorded yet.</p>
                ) : (
                  ledger.payments.map((pay) => (
                    <div key={pay.id} className="flex justify-between rounded-lg bg-teal-50/50 px-3 py-2">
                      <span>
                        {pay.payment_date} &bull; {pay.payment_mode}{' '}
                        {pay.reference_no ? `(${pay.reference_no})` : ''}
                      </span>
                      <span className="font-bold text-[#0F766E]">&#8377;{pay.amount}</span>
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
