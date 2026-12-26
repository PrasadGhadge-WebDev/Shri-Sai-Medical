import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Printer,
  MessageCircle,
  Receipt,
  Loader2,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { STORE_CONFIG } from '../../data/storeData';

export default function BillingPage() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [discount, setDiscount] = useState('0');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paidAmount, setPaidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recentInvoices, setRecentInvoices] = useState([]);
  const [receiptModal, setReceiptModal] = useState(null); // { invoice, items }

  const fetchMedicines = async (q = '') => {
    setSearching(true);
    try {
      const res = await api.get('/billing/medicines', { params: { q } });
      setSearchResults(res.data);
    } catch {
      // handled gracefully
    } finally {
      setSearching(false);
    }
  };

  const fetchRecentInvoices = async () => {
    try {
      const res = await api.get('/billing/invoices');
      setRecentInvoices(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchMedicines('');
    fetchRecentInvoices();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchMedicines(searchQuery), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addMedicineToCart = (med) => {
    // FEFO: batches are already sorted by expiry_date ASC
    const firstBatch = med.batches[0];
    if (!firstBatch) return;

    const existing = cart.find((c) => c.batchId === firstBatch.id);
    if (existing) {
      if (existing.qty >= firstBatch.current_stock_qty) {
        showToast(`Max available stock (${firstBatch.current_stock_qty}) reached for ${med.name}.`, 'info');
        return;
      }
      setCart((prev) =>
        prev.map((c) => (c.batchId === firstBatch.id ? { ...c, qty: c.qty + 1 } : c))
      );
      return;
    }

    setCart((prev) => [
      ...prev,
      {
        medicineId: med.id,
        medicineName: med.name,
        unitType: med.unit_type,
        gstPercent: Number(med.gst_percent || 12),
        availableBatches: med.batches,
        batchId: firstBatch.id,
        batchNo: firstBatch.batch_no,
        expiryDate: firstBatch.expiry_date,
        maxStock: firstBatch.current_stock_qty,
        mrp: Number(firstBatch.mrp),
        sellingRate: Number(firstBatch.selling_rate),
        qty: 1,
      },
    ]);
  };

  const handleBatchChange = (index, newBatchId) => {
    setCart((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const batch = item.availableBatches.find((b) => b.id === Number(newBatchId));
        if (!batch) return item;
        return {
          ...item,
          batchId: batch.id,
          batchNo: batch.batch_no,
          expiryDate: batch.expiry_date,
          maxStock: batch.current_stock_qty,
          mrp: Number(batch.mrp),
          sellingRate: Number(batch.selling_rate),
          qty: Math.min(item.qty, batch.current_stock_qty),
        };
      })
    );
  };

  const handleQtyChange = (index, nextQty) => {
    const num = parseInt(nextQty, 10);
    if (Number.isNaN(num) || num < 1) return;

    const targetItem = cart[index];
    if (!targetItem) return;

    const clampedQty = num > targetItem.maxStock ? targetItem.maxStock : num;
    if (num > targetItem.maxStock) {
      showToast(`Only ${targetItem.maxStock} available in Batch ${targetItem.batchNo}.`, 'info');
    }

    setCart((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, qty: clampedQty } : item))
    );
  };

  const removeCartItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totals = useMemo(() => {
    let gross = 0;
    let gst = 0;
    for (const item of cart) {
      const lineTotal = item.sellingRate * item.qty;
      const lineGst = (lineTotal * item.gstPercent) / (100 + item.gstPercent);
      gross += lineTotal;
      gst += lineGst;
    }
    const disc = Math.max(0, Number(discount) || 0);
    const grandTotal = Math.max(0, gross - disc);
    return {
      subtotal: Math.max(0, gross - gst),
      gst,
      discount: disc,
      grandTotal,
    };
  }, [cart, discount]);

  const handleCreateBill = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Please add at least one medicine to the bill.', 'error');
      return;
    }
    if (customerName.trim() && /\d/.test(customerName.trim())) {
      showToast('Customer name cannot contain digits.', 'error');
      return;
    }
    if (customerMobile.trim() && !/^\d{10}$/.test(customerMobile.trim())) {
      showToast('Mobile number must be exactly 10 digits.', 'error');
      return;
    }
    if (paymentMode === 'Credit' && !customerMobile.trim()) {
      showToast('10-digit customer mobile is required for Credit (Udhaar) bills.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/billing/invoices', {
        customerName: customerName.trim() || 'Walk-in Customer',
        customerMobile: customerMobile.trim(),
        discount: Number(discount) || 0,
        paymentMode,
        paidAmount:
          paidAmount !== ''
            ? Number(paidAmount)
            : paymentMode === 'Credit'
              ? 0
              : totals.grandTotal,
        items: cart.map((c) => ({
          batchId: c.batchId,
          qty: c.qty,
          sellingRate: c.sellingRate,
          gstPercent: c.gstPercent,
        })),
      });

      showToast(`Bill ${res.data.invoice.bill_no} created!`);
      setReceiptModal(res.data);
      setCart([]);
      setCustomerName('');
      setCustomerMobile('');
      setDiscount('0');
      setPaidAmount('');
      fetchMedicines(searchQuery);
      fetchRecentInvoices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create bill.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const viewInvoice = async (id) => {
    try {
      const res = await api.get(`/billing/invoices/${id}`);
      setReceiptModal(res.data);
    } catch {
      showToast('Could not load invoice details.', 'error');
    }
  };

  const shareReceiptOnWhatsApp = ({ invoice, items }) => {
    const targetMobile = invoice.customer_mobile
      ? `91${invoice.customer_mobile}`
      : `91${STORE_CONFIG.contact.phoneDigits}`;
    const itemLines = items.map(
      (i, idx) => `${idx + 1}. ${i.medicine_name} x${i.qty} = Rs.${Number(i.line_total).toFixed(2)}`
    );
    const text = [
      `*${STORE_CONFIG.businessName}*`,
      `${STORE_CONFIG.address.full}`,
      `Bill No: *${invoice.bill_no}*`,
      `Customer: ${invoice.customer_name}`,
      '------------------------',
      ...itemLines,
      '------------------------',
      `Grand Total: *Rs.${Number(invoice.grand_total).toFixed(2)}*`,
      `Payment: ${invoice.payment_mode} (Paid: Rs.${Number(invoice.paid_amount).toFixed(2)})`,
      Number(invoice.due_amount) > 0 ? `Due Balance: Rs.${Number(invoice.due_amount).toFixed(2)}` : '',
      '',
      'Thank you for choosing Shri Sai Medical!',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(`https://wa.me/${targetMobile}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Point of Sale (POS Billing)</h1>
        <p className="text-sm text-[#475569]">
          FEFO auto-batch selection, live stock verification, GST calculation, and WhatsApp receipts.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Medicine Search & Picker */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicine by name or generic..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="mt-3 max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
              {searching ? (
                <div className="flex justify-center py-8 text-[#0F766E]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : searchResults.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#475569]">
                  No active in-stock medicines found.
                </p>
              ) : (
                searchResults.map((med) => {
                  const totalQty = med.batches.reduce((s, b) => s + b.current_stock_qty, 0);
                  const firstBatch = med.batches[0];
                  return (
                    <div
                      key={med.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">{med.name}</p>
                        <p className="text-xs text-[#475569]">
                          Stock: <span className="font-semibold text-[#0F766E]">{totalQty}</span>{' '}
                          {med.unit_type} &bull; MRP &#8377;{firstBatch?.mrp}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addMedicineToCart(med)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 hover:bg-[#0F766E] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Active Bill Cart & Checkout */}
        <div className="space-y-4 lg:col-span-7">
          <form
            onSubmit={handleCreateBill}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-bold text-[#0F172A]">Current Bill</h2>

            {/* Customer Details */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name (optional)"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
              />
              <input
                type="tel"
                maxLength={10}
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-Digit Mobile (required for Udhaar)"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            {/* Cart Table */}
            <div className="mt-4 overflow-x-auto">
              {cart.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] py-10 text-center text-sm text-[#475569]">
                  Select medicines from the left panel to start billing.
                </div>
              ) : (
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-[#475569]">
                      <th className="py-2 pr-2">Medicine &amp; Batch</th>
                      <th className="py-2 px-2">Qty</th>
                      <th className="py-2 px-2">Rate</th>
                      <th className="py-2 px-2">Total</th>
                      <th className="py-2 pl-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cart.map((item, idx) => (
                      <tr key={`${item.batchId}-${idx}`}>
                        <td className="py-2.5 pr-2">
                          <p className="font-semibold text-[#0F172A]">{item.medicineName}</p>
                          <select
                            value={item.batchId}
                            onChange={(e) => handleBatchChange(idx, e.target.value)}
                            className="mt-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-[11px] text-[#475569]"
                          >
                            {item.availableBatches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.batch_no} (Exp: {b.expiry_date}, Qty: {b.current_stock_qty})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min={1}
                            max={item.maxStock}
                            value={item.qty}
                            onChange={(e) => handleQtyChange(idx, e.target.value)}
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-center text-sm"
                          />
                        </td>
                        <td className="py-2.5 px-2 font-medium">
                          &#8377;{item.sellingRate.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 font-bold text-[#0F766E]">
                          &#8377;{(item.sellingRate * item.qty).toFixed(2)}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => removeCartItem(idx)}
                            className="rounded-lg p-1 text-[#DC2626] hover:bg-red-50"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Totals & Payment */}
            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI (GPay / PhonePe)</option>
                    <option value="Card">Card</option>
                    <option value="Credit">Credit (Udhaar)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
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
                    <label className="block text-xs font-semibold text-[#475569]">Paid (&#8377;)</label>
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
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl bg-[#F8FAFC] p-4">
                <div className="space-y-1 text-xs text-[#475569]">
                  <div className="flex justify-between">
                    <span>Taxable Subtotal</span>
                    <span>&#8377;{totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (Incl.)</span>
                    <span>&#8377;{totals.gst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span>-&#8377;{totals.discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#0F172A]">
                    <span>Grand Total</span>
                    <span className="text-[#0F766E]">&#8377;{totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0D9488] disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />}
                  <span>Complete Bill &amp; Print</span>
                </button>
              </div>
            </div>
          </form>

          {/* Recent Bills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0F172A]">Recent Sales Invoices</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 uppercase text-[#475569]">
                    <th className="py-2 pr-2">Bill No</th>
                    <th className="py-2 px-2">Customer</th>
                    <th className="py-2 px-2">Mode</th>
                    <th className="py-2 px-2">Total</th>
                    <th className="py-2 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentInvoices.slice(0, 8).map((inv) => (
                    <tr key={inv.id}>
                      <td className="py-2 pr-2 font-semibold text-[#0F766E]">{inv.bill_no}</td>
                      <td className="py-2 px-2">{inv.customer_name}</td>
                      <td className="py-2 px-2">{inv.payment_mode}</td>
                      <td className="py-2 px-2 font-bold">&#8377;{Number(inv.grand_total).toFixed(2)}</td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => viewInvoice(inv.id)}
                          className="font-semibold text-[#0F766E] hover:underline"
                        >
                          Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Print & WhatsApp Share Modal */}
      {receiptModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setReceiptModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">{STORE_CONFIG.businessName}</h3>
                <p className="text-xs text-[#475569]">{STORE_CONFIG.address.full}</p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 space-y-1 text-xs text-[#475569]">
              <p>
                <span className="font-semibold text-[#0F172A]">Bill No:</span>{' '}
                {receiptModal.invoice.bill_no}
              </p>
              <p>
                <span className="font-semibold text-[#0F172A]">Customer:</span>{' '}
                {receiptModal.invoice.customer_name}{' '}
                {receiptModal.invoice.customer_mobile ? `(${receiptModal.invoice.customer_mobile})` : ''}
              </p>
              <p>
                <span className="font-semibold text-[#0F172A]">Payment:</span>{' '}
                {receiptModal.invoice.payment_mode}
              </p>
            </div>

            <table className="mt-4 w-full border-t border-b border-slate-200 py-2 text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[#475569]">
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5 text-center">Qty</th>
                  <th className="py-1.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receiptModal.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-1.5">
                      <p className="font-medium text-[#0F172A]">{it.medicine_name}</p>
                      <p className="text-[10px] text-[#475569]">Batch: {it.batch_no}</p>
                    </td>
                    <td className="py-1.5 text-center">{it.qty}</td>
                    <td className="py-1.5 text-right font-semibold">
                      &#8377;{Number(it.line_total).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between text-[#475569]">
                <span>GST (Incl.)</span>
                <span>&#8377;{Number(receiptModal.invoice.gst_total).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F172A]">
                <span>Grand Total</span>
                <span className="text-[#0F766E]">
                  &#8377;{Number(receiptModal.invoice.grand_total).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => shareReceiptOnWhatsApp(receiptModal)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9488]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Bill</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
