import React from 'react';
import { ShieldCheck, ClipboardCheck, Stethoscope, MessageCircle } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { SERVICES_DATA } from '../../data/storeData';

const ICON_MAP = {
  ShieldCheck,
  ClipboardCheck,
  Stethoscope,
  MessageCircle,
};

export default function ServicesSection() {
  return (
    <section id="services" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Services"
          title="Reliable Pharmacy Care, Built Around Your Convenience"
          subtitle="We combine authentic medicines with friendly pharmacist support so every visit or WhatsApp order is quick, accurate, and stress-free."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES_DATA.map((service) => {
            const Icon = ICON_MAP[service.iconName] || ShieldCheck;

            return (
              <div
                key={service.id}
                className="group rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:shadow-md"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200 transition-colors group-hover:bg-[#0F766E] group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#0F172A]">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
