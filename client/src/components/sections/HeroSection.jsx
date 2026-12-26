import React, { useState, useEffect } from 'react';
import { MessageCircle, ArrowRight, CheckCircle2, Clock, MapPin } from 'lucide-react';
import SafeImage from '../common/SafeImage';
import { HERO_DATA, STORE_CONFIG } from '../../data/storeData';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { getStoreOpenStatus } from '../../utils/storeHours';

export default function HeroSection() {
  const [storeStatus, setStoreStatus] = useState(() =>
    getStoreOpenStatus(STORE_CONFIG.timings)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setStoreStatus(getStoreOpenStatus(STORE_CONFIG.timings));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const prescriptionWhatsAppHref = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.businessName}, I would like to send my prescription / medicine list for an order.`
  );

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-white to-teal-50/30 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16"
    >
      {/* Subtle decorative medical background accents */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-50/80 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-amber-50/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Content */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200">
              <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>Open Daily &bull; {STORE_CONFIG.timings.hours}</span>
            </div>

            {/* Live Open / Closed Status Badge */}
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                storeStatus.isOpen
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-red-50 text-[#DC2626] ring-red-200'
              }`}
              aria-live="polite"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  storeStatus.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-[#DC2626]'
                }`}
                aria-hidden="true"
              />
              <span>{storeStatus.label}</span>
            </div>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl lg:leading-[1.15]">
            Genuine Medicines &amp; Healthcare in Baramati
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
            {HERO_DATA.subheadline}
          </p>

          {/* Dual CTAs */}
          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <a
              href={prescriptionWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/10 transition-all hover:bg-[#0D9488] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2 sm:text-base"
            >
              <MessageCircle className="h-5 w-5" />
              <span>{HERO_DATA.primaryCta}</span>
            </a>

            <a
              href="#categories"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-all hover:border-teal-300 hover:bg-teal-50/40 hover:text-[#0F766E] sm:text-base"
            >
              <span>{HERO_DATA.secondaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          {/* Quick Trust Badges */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 pt-6">
            {HERO_DATA.trustBadges.map((badge) => (
              <div
                key={badge}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
                <span>{badge}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Hero Image */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-200/60">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
              <SafeImage
                src={HERO_DATA.heroImage}
                alt={HERO_DATA.heroImageAlt}
                className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
            </div>

            {/* Floating Hours Card */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-[#0F766E]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#475569]">Store Timings</p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {STORE_CONFIG.timings.display}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                  storeStatus.isOpen
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                    : 'bg-red-50 text-[#DC2626] ring-red-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    storeStatus.isOpen ? 'bg-emerald-500' : 'bg-[#DC2626]'
                  }`}
                />
                {storeStatus.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
