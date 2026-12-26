import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingActions from '../components/common/FloatingActions';
import HeroSection from '../components/sections/HeroSection';
import HeroQuickSearchCard from '../components/sections/HeroQuickSearchCard';
import QuickOrderStrip from '../components/sections/QuickOrderStrip';
import TrendingEssentialsSection from '../components/sections/TrendingEssentialsSection';
import CategoriesSection from '../components/sections/CategoriesSection';
import GenericSavingsBanner from '../components/sections/GenericSavingsBanner';
import ServicesSection from '../components/sections/ServicesSection';
import FeaturedBrandsStrip from '../components/sections/FeaturedBrandsStrip';
import AboutSection from '../components/sections/AboutSection';
import QuickInquirySection from '../components/sections/QuickInquirySection';
import HealthTipsSection from '../components/sections/HealthTipsSection';
import ReviewsSection from '../components/sections/ReviewsSection';
import LocationContactSection from '../components/sections/LocationContactSection';

/**
 * Public Customer Storefront (Phase 1 + PharmEasy-inspired enhancements).
 */
export default function HomePage() {
  const [quickAddedItem, setQuickAddedItem] = useState(null);

  const handleQuickAddToInquiry = (item) => {
    setQuickAddedItem({ ...item, _trigger: Date.now() });
    const inquiryEl = document.getElementById('inquiry');
    if (inquiryEl) {
      inquiryEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HeroQuickSearchCard onSelectMedicine={handleQuickAddToInquiry} />
        <QuickOrderStrip />
        <TrendingEssentialsSection onQuickAdd={handleQuickAddToInquiry} />
        <CategoriesSection />
        <GenericSavingsBanner />
        <ServicesSection />
        <FeaturedBrandsStrip />
        <AboutSection />
        <QuickInquirySection quickAddedItem={quickAddedItem} />
        <HealthTipsSection />
        <ReviewsSection />
        <LocationContactSection />
      </main>
      <Footer />
      <FloatingActions />
    </div>
  );
}
