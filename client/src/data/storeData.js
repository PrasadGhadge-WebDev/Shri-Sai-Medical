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
 * 1. Quick Order Action Strip (right below Hero).
 */
export const QUICK_ORDER_ACTIONS = [
  {
    id: 'quick-whatsapp',
    title: 'Order on WhatsApp',
    subtitle: 'Send medicine list & pick up fast',
    actionType: 'scroll',
    target: '#inquiry',
    iconName: 'MessageCircle',
    badge: 'Fastest',
  },
  {
    id: 'quick-prescription',
    title: 'Upload Prescription',
    subtitle: 'Preview & share doctor Rx photo',
    actionType: 'scroll',
    target: '#prescription-card',
    iconName: 'FileText',
    badge: 'Easy Rx',
  },
  {
    id: 'quick-call',
    title: 'Order on Call',
    subtitle: `Speak with pharmacist: ${STORE_CONFIG.contact.displayPhone}`,
    actionType: 'tel',
    iconName: 'Phone',
    badge: 'Direct',
  },
];

/**
 * 2. Trending Near You — 8 Popular Daily Essentials with "Quick Add to Inquiry".
 */
export const TRENDING_ESSENTIALS = [
  {
    id: 'trend-shelcal',
    name: 'Shelcal 500mg',
    subtitle: 'Calcium & Vitamin D3',
    packSize: '15 Tablets Strip',
    category: 'Prescription & OTC Medicines',
    image: '/images/cat-medicines.jpg',
    imageAlt: 'Shelcal 500mg Calcium and Vitamin D3 tablets',
  },
  {
    id: 'trend-zincovit',
    name: 'Zincovit Tablets',
    subtitle: 'Multivitamin & Zinc',
    packSize: '15 Tablets Strip',
    category: 'Energy & Rehydration',
    image: '/images/cat-medicines.jpg',
    imageAlt: 'Zincovit multivitamin tablets',
  },
  {
    id: 'trend-evion',
    name: 'Evion 400mg',
    subtitle: 'Vitamin E Capsules',
    packSize: '10 Capsules Strip',
    category: 'Personal & Skin Care',
    image: '/images/cat-personalcare.jpg',
    imageAlt: 'Evion 400mg Vitamin E capsules',
  },
  {
    id: 'trend-supradyn',
    name: 'Supradyn Daily',
    subtitle: 'Daily Multivitamin',
    packSize: '15 Tablets Strip',
    category: 'Energy & Rehydration',
    image: '/images/cat-hydration.jpg',
    imageAlt: 'Supradyn Daily Multivitamin tablets',
  },
  {
    id: 'trend-gasofast',
    name: 'Gas-O-Fast (Jeera / Lemon)',
    subtitle: 'Fast Acidity Relief',
    packSize: 'Single Sachet / Pack',
    category: 'Digestion & Acidity Care',
    image: '/images/cat-digestion.jpg',
    imageAlt: 'Gas-O-Fast acidity relief sachets',
  },
  {
    id: 'trend-enerzal',
    name: 'Enerzal Powder / Bottle',
    subtitle: 'Instant Electrolyte Energy',
    packSize: 'Sachet / 500ml',
    category: 'Energy & Rehydration',
    image: '/images/cat-hydration.jpg',
    imageAlt: 'Enerzal instant energy hydration drink',
  },
  {
    id: 'trend-electral',
    name: 'Electral ORS Powder',
    subtitle: 'WHO Formula Rehydration',
    packSize: '21.8g Sachet',
    category: 'Energy & Rehydration',
    image: '/images/cat-hydration.jpg',
    imageAlt: 'Electral ORS oral rehydration powder',
  },
  {
    id: 'trend-revital',
    name: 'Revital H Capsules',
    subtitle: 'Daily Energy & Immunity',
    packSize: '10 / 30 Capsules',
    category: 'Energy & Rehydration',
    image: '/images/cat-firstaid.jpg',
    imageAlt: 'Revital H daily energy capsules',
  },
];

/**
 * 3. Generic Medicines / Savings Highlight Banner.
 */
export const GENERIC_SAVINGS_BANNER = {
  badge: 'Monthly Medicine Savings',
  headline: 'Looking for Quality Generic Alternatives?',
  subtext:
    'Save on your regular monthly medicines with genuine, doctor-approved generic substitutes. Ask our pharmacist at Kasba, Baramati.',
  ctaLabel: 'Ask on WhatsApp',
  whatsappMessage:
    'Hello Shri Sai Medical, I would like to ask about quality generic alternatives for my regular medicines.',
};

/**
 * 4. Featured Brands Strip.
 */
export const FEATURED_BRANDS = [
  'Himalaya',
  'Dettol',
  'Cipla',
  'Sun Pharma',
  'Revital',
  'Supradyn',
  'Zincovit',
  'Dr. Morepen',
  'Accu-Chek',
  'Gas-O-Fast',
  'Enerzal',
  'Electral',
];

/**
 * 5. Health Tips / Mini Wellness Library (3 Cards).
 */
export const HEALTH_TIPS = [
  {
    id: 'tip-immunity',
    tag: 'Seasonal Care',
    readTime: '2 min read',
    title: 'Monsoon & Seasonal Immunity Basics',
    summary:
      'Keep fever, sore throat, and viral infections at bay with clean hydration, timely Vitamin C & Zinc support, and keeping basic OTC fever relief handy at home.',
  },
  {
    id: 'tip-hydration',
    tag: 'Hydration Guide',
    readTime: '2 min read',
    title: 'Staying Hydrated: When to Use ORS vs Energy Drinks',
    summary:
      'Use WHO-formula Electral ORS during dehydration, stomach upset, or heat exhaustion to restore essential salts. Choose electrolyte drinks like Enerzal for active fatigue recovery.',
  },
  {
    id: 'tip-refills',
    tag: 'Chronic Care',
    readTime: '2 min read',
    title: 'Managing Monthly Refills for BP & Diabetes',
    summary:
      'Never miss a daily dose—share your regular prescription on WhatsApp 2 days before your strip runs out so we keep your exact monthly refill packed for quick pickup.',
  },
];

/**
 * 6. Accepted Payment Partners (Footer).
 */
export const PAYMENT_PARTNERS = ['Google Pay', 'PhonePe', 'Paytm', 'UPI', 'Cash'];
