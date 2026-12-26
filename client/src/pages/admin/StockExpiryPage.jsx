import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus, Trash2, Edit2, SlidersHorizontal, Loader2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/common/ConfirmModal';

const BATCH_TABS = [
  { key: 'all', label: 'All Stock' },
  { key: 'low', label: 'Low Stock' },
  { key: 'expiring_30', label: 'Expiring 30d' },
  { key: 'expiring_60', label: 'Expiring 60d' },
  { key: 'expiring_90', label: 'Expiring 90d' },
  { key: 'expired', label: 'Expired' },
];

export default function StockExpiryPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [section, setSection] = useState('batches'); // batches | medicines | categories
  const [batchFilter, setBatchFilter] = useState(searchParams.get('filter') || 'all');
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const [batches, setBatches] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [adjustModal, setAdjustModal] = useState(null);
  const [adjQty, setAdjQty] = useState('');
  const [adjReason, setAdjReason] = useState('');

  const [medModal, setMedModal] = useState(null);
  const [catName, setCatName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bRes, mRes, cRes] = await Promise.all([
        api.get('/stock/batches', { params: { filter: batchFilter, q: query, categoryId } }),
        api.get('/stock/medicines', { params: { q: query, categoryId } }),
        api.get('/stock/categories'),
      ]);
      setBatches(bRes.data);
      setMedicines(mRes.data);
      setCategories(cRes.data);
    } catch {
      showToast('Failed to load stock data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchData, 200);
    return () => clearTimeout(t);
  }, [batchFilter, query, categoryId]);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/stock/batches/${adjustModal.id}/adjust`, {
        adjustmentQty: Number(adjQty),
        reason: adjReason,
      });
      showToast('Stock adjusted!');
      setAdjustModal(null);
      setAdjQty('');
      setAdjReason('');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Adjustment failed.', 'error');
    }
  };

  const handleSaveMedicine = async (e) => {
    e.preventDefault();
    try {
      if (medModal.id) {
        await api.put(`/stock/medicines/${medModal.id}`, medModal);
        showToast('Medicine updated!');
      } else {
        await api.post('/stock/medicines', medModal);
        showToast('Medicine added!');
      }
      setMedModal(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save medicine.', 'error');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/stock/categories', { name: catName.trim() });
      setCatName('');
      showToast('Category added!');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add category.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.type === 'medicine') {
        await api.delete(`/stock/medicines/${confirmDelete.id}`);
        showToast('Medicine removed.');
      } else if (confirmDelete.type === 'category') {
        await api.delete(`/stock/categories/${confirmDelete.id}`);
        showToast('Category deleted.');
      }
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
      setConfirmDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Inventory, Stock &amp; Expiry Tracker</h1>
          <p className="text-sm text-[#475569]">
            Monitor batch-wise expiry alerts, adjust stock with audit reasons, and manage medicines.
          </p>
        </div>

        <div className="flex gap-2">
          {['batches', 'medicines', 'categories'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSection(tab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                section === tab
                  ? 'bg-[#0F766E] text-white'
                  : 'border border-slate-200 bg-white text-[#475569] hover:text-[#0F766E]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Bar */}
      {section !== 'categories' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine or batch..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {section === 'medicines' && (
            <button
              type="button"
              onClick={() =>
                setMedModal({
                  name: '',
                  genericName: '',
                  categoryId: categories[0]?.id || '',
                  manufacturer: '',
                  unitType: 'Strip',
                  gstPercent: 12,
                  minStockAlert: 10,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D9488]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Medicine</span>
            </button>
          )}
        </div>
      )}

      {/* Batch & Expiry View */}
      {section === 'batches' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
            {BATCH_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setBatchFilter(t.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  batchFilter === t.key
                    ? 'bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200'
                    : 'bg-slate-50 text-[#475569] hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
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
                    <th className="py-2 pr-3">Medicine</th>
                    <th className="py-2 px-3">Batch</th>
                    <th className="py-2 px-3">Expiry</th>
                    <th className="py-2 px-3">MRP / Rate</th>
                    <th className="py-2 px-3">Stock</th>
                    <th className="py-2 pl-3 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batches.map((b) => {
                    const isExpired = b.days_left < 0;
                    const isUrgent = !isExpired && b.days_left <= 30;
                    return (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-[#0F172A]">{b.medicine_name}</p>
                          <p className="text-xs text-[#475569]">{b.category_name}</p>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs">{b.batch_no}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isExpired
                                ? 'bg-red-50 text-[#DC2626]'
                                : isUrgent
                                  ? 'bg-amber-50 text-[#D97706]'
                                  : 'bg-teal-50 text-[#0F766E]'
                            }`}
                          >
                            {b.expiry_date} ({isExpired ? 'Expired' : `${b.days_left}d`})
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-xs">
                          &#8377;{b.mrp} / &#8377;{b.selling_rate}
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          {b.current_stock_qty} {b.unit_type}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => setAdjustModal(b)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0F172A] hover:border-teal-300 hover:text-[#0F766E]"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Adjust</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Medicines Master View */}
      {section === 'medicines' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 px-3">Category</th>
                <th className="py-2 px-3">Unit / GST</th>
                <th className="py-2 px-3">Active Stock</th>
                <th className="py-2 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#0F172A]">{m.name}</p>
                    <p className="text-xs text-[#475569]">{m.generic_name || m.manufacturer}</p>
                  </td>
                  <td className="py-2.5 px-3 text-xs">{m.category_name}</td>
                  <td className="py-2.5 px-3 text-xs">
                    {m.unit_type} &bull; {m.gst_percent}%
                  </td>
                  <td className="py-2.5 px-3 font-bold text-[#0F766E]">
                    {m.total_active_stock}
                  </td>
                  <td className="py-2.5 pl-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMedModal({
                          id: m.id,
                          name: m.name,
                          genericName: m.generic_name || '',
                          categoryId: m.category_id,
                          manufacturer: m.manufacturer || '',
                          unitType: m.unit_type,
                          gstPercent: m.gst_percent,
                          minStockAlert: m.min_stock_alert,
                          isActive: m.is_active,
                        })
                      }
                      className="rounded-lg p-1.5 text-[#0F766E] hover:bg-teal-50"
                      aria-label="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ type: 'medicine', id: m.id, name: m.name })
                      }
                      className="rounded-lg p-1.5 text-[#DC2626] hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories View */}
      {section === 'categories' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
            >
              Add Category
            </button>
          </form>

          <ul className="divide-y divide-slate-100">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-medium text-[#0F172A]">{c.name}</span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete({ type: 'category', id: c.id, name: c.name })}
                  className="rounded-lg p-1.5 text-[#DC2626] hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                Adjust Stock: {adjustModal.medicine_name} ({adjustModal.batch_no})
              </h3>
              <button type="button" onClick={() => setAdjustModal(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Current Stock: <strong>{adjustModal.current_stock_qty}</strong>. Use negative (e.g.
              -2) to deduct or positive (e.g. +5) to add.
            </p>
            <input
              type="number"
              required
              value={adjQty}
              onChange={(e) => setAdjQty(e.target.value)}
              placeholder="Adjustment Qty (e.g. -2 or 5)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              placeholder="Reason (e.g. Damaged strip / Expired disposal / Count fix)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white"
            >
              Save Adjustment
            </button>
          </form>
        </div>
      )}

      {/* Medicine Add/Edit Modal */}
      {medModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSaveMedicine}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {medModal.id ? 'Edit Medicine' : 'Add Medicine'}
              </h3>
              <button type="button" onClick={() => setMedModal(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Medicine Name *"
              value={medModal.name}
              onChange={(e) => setMedModal((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Generic / Composition"
              value={medModal.genericName}
              onChange={(e) => setMedModal((p) => ({ ...p, genericName: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <select
              value={medModal.categoryId}
              onChange={(e) => setMedModal((p) => ({ ...p, categoryId: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={medModal.unitType}
                onChange={(e) => setMedModal((p) => ({ ...p, unitType: e.target.value }))}
                className="rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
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
                value={medModal.gstPercent}
                onChange={(e) => setMedModal((p) => ({ ...p, gstPercent: e.target.value }))}
                placeholder="GST %"
                className="rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                value={medModal.minStockAlert}
                onChange={(e) => setMedModal((p) => ({ ...p, minStockAlert: e.target.value }))}
                placeholder="Min Alert"
                className="rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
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

      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        title="Confirm Delete"
        message={`Are you sure you want to delete "${confirmDelete?.name}"?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
