import { STORE_CONFIG } from '../data/storeData';

/**
 * Builds a WhatsApp click-to-chat URL using the centralized store contact number.
 * @param {string} message - Plain text message to prefill in WhatsApp.
 * @returns {string} Formatted wa.me URL.
 */
export function buildWhatsAppUrl(message) {
  const { countryCode, phoneDigits } = STORE_CONFIG.contact;
  const fullNumber = `${countryCode}${phoneDigits}`.replace(/\D/g, '');
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a tel: link from the centralized store contact number.
 * @returns {string}
 */
export function buildTelUrl() {
  const { countryCode, phoneDigits } = STORE_CONFIG.contact;
  return `tel:+${countryCode}${phoneDigits}`;
}

/**
 * Validates the Quick Medicine Inquiry form fields.
 * - Full Name: required, letters/spaces/dots/apostrophes/hyphens only (no digits allowed).
 * - Mobile Number: required, strictly 10 numeric digits.
 * - Selected Medicines: required, at least one medicine selected or custom-added.
 *
 * @param {{ fullName: string, mobile: string, selectedMedicines: Array }} values
 * @returns {{ isValid: boolean, errors: { fullName?: string, mobile?: string, medicines?: string } }}
 */
export function validateInquiryForm(values, prescriptionAttached = false) {
  const errors = {};
  const trimmedName = values.fullName.trim();
  const trimmedMobile = values.mobile.trim();
  const medicines = Array.isArray(values.selectedMedicines)
    ? values.selectedMedicines
    : [];

  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (/\d/.test(trimmedName)) {
    errors.fullName = 'Full name cannot contain numbers.';
  } else if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
    errors.fullName = 'Please enter a valid name using letters only.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  if (!trimmedMobile) {
    errors.mobile = 'Please enter your 10-digit mobile number.';
  } else if (!/^\d{10}$/.test(trimmedMobile)) {
    errors.mobile = 'Please enter a valid 10-digit numeric mobile number.';
  }

  if (medicines.length === 0 && !prescriptionAttached) {
    errors.medicines = 'Please select at least one medicine or attach a prescription photo.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formats a clean English WhatsApp inquiry message from validated form inputs.
 */
export function formatInquiryWhatsAppMessage({
  fullName,
  mobile,
  selectedMedicines = [],
  extraNote = '',
}) {
  const medicineLines = selectedMedicines.map(
    (item, index) =>
      `${index + 1}. ${item.name} (${item.isCustom ? 'Custom' : item.category})`
  );

  const lines = [
    `Hello ${STORE_CONFIG.businessName},`,
    '',
    'I would like to inquire about / order the following:',
    `*Customer Name:* ${fullName.trim()}`,
    `*Mobile Number:* ${mobile.trim()}`,
    '',
    '*Medicines / Items:*',
    ...(medicineLines.length > 0 ? medicineLines : ['Prescription photo attached']),
  ];

  if (extraNote.trim()) {
    lines.push('', `*Additional Note:* ${extraNote.trim()}`);
  }

  lines.push('', 'Please let me know the availability and pickup details. Thank you!');

  return lines.join('\n');
}
