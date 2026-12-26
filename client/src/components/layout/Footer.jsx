import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, MessageCircle, ShieldAlert, Mail, Lock } from 'lucide-react';
import MedicalLogo from '../common/MedicalLogo';
import { NAV_LINKS, STORE_CONFIG, PAYMENT_PARTNERS } from '../../data/storeData';
import { buildTelUrl, buildWhatsAppUrl } from '../../utils/whatsapp';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.businessName}, I have a question regarding medicines.`
  );

  return (
    <footer className="bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <MedicalLogo variant="dark" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {STORE_CONFIG.tagline}. Serving families in Kasba and across Baramati with
              100% genuine allopathic medicines, healthcare products, and prompt counter service.
            </p>
            <div className="mt-5 inline-flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-amber-300">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>{STORE_CONFIG.disclaimer}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-teal-400"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#inquiry"
                  className="text-slate-400 transition-colors hover:text-teal-400"
                >
                  Quick Medicine Inquiry
                </a>
              </li>
            </ul>
          </div>

          {/* Store Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>{STORE_CONFIG.address.full}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{STORE_CONFIG.timings.display}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <a
                  href={buildTelUrl()}
                  className="transition-colors hover:text-white"
                >
                  {STORE_CONFIG.contact.displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <a
                  href={`mailto:${STORE_CONFIG.contact.email}`}
                  className="break-all transition-colors hover:text-white"
                >
                  {STORE_CONFIG.contact.email}
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D9488]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Partners Row */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Accepted Payments at Counter:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_PARTNERS.map((partner) => (
              <span
                key={partner}
                className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-200"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {currentYear} {STORE_CONFIG.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>
              {STORE_CONFIG.address.landmark}, {STORE_CONFIG.address.city}
            </span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-teal-500/60 hover:text-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <Lock className="h-3 w-3" />
              <span>Staff Login</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
