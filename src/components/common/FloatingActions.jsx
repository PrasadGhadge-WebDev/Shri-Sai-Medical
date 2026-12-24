import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../../data/storeData';
import { buildTelUrl, buildWhatsAppUrl } from '../../utils/whatsapp';

/**
 * Fixed bottom-right quick-action buttons for WhatsApp and Call Now.
 */
export default function FloatingActions() {
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.businessName}, I would like to inquire about medicines.`
  );

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:right-6"
      aria-label="Quick contact actions"
    >
      {/* Call Now Button */}
      <a
        href={buildTelUrl()}
        aria-label={`Call ${STORE_CONFIG.businessName} at ${STORE_CONFIG.contact.displayPhone}`}
        title={`Call Now: ${STORE_CONFIG.contact.displayPhone}`}
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E] text-white shadow-lg shadow-teal-900/25 transition-all duration-200 hover:scale-105 hover:bg-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2 sm:h-13 sm:w-13"
      >
        <Phone className="h-5 w-5" />
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 sm:block">
          Call Now
        </span>
      </a>

      {/* WhatsApp Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${STORE_CONFIG.businessName} on WhatsApp`}
        title="Order on WhatsApp"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-lg shadow-green-900/25 transition-all duration-200 hover:scale-105 hover:bg-[#15803D] focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 sm:h-13 sm:w-13"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 sm:block">
          WhatsApp Us
        </span>
      </a>
    </div>
  );
}
