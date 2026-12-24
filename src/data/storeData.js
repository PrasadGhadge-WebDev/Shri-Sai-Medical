/**
 * Centralized Store Configuration for Shri Sai Medical.
 * Update contact numbers, timings, or catalog items here.
 * Structured to support future Phase 2 integration (inventory, billing, expiry tracking).
 */
export const STORE_CONFIG = {
  businessName: 'Shri Sai Medical',
  tagline: 'Your Trusted Neighborhood Pharmacy in Baramati',
  address: {
    line1: 'Shop 2, Kasba, near Hero Showroom',
    line2: 'Kasaba, Baramati, Maharashtra 413102',
    full: 'Shop 2, Kasba, near Hero Showroom, Kasaba, Baramati, Maharashtra 413102',
    landmark: 'Near Hero Showroom, Kasba',
    city: 'Baramati',
    state: 'Maharashtra',
    pincode: '413102',
  },
  timings: {
    days: 'Mon – Sun',
    hours: '8:00 AM – 10:30 PM',
    display: 'Mon–Sun: 8:00 AM – 10:30 PM',
    openStatusNote: 'Open All 7 Days',
    openHour: 8,
    openMinute: 0,
    closeHour: 22,
    closeMinute: 30,
  },
  contact: {
    // Update this single 10-digit number to change all Call & WhatsApp links site-wide
    phoneDigits: '9766875355',
    countryCode: '91',
    displayPhone: '+91 97668 75355',
    email: 'prasadghadge2212@gmail.com',
  },
  maps: {
    embedUrl:
      'https://maps.google.com/maps?q=Hero+Showroom+Kasba+Baramati+Maharashtra+413102&t=&z=16&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Shop+2+Kasba+near+Hero+Showroom+Baramati+Maharashtra+413102',
  },
  disclaimer: 'Medicines are dispensed strictly as per valid prescriptions where required.',
};

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Categories', href: '#categories' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Inquiry', href: '#inquiry' },
  { label: 'Location & Contact', href: '#contact' },
];

export const HERO_DATA = {
  badge: 'Serving Kasba, Baramati',
  headline: 'Your Trusted Neighborhood Pharmacy in Baramati',
  subheadline:
    'Genuine medicines, daily healthcare essentials, and friendly pharmacist guidance right near Hero Showroom, Kasba.',
  primaryCta: 'Send Prescription on WhatsApp',
  secondaryCta: 'Explore Categories',
  heroImage: '/images/hero-pharmacy.jpg',
  heroImageAlt: 'Shri Sai Medical modern pharmacy counter in Baramati',
  trustBadges: [
    '100% Genuine Medicines',
    'Quick Service',
    'Kasba, Baramati',
  ],
};

export const PRODUCT_CATEGORIES = [
  {
    id: 'prescription-otc',
    title: 'Prescription & OTC Medicines',
    description:
      'Authentic allopathic prescription drugs, fever & pain relief, chronic care refills, and everyday over-the-counter essentials.',
    highlights: ['Chronic Care Refills', 'Fever & Cold Relief', '100% Genuine Stock'],
    image: '/images/cat-medicines.jpg',
    imageAlt: 'Prescription and OTC medicine tablets and capsules',
    badge: 'Rx & OTC',
  },
  {
    id: 'digestion-acidity',
    title: 'Digestion & Acidity Care',
    description:
      'Fast-acting relief for acidity, heartburn, and indigestion including Gas-O-Fast sachets, antacid syrups, and digestive enzymes.',
    highlights: ['Gas-O-Fast Sachets', 'Antacid Liquids', 'Gut Health'],
    image: '/images/cat-digestion.jpg',
    imageAlt: 'Digestion and acidity relief sachets and antacid bottle',
    badge: 'Fast Relief',
  },
  {
    id: 'energy-hydration',
    title: 'Energy & Rehydration',
    description:
      'WHO-formula ORS and instant electrolyte energy boosters like Enerzal and Electral to restore hydration and beat fatigue.',
    highlights: ['Enerzal', 'Electral ORS', 'Glucose & Electrolytes'],
    image: '/images/cat-hydration.jpg',
    imageAlt: 'Energy and oral rehydration ORS sachets and drink',
    badge: 'Hydration',
  },
  {
    id: 'first-aid-surgical',
    title: 'First Aid & Surgical Supplies',
    description:
      'Sterile dressings, crepe bandages, antiseptic liquids, digital thermometers, BP monitors, and home-care surgical items.',
    highlights: ['Bandages & Gauze', 'Thermometers', 'Antiseptic Care'],
    image: '/images/cat-firstaid.jpg',
    imageAlt: 'First aid kit, bandages, gauze, and thermometer',
    badge: 'Surgical',
  },
  {
    id: 'personal-skin-care',
    title: 'Personal & Skin Care',
    description:
      'Dermatologist-recommended cleansers, moisturizers, sunscreens, medicated soaps, and daily hygiene essentials.',
    highlights: ['Medicated Skincare', 'Sunscreens', 'Daily Hygiene'],
    image: '/images/cat-personalcare.jpg',
    imageAlt: 'Pharmacy personal care and dermatologist skincare products',
    badge: 'Skin Care',
  },
  {
    id: 'baby-care-nutrition',
    title: 'Baby Care & Nutrition',
    description:
      'Gentle baby lotions, rash creams, infant formula, pediatric drops, and trusted nutrition supplements for growing kids.',
    highlights: ['Baby Lotions & Wash', 'Infant Nutrition', 'Gentle Care'],
    image: '/images/cat-babycare.jpg',
    imageAlt: 'Baby care lotion, powder, and infant feeding essentials',
    badge: 'Baby Care',
  },
];

export const SERVICES_DATA = [
  {
    id: 'genuine-medicines',
    title: 'Genuine Allopathic & OTC Medicines',
    description:
      'Every medicine is sourced from authorized distributors with proper batch verification and temperature-controlled storage.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'prescription-refills',
    title: 'Fast Prescription Refills',
    description:
      'Quickly refill ongoing monthly prescriptions for diabetes, blood pressure, cardiac, and thyroid care without long waits.',
    iconName: 'ClipboardCheck',
  },
  {
    id: 'dosage-guidance',
    title: 'Free Basic Guidance on Dosage & Storage',
    description:
      'Friendly pharmacist support to help you understand medicine timings, meal instructions, and safe home storage.',
    iconName: 'Stethoscope',
  },
  {
    id: 'whatsapp-preorder',
    title: 'Easy WhatsApp Pre-Order & Quick Pickup',
    description:
      'Send your prescription photo or medicine list on WhatsApp before leaving home and pick up your packed order at the counter.',
    iconName: 'MessageCircle',
  },
];

export const ABOUT_DATA = {
  eyebrow: 'About Shri Sai Medical',
  title: 'Dedicated to Honest Healthcare in Kasba, Baramati',
  description:
    'Located conveniently near Hero Showroom in Kasba, Shri Sai Medical is committed to serving families across Baramati with authentic medicines, transparent pricing, and attentive pharmacist care.',
  highlights: [
    'Verified stock with strict expiry monitoring and proper cold-chain storage',
    'Conveniently situated at Shop 2, Kasba, near Hero Showroom, Baramati',
    'Open all 7 days from 8:00 AM to 10:30 PM for your urgent and daily needs',
    'Easy WhatsApp prescription sharing for fast counter pickup',
  ],
  image: '/images/about-storefront.jpg',
  imageAlt: 'Clean and organized pharmacy shelves at Shri Sai Medical Baramati',
};

/**
 * Category-wise fast-moving daily-use (running) items for the Quick Inquiry searchable dropdown.
 */
export const MEDICINE_CATALOG = [
  {
    categoryId: 'prescription-otc',
    categoryTitle: 'Prescription & OTC Medicines (Fever, Cold, Pain, Allergy)',
    items: [
      'Dolo 650 (Paracetamol)',
      'Crocin Advance',
      'Combiflam',
      'Saridon',
      'Cetirizine 10mg',
      'Allegra 120mg',
      'Vicks Vaporub',
      'Otrivin Nasal Spray',
      'Honitus Cough Syrup',
      'Strepsils Lozenges',
    ],
  },
  {
    categoryId: 'digestion-acidity',
    categoryTitle: 'Digestion & Acidity Care',
    items: [
      'Gas-O-Fast (Jeera / Lemon)',
      'ENO Fruit Salt (Regular / Lemon)',
      'Digene Tablets / Syrup',
      'Gelusil Antacid Syrup',
      'Pudin Hara Pearls',
      'Pan-D / Pantoprazole 40mg',
      'Hajmola Regular / Imli',
    ],
  },
  {
    categoryId: 'energy-hydration',
    categoryTitle: 'Energy & Rehydration',
    items: [
      'Enerzal Powder / Bottle (Orange / Lemon)',
      'Electral ORS Powder',
      'Glucon-D (Regular / Tangy Orange)',
      'Revital H Capsules',
      'Zincovit Tablets / Syrup',
      'Becosules Capsules',
    ],
  },
  {
    categoryId: 'first-aid-surgical',
    categoryTitle: 'First Aid & Surgical Supplies',
    items: [
      'Band-Aid Washproof Strips',
      'Dettol Antiseptic Liquid',
      'Savlon Antiseptic Liquid',
      'Betadine Ointment',
      'Volini Spray / Gel',
      'Moov Pain Relief Cream',
      'Soframycin Skin Cream',
      'Cotton Roll & Bandage',
      'Digital Thermometer',
      'Crepe Bandage',
    ],
  },
  {
    categoryId: 'personal-skin-care',
    categoryTitle: 'Personal & Skin Care',
    items: [
      'Dettol Handwash / Sanitizer',
      'Burnol Cream',
      'Boroline / BoroPlus',
      'Candid Powder / Cream',
      'Nivea Soft Cream',
      'Sunscreen Lotion (SPF 50)',
      'Vaseline Lip Balm',
    ],
  },
  {
    categoryId: 'baby-care-nutrition',
    categoryTitle: 'Baby Care & Nutrition',
    items: [
      'Baby Wipes',
      'Diaper Rash Cream',
      "Gripe Water (Woodward's)",
      'Baby Lotion & Baby Powder',
      'Baby Diapers (Small / Medium / Large)',
      'Lactogen / Cerelac (Regular)',
    ],
  },
];

/**
 * Placeholder customer reviews for "Trusted by Kasba, Baramati" section.
 * Replace with real Google Reviews when ready.
 */
export const CUSTOMER_REVIEWS = [
  {
    id: 'review-1',
    name: 'Snehal Kulkarni',
    location: 'Kasba, Baramati',
    rating: 5,
    comment:
      'Always get 100% genuine medicines here. The pharmacist is very polite and clearly explains dosage timings.',
  },
  {
    id: 'review-2',
    name: 'Amol Pawar',
    location: 'Near Hero Showroom, Baramati',
    rating: 5,
    comment:
      'Super convenient location right near Hero Showroom. I sent my father’s prescription on WhatsApp and picked it up in 5 minutes without waiting.',
  },
  {
    id: 'review-3',
    name: 'Dr. Priya Jagtap',
    location: 'Baramati',
    rating: 5,
    comment:
      'Clean, well-organized pharmacy with proper storage and fresh stock. Great for daily healthcare essentials, ORS, and first-aid items.',
  },
];

/**
 * Frequently Asked Questions for the FAQ Accordion section.
 */
export const FAQ_ITEMS = [
  {
    id: 'faq-upi',
    question: 'Do you accept UPI (Google Pay, PhonePe, Paytm)?',
    answer:
      'Yes, we accept all major UPI apps including Google Pay, PhonePe, and Paytm, as well as cash payments at the counter.',
  },
  {
    id: 'faq-whatsapp',
    question: 'Can I pre-order medicines on WhatsApp and pick them up?',
    answer:
      'Yes! You can send your prescription photo or medicine list via WhatsApp or our Quick Medicine Inquiry form. We will confirm availability and keep your order packed for fast counter pickup.',
  },
  {
    id: 'faq-prescription',
    question: 'Do I need a doctor’s prescription for all medicines?',
    answer:
      'Prescription (Schedule H/H1) medicines are dispensed strictly against a valid doctor’s prescription. Everyday over-the-counter (OTC) items like antacids, ORS, bandages, and personal care products can be purchased directly.',
  },
  {
    id: 'faq-location',
    question: 'Where exactly is Shri Sai Medical located in Baramati?',
    answer:
      'We are located at Shop 2, Kasba, near Hero Showroom, Kasaba, Baramati, Maharashtra 413102. You can also click "Get Directions" in our Location & Contact section for Google Maps navigation.',
  },
  {
    id: 'faq-out-of-stock',
    question: 'What if a medicine is currently out of stock?',
    answer:
      'If a specific brand or strength is temporarily unavailable, please message us on WhatsApp—we can arrange it promptly from our authorized distributors and notify you as soon as it arrives.',
  },
];
