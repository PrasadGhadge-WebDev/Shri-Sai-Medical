import React from 'react';
import { BookOpen, Clock } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { HEALTH_TIPS } from '../../data/storeData';

export default function HealthTipsSection() {
  return (
    <section id="health-tips" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Wellness Library"
          title="Practical Health Tips for Baramati Families"
          subtitle="Simple, pharmacist-reviewed guidance on hydration, seasonal care, and staying consistent with monthly prescriptions."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HEALTH_TIPS.map((tip) => (
            <article
              key={tip.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200">
                    <BookOpen className="h-3 w-3" />
                    <span>{tip.tag}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                    <Clock className="h-3 w-3" />
                    <span>{tip.readTime}</span>
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#0F172A]">{tip.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {tip.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
