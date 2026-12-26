import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { FEATURED_BRANDS } from '../../data/storeData';

export default function FeaturedBrandsStrip() {
  return (
    <section aria-label="Featured pharmacy brands" className="border-y border-slate-100 bg-[#F8FAFC] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" />
            <span>Trusted Brands Stocked at Shri Sai Medical</span>
          </div>
          <p className="text-xs text-[#475569]">100% Authentic Distributor-Sourced Products</p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
          {FEATURED_BRANDS.map((brand) => (
            <div
              key={brand}
              className="flex items-center justify-center rounded-xl border border-slate-200/80 bg-white px-3 py-3 text-center text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:border-teal-200 hover:text-[#0F766E] sm:text-sm"
            >
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
