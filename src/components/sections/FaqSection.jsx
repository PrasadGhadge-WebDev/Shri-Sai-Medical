import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { FAQ_ITEMS } from '../../data/storeData';

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Common Questions"
          title="Frequently Asked Questions"
          subtitle="Quick answers about payments, WhatsApp pre-orders, prescriptions, and finding our pharmacy in Baramati."
        />

        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-sm">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="px-5 py-4 sm:px-6 sm:py-5">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`${item.id}-panel`}
                  className="flex w-full items-center justify-between gap-4 text-left focus:outline-none"
                >
                  <span className="text-sm font-semibold text-[#0F172A] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#0F766E] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`${item.id}-panel`}
                    className="mt-3 pr-8 text-sm leading-relaxed text-[#475569]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
