import React, { useEffect } from 'react';
import { Lock, X, ShieldCheck } from 'lucide-react';
import { STORE_CONFIG } from '../../data/storeData';

/**
 * Phase 2 preview modal for the Staff Login link in the footer.
 */
export default function StaffLoginModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-portal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h3
              id="staff-portal-modal-title"
              className="text-lg font-bold text-[#0F172A]"
            >
              Staff Login
            </h3>
            <p className="text-xs font-medium text-[#0F766E]">
              {STORE_CONFIG.businessName}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-teal-100 bg-[#F8FAFC] p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488]" />
            <p className="text-sm leading-relaxed text-[#0F172A]">
              Management Portal (Purchase, Stock, Expiry &amp; Billing System) &mdash;{' '}
              <span className="font-semibold text-[#0F766E]">
                Coming Soon in Phase 2.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
