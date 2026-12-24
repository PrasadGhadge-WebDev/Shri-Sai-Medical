import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import SafeImage from '../common/SafeImage';
import { ABOUT_DATA, STORE_CONFIG } from '../../data/storeData';

export default function AboutSection() {
  return (
    <section id="about" className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Storefront Image */}
        <div className="lg:col-span-6">
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-2 shadow-lg shadow-slate-200/50">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
              <SafeImage
                src={ABOUT_DATA.image}
                alt={ABOUT_DATA.imageAlt}
                className="h-full w-full transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="mt-2 flex items-center justify-between rounded-2xl bg-teal-50/70 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
                <span className="text-sm font-semibold text-[#0F172A]">
                  {STORE_CONFIG.businessName}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#0F766E]">
                Kasba, Baramati
              </span>
            </div>
          </div>
        </div>

        {/* About Copy */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#0F766E] ring-1 ring-inset ring-teal-200">
            {ABOUT_DATA.eyebrow}
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl">
            {ABOUT_DATA.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
            {ABOUT_DATA.description}
          </p>

          <ul className="mt-6 space-y-3.5">
            {ABOUT_DATA.highlights.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488]" />
                <span className="text-sm font-medium leading-relaxed text-[#0F172A] sm:text-base">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
