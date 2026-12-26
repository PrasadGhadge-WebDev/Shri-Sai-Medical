import React, { useState, useEffect } from 'react';
import { MessageCircle, Loader2, Image as ImageIcon, X } from 'lucide-react';
import api, { SERVER_ORIGIN } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  PENDING: 'bg-amber-50 text-[#D97706] ring-amber-200',
  READY: 'bg-teal-50 text-[#0F766E] ring-teal-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-red-50 text-[#DC2626] ring-red-200',
};

export default function InquiriesPage() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [lightboxImage, setLightboxImage] = useState(null);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inquiries', { params: { status: statusFilter } });
      setInquiries(res.data);
    } catch {
      showToast('Failed to load inquiries.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.patch(`/inquiries/${id}/status`, { status: nextStatus });
      showToast(`Inquiry marked as ${nextStatus}.`);
      fetchInquiries();
    } catch {
      showToast('Could not update status.', 'error');
    }
  };

  const openWhatsAppReply = (inq) => {
    const msg = `Hello ${inq.customer_name}, regarding your medicine inquiry at Shri Sai Medical — your items are ${
      inq.status === 'READY' ? 'ready for pickup' : 'being checked'
    }. Please visit Shop 2, Kasba, near Hero Showroom, Baramati.`;
    window.open(
      `https://wa.me/91${inq.mobile}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Online Inquiries &amp; Prescriptions</h1>
          <p className="text-sm text-[#475569]">
            Review customer medicine inquiries and prescription photos submitted from the public website.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="READY">Ready for Pickup</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12 text-[#0F766E]">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : inquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
          No inquiries found for this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {inquiries.map((inq) => {
            let meds = [];
            try {
              meds =
                typeof inq.selected_medicines_json === 'string'
                  ? JSON.parse(inq.selected_medicines_json)
                  : inq.selected_medicines_json || [];
            } catch {
              meds = [];
            }

            const photoUrl = inq.prescription_image_path
              ? `${SERVER_ORIGIN}${inq.prescription_image_path}`
              : null;

            return (
              <div
                key={inq.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">{inq.customer_name}</h3>
                      <p className="text-xs font-medium text-[#0F766E]">{inq.mobile}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        STATUS_BADGE[inq.status] || STATUS_BADGE.PENDING
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>

                  {meds.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {meds.map((m, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-medium text-[#0F766E]"
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {inq.note && (
                    <p className="mt-3 rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                      Note: {inq.note}
                    </p>
                  )}

                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxImage(photoUrl)}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/50 px-3 py-2 text-xs font-semibold text-[#0F766E] hover:bg-teal-100"
                    >
                      <ImageIcon className="h-4 w-4" />
                      <span>View Prescription Photo</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <select
                    value={inq.status}
                    onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="READY">Ready for Pickup</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openWhatsAppReply(inq)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0D9488]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Reply</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-2xl rounded-2xl bg-white p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-slate-700 shadow"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage}
              alt="Customer prescription"
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
