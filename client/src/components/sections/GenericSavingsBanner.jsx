import React from 'react';
import { MessageCircle, BadgePercent } from 'lucide-react';
import { GENERIC_SAVINGS_BANNER } from '../../data/storeData';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export default function GenericSavingsBanner() {
  const whatsappHref = buildWhatsAppUrl(GENERIC_SAVINGS_BANNER.whatsappMessage);

  return (
    <section aria-label="Generic medicine savings" className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-teal-700 p-6 text-white shadow-lg sm:p-10">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-300/40">
                <BadgePercent className="h-3.5 w-3.5" />
                <span>{GENERIC_SAVINGS_BANNER.badge}</span>
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {GENERIC_SAVINGS_BANNER.headline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-teal-50 sm:text-base">
                {GENERIC_SAVINGS_BANNER.subtext}
              </p>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F766E] shadow-md transition-all hover:bg-amber-50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#0F766E]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{GENERIC_SAVINGS_BANNER.ctaLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
