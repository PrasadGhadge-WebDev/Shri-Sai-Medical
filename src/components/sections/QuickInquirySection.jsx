import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Send,
  FileText,
  Camera,
  Upload,
  X,
  Info,
} from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import MedicineCombobox from '../common/MedicineCombobox';
import { STORE_CONFIG } from '../../data/storeData';
import {
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  validateInquiryForm,
} from '../../utils/whatsapp';

export default function QuickInquirySection() {
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    selectedMedicines: [],
    extraNote: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [prescriptionPhoto, setPrescriptionPhoto] = useState(null);
  const fileInputRef = useRef(null);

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

    if (prescriptionPhoto?.previewUrl) {
      URL.revokeObjectURL(prescriptionPhoto.previewUrl);
    }

    setPrescriptionPhoto({
      fileName: file.name,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleRemovePhoto = () => {
    if (prescriptionPhoto?.previewUrl) {
      URL.revokeObjectURL(prescriptionPhoto.previewUrl);
    }
    setPrescriptionPhoto(null);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateInquiryForm(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);

    const message = formatInquiryWhatsAppMessage(formData);
    const whatsappUrl = buildWhatsAppUrl(message);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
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
        {/* Quick Prescription Upload / Share Callout */}
        <div className="mb-6 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-amber-50/40 p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#0F172A] sm:text-lg">
                Have a Doctor&apos;s Prescription?
              </h3>
              <p className="mt-0.5 text-sm text-[#475569]">
                Skip typing &mdash; preview your prescription photo here and share it on
                WhatsApp for quick checking and pickup.
              </p>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <input
                  ref={fileInputRef}
                  id="prescription-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
                <label
                  htmlFor="prescription-photo-input"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#0F766E] shadow-sm transition-colors hover:bg-teal-50 focus-within:ring-2 focus-within:ring-[#0D9488] sm:w-auto sm:whitespace-nowrap"
                >
                  <Upload className="h-4 w-4 shrink-0" />
                  <span>Choose Prescription Photo</span>
                </label>

                <a
                  href={prescriptionPhotoWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0D9488] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2 sm:w-auto sm:whitespace-nowrap sm:px-5"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>Send Prescription Photo on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Client-Side Thumbnail Preview */}
          {prescriptionPhoto && (
            <div className="mt-4 border-t border-teal-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-white p-3 shadow-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={prescriptionPhoto.previewUrl}
                    alt="Selected prescription preview"
                    className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                      Selected Prescription Photo
                    </p>
                    <p className="truncate text-sm font-medium text-[#0F172A]">
                      {prescriptionPhoto.fileName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
              <p className="mt-2.5 flex items-start gap-2 text-xs text-[#475569]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                <span>
                  WhatsApp links cannot auto-attach images. After clicking &lsquo;Send on
                  WhatsApp&rsquo;, please attach this photo directly in the WhatsApp chat.
                </span>
              </p>
            </div>
          )}
        </div>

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

            {submitted && (
              <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-[#0F766E]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  WhatsApp opened with your inquiry for {STORE_CONFIG.businessName}. If it
                  did not open automatically, please allow pop-ups and try again.
                </span>
              </div>
            )}

            <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
              <p className="text-xs text-[#475569]">
                Note: Prescription medicines require a valid doctor&apos;s prescription at
                pickup or on WhatsApp.
              </p>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0D9488] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:ring-offset-2 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Inquiry on WhatsApp</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
