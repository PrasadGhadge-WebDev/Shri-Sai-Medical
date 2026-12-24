import React from 'react';
import { MessageCircle } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import SafeImage from '../common/SafeImage';
import { PRODUCT_CATEGORIES, STORE_CONFIG } from '../../data/storeData';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export default function CategoriesSection() {
  return (
    <section id="categories" className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Product Categories"
          title="Everything Your Family Needs for Everyday Health"
          subtitle="From prescription refills and fast acidity relief to rehydration, first aid, skincare, and baby care—stocked fresh at Shri Sai Medical."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_CATEGORIES.map((category) => {
            const categoryInquiryHref = buildWhatsAppUrl(
              `Hello ${STORE_CONFIG.businessName}, I would like to inquire about products in "${category.title}".`
            );

            return (
              <article
                key={category.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg"
              >
                {/* Category Image */}
                <div className="relative h-48 w-full overflow-hidden rounded-t-xl bg-slate-100">
                  <SafeImage
                    src={category.image}
                    alt={category.imageAlt}
                    className="h-48 w-full rounded-t-xl object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0F766E] shadow-sm backdrop-blur-sm">
                    {category.badge}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#0F766E] transition-colors">
                    {category.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                    {category.description}
                  </p>

                  {/* Product Highlights */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {category.highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#475569]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  {/* Quick WhatsApp Inquiry Link */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <a
                      href={categoryInquiryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] transition-colors hover:text-[#0D9488]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Inquire on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
