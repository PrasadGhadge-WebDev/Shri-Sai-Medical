import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingActions from '../components/common/FloatingActions';
import HeroSection from '../components/sections/HeroSection';
import CategoriesSection from '../components/sections/CategoriesSection';
import ServicesSection from '../components/sections/ServicesSection';
import AboutSection from '../components/sections/AboutSection';
import QuickInquirySection from '../components/sections/QuickInquirySection';
import ReviewsSection from '../components/sections/ReviewsSection';
import FaqSection from '../components/sections/FaqSection';
import LocationContactSection from '../components/sections/LocationContactSection';

/**
 * Public Customer Storefront (Phase 1).
 * Future Phase 2 modules (Admin, Billing, Stock/Expiry Management) can be
 * mounted alongside this page via routing without altering customer sections.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <ServicesSection />
        <AboutSection />
        <QuickInquirySection />
        <ReviewsSection />
        <FaqSection />
        <LocationContactSection />
      </main>
      <Footer />
      <FloatingActions />
    </div>
  );
}
