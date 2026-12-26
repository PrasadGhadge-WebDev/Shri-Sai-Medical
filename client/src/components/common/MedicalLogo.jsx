import React from 'react';
import { Plus } from 'lucide-react';
import { STORE_CONFIG } from '../../data/storeData';

/**
 * Brand logo with Medical Plus icon (deep teal + subtle emergency red accent).
 */
export default function MedicalLogo({ variant = 'light' }) {
  const isDarkBg = variant === 'dark';

  return (
    <a
      href="#home"
      className="inline-flex items-center gap-3 group focus:outline-none"
      aria-label={`${STORE_CONFIG.businessName} Home`}
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
        <Plus className="h-6 w-6 stroke-[2.75]" />
        <span
          className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#DC2626]"
          aria-hidden="true"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`text-lg font-bold tracking-tight ${
            isDarkBg ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          {STORE_CONFIG.businessName}
        </span>
        <span
          className={`text-[11px] font-medium ${
            isDarkBg ? 'text-teal-200' : 'text-[#0F766E]'
          }`}
        >
          Kasba, Baramati
        </span>
      </span>
    </a>
  );
}
