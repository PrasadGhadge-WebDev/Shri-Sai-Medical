import React from 'react';
import { Star, Quote, MapPin } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { CUSTOMER_REVIEWS } from '../../data/storeData';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Customer Trust"
          title="Trusted by Kasba, Baramati"
          subtitle="Hear from neighborhood families who rely on Shri Sai Medical for genuine medicines and prompt, friendly counter service."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CUSTOMER_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-1 text-[#D97706]"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-[#D97706] text-[#D97706]"
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-teal-200" aria-hidden="true" />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-[#0F172A]">{review.name}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
                  <MapPin className="h-3 w-3" />
                  <span>{review.location}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
