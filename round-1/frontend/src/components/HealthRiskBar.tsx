import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  BedDouble,
  CheckCircle2,
  Clock,
  HelpCircle,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TriageAssessmentResult, TriageUrgencyLevel } from '../types/healthcare';

export interface HealthRiskBarProps {
  result: TriageAssessmentResult | null;
  compact?: boolean;
  showActions?: boolean;
  onActionClick?: (action: 'emergency' | 'pathway' | 'triage' | 'clear') => void;
  extraAction?: React.ReactNode;
}

interface TierMeta {
  level: TriageUrgencyLevel;
  shortEn: string;
  shortBn: string;
  subEn: string;
  subBn: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
  inactiveBg: string;
  badgeClasses: string;
  bannerClasses: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TIERS: TierMeta[] = [
  {
    level: 'emergency',
    shortEn: 'Emergency',
    shortBn: 'জরুরি',
    subEn: 'Immediate / 999',
    subBn: 'এখনই / ৯৯৯',
    activeBg: 'bg-red-600 text-white shadow-md ring-2 ring-red-600 ring-offset-2',
    activeBorder: 'border-red-700',
    activeText: 'text-red-700',
    inactiveBg: 'bg-red-50/70 text-red-900/60 border-red-200/70',
    badgeClasses: 'bg-red-100 text-red-800 border-red-300',
    bannerClasses: 'bg-red-50/90 border-red-300',
    icon: AlertOctagon,
  },
  {
    level: 'urgent',
    shortEn: 'Urgent',
    shortBn: 'আর্জেন্ট',
    subEn: 'Same-Day Care',
    subBn: 'আজই চিকিৎসা',
    activeBg: 'bg-orange-600 text-white shadow-md ring-2 ring-orange-500 ring-offset-2',
    activeBorder: 'border-orange-700',
    activeText: 'text-orange-700',
    inactiveBg: 'bg-orange-50/70 text-orange-900/60 border-orange-200/70',
    badgeClasses: 'bg-orange-100 text-orange-800 border-orange-300',
    bannerClasses: 'bg-orange-50/90 border-orange-300',
    icon: AlertTriangle,
  },
  {
    level: 'soon',
    shortEn: 'Soon',
    shortBn: 'শীঘ্রই',
    subEn: 'Within 24–48 hrs',
    subBn: '২৪–৪৮ ঘণ্টায়',
    activeBg: 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-500 ring-offset-2',
    activeBorder: 'border-amber-600',
    activeText: 'text-amber-800',
    inactiveBg: 'bg-amber-50/70 text-amber-900/60 border-amber-200/70',
    badgeClasses: 'bg-amber-100 text-amber-900 border-amber-300',
    bannerClasses: 'bg-amber-50/90 border-amber-300',
    icon: Clock,
  },
  {
    level: 'routine',
    shortEn: 'Routine',
    shortBn: 'রুটিন',
    subEn: 'Scheduled Care',
    subBn: 'নিয়মিত পরামর্শ',
    activeBg: 'bg-teal-700 text-white shadow-md ring-2 ring-teal-600 ring-offset-2',
    activeBorder: 'border-teal-800',
    activeText: 'text-teal-800',
    inactiveBg: 'bg-teal-50/70 text-teal-900/60 border-teal-200/70',
    badgeClasses: 'bg-teal-100 text-teal-800 border-teal-300',
    bannerClasses: 'bg-teal-50/80 border-teal-300',
    icon: CheckCircle2,
  },
  {
    level: 'unable_to_assess',
    shortEn: 'Unable to Assess',
    shortBn: 'মূল্যায়ন অসম্ভব',
    subEn: 'Insufficient Info',
    subBn: 'অপর্যাপ্ত তথ্য',
    activeBg: 'bg-slate-700 text-white shadow-md ring-2 ring-slate-600 ring-offset-2',
    activeBorder: 'border-slate-800',
    activeText: 'text-slate-700',
    inactiveBg: 'bg-slate-100/80 text-slate-500 border-slate-200',
    badgeClasses: 'bg-slate-200 text-slate-800 border-slate-300',
    bannerClasses: 'bg-slate-100/90 border-slate-300',
    icon: HelpCircle,
  },
];

export const HealthRiskBar: React.FC<HealthRiskBarProps> = ({
  result,
  compact = false,
  showActions = true,
  onActionClick,
  extraAction,
}) => {
  const { t, setActivePage, clearTriageAssessment } = useApp();

  const activeTier = result ? TIERS.find((tier) => tier.level === result.urgency) ?? TIERS[4] : null;

  const handleAction = (action: 'emergency' | 'pathway' | 'triage' | 'clear') => {
    if (onActionClick) {
      onActionClick(action);
      return;
    }
    if (action === 'clear') {
      clearTriageAssessment();
      return;
    }
    setActivePage(action);
  };

  if (compact) {
    if (!result || !activeTier) return null;
    const ActiveIcon = activeTier.icon;
    return (
      <div
        role="region"
        aria-label={t('Active Health Risk Bar Triage Context', 'সক্রিয় হেলথ রিস্ক বার ট্রায়াজ সারাংশ')}
        className={`rounded-2xl border p-4 shadow-sm ${activeTier.bannerClasses}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                result.urgency === 'emergency'
                  ? 'bg-red-600 text-white'
                  : result.urgency === 'urgent'
                    ? 'bg-orange-600 text-white'
                    : result.urgency === 'soon'
                      ? 'bg-amber-500 text-slate-950'
                      : result.urgency === 'routine'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-700 text-white'
              }`}
            >
              <ActiveIcon className="w-5 h-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t('Health Risk Bar — Active Triage', 'হেলথ রিস্ক বার — সক্রিয় ট্রায়াজ')}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${activeTier.badgeClasses}`}
                >
                  {t(result.labelEn, result.labelBn)}
                </span>
                {result.input.patientName && (
                  <span className="text-xs font-semibold text-slate-700">
                    • {result.input.patientName}
                    {result.input.age !== undefined ? ` (${result.input.age}y)` : ''}
                  </span>
                )}
                {result.input.district && (
                  <span className="text-xs text-slate-600">• {result.input.district}</span>
                )}
              </div>

              {/* Compact 5-tier indicator bar */}
              <div className="grid grid-cols-5 gap-1 pt-0.5 max-w-xl" role="list">
                {TIERS.map((tier) => {
                  const isSelected = tier.level === result.urgency;
                  return (
                    <div
                      key={tier.level}
                      role="listitem"
                      aria-current={isSelected ? 'step' : undefined}
                      className={`rounded-md px-1.5 py-1 text-center text-[10px] font-bold truncate border transition ${
                        isSelected ? tier.activeBg : tier.inactiveBg
                      }`}
                    >
                      {t(tier.shortEn, tier.shortBn)}
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed pt-0.5">
                <strong className="font-semibold">
                  {t('Protocol guidance: ', 'প্রোটোকল নির্দেশনা: ')}
                </strong>
                {t(result.recommendedActionEn, result.recommendedActionBn)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {extraAction}
            {showActions && result.urgency === 'emergency' && (
              <a
                href="tel:999"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 px-3 py-2 text-xs font-bold text-white shadow-sm transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                {t('Call 999', '৯৯৯ কল')}
              </a>
            )}
            {showActions && (
              <button
                type="button"
                onClick={() => handleAction('triage')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition"
              >
                <Stethoscope className="w-3.5 h-3.5 text-teal-700" />
                {t('Edit Triage', 'ট্রায়াজ সম্পাদনা')}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleAction('clear')}
              title={t('Clear active triage', 'সক্রিয় ট্রায়াজ মুছুন')}
              aria-label={t('Clear active triage', 'সক্রিয় ট্রায়াজ মুছুন')}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300/80 bg-white/80 hover:bg-white p-2 text-slate-500 hover:text-slate-800 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full Health Risk Bar view
  return (
    <section
      aria-label={t('Health Risk Bar Urgency Assessment', 'হেলথ রিস্ক বার জরুরিতা মূল্যায়ন')}
      className={`rounded-2xl border p-5 sm:p-6 shadow-card transition-all ${
        activeTier ? activeTier.bannerClasses : 'bg-white border-slate-200'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              {t('Health Risk Bar — Structured Urgency Scale', 'হেলথ রিস্ক বার — ক্লিনিক্যাল জরুরিতার স্তর')}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              {t('Category-Only • No Arbitrary Risk Score', 'শুধুমাত্র স্তরভিত্তিক • কোনো কাল্পনিক স্কোর নয়')}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            {t(
              'Clinically structured urgency category — never an arbitrary risk score, preventing false reassurance.',
              'ক্লিনিক্যাল প্রোটোকলভিত্তিক জরুরিতার স্তর — কখনোই অনুমাননির্ভর ঝুঁকি স্কোর নয়, যাতে ভুল আশ্বাস এড়ানো যায়।'
            )}
          </p>
        </div>
        {result && (
          <span
            className={`inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border px-3 py-1 text-xs font-extrabold ${activeTier?.badgeClasses}`}
          >
            {activeTier && <activeTier.icon className="w-3.5 h-3.5" />}
            {t(result.labelEn, result.labelBn)}
          </span>
        )}
      </div>

      {/* 5 Discrete Urgency Segments */}
      <div
        className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5"
        role="list"
        aria-label={t('Five discrete triage urgency tiers', 'পাঁচটি পৃথক ট্রায়াজ স্তর')}
      >
        {TIERS.map((tier) => {
          const Icon = tier.icon;
          const isSelected = result?.urgency === tier.level;
          return (
            <div
              key={tier.level}
              role="listitem"
              aria-current={isSelected ? 'step' : undefined}
              className={`rounded-xl border px-3 py-3 flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-2 transition-all ${
                isSelected
                  ? tier.activeBg
                  : result
                    ? `${tier.inactiveBg} opacity-75`
                    : `${tier.inactiveBg} opacity-95`
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-extrabold leading-tight">
                  {t(tier.shortEn, tier.shortBn)}
                </span>
              </div>
              <span
                className={`text-[11px] font-medium leading-tight ${
                  isSelected ? 'opacity-95' : 'opacity-80'
                }`}
              >
                {t(tier.subEn, tier.subBn)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Detailed Result Breakdown or Prompt */}
      {result && activeTier ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-white/95 border border-slate-200/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`text-sm sm:text-base font-extrabold ${activeTier.activeText}`}>
                {t(result.labelEn, result.labelBn)} — {t(result.timeframeEn, result.timeframeBn)}
              </div>
              <span className="badge-simulated">{result.assessedAt}</span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {t(result.protocolRationaleEn, result.protocolRationaleBn)}
            </p>

            {result.triggersEn.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t('Protocol Factors Identified', 'শনাক্তকৃত ক্লিনিক্যাল কারণসমূহ')}
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {result.triggersEn.map((trig, idx) => (
                    <li
                      key={`${trig}-${idx}`}
                      className="inline-flex items-center rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      {t(trig, result.triggersBn[idx] ?? trig)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs sm:text-sm text-slate-800">
              <strong className="font-bold text-slate-900">
                {t('Recommended Next Step: ', 'পরবর্তী করণীয়: ')}
              </strong>
              {t(result.recommendedActionEn, result.recommendedActionBn)}
            </div>

            {/* Cross-module integration summary pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 font-semibold text-teal-800">
                <Stethoscope className="w-3.5 h-3.5" />
                {t('Specialty:', 'বিশেষজ্ঞ:')} {t(result.recommendedSpecialtyEn, result.recommendedSpecialtyBn)}
              </span>
              {result.urgency !== 'unable_to_assess' && (
                <>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 font-semibold text-slate-700">
                    <BedDouble className="w-3.5 h-3.5 text-teal-700" />
                    {t('Hospital Facility:', 'হাসপাতাল সুবিধা:')}{' '}
                    {result.recommendedHospitalNeed.toUpperCase()}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 font-semibold text-slate-700">
                    <AmbulanceIcon className="w-3.5 h-3.5 text-red-600" />
                    {t('Ambulance Tier:', 'অ্যাম্বুলেন্স ধরন:')} {result.recommendedAmbulanceType}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Quick-Action Integration Links */}
          {showActions && (
            <div className="flex flex-wrap items-center gap-2.5">
              {(result.urgency === 'emergency' || result.urgency === 'unable_to_assess') && (
                <a href="tel:999" className="btn-emergency text-xs sm:text-sm">
                  <PhoneCall className="w-4 h-4" />
                  {t('Call 999 Emergency Hotline', '৯৯৯ জাতীয় জরুরি হটলাইনে কল')}
                </a>
              )}

              {(result.urgency === 'emergency' || result.urgency === 'urgent') && (
                <>
                  <button
                    type="button"
                    onClick={() => handleAction('emergency')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 border border-red-300 px-4 py-2.5 text-xs sm:text-sm font-bold text-red-800 hover:bg-red-100 transition"
                  >
                    <BedDouble className="w-4 h-4" />
                    {t('Hospital Beds & ICU Tracker', 'হাসপাতাল বেড ও আইসিইউ দেখুন')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('emergency')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-red-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-red-700 hover:bg-red-50 transition"
                  >
                    <AmbulanceIcon className="w-4 h-4" />
                    {t(
                      `Ambulance Finder (${result.recommendedAmbulanceType})`,
                      `অ্যাম্বুলেন্স খুঁজুন (${result.recommendedAmbulanceType})`
                    )}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleAction('pathway')}
                className="btn-primary text-xs sm:text-sm"
              >
                <Stethoscope className="w-4 h-4" />
                {t('Doctor Finder / Care Pathway', 'ডাক্তার ও সাশ্রয়ী সেবা পথ')}
              </button>

              {extraAction}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4 text-xs sm:text-sm text-slate-600">
          {t(
            'Complete the intake fields or choose a clinical demo preset to classify urgency on the 5-tier Health Risk Bar. If insufficient information is entered, ShasthoSetu explicitly outputs "Unable to Assess" rather than guessing.',
            '৫-স্তরের হেলথ রিস্ক বারে জরুরিতার স্তর দেখতে লক্ষণ ও তথ্য পূরণ করুন বা একটি ডেমো প্রিসেট বেছে নিন। অপর্যাপ্ত তথ্য থাকলে স্বাস্থ্যসেতু অনুমান না করে "মূল্যায়ন অসম্ভব" দেখাবে।'
          )}
        </div>
      )}
    </section>
  );
};

export default HealthRiskBar;
