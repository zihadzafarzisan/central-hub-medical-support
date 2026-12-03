import React from 'react';
import {
  Activity,
  AlertCircle,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  Fingerprint,
  Globe2,
  HeartHandshake,
  HeartPulse,
  Mic,
  PhoneCall,
  Pill,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingDown,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SURVEILLANCE_DISTRICTS } from '../data/mockData';
import { PageId } from '../types/healthcare';

interface RoleLauncherItem {
  id: PageId;
  badgeEn: string;
  badgeBn: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  statText: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClasses: string;
  badgeClasses: string;
}

const LandingPage: React.FC = () => {
  const { t, setActivePage, hospitals, pharmacies, ambulances, patients, triageAssessment } =
    useApp();

  const totalIcuAvailable = hospitals.reduce((sum, h) => sum + h.icuAvailable, 0);
  const totalFreeBeds = hospitals.reduce((sum, h) => sum + h.freeSubsidizedBeds, 0);
  const availableAmbulances = ambulances.filter((a) => a.status === 'Available').length;
  const totalInStockMeds = pharmacies.reduce(
    (sum, p) => sum + p.medicines.filter((m) => m.stockStatus !== 'Out of Stock').length,
    0
  );
  const verifiedPharmaciesCount = pharmacies.filter(
    (p) => p.verificationStatus === 'Verified'
  ).length;
  const activeAlertDistricts = SURVEILLANCE_DISTRICTS.filter((d) => d.riskLevel === 'Alert').length;

  const challenges = [
    {
      stat: '73%',
      labelEn: 'Out-of-Pocket Health Burden',
      labelBn: 'ব্যক্তিগত স্বাস্থ্য ব্যয়ের বোঝা',
      detailEn:
        'Among the highest in South Asia (BNHA/WHO), pushing millions of Bangladeshi households toward catastrophic health expenditure.',
      detailBn:
        'দক্ষিণ এশিয়ার অন্যতম সর্বোচ্চ ব্যক্তিগত চিকিৎসা খরচ, যা লক্ষ লক্ষ পরিবারকে আর্থিক বিপর্যয়ের দিকে ঠেলে দেয়।',
      icon: Wallet,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
    },
    {
      stat: '70%+',
      labelEn: 'Dhaka & Urban Specialist Gap',
      labelBn: 'ঢাকা ও শহরাঞ্চলে বিশেষজ্ঞ বৈষম্য',
      detailEn:
        'Specialists and tertiary diagnostics concentrate heavily in Dhaka & major cities while most citizens live in rural and peri-urban districts.',
      detailBn:
        'বেশিরভাগ বিশেষজ্ঞ চিকিৎসক ও উন্নত পরীক্ষাগার ঢাকাকেন্দ্রিক, ফলে জেলা ও গ্রামাঞ্চলের রোগীরা ভোগান্তিতে পড়েন।',
      icon: Stethoscope,
      color: 'text-teal-700 bg-teal-50 border-teal-200',
    },
    {
      stat: '45%+',
      labelEn: 'Rural Smartphone & Digital Gap',
      labelBn: 'গ্রামীণ স্মার্টফোন ও ডিজিটাল ব্যবধান',
      detailEn:
        'Smartphone-only telemedicine apps exclude millions using feature phones, seniors, and low-literacy patients who need human assistance.',
      detailBn:
        'শুধু স্মার্টফোনভিত্তিক অ্যাপ ব্যবহার করতে না পারায় সাধারণ ফোন ব্যবহারকারী ও প্রবীণ রোগীরা ডিজিটাল সেবা থেকে বঞ্চিত হন।',
      icon: Smartphone,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    },
    {
      stat: '0 Live',
      labelEn: 'Fragmented ICU & Pharmacy Visibility',
      labelBn: 'আইসিইউ ও ওষুধের তথ্যের বিচ্ছিন্নতা',
      detailEn:
        'During emergencies, families waste critical golden hours calling hospitals for vacant ICU beds and searching pharmacies for essential drugs.',
      detailBn:
        'জরুরি অবস্থায় ফাঁকা আইসিইউ বেড, অ্যাম্বুলেন্স এবং ওষুধের মজুত খুঁজতে গিয়ে পরিবারগুলো মূল্যবান সময় হারায়।',
      icon: AlertCircle,
      color: 'text-red-700 bg-red-50 border-red-200',
    },
  ];

  const roleLaunchers: RoleLauncherItem[] = [
    {
      id: 'triage',
      badgeEn: 'Feature 1 • 5-Tier Urgency',
      badgeBn: 'ফিচার ১ • ৫-স্তরের ট্রায়াজ',
      titleEn: 'Health Risk Bar: Patient Triage',
      titleBn: 'হেলথ রিস্ক বার: স্মার্ট রোগী ট্রায়াজ',
      descEn:
        'Classify symptoms, duration, comorbidities, and optional vitals into 5 discrete clinical urgency tiers (never an arbitrary risk score) and route safely to care.',
      descBn:
        'লক্ষণ, সময়কাল, পূর্ববর্তী রোগ ও ভাইটালস যাচাই করে ৫টি ক্লিনিক্যাল জরুরিতার স্তরে শ্রেণিবিন্যাস করুন এবং নিরাপদে সঠিক সেবায় সংযুক্ত হোন।',
      statText: triageAssessment
        ? t(
            `Active: ${triageAssessment.labelEn}`,
            `সক্রিয়: ${triageAssessment.labelBn}`
          )
        : t('Category-Only • Safe Uncertainty Mode', 'স্তরভিত্তিক • নিরাপদ অনিশ্চয়তা মোড'),
      icon: HeartPulse,
      accentClasses: 'bg-rose-50 text-rose-700 border-rose-200',
      badgeClasses: 'bg-rose-100/80 text-rose-800',
    },
    {
      id: 'voice',
      badgeEn: 'Feature 2 • 7 Regional Dialects',
      badgeBn: 'ফিচার ২ • ৭টি আঞ্চলিক ভাষা',
      titleEn: 'Regional Voice AI & Visual Guide',
      titleBn: 'আঞ্চলিক ভয়েস এআই ও ছবির নির্দেশনা',
      descEn:
        'Speak in Sylheti, Chittagonian, Rangpuri, Noakhailla, Barishali, Bangla, or English with animated Setu Apa, clickable body pain map, pictorial care cards, and Doctor translation.',
      descBn:
        'সিলেটি, চাটগাঁইয়া, রংপুরী, নোয়াখাইল্লা, বরিশালী বা প্রমিত বাংলায় কথা বলুন — অ্যানিমেটেড সেতু আপা, শরীরের ব্যথার ম্যাপ, ছবির নির্দেশনা ও ডাক্তারের জন্য অনুবাদসহ।',
      statText: t('Voice + Body Map + Pictorial Cards', 'ভয়েস + বডি ম্যাপ + ছবির কার্ড'),
      icon: Mic,
      accentClasses: 'bg-violet-50 text-violet-700 border-violet-200',
      badgeClasses: 'bg-violet-100/80 text-violet-800',
    },
    {
      id: 'guidance',
      badgeEn: 'Feature 3 • 6-Factor Explainable',
      badgeBn: 'ফিচার ৩ • ৬-মাত্রিক ব্যাখ্যাসহ',
      titleEn: 'Preliminary Healthcare Guidance Engine',
      titleBn: 'প্রাথমিক স্বাস্থ্যসেবা গাইডেন্স ইঞ্জিন',
      descEn:
        'Stop wasted random hospital visits — match 12 illustrative health concerns to the right specialty institute or clinic with a clear 6-factor explanation of why each center fits.',
      descBn:
        'ভুল হাসপাতালে গিয়ে সময় ও অর্থ নষ্ট রোধ করুন — ১২টি স্বাস্থ্য সমস্যার জন্য সঠিক হাসপাতাল ও বিভাগ খুঁজুন ৬-মাত্রিক স্বচ্ছ ব্যাখ্যাসহ।',
      statText: t('12 Routing Categories • 18 Institutions', '১২টি রাউটিং বিভাগ • ১৮টি প্রতিষ্ঠান'),
      icon: Building2,
      accentClasses: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      badgeClasses: 'bg-cyan-100/80 text-cyan-900',
    },
    {
      id: 'patient-db',
      badgeEn: 'Feature 4 • NID-Independent ID',
      badgeBn: 'ফিচার ৪ • এনআইডি-স্বাধীন আইডি',
      titleEn: 'Shastho ID & Centralized Patient Database',
      titleBn: 'স্বাস্থ্য আইডি ও কেন্দ্রীয় রোগী ডাটাবেজ',
      descEn:
        'Issue unique randomly generated NID-independent Shastho IDs (self or agent), end repeat registration across providers, enforce strict patient consent (ID alone never unlocks records), block duplicate diagnostic tests, and track referrals.',
      descBn:
        'স্ব-নিবন্ধন বা এজেন্টের মাধ্যমে এনআইডি-স্বাধীন র‍্যান্ডম স্বাস্থ্য আইডি তৈরি করুন, সম্মতি-সুরক্ষিত মেডিকেল রেকর্ড (শুধু আইডি দিয়ে তথ্য খোলা যাবে না), ডুপ্লিকেট টেস্ট প্রতিরোধ ও রেফারেল ট্র্যাক করুন।',
      statText: t(
        `${patients.length} Shastho IDs • Consent-Gated`,
        `${patients.length}টি স্বাস্থ্য আইডি • সম্মতি-সুরক্ষিত`
      ),
      icon: Fingerprint,
      accentClasses: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badgeClasses: 'bg-indigo-100/80 text-indigo-800',
    },
    {
      id: 'agent',
      badgeEn: 'Human-Assisted Access',
      badgeBn: 'এজেন্ট-সহায়িত প্রবেশাধিকার',
      titleEn: 'Community Healthcare Agent Portal',
      titleBn: 'কমিউনিটি হেলথকেয়ার এজেন্ট পোর্টাল',
      descEn:
        'Register non-smartphone patients, issue privacy-first QR Health Passports, and print thermal or Bangla/English SMS referral slips.',
      descBn:
        'স্মার্টফোনবিহীন রোগী নিবন্ধন, গোপনীয়তা-সুরক্ষিত কিউআর স্বাস্থ্য পাসপোর্ট এবং প্রিন্ট বা এসএমএস রেফারেল স্লিপ তৈরি করুন।',
      statText: t(`${patients.length} Patients Assisted`, `${patients.length} জন রোগী নিবন্ধিত`),
      icon: UserCheck,
      accentClasses: 'bg-teal-50 text-teal-700 border-teal-200',
      badgeClasses: 'bg-teal-100/80 text-teal-800',
    },
    {
      id: 'pathway',
      badgeEn: 'Coordination Engine Preview',
      badgeBn: 'সমন্বয় ইঞ্জিন প্রিভিউ',
      titleEn: 'Affordable Care Pathway Coordinator',
      titleBn: 'সাশ্রয়ী চিকিৎসা পথ সমন্বয়কারী',
      descEn:
        'Simulate multi-objective routing across verified doctors, low-cost labs, nearby pharmacies, and Govt/NGO subsidies with BDT savings.',
      descBn:
        'যোগ্য ডাক্তার, সাশ্রয়ী ল্যাব, নিকটস্থ ফার্মেসি এবং সরকারি/এনজিও ভর্তুকি মিলিয়ে সাশ্রয়ী চিকিৎসা পরিকল্পনা দেখুন।',
      statText: t('Up to 65% Est. Savings', '৬৫% পর্যন্ত সম্ভাব্য সাশ্রয়'),
      icon: Compass,
      accentClasses: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badgeClasses: 'bg-emerald-100/80 text-emerald-800',
    },
    {
      id: 'emergency',
      badgeEn: 'Critical Care & 999',
      badgeBn: 'জরুরি চিকিৎসা ও ৯৯৯',
      titleEn: 'Emergency ICU & Ambulance Hub',
      titleBn: 'জরুরি আইসিইউ ও অ্যাম্বুলেন্স হাব',
      descEn:
        'Compare live vacant vs. free/subsidized hospital beds, ICU/CCU/NICU/oxygen counts, categorized ambulances, and 999 quick call.',
      descBn:
        'ফাঁকা বনাম বিনামূল্যে/ভর্তুকিযুক্ত হাসপাতাল বেড, আইসিইউ/অক্সিজেন, অ্যাম্বুলেন্স এবং ৯৯৯ জরুরি সহায়তা দেখুন।',
      statText: t(
        `${totalIcuAvailable} ICU • ${availableAmbulances} Ambulances Ready`,
        `${totalIcuAvailable} আইসিইউ • ${availableAmbulances} অ্যাম্বুলেন্স প্রস্তুত`
      ),
      icon: ShieldAlert,
      accentClasses: 'bg-red-50 text-red-700 border-red-200',
      badgeClasses: 'bg-red-100/80 text-red-800',
    },
    {
      id: 'medicines',
      badgeEn: 'Feature 5 • 9-Point Safety Screen',
      badgeBn: 'ফিচার ৫ • ৯-ধাপ নিরাপদ যাচাই',
      titleEn: 'Nearest Medicine Shop, Safety Screening & Diagnostics',
      titleBn: 'নিকটস্থ ফার্মেসি, নিরাপদ ওষুধ যাচাই ও ডায়াগনস্টিক',
      descEn:
        'Find nearby pharmacies sorted by stock, price, distance & DGDA verification (manual search or prescription upload), run 9-point Medication Safety Screening (Rx, allergies, age, interactions, conditions, pregnancy, generics, expiry & pharmacy verification), and compare lab prices.',
      descBn:
        'মজুত, দাম, দূরত্ব ও ডিজিডিএ যাচাইয়ের ভিত্তিতে নিকটস্থ ফার্মেসি খুঁজুন (সার্চ বা প্রেসক্রিপশন আপলোড), ৯-ধাপের নিরাপদ ওষুধ যাচাই (অ্যালার্জি, বয়স, মিথস্ক্রিয়া, গর্ভাবস্থা, মেয়াদ ও ফার্মেসি যাচাই) করুন এবং ল্যাব টেস্টের মূল্য তুলনা করুন।',
      statText: t(
        `9 Safety Checks • ${verifiedPharmaciesCount}/${pharmacies.length} Verified Shops`,
        `৯টি নিরাপত্তা যাচাই • ${verifiedPharmaciesCount}/${pharmacies.length}টি যাচাইকৃত ফার্মেসি`
      ),
      icon: Pill,
      accentClasses: 'bg-sky-50 text-sky-700 border-sky-200',
      badgeClasses: 'bg-sky-100/80 text-sky-800',
    },
    {
      id: 'provider',
      badgeEn: 'Live Interactive Demo',
      badgeBn: 'লাইভ ইন্টারঅ্যাক্টিভ ডেমো',
      titleEn: 'Provider Live-Update Demo',
      titleBn: 'প্রোভাইডার লাইভ-আপডেট ডেমো',
      descEn:
        'Update hospital ICU/free beds, toggle pharmacy stock, or dispatch an ambulance and watch changes sync immediately across views.',
      descBn:
        'হাসপাতালের আইসিইউ বেড, ফার্মেসির ওষুধ মজুত বা অ্যাম্বুলেন্স স্ট্যাটাস পরিবর্তন করে তাৎক্ষণিক লাইভ সিঙ্ক যাচাই করুন।',
      statText: t('Instant Cross-View Sync', 'তাৎক্ষণিক ক্রস-ভিউ সিঙ্ক'),
      icon: RefreshCw,
      accentClasses: 'bg-amber-50 text-amber-700 border-amber-200',
      badgeClasses: 'bg-amber-100/80 text-amber-800',
    },
    {
      id: 'surveillance',
      badgeEn: 'UN SDG 3.d Early Warning',
      badgeBn: 'এসডিজি ৩.ডি পূর্বাভাস',
      titleEn: 'Public Health Surveillance',
      titleBn: 'জনস্বাস্থ্য রোগ পর্যবেক্ষণ',
      descEn:
        'Explore 100% anonymized district-level syndromic risk heatmaps, Dengue cluster alerts, and weekly trend charts for readiness.',
      descBn:
        'সম্পূর্ণ পরিচয়-গোপন জেলাভিত্তিক রোগের ঝুঁকি ম্যাপ, ডেঙ্গু ক্লাস্টার সতর্কতা এবং সাপ্তাহিক প্রবণতা বিশ্লেষণ করুন।',
      statText: t(
        `${activeAlertDistricts} Districts on Outbreak Alert`,
        `${activeAlertDistricts}টি জেলায় সতর্কতা জারি`
      ),
      icon: Activity,
      accentClasses: 'bg-purple-50 text-purple-700 border-purple-200',
      badgeClasses: 'bg-purple-100/80 text-purple-800',
    },
  ];

  return (
    <div className="space-y-10 pb-6">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-800 text-white shadow-elevated border border-teal-700/60">
        {/* Subtle decorative background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 w-80 h-80 rounded-full bg-teal-300/15 blur-3xl"
        />

        <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Copy & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-semibold text-teal-50 backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                {t(
                  'Bangladesh Community-First Healthcare Coordination',
                  'বাংলাদেশের জনবান্ধব স্বাস্থ্যসেবা সমন্বয় প্ল্যাটফর্ম'
                )}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs font-semibold text-amber-100">
                {t('Round 1 Static UI Prototype', 'রাউন্ড ১ স্ট্যাটিক ইউআই প্রোটোটাইপ')}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.15]">
                {t(
                  "ShasthoSetu — Healthcare Within Everyone's Reach",
                  'স্বাস্থ্যসেতু — সবার নাগালে স্বাস্থ্যসেবা'
                )}
              </h1>
              <p className="text-base sm:text-lg font-semibold text-emerald-200">
                {t(
                  'No smartphone required. No community left behind.',
                  'স্মার্টফোন বাধ্যতামূলক নয়। কোনো জনগোষ্ঠী পিছিয়ে থাকবে না।'
                )}
              </p>
              <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed max-w-2xl">
                {t(
                  'Connecting low-income, rural, and urban families across Bangladesh to affordable doctors, verified diagnostic labs, real-time pharmacy stock, emergency ICU beds, and government/NGO subsidies — powered by a bKash-inspired Community Agent network.',
                  'বাংলাদেশের গ্রাম ও শহরের স্বল্প-আয়ের পরিবারগুলোকে সাশ্রয়ী চিকিৎসক, যাচাইকৃত ল্যাব, ফার্মেসির লাইভ ওষুধ মজুত, জরুরি আইসিইউ বেড এবং সরকারি-এনজিও ভর্তুকির সাথে সংযুক্ত করছে বিকাশ-অনুপ্রাণিত কমিউনিটি এজেন্ট নেটওয়ার্ক।'
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActivePage('triage')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-teal-900 shadow-md hover:bg-teal-50 transition focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-800"
              >
                <HeartPulse className="w-4 h-4 text-rose-600" />
                {t('Health Risk Triage', 'হেলথ রিস্ক ট্রায়াজ')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('voice')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/50 px-4 py-3 text-sm font-bold text-white shadow-sm transition"
              >
                <Mic className="w-4 h-4 text-emerald-200" />
                {t('Regional Voice AI', 'আঞ্চলিক ভয়েস এআই')}
              </button>
              <button
                type="button"
                onClick={() => setActivePage('patient-db')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500/30 hover:bg-indigo-500/45 border border-indigo-300/50 px-4 py-3 text-sm font-bold text-white shadow-sm transition"
              >
                <Fingerprint className="w-4 h-4 text-indigo-200" />
                {t('Shastho ID Registry', 'স্বাস্থ্য আইডি ডাটাবেজ')}
              </button>
              <button
                type="button"
                onClick={() => setActivePage('agent')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700/80 hover:bg-teal-700 border border-teal-400/40 px-4 py-3 text-sm font-bold text-white shadow-sm transition"
              >
                <UserCheck className="w-4 h-4 text-emerald-300" />
                {t('Agent Portal', 'এজেন্ট পোর্টাল')}
              </button>
              <button
                type="button"
                onClick={() => setActivePage('pathway')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700/80 hover:bg-teal-700 border border-teal-400/40 px-4 py-3 text-sm font-bold text-white shadow-sm transition"
              >
                <Compass className="w-4 h-4 text-emerald-300" />
                {t('Care Pathway', 'সাশ্রয়ী পথ')}
              </button>
              <button
                type="button"
                onClick={() => setActivePage('emergency')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition"
              >
                <PhoneCall className="w-4 h-4" />
                {t('Emergency / 999', 'জরুরি / ৯৯৯')}
              </button>
            </div>
          </div>

          {/* Hero Right: Live Simulated Network Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-slate-950/35 backdrop-blur-md border border-white/15 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                    {t('Live Prototype Network State', 'লাইভ প্রোটোটাইপ নেটওয়ার্ক অবস্থা')}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-teal-200/80">
                  {t('7 Districts (Simulated)', '৭ জেলা (সিমুলেটেড)')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-teal-200">
                    <Building2 className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">ICU / Free</span>
                  </div>
                  <div className="mt-2 text-2xl font-black text-white">
                    {totalIcuAvailable}{' '}
                    <span className="text-xs font-semibold text-emerald-300">
                      / {totalFreeBeds} {t('Free', 'ফ্রি')}
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-100/80 mt-0.5">
                    {t(
                      `Across ${hospitals.length} verified hospitals`,
                      `${hospitals.length}টি হাসপাতালে উপলব্ধ`
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-teal-200">
                    <Ambulance className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">Dispatch</span>
                  </div>
                  <div className="mt-2 text-2xl font-black text-white">
                    {availableAmbulances}{' '}
                    <span className="text-xs font-semibold text-emerald-300">
                      / {ambulances.length}
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-100/80 mt-0.5">
                    {t('ICU, ALS, Oxygen & Basic', 'আইসিইউ, এএলএস, অক্সিজেন ও বেসিক')}
                  </div>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-teal-200">
                    <QrCode className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">Shastho ID</span>
                  </div>
                  <div className="mt-2 text-2xl font-black text-white">{patients.length}</div>
                  <div className="text-[11px] text-teal-100/80 mt-0.5">
                    {t('NID-independent patient IDs', 'এনআইডি-স্বাধীন স্বাস্থ্য আইডি')}
                  </div>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-teal-200">
                    <Pill className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">Stock</span>
                  </div>
                  <div className="mt-2 text-2xl font-black text-white">{totalInStockMeds}</div>
                  <div className="text-[11px] text-teal-100/80 mt-0.5">
                    {t(
                      `In-stock lines (${pharmacies.length} pharmacies)`,
                      `মজুত ওষুধ (${pharmacies.length}টি ফার্মেসি)`
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-teal-950/60 border border-teal-400/20 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-teal-100">
                  {t(
                    'Try Provider Sync to watch these counts update live!',
                    'প্রোভাইডার সিঙ্ক ব্যবহার করে লাইভ পরিবর্তন দেখুন!'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setActivePage('provider')}
                  className="shrink-0 font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
                >
                  {t('Test Sync', 'টেস্ট করুন')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: BANGLADESH HEALTHCARE CHALLENGES */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              {t('Why ShasthoSetu Exists', 'কেন স্বাস্থ্যসেতু প্রয়োজন')}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              {t(
                'Four Urgent Healthcare Barriers in Bangladesh',
                'বাংলাদেশের স্বাস্থ্যসেবায় চারটি জরুরি প্রতিবন্ধকতা'
              )}
            </h2>
          </div>
          <span className="badge-simulated self-start sm:self-auto">
            {t('Grounded in BNHA / WHO / DGHS Context', 'বিএনএইচএ / ডব্লিউএইচও / ডিজিএইচএস প্রেক্ষাপট')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {challenges.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.labelEn} className="card-surface p-5 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-black tracking-tight text-slate-900">
                      {item.stat}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {t(item.labelEn, item.labelBn)}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t(item.detailEn, item.detailBn)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE ROLE LAUNCHER HUB */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              {t(
                'Interactive Prototype Modules (11 Focused Views)',
                'ইন্টারঅ্যাক্টিভ প্রোটোটাইপ মডিউল (১১টি সমন্বিত ভিউ)'
              )}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              {t('Explore ShasthoSetu by Role & Workflow', 'ভূমিকা অনুযায়ী স্বাস্থ্যসেতু ঘুরে দেখুন')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {t(
              'Click any module below to test live client-side workflows.',
              'যেকোনো মডিউলে ক্লিক করে লাইভ ক্লায়েন্ট-সাইড ফ্লো পরীক্ষা করুন।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roleLaunchers.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setActivePage(role.id)}
                className="card-surface-hover group p-5 text-left flex flex-col justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${role.accentClasses}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${role.badgeClasses}`}
                    >
                      {t(role.badgeEn, role.badgeBn)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-teal-800 transition-colors">
                      {t(role.titleEn, role.titleBn)}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {t(role.descEn, role.descBn)}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{role.statText}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                    {t('Launch', 'খুলুন')}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: bKash-INSPIRED AGENT NETWORK + INTELLIGENT COORDINATION ENGINE */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pillar 1: bKash-Inspired Community Healthcare Agent Network */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                {t('Pillar 1 • Inclusive Last-Mile Access', 'স্তম্ভ ১ • অন্তর্ভুক্তিমূলক প্রবেশাধিকার')}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {t(
                  'bKash-Inspired Community Agent Network',
                  'বিকাশ-অনুপ্রাণিত কমিউনিটি এজেন্ট নেটওয়ার্ক'
                )}
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {t(
              'Just as mobile financial agents brought banking to every village bazaar in Bangladesh, trained ShasthoSetu Community Agents at local pharmacies and kiosks help non-smartphone patients navigate care without ever practicing medicine.',
              'মোবাইল ব্যাংকিং এজেন্টরা যেমন বাংলাদেশের প্রতিটি বাজারে আর্থিক সেবা পৌঁছে দিয়েছে, তেমনি প্রশিক্ষিত স্বাস্থ্যসেতু এজেন্টরা স্মার্টফোনবিহীন রোগীদের সঠিক সেবায় সংযোগ করে দেন — কোনো রোগ নির্ণয় বা প্রেসক্রিপশন ছাড়াই।'
            )}
          </p>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                {t(
                  'Issues ID-only QR Digital Health Passports — zero sensitive clinical data exposed on the QR.',
                  'শুধুমাত্র রোগীর আইডি-সমৃদ্ধ কিউআর স্বাস্থ্য পাসপোর্ট প্রদান — কোনো সংবেদনশীল তথ্য উন্মুক্ত হয় না।'
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                {t(
                  'Generates thermal printed referral slips & Bangla/English 2G SMS tokens for feature-phone users.',
                  'সাধারণ ফোন ব্যবহারকারীদের জন্য প্রিন্ট রসিদ ও বাংলা/ইংরেজি ২জি এসএমএস টোকেন তৈরি করে।'
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                {t(
                  'Strict non-diagnostic facilitator boundary enforced at every intake step.',
                  'প্রতিটি ধাপে কঠোরভাবে নন-ডায়াগনস্টিক সমন্বয়কারী সীমারেখা অনুসরণ করা হয়।'
                )}
              </span>
            </li>
          </ul>
        </div>

        {/* Pillar 2: Intelligent Healthcare Coordination Engine */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {t(
                  'Pillar 2 • Multi-Objective Optimization',
                  'স্তম্ভ ২ • বহুমুখী সাশ্রয়ী সমন্বয় ইঞ্জিন'
                )}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {t(
                  'Intelligent Healthcare Coordination Engine',
                  'ইন্টেলিজেন্ট হেলথকেয়ার কো-অর্ডিনেশন ইঞ্জিন'
                )}
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {t(
              'Instead of leaving families to guess where to go, ShasthoSetu coordinates a complete 4-step care pathway — matching qualified doctors, accredited low-cost labs, in-stock pharmacies, and eligible Govt/NGO subsidies.',
              'পরিবারগুলোকে অনুমানের ওপর নির্ভর না করিয়ে স্বাস্থ্যসেতু ৪-ধাপের পূর্ণাঙ্গ চিকিৎসা পথ সমন্বয় করে — যোগ্য ডাক্তার, সাশ্রয়ী ল্যাব, মজুত ফার্মেসি এবং সরকারি/এনজিও ভর্তুকি একসাথে।'
            )}
          </p>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                {t('Clinical Suitability First', 'চিকিৎসা উপযোগিতা সর্বাগ্রে')}
              </div>
              <p className="text-slate-600 mt-1">
                {t(
                  'Hard constraint: never trades qualified medical specialty for lower cost.',
                  'কঠোর শর্ত: কম খরচের জন্য কখনোই যোগ্য বিশেষজ্ঞের মান ছাড় দেওয়া হয় না।'
                )}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-emerald-700" />
                {t('OOP Cost Reduction', 'ব্যক্তিগত খরচ হ্রাস')}
              </div>
              <p className="text-slate-600 mt-1">
                {t(
                  'Auto-matches SSK, DGHS, BRAC, Gonoshasthaya & Hospital Welfare funds.',
                  'এসএসকে, ডিজিএইচএস, ব্র্যাক, গণস্বাস্থ্য ও হাসপাতাল কল্যাণ তহবিল যুক্ত করে।'
                )}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
            <strong>{t('Round 1 Transparency Note: ', 'রাউন্ড ১ স্বচ্ছতা নোট: ')}</strong>
            {t(
              'This prototype demonstrates the UI workflow using deterministic client-side simulation. The real OR-Tools / NetworkX solver and OCR backend are scheduled for Round 3 (Dec 11–20).',
              'এই প্রোটোটাইপটি স্ট্যাটিক ক্লায়েন্ট-সাইড সিমুলেশনের মাধ্যমে ইউআই ফ্লো প্রদর্শন করে। প্রকৃত OR-Tools / NetworkX সলভার ও ওসিআর ব্যাকএন্ড রাউন্ড ৩-এ (১১–২০ ডিসেম্বর) নির্মিত হবে।'
            )}
          </div>
        </div>
      </section>

      {/* SECTION 5: UN SDG 3.8 & 3.d ALIGNMENT BADGES */}
      <section className="card-surface p-6 bg-gradient-to-r from-slate-50 via-white to-teal-50/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {t('United Nations Sustainable Development Goal 3', 'জাতিসংঘের টেকসই উন্নয়ন লক্ষ্যমাত্রা ৩')}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                {t(
                  'Direct Alignment with SDG 3.8 & SDG 3.d Targets',
                  'এসডিজি ৩.৮ এবং এসডিজি ৩.ডি লক্ষ্যমাত্রার সাথে সরাসরি সামঞ্জস্য'
                )}
              </h2>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3.5 py-1.5 text-xs font-extrabold text-emerald-900 self-start md:self-auto">
            <HeartHandshake className="w-4 h-4 text-emerald-700" />
            {t('Good Health & Well-Being', 'সুস্বাস্থ্য ও কল্যাণ')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
          <div className="rounded-2xl bg-white border border-emerald-200/80 p-4 space-y-2 shadow-sm">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-black text-emerald-800">
              SDG 3.8.1
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('Essential Health Service Coverage', 'অত্যাবশ্যকীয় স্বাস্থ্যসেবা কাভারেজ')}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(
                'Expands equitable access to maternal care, infectious disease testing, chronic follow-up, and emergency triage for rural & non-smartphone communities.',
                'গ্রামাঞ্চল ও স্মার্টফোনবিহীন জনগোষ্ঠীর জন্য মাতৃস্বাস্থ্য, সংক্রামক রোগ পরীক্ষা, দীর্ঘমেয়াদী ফলো-আপ ও জরুরি সেবা সহজলভ্য করে।'
              )}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-teal-200/80 p-4 space-y-2 shadow-sm">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-black text-teal-800">
              SDG 3.8.2
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('Financial Risk Protection', 'আর্থিক ঝুঁকি সুরক্ষা')}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(
                'Directly attacks Bangladesh’s ~73% out-of-pocket burden via transparent price comparison, generic awareness, and automatic Govt/NGO subsidy matching.',
                'স্বচ্ছ মূল্য তুলনা, জেনেরিক সচেতনতা এবং সরকারি/এনজিও ভর্তুকি সংযোগের মাধ্যমে ৭৩% ব্যক্তিগত চিকিৎসা ব্যয়ের চাপ কমায়।'
              )}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-purple-200/80 p-4 space-y-2 shadow-sm">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 border border-purple-200 px-2.5 py-1 text-xs font-black text-purple-800">
              SDG 3.d
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('Early Warning & Risk Reduction', 'রোগ পূর্বাভাস ও ঝুঁকি হ্রাস')}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(
                'Aggregates 100% anonymized community encounter signals into district outbreak alerts (e.g., Dengue, diarrheal surges) for proactive DGHS readiness.',
                'সম্পূর্ণ পরিচয়-গোপন কমিউনিটি তথ্য বিশ্লেষণ করে জেলাভিত্তিক ডেঙ্গু বা ডায়রিয়া প্রাদুর্ভাবের আগাম সতর্কতা প্রদান করে।'
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
