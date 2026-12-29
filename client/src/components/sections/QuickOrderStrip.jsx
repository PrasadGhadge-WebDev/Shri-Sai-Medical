import React from 'react';
import { MessageCircle, Phone, ArrowRight } from 'lucide-react';
import { QUICK_ORDER_ACTIONS } from '../../data/storeData';
import { buildTelUrl } from '../../utils/whatsapp';

const ICON_MAP = {
  MessageCircle,
  Phone,
};

export default function QuickOrderStrip() {
  return (
    <section aria-label="Quick order options" className="bg-white pb-10 pt-8 sm:pb-12 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {QUICK_ORDER_ACTIONS.map((action) => {
            const Icon = ICON_MAP[action.iconName] || MessageCircle;
            const href = action.actionType === 'tel' ? buildTelUrl() : action.target;

            return (
              <a
                key={action.id}
                href={href}
                className="group flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-teal-100 bg-gradient-to-r from-[#F8FAFC] to-teal-50/40 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md sm:p-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <h2 className="min-w-0 text-sm font-bold text-[#0F172A] sm:text-base">
                        {action.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0F766E]">
                        {action.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#475569] sm:text-sm">
                      {action.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#0F766E] transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
