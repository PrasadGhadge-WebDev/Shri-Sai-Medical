import React from 'react';
import { Plus, Flame } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import SafeImage from '../common/SafeImage';
import { TRENDING_ESSENTIALS } from '../../data/storeData';

export default function TrendingEssentialsSection({ onQuickAdd }) {
  return (
    <section id="trending" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Trending Near You"
            title="Popular Daily Essentials"
            subtitle="Fast-moving vitamins, hydration, and everyday relief items stocked fresh at Shri Sai Medical. Tap to add directly to your inquiry."
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-[#D97706] ring-1 ring-inset ring-amber-200">
            <Flame className="h-3.5 w-3.5" />
            <span>In Stock in Kasba, Baramati</span>
          </span>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {TRENDING_ESSENTIALS.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-md"
            >
              <div className="relative h-36 w-full overflow-hidden bg-slate-100 sm:h-40">
                <SafeImage
                  src={item.image}
                  alt={item.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F766E] shadow-sm backdrop-blur-sm">
                  {item.category.split(' ')[0]}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                <h3 className="text-sm font-bold text-[#0F172A] sm:text-base">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#475569]">{item.subtitle}</p>
                <p className="mt-1 text-[11px] font-medium text-[#0D9488]">{item.packSize}</p>

                <button
                  type="button"
                  onClick={() => onQuickAdd(item)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-50 px-3 py-2 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 transition-colors hover:bg-[#0F766E] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Quick Add to Inquiry</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
