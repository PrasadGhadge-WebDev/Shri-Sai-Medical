import React from 'react';
import { MapPin, Clock, Phone, MessageCircle, Navigation, Mail } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { STORE_CONFIG } from '../../data/storeData';
import { buildTelUrl, buildWhatsAppUrl } from '../../utils/whatsapp';

export default function LocationContactSection() {
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.businessName}, I need directions / assistance with a medicine order.`
  );

  return (
    <section id="contact" className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Location & Contact"
          title="Visit Shri Sai Medical in Kasba, Baramati"
          subtitle="Easy to find right near Hero Showroom in Kasba. Drop by the counter or reach us on Phone & WhatsApp."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Contact Details Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                    Store Address
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569] sm:text-base">
                    {STORE_CONFIG.address.line1}
                    <br />
                    {STORE_CONFIG.address.line2}
                  </p>
                </div>
              </div>

              {/* Timings */}
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-inset ring-amber-200">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                    Opening Hours
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A] sm:text-base">
                    {STORE_CONFIG.timings.display}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#0D9488]">
                    {STORE_CONFIG.timings.openStatusNote}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                    Phone &amp; WhatsApp
                  </h3>
                  <a
                    href={buildTelUrl()}
                    className="mt-1 inline-block text-base font-semibold text-[#0F766E] hover:underline"
                  >
                    {STORE_CONFIG.contact.displayPhone}
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                    Email
                  </h3>
                  <a
                    href={`mailto:${STORE_CONFIG.contact.email}`}
                    className="mt-1 inline-block break-all text-sm font-semibold text-[#0F766E] hover:underline sm:text-base"
                  >
                    {STORE_CONFIG.contact.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row lg:flex-col xl:flex-row">
              <a
                href={STORE_CONFIG.maps.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0D9488]"
              >
                <Navigation className="h-4 w-4" />
                <span>Get Directions</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-3 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-teal-100/80"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Store</span>
              </a>
            </div>
          </div>

          {/* Interactive Google Maps Iframe */}
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-2 shadow-sm lg:col-span-7">
            <div className="h-[340px] w-full overflow-hidden rounded-2xl bg-slate-100 sm:h-[400px] lg:h-full lg:min-h-[380px]">
              <iframe
                title="Shri Sai Medical Location - Kasba, Baramati"
                src={STORE_CONFIG.maps.embedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
