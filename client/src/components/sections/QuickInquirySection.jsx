import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Send,
  Camera,
  Upload,
  X,
  Info,
  Eye,
} from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import MedicineCombobox from '../common/MedicineCombobox';
import api from '../../services/api';
import { STORE_CONFIG } from '../../data/storeData';
import {
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  validateInquiryForm,
} from '../../utils/whatsapp';

export default function QuickInquirySection({ quickAddedItem }) {
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    selectedMedicines: [],
    extraNote: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [whatsappHref, setWhatsappHref] = useState('');
  const [prescriptionPhoto, setPrescriptionPhoto] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!quickAddedItem?.name) return;
    setFormData((prev) => {
      const exists = prev.selectedMedicines.some(
        (m) => m.name.toLowerCase() === quickAddedItem.name.toLowerCase()
      );
      if (exists) return prev;
      return {
        ...prev,
        selectedMedicines: [
          ...prev.selectedMedicines,
          {
            id: `trend-${quickAddedItem.id}-${Date.now()}`,
            name: quickAddedItem.name,
            category: quickAddedItem.category || 'Daily Essential',
            isCustom: Boolean(quickAddedItem.isCustom),
          },
        ],
      };
    });
    setErrors((prev) => ({ ...prev, medicines: undefined }));
    setSubmitted(false);
  }, [quickAddedItem]);

  useEffect(() => {
    return () => {
      if (prescriptionPhoto?.previewUrl) {
        URL.revokeObjectURL(prescriptionPhoto.previewUrl);
      }
    };
  }, [prescriptionPhoto]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      e.target.value = '';
      setSubmitError('Choose a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      e.target.value = '';
      setSubmitError('Prescription images must be 5 MB or smaller.');
      return;
    }

    if (prescriptionPhoto?.previewUrl) {
      URL.revokeObjectURL(prescriptionPhoto.previewUrl);
    }

    setPrescriptionPhoto({
      file,
      fileName: file.name,
      previewUrl: URL.createObjectURL(file),
    });
    setErrors((prev) => ({ ...prev, medicines: undefined }));
    setSubmitError('');
    setSubmitted(false);
  };

  const handleRemovePhoto = () => {
    if (prescriptionPhoto?.previewUrl) {
      URL.revokeObjectURL(prescriptionPhoto.previewUrl);
    }
    setPrescriptionPhoto(null);
    setSubmitError('');
    setSubmitted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, fullName: value }));
    if (errors.fullName) {
      setErrors((prev) => ({ ...prev, fullName: undefined }));
    }
    setSubmitted(false);
  };

  const handleMobileChange = (e) => {
    // Allow only numeric digits, capped at 10
    const numericOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, mobile: numericOnly }));
    if (errors.mobile) {
      setErrors((prev) => ({ ...prev, mobile: undefined }));
    }
    setSubmitted(false);
  };

  const handleMedicinesChange = (nextMedicines) => {
    setFormData((prev) => ({ ...prev, selectedMedicines: nextMedicines }));
    if (errors.medicines && nextMedicines.length > 0) {
      setErrors((prev) => ({ ...prev, medicines: undefined }));
    }
    setSubmitted(false);
  };

  const handleExtraNoteChange = (e) => {
    setFormData((prev) => ({ ...prev, extraNote: e.target.value }));
    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateInquiryForm(formData, Boolean(prescriptionPhoto));

    if (!validation.isValid) {
      setErrors(validation.errors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitError('');
    setWhatsappHref('');
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('customerName', formData.fullName.trim());
      payload.append('mobile', formData.mobile.trim());
      payload.append('selectedMedicines', JSON.stringify(formData.selectedMedicines));
      payload.append('note', formData.extraNote.trim());
      if (prescriptionPhoto?.file) {
        payload.append('prescriptionPhoto', prescriptionPhoto.file);
      }
      await api.post('/public/inquiries', payload);
      const message = formatInquiryWhatsAppMessage(formData);
      const nextWhatsappHref = buildWhatsAppUrl(message);
      setWhatsappHref(nextWhatsappHref);
      setSubmitted(true);
      window.open(nextWhatsappHref, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || 'We could not save your inquiry. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildPrescriptionWhatsAppMessage = () => {
    const lines = [
      `Hello ${STORE_CONFIG.businessName}, I want to share a prescription photo for medicine availability.`,
    ];
    if (formData.fullName.trim()) {
      lines.push(`*Customer Name:* ${formData.fullName.trim()}`);
    }
    if (formData.mobile.trim()) {
      lines.push(`*Mobile Number:* ${formData.mobile.trim()}`);
    }
    return lines.join('\n');
  };

  const prescriptionPhotoWhatsAppHref = buildWhatsAppUrl(
    buildPrescriptionWhatsAppMessage()
  );

  return (
    <section id="inquiry" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-teal-100 bg-gradient-to-br from-[#F8FAFC] to-teal-50/40 p-6 shadow-sm sm:p-10">
          <SectionHeading
            eyebrow="WhatsApp Pre-Order"
            title="Quick Medicine Inquiry"
            subtitle="Search and select medicines by category or add a custom item. Send your formatted inquiry directly to our WhatsApp counter."
          />

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  Full Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleNameChange}
                  placeholder="e.g., Rahul Deshmukh"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#0F172A] placeholder-slate-400 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                    errors.fullName
                      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#0F766E] focus:ring-teal-100'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#DC2626]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* 10-Digit Mobile Number */}
              <div>
                <label
                  htmlFor="mobile"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  10-Digit Mobile Number <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-medium text-[#475569]">
                    +91
                  </span>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={handleMobileChange}
                    placeholder="9766875355"
                    autoComplete="tel-national"
                    aria-invalid={Boolean(errors.mobile)}
                    className={`w-full rounded-xl border bg-white py-3 pl-12 pr-4 text-sm text-[#0F172A] placeholder-slate-400 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.mobile
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#0F766E] focus:ring-teal-100'
                    }`}
                  />
                </div>
                {errors.mobile && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#DC2626]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.mobile}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Category-Wise Searchable Medicine Combobox */}
            <div>
              <label
                htmlFor="medicine-search"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                Medicine Name / Inquiry Note <span className="text-[#DC2626]">*</span>
              </label>
              <p className="mt-0.5 text-xs text-[#475569]">
                Select one or more items from the categories below, or type any name to add it
                as a custom medicine.
              </p>
              <div className="mt-2">
                <MedicineCombobox
                  selectedItems={formData.selectedMedicines}
                  onChange={handleMedicinesChange}
                  hasError={Boolean(errors.medicines)}
                />
              </div>
              {errors.medicines && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#DC2626]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.medicines}</span>
                </p>
              )}
            </div>

            {/* Optional Extra Note / Quantity */}
            <div>
              <label
                htmlFor="extraNote"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                Quantity / Additional Note{' '}
                <span className="text-xs font-normal text-[#475569]">(Optional)</span>
              </label>
              <input
                id="extraNote"
                name="extraNote"
                type="text"
                value={formData.extraNote}
                onChange={handleExtraNoteChange}
                placeholder="e.g., 2 strips of Dolo 650, pickup by 7 PM"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 shadow-sm transition-colors focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Integrated Prescription Photo Upload */}
            <div
              id="prescription-card"
              className="scroll-mt-24 rounded-2xl border border-teal-200/80 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <label
                    htmlFor="prescription-photo-input"
                    className="block text-sm font-semibold text-[#0F172A]"
                  >
                    Doctor&apos;s Prescription Photo{' '}
                    <span className="text-xs font-normal text-[#475569]">(Optional)</span>
                  </label>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Upload a clear photo to preview and attach in WhatsApp or submit with your inquiry.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    ref={fileInputRef}
                    id="prescription-photo-input"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                  <label
                    htmlFor="prescription-photo-input"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50/60 px-4 py-2 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-teal-100 sm:whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>Choose Prescription Photo</span>
                  </label>
                  <a
                    href={prescriptionPhotoWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-teal-300 hover:text-[#0F766E] sm:whitespace-nowrap"
                  >
                    <Camera className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                    <span>Send Photo on WhatsApp</span>
                  </a>
                </div>
              </div>

              {prescriptionPhoto && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-100 bg-[#F8FAFC] p-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={prescriptionPhoto.previewUrl}
                        alt="Selected prescription preview"
                        className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                          Selected Prescription Photo
                        </p>
                        <p className="truncate text-xs font-medium text-[#0F172A]">
                          {prescriptionPhoto.fileName}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewModalOpen(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-[#475569]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                    <span>
                      WhatsApp links cannot auto-attach images. After clicking &lsquo;Send on
                      WhatsApp&rsquo;, please attach this photo directly in the WhatsApp chat.
                    </span>
                  </p>
                </div>
              )}
            </div>

            {submitError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-[#DC2626]">
                {submitError}
              </div>
            )}

            {submitted && (
              <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-[#0F766E]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Your inquiry was saved. Continue to WhatsApp if it did not open.</span>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 underline underline-offset-2"
                  >
                    Open WhatsApp
                  </a>
                )}
              </div>
            )}

            <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
              <p className="text-xs text-[#475569]">
                Note: Prescription medicines require a valid doctor&apos;s prescription at
                pickup or on WhatsApp.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0D9488] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{isSubmitting ? 'Saving Inquiry...' : 'Send Inquiry on WhatsApp'}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Full-Size Prescription Photo Preview Modal */}
      {previewModalOpen && prescriptionPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Prescription photo preview"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            className="relative max-w-2xl rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-4 px-1">
              <p className="truncate text-xs font-semibold text-[#0F766E]">
                {prescriptionPhoto.fileName}
              </p>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={prescriptionPhoto.previewUrl}
              alt="Full-size prescription preview"
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
