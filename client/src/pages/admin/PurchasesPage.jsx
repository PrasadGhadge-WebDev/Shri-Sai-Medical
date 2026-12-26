import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Search, Eye, Loader2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SearchableSelect from '../../components/common/SearchableSelect';

const EMPTY_LINE = {
  medicineId: '',
  batchNo: '',
  expiryDate: '',
  qty: 1,
  freeQty: 0,
  purchaseRate: '',
  mrp: '',
  sellingRate: '',
  gstPercent: 12,
};

export default function PurchasesPage() {
  const { showToast } = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  const [invoiceNo, setInvoiceNo] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [discount, setDiscount] = useState('0');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paidAmount, setPaidAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ ...EMPTY_LINE }]);
  const [submitting, setSubmitting] = useState(false);

  const [historyQuery, setHistoryQuery] = useState('');
  const [historyDate, setHistoryDate] = useState('');
  const [viewPurchase, setViewPurchase] = useState(null);

  // Quick inline creation modals
  const [quickSupplierName, setQuickSupplierName] = useState(null);
  const [quickMedicineName, setQuickMedicineName] = useState(null);
  const [quickForm, setQuickForm] = useState({});

  const loadAll = async () => {
    setLoading(true);
    try {
      const [supRes, medRes, catRes, purRes] = await Promise.all([
        api.get('/suppliers'),
        api.get('/stock/medicines'),
        api.get('/stock/categories'),
        api.get('/purchases'),
      ]);
      setSuppliers(supRes.data);
      setMedicines(medRes.data);
      setCategories(catRes.data);
      setPurchases(purRes.data);
    } catch {
      showToast('Failed to load purchase data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/purchases', {
        params: { q: historyQuery, date: historyDate },
      });
      setPurchases(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchHistory, 250);
    return () => clearTimeout(t);
  }, [historyQuery, historyDate]);

  const supplierOptions = useMemo(
    () =>
      suppliers.map((s) => ({
        value: s.id,
        label: s.agency_name,
        sublabel: `${s.name} • ${s.mobile}`,
      })),
    [suppliers]
  );

  const medicineOptions = useMemo(
    () =>
      medicines.map((m) => ({
        value: m.id,
        label: m.name,
        sublabel: `${m.category_name} • ${m.unit_type}`,
        gstPercent: m.gst_percent,
      })),
    [medicines]
  );

  const updateLine = (idx, field, value) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [field]: value };
        if (field === 'medicineId') {
          const med = medicines.find((m) => m.id === Number(value));
          if (med) updated.gstPercent = Number(med.gst_percent || 12);
        }
        if (field === 'mrp' && !row.sellingRate) {
          updated.sellingRate = value;
        }
        return updated;
      })
    );
  };

  const totals = useMemo(() => {
    let sub = 0;
    let gst = 0;
    for (const row of items) {
      const base = (Number(row.purchaseRate) || 0) * (Number(row.qty) || 0);
      const g = (base * (Number(row.gstPercent) || 0)) / 100;
      sub += base;
      gst += g;
    }
    const disc = Math.max(0, Number(discount) || 0);
    return {
      subtotal: sub,
      gst,
      grandTotal: Math.max(0, sub + gst - disc),
    };
  }, [items, discount]);

  const handleSavePurchase = async (e) => {
    e.preventDefault();
    if (!invoiceNo.trim() || !supplierId || !purchaseDate) {
      showToast('Invoice No, Supplier, and Date are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/purchases', {
        invoiceNo: invoiceNo.trim(),
        supplierId: Number(supplierId),
        purchaseDate,
        discount: Number(discount) || 0,
        paymentMode,
        paidAmount:
          paidAmount !== ''
            ? Number(paidAmount)
            : paymentMode === 'Credit'
              ? 0
              : totals.grandTotal,
        notes,
        items,
      });

      showToast('Purchase saved and stock updated!');
      setInvoiceNo('');
      setSupplierId('');
      setDiscount('0');
      setPaidAmount('');
      setNotes('');
      setItems([{ ...EMPTY_LINE }]);
      fetchHistory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save purchase.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateQuickSupplier = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/suppliers', {
        agencyName: quickSupplierName,
        name: quickForm.name,
        mobile: quickForm.mobile,
      });
      setSuppliers((prev) => [...prev, res.data]);
      setSupplierId(res.data.id);
      setQuickSupplierName(null);
      setQuickForm({});
      showToast('Supplier added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add supplier.', 'error');
    }
  };

  const handleCreateQuickMedicine = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/stock/medicines', {
        name: quickMedicineName,
        categoryId: quickForm.categoryId || categories[0]?.id,
        unitType: quickForm.unitType || 'Strip',
        gstPercent: quickForm.gstPercent || 12,
      });
      setMedicines((prev) => [...prev, res.data]);
      setQuickMedicineName(null);
      setQuickForm({});
      showToast('Medicine added to master!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add medicine.', 'error');
    }
  };

  const openPurchaseDetails = async (id) => {
    try {
      const res = await api.get(`/purchases/${id}`);
      setViewPurchase(res.data);
    } catch {
      showToast('Could not load purchase invoice.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-[#0F766E]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Purchase Management</h1>
        <p className="text-sm text-[#475569]">
          Record wholesaler invoices to automatically add batches, update supplier dues, and log expenses.
        </p>
      </div>

      {/* Purchase Entry Form */}
      <form
        onSubmit={handleSavePurchase}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5"
      >
        <h2 className="text-base font-bold text-[#0F172A]">New Purchase Invoice</h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#475569]">Invoice No *</label>
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              placeholder="e.g. INV-2026-041"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Supplier *</label>
            <div className="mt-1">
              <SearchableSelect
                options={supplierOptions}
                value={supplierId}
                onChange={(val) => setSupplierId(val)}
                placeholder="Select supplier..."
                createLabel="Add Supplier"
                onCreateNew={(typed) => {
                  setQuickSupplierName(typed);
                  setQuickForm({ name: '', mobile: '' });
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Purchase Date *</label>
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F172A]">Medicine Items</h3>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { ...EMPTY_LINE }])}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 hover:bg-teal-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Row</span>
            </button>
          </div>

          {items.map((row, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-[#475569]">Medicine *</label>
                <div className="mt-1">
                  <SearchableSelect
                    options={medicineOptions}
                    value={row.medicineId}
                    onChange={(val) => updateLine(idx, 'medicineId', val)}
                    placeholder="Select medicine..."
                    createLabel="Add Medicine"
                    onCreateNew={(typed) => {
                      setQuickMedicineName(typed);
                      setQuickForm({
                        categoryId: categories[0]?.id || '',
                        unitType: 'Strip',
                        gstPercent: 12,
                      });
                    }}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">Batch No *</label>
                <input
                  type="text"
                  value={row.batchNo}
                  onChange={(e) => updateLine(idx, 'batchNo', e.target.value)}
                  placeholder="DL2409"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">Expiry *</label>
                <input
                  type="date"
                  value={row.expiryDate}
                  onChange={(e) => updateLine(idx, 'expiryDate', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-[11px] font-semibold text-[#475569]">Qty *</label>
                <input
                  type="number"
                  min="1"
                  value={row.qty}
                  onChange={(e) => updateLine(idx, 'qty', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-[11px] font-semibold text-[#475569]">Free</label>
                <input
                  type="number"
                  min="0"
                  value={row.freeQty}
                  onChange={(e) => updateLine(idx, 'freeQty', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">Rate (&#8377;) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.purchaseRate}
                  onChange={(e) => updateLine(idx, 'purchaseRate', e.target.value)}
                  placeholder="0.00"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">MRP (&#8377;) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.mrp}
                  onChange={(e) => updateLine(idx, 'mrp', e.target.value)}
                  placeholder="0.00"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">Selling (&#8377;)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.sellingRate}
                  onChange={(e) => updateLine(idx, 'sellingRate', e.target.value)}
                  placeholder="Same as MRP"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569]">GST %</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={row.gstPercent}
                  onChange={(e) => updateLine(idx, 'gstPercent', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="flex items-end justify-end sm:col-span-6">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Save */}
        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569]">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank">Bank Transfer</option>
              <option value="Credit">Credit</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Discount (&#8377;)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Paid Amount (&#8377;)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder={paymentMode === 'Credit' ? '0' : totals.grandTotal.toFixed(2)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-[#F8FAFC] p-3">
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Grand Total:</span>
              <span className="text-base font-bold text-[#0F766E]">
                &#8377;{totals.grandTotal.toFixed(2)}
              </span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save Purchase</span>
            </button>
          </div>
        </div>
      </form>

      {/* Purchase History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-[#0F172A]">Purchase History</h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Search invoice or supplier..."
                className="rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs"
              />
            </div>
            <input
              type="date"
              value={historyDate}
              onChange={(e) => setHistoryDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                <th className="py-2 pr-3">Invoice</th>
                <th className="py-2 px-3">Supplier</th>
                <th className="py-2 px-3">Date</th>
                <th className="py-2 px-3">Total</th>
                <th className="py-2 px-3">Due</th>
                <th className="py-2 pl-3 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3 font-semibold text-[#0F766E]">{p.invoice_no}</td>
                  <td className="py-2.5 px-3">{p.agency_name}</td>
                  <td className="py-2.5 px-3 text-[#475569]">{p.purchase_date}</td>
                  <td className="py-2.5 px-3 font-bold">&#8377;{Number(p.grand_total).toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-[#DC2626]">
                    &#8377;{Number(p.due_amount).toFixed(2)}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => openPurchaseDetails(p.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Inline Supplier Modal */}
      {quickSupplierName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateQuickSupplier}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Add Supplier: {quickSupplierName}
              </h3>
              <button type="button" onClick={() => setQuickSupplierName(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Contact Person Name (letters only)"
              value={quickForm.name || ''}
              onChange={(e) => setQuickForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="10-Digit Mobile Number"
              value={quickForm.mobile || ''}
              onChange={(e) =>
                setQuickForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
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

      {/* Quick Inline Medicine Modal */}
      {quickMedicineName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateQuickMedicine}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Add Medicine: {quickMedicineName}
              </h3>
              <button type="button" onClick={() => setQuickMedicineName(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <select
              value={quickForm.categoryId || ''}
              onChange={(e) => setQuickForm((p) => ({ ...p, categoryId: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={quickForm.unitType || 'Strip'}
                onChange={(e) => setQuickForm((p) => ({ ...p, unitType: e.target.value }))}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                <option value="Strip">Strip</option>
                <option value="Bottle">Bottle</option>
                <option value="Sachet">Sachet</option>
                <option value="Box">Box</option>
                <option value="Piece">Piece</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.5"
                value={quickForm.gstPercent ?? 12}
                onChange={(e) => setQuickForm((p) => ({ ...p, gstPercent: e.target.value }))}
                placeholder="GST %"
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Save Medicine
            </button>
          </form>
        </div>
      )}

      {/* View Purchase Modal */}
      {viewPurchase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setViewPurchase(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Invoice #{viewPurchase.purchase.invoice_no}
                </h3>
                <p className="text-xs text-[#475569]">
                  {viewPurchase.purchase.agency_name} &bull; {viewPurchase.purchase.purchase_date}
                </p>
              </div>
              <button type="button" onClick={() => setViewPurchase(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 max-h-72 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[#475569]">
                    <th className="py-1.5">Medicine</th>
                    <th className="py-1.5">Batch / Exp</th>
                    <th className="py-1.5">Qty+Free</th>
                    <th className="py-1.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewPurchase.items.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2 font-medium">{it.medicine_name}</td>
                      <td className="py-2">
                        {it.batch_no} ({it.expiry_date})
                      </td>
                      <td className="py-2">
                        {it.qty} + {it.free_qty}
                      </td>
                      <td className="py-2 text-right font-semibold">
                        &#8377;{Number(it.line_total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
