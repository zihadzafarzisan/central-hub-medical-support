import React from 'react';
import {
  Activity,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Fingerprint,
  Mic,
  Pill,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types/healthcare';

interface TaskCard {
  id: PageId;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  icon: React.ComponentType<{ className?: string }>;
  emergency?: boolean;
}

const MORE_SERVICES: TaskCard[] = [
  {
    id: 'pathway',
    titleEn: 'Affordable Care Plan',
    titleBn: 'সাশ্রয়ী চিকিৎসা পরিকল্পনা',
    descEn: 'Compare doctors, labs, medicines & subsidies',
    descBn: 'ডাক্তার, ল্যাব, ওষুধ ও ভর্তুকি তুলনা করুন',
    icon: Compass,
  },
  {
    id: 'agent',
    titleEn: 'Community Agent Portal',
    titleBn: 'কমিউনিটি এজেন্ট পোর্টাল',
    descEn: 'Assisted intake, QR passport & SMS slip',
    descBn: 'সহায়তাপ্রাপ্ত নিবন্ধন, কিউআর ও এসএমএস স্লিপ',
    icon: UserCheck,
  },
  {
    id: 'provider',
    titleEn: 'Provider Live Sync',
    titleBn: 'প্রোভাইডার লাইভ সিঙ্ক',
    descEn: 'Update beds, pharmacy stock & ambulances',
    descBn: 'বেড, ওষুধের মজুত ও অ্যাম্বুলেন্স আপডেট',
    icon: RefreshCw,
  },
  {
    id: 'surveillance',
    titleEn: 'Disease Surveillance',
    titleBn: 'রোগ পর্যবেক্ষণ',
    descEn: 'Anonymized district outbreak alerts',
    descBn: 'পরিচয়-গোপন জেলাভিত্তিক রোগ সতর্কতা',
    icon: Activity,
  },
];

const HEALTH_CONTEXT = [
  {
    stat: '73%',
    titleEn: 'Out-of-Pocket Health Burden (SDG 3.8.2)',
    titleBn: 'ব্যক্তিগত স্বাস্থ্য ব্যয় (এসডিজি ৩.৮.২)',
    descEn: 'Among the highest in South Asia (BNHA/WHO). Price comparison and subsidy matching help protect families from catastrophic costs.',
    descBn: 'দক্ষিণ এশিয়ার অন্যতম সর্বোচ্চ ব্যক্তিগত চিকিৎসা খরচ। স্বচ্ছ মূল্য তুলনা ও ভর্তুকি সংযোগ পরিবারগুলোকে আর্থিক চাপে পড়া থেকে রক্ষা করে।',
  },
  {
    stat: '70%+',
    titleEn: 'Urban Specialist Gap (SDG 3.8.1)',
    titleBn: 'শহরকেন্দ্রিক বিশেষজ্ঞ বৈষম্য (এসডিজি ৩.৮.১)',
    descEn: 'Specialists and tertiary diagnostics concentrate in Dhaka. Right-facility guidance prevents wasted visits for district patients.',
    descBn: 'বিশেষজ্ঞ চিকিৎসক ও পরীক্ষাগার ঢাকাকেন্দ্রিক। সঠিক হাসপাতাল নির্দেশনা জেলা ও গ্রামাঞ্চলের রোগীদের অপ্রয়োজনীয় ভোগান্তি কমায়।',
  },
  {
    stat: '45%+',
    titleEn: 'Rural Smartphone Gap',
    titleBn: 'গ্রামীণ স্মার্টফোন ব্যবধান',
    descEn: 'Community agents act strictly as facilitators — issuing ID-only QR passports and 2G SMS or printed slips for feature-phone users.',
    descBn: 'কমিউনিটি এজেন্টরা শুধু সমন্বয়কারী হিসেবে স্মার্টফোনবিহীন রোগীদের আইডি-ভিত্তিক কিউআর পাসপোর্ট ও প্রিন্ট/এসএমএস স্লিপ দেন।',
  },
  {
    stat: 'Live',
    titleEn: 'ICU Visibility & Early Warning (SDG 3.d)',
    titleBn: 'আইসিইউ তথ্য ও আগাম সতর্কতা (এসডিজি ৩.ডি)',
    descEn: 'Unifies hospital bed, ambulance, and DGDA pharmacy visibility alongside anonymized district outbreak alerts.',
    descBn: 'হাসপাতাল বেড, অ্যাম্বুলেন্স ও যাচাইকৃত ফার্মেসি তথ্যের পাশাপাশি পরিচয়-গোপন জেলাভিত্তিক প্রাদুর্ভাব সতর্কতা একত্রিত করে।',
  },
];

const LandingPage: React.FC = () => {
  const { t, setActivePage, triageAssessment } = useApp();

  const patientTasks: TaskCard[] = [
    {
      id: 'triage',
      titleEn: 'Check Symptoms',
      titleBn: 'লক্ষণ যাচাই করুন',
      descEn: triageAssessment
        ? `Current status: ${triageAssessment.labelEn}. Review or update your 5-tier urgency guidance.`
        : 'Answer simple symptom questions to see your urgency level and safe next step.',
      descBn: triageAssessment
        ? `বর্তমান স্তর: ${triageAssessment.labelBn}। আপনার ৫-স্তরের জরুরিতা নির্দেশনা দেখুন।`
        : 'সহজ প্রশ্নের মাধ্যমে লক্ষণের জরুরিতা ও নিরাপদ পরবর্তী করণীয় জানুন।',
      icon: Stethoscope,
    },
    {
      id: 'guidance',
      titleEn: 'Hospital & Care Guide',
      titleBn: 'হাসপাতাল ও সেবা গাইড',
      descEn: 'Match your health concern to the right hospital, specialty clinic, or local center.',
      descBn: 'আপনার স্বাস্থ্য সমস্যা অনুযায়ী সঠিক হাসপাতাল, বিশেষজ্ঞ বিভাগ বা ক্লিনিক খুঁজুন।',
      icon: Building2,
    },
    {
      id: 'medicines',
      titleEn: 'Medicines & Safety Check',
      titleBn: 'ওষুধ ও নিরাপত্তা যাচাই',
      descEn: 'Find verified nearby pharmacies, run 9 medication safety checks, and compare lab tests.',
      descBn: 'যাচাইকৃত ফার্মেসি খুঁজুন, ৯-ধাপে ওষুধের নিরাপত্তা যাচাই করুন এবং ল্যাব খরচ তুলনা করুন।',
      icon: Pill,
    },
    {
      id: 'patient-db',
      titleEn: 'Shastho ID & Records',
      titleBn: 'স্বাস্থ্য আইডি ও রেকর্ড',
      descEn: 'Create an NID-independent Shastho ID with consent-locked medical history and referrals.',
      descBn: 'এনআইডি-স্বাধীন স্বাস্থ্য আইডি তৈরি করুন এবং সম্মতি-সুরক্ষিত রেকর্ড ও রেফারেল পরিচালনা করুন।',
      icon: Fingerprint,
    },
    {
      id: 'voice',
      titleEn: 'Voice Help (7 Dialects)',
      titleBn: 'ভয়েস সহায়তা (৭টি ভাষা)',
      descEn: 'Speak in Sylheti, Chittagonian, Rangpuri, or Bangla with a clickable body pain map.',
      descBn: 'সিলেটি, চাটগাঁইয়া, রংপুরী বা বাংলায় কথা বলুন এবং শরীরের ব্যথার ম্যাপ ব্যবহার করুন।',
      icon: Mic,
    },
    {
      id: 'emergency',
      titleEn: 'Emergency & 999',
      titleBn: 'জরুরি সেবা ও ৯৯৯',
      descEn: 'Check vacant ICU and free hospital beds, find ambulances, or dial 999 immediately.',
      descBn: 'ফাঁকা আইসিইউ ও ফ্রি বেড দেখুন, অ্যাম্বুলেন্স খুঁজুন বা তাৎক্ষণিক ৯৯৯-এ কল করুন।',
      icon: ShieldAlert,
      emergency: true,
    },
  ];

  return (
    <div className="space-y-8 pb-4">
      {/* Calm Above-the-Fold Header */}
      <section className="pt-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2942]">
          {t('ShasthoSetu', 'স্বাস্থ্যসেতু')}
        </h1>
      </section>

      {/* 6 Clear Patient Task Cards */}
      <section aria-label={t('Patient Services', 'রোগী ও পরিবারের সেবা')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patientTasks.map(({ id, titleEn, titleBn, descEn, descBn, icon: Icon, emergency }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              className={`group text-left p-5 sm:p-6 rounded-lg bg-white border shadow-card transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                emergency
                  ? 'border-red-200 border-l-4 border-l-[#B91C1C] hover:border-red-300 hover:bg-red-50/30 focus:ring-[#B91C1C]'
                  : 'border-slate-200 hover:border-[#0B5E6B]/60 hover:bg-slate-50/50 focus:ring-[#0B5E6B]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <Icon className={`w-5 h-5 shrink-0 ${emergency ? 'text-[#B91C1C]' : 'text-[#0B5E6B]'}`} />
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    emergency ? 'text-red-300 group-hover:text-[#B91C1C]' : 'text-slate-300 group-hover:text-[#0B5E6B]'
                  }`}
                />
              </div>
              <h2 className={`mt-3 font-serif text-lg font-semibold text-[#0F2942] transition-colors ${emergency ? 'group-hover:text-[#B91C1C]' : 'group-hover:text-[#0B5E6B]'}`}>
                {t(titleEn, titleBn)}
              </h2>
              <p className="mt-1.5 text-sm text-[#334E68] leading-relaxed">{t(descEn, descBn)}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Simple 1-Strip More Services Row */}
      <section className="space-y-3" aria-label={t('More Services', 'অন্যান্য সেবা')}>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526C82]">{t('More Services', 'অন্যান্য সেবা')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MORE_SERVICES.map(({ id, titleEn, titleBn, descEn, descBn, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              className="card-surface-hover group p-4 text-left flex items-start gap-3 focus:outline-none focus:ring-2 focus:ring-[#0B5E6B] focus:ring-offset-2"
            >
              <Icon className="w-4 h-4 text-[#0B5E6B] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#0F2942] group-hover:text-[#0B5E6B] transition-colors">
                  {t(titleEn, titleBn)}
                </div>
                <p className="mt-0.5 text-xs text-[#526C82] leading-snug">{t(descEn, descBn)}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0B5E6B] shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      </section>

      {/* Collapsible Bangladesh Health Context (SDG 3.8 / 3.d) */}
      <details className="group card-surface overflow-hidden">
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden px-5 py-4 flex items-center justify-between gap-3 text-sm font-semibold text-[#0F2942] hover:bg-slate-50/70 transition-colors">
          <span>
            {t(
              'About ShasthoSetu & Bangladesh Health Context (SDG 3.8 / 3.d)',
              'স্বাস্থ্যসেতু এবং বাংলাদেশের স্বাস্থ্যসেবা প্রেক্ষাপট (এসডিজি ৩.৮ / ৩.ডি)'
            )}
          </span>
          <ChevronDown className="w-4 h-4 text-[#526C82] shrink-0 transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
          <p className="text-sm text-[#334E68] leading-relaxed">
            {t(
              'Inspired by community financial agent networks in Bangladesh, ShasthoSetu connects patients — with or without smartphones — to care navigation, verified pharmacies, consent-gated Shastho ID records, and emergency hospital capacity. Community agents act strictly as facilitators and never diagnose illness or prescribe medicines.',
              'বাংলাদেশের কমিউনিটি আর্থিক এজেন্ট নেটওয়ার্ক থেকে অনুপ্রাণিত স্বাস্থ্যসেতু স্মার্টফোনসহ বা স্মার্টফোনবিহীন রোগীদের সঠিক হাসপাতাল, যাচাইকৃত ফার্মেসি, সম্মতি-সুরক্ষিত স্বাস্থ্য আইডি ও জরুরি বেডের সাথে সংযুক্ত করে। এজেন্টরা শুধু সমন্বয়কারী হিসেবে কাজ করেন।'
            )}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HEALTH_CONTEXT.map((item) => (
              <div key={item.titleEn} className="rounded-md bg-[#F8FAFC] border border-slate-200 p-4 space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-lg font-bold text-[#0B5E6B] tabular-nums">{item.stat}</span>
                  <h3 className="text-sm font-semibold text-[#0F2942]">{t(item.titleEn, item.titleBn)}</h3>
                </div>
                <p className="text-xs sm:text-[13px] text-[#526C82] leading-relaxed">{t(item.descEn, item.descBn)}</p>
              </div>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
};

export default LandingPage;
