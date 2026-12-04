import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  HelpCircle,
  PhoneCall,
  Stethoscope,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DISTRICTS } from '../data/mockData';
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
  activeSegment: string;
  inactiveSegment: string;
  activeText: string;
  badgeClasses: string;
  accentBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TIERS: TierMeta[] = [
  {
    level: 'emergency',
    shortEn: 'Emergency',
    shortBn: 'জরুরি',
    subEn: 'Now / 999',
    subBn: 'এখনই / ৯৯৯',
    activeSegment: 'bg-[#B91C1C] text-white border-[#991B1B]',
    inactiveSegment: 'bg-red-50/50 text-red-900/70 border-red-200',
    activeText: 'text-[#B91C1C]',
    badgeClasses: 'bg-red-50 text-red-800 border-red-300',
    accentBorder: 'border-l-[#B91C1C]',
    icon: AlertOctagon,
  },
  {
    level: 'urgent',
    shortEn: 'Urgent',
    shortBn: 'আর্জেন্ট',
    subEn: 'Same day',
    subBn: 'আজই',
    activeSegment: 'bg-orange-700 text-white border-orange-800',
    inactiveSegment: 'bg-orange-50/50 text-orange-900/70 border-orange-200',
    activeText: 'text-orange-800',
    badgeClasses: 'bg-orange-50 text-orange-800 border-orange-300',
    accentBorder: 'border-l-orange-700',
    icon: AlertTriangle,
  },
  {
    level: 'soon',
    shortEn: 'Soon',
    shortBn: 'শীঘ্রই',
    subEn: '24–48 hrs',
    subBn: '২৪–৪৮ ঘণ্টায়',
    activeSegment: 'bg-amber-700 text-white border-amber-800',
    inactiveSegment: 'bg-amber-50/50 text-amber-900/70 border-amber-200',
    activeText: 'text-amber-800',
    badgeClasses: 'bg-amber-50 text-amber-900 border-amber-300',
    accentBorder: 'border-l-amber-600',
    icon: Clock,
  },
  {
    level: 'routine',
    shortEn: 'Routine',
    shortBn: 'রুটিন',
    subEn: 'Scheduled',
    subBn: 'নিয়মিত',
    activeSegment: 'bg-[#0B5E6B] text-white border-[#084C57]',
    inactiveSegment: 'bg-[#EBF5F6]/60 text-[#0B5E6B]/80 border-teal-200',
    activeText: 'text-[#0B5E6B]',
    badgeClasses: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
    accentBorder: 'border-l-[#0B5E6B]',
    icon: CheckCircle2,
  },
  {
    level: 'unable_to_assess',
    shortEn: 'Unable to Assess',
    shortBn: 'মূল্যায়ন অসম্ভব',
    subEn: 'Need info',
    subBn: 'তথ্য অসম্পূর্ণ',
    activeSegment: 'bg-slate-700 text-white border-slate-800',
    inactiveSegment: 'bg-slate-100/70 text-slate-600 border-slate-200',
    activeText: 'text-slate-700',
    badgeClasses: 'bg-slate-100 text-slate-800 border-slate-300',
    accentBorder: 'border-l-slate-600',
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
  const activeTier = result ? TIERS.find((x) => x.level === result.urgency) ?? TIERS[4] : null;
  const district = DISTRICTS.find(({ value }) => value === result?.input.district);

  const handleAction = (action: 'emergency' | 'pathway' | 'triage' | 'clear') => {
    if (onActionClick) return onActionClick(action);
    if (action === 'clear') return clearTriageAssessment();
    setActivePage(action);
  };

  if (compact) {
    if (!result || !activeTier) return null;
    const ActiveIcon = activeTier.icon;
    return (
      <div
        role="region"
        aria-label={t('Active Triage Urgency', 'সক্রিয় ট্রায়াজ জরুরিতা')}
        className={`rounded-lg border border-slate-200 border-l-4 bg-white px-4 py-3 shadow-card ${activeTier.accentBorder}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-bold ${activeTier.badgeClasses}`}>
                <ActiveIcon className="w-3.5 h-3.5" />
                {t(result.labelEn, result.labelBn)}
              </span>
              {result.input.patientName && (
                <span className="text-xs font-semibold text-[#0F2942] tabular-nums">
                  {result.input.patientName}
                  {result.input.age !== undefined ? ` (${result.input.age}y)` : ''}
                </span>
              )}
              {district && <span className="text-xs text-slate-500">· {t(district.labelEn, district.labelBn)}</span>}
            </div>

            <div className="flex flex-wrap gap-1 max-w-md" role="list">
              {TIERS.map((tier) => (
                <div
                  key={tier.level}
                  role="listitem"
                  aria-current={tier.level === result.urgency ? 'step' : undefined}
                  className={`rounded px-1.5 py-0.5 text-center text-[11px] font-semibold border ${
                    tier.level === result.urgency ? tier.activeSegment : tier.inactiveSegment
                  }`}
                >
                  {t(tier.shortEn, tier.shortBn)}
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-700 leading-snug">
              {t(result.recommendedActionEn, result.recommendedActionBn)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {extraAction}
            {showActions && result.urgency === 'emergency' && (
              <a href="tel:999" className="btn-emergency py-1.5 px-3 text-xs min-h-[36px]">
                <PhoneCall className="w-3.5 h-3.5" />
                {t('Call 999', '৯৯৯ কল')}
              </a>
            )}
            {showActions && (
              <button type="button" onClick={() => handleAction('triage')} className="btn-secondary py-1.5 px-3 text-xs min-h-[36px]">
                <Stethoscope className="w-3.5 h-3.5 text-[#0B5E6B]" />
                {t('Edit Triage', 'ট্রায়াজ বদলান')}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleAction('clear')}
              title={t('Clear active triage', 'ট্রায়াজ মুছুন')}
              aria-label={t('Clear active triage', 'ট্রায়াজ মুছুন')}
              className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-50 p-1.5 min-h-[36px] min-w-[36px] text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label={t('Urgency Result', 'জরুরিতার ফলাফল')}
      className={`rounded-lg border border-slate-200 bg-white p-5 shadow-card space-y-4 ${
        activeTier ? `border-l-4 ${activeTier.accentBorder}` : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-serif text-lg font-bold text-[#0F2942]">{t('Urgency Level', 'জরুরিতার স্তর')}</h2>
          <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {t('5 discrete tiers · No % score', '৫টি স্তর · কোনো % স্কোর নয়')}
          </span>
        </div>
        {result && activeTier && (
          <span className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-bold ${activeTier.badgeClasses}`}>
            <activeTier.icon className="w-3.5 h-3.5" />
            {t(result.labelEn, result.labelBn)} · {t(result.timeframeEn, result.timeframeBn)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="list" aria-label={t('Five discrete triage urgency tiers', 'পাঁচটি পৃথক ট্রায়াজ স্তর')}>
        {TIERS.map((tier) => {
          const Icon = tier.icon;
          const isSelected = result?.urgency === tier.level;
          return (
            <div
              key={tier.level}
              role="listitem"
              aria-current={isSelected ? 'step' : undefined}
              className={`rounded-md border px-3 py-2.5 flex flex-col gap-0.5 transition-colors ${
                isSelected ? `${tier.activeSegment} border-2` : result ? `${tier.inactiveSegment} opacity-60` : tier.inactiveSegment
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-bold leading-tight">{t(tier.shortEn, tier.shortBn)}</span>
              </div>
              <span className={`text-[11px] ${isSelected ? 'opacity-95' : 'opacity-75'}`}>{t(tier.subEn, tier.subBn)}</span>
            </div>
          );
        })}
      </div>

      {result && activeTier ? (
        <div className="space-y-3">
          <div className="rounded-md bg-slate-50 border border-slate-200 px-4 py-3 space-y-2">
            <p className="text-sm text-[#0F2942] leading-relaxed">
              <strong className={activeTier.activeText}>{t(result.recommendedActionEn, result.recommendedActionBn)}</strong>{' '}
              <span className="text-slate-600">{t(result.protocolRationaleEn, result.protocolRationaleBn)}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1 border-t border-slate-200/80">
              <span className="inline-flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5 text-[#0B5E6B]" />
                <strong>{t(result.recommendedSpecialtyEn, result.recommendedSpecialtyBn)}</strong>
              </span>
              {result.urgency !== 'unable_to_assess' && (
                <>
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5 text-[#0B5E6B]" />
                    {t('Facility:', 'সুবিধা:')} {result.recommendedHospitalNeed.toUpperCase()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <AmbulanceIcon className="w-3.5 h-3.5 text-[#B91C1C]" />
                    {result.recommendedAmbulanceType} {t('Ambulance', 'অ্যাম্বুলেন্স')}
                  </span>
                </>
              )}
              {result.triggersEn.length > 0 && (
                <span className="text-slate-500">
                  {t('Factors:', 'কারণ:')}{' '}
                  {result.triggersEn.map((trig, i) => t(trig, result.triggersBn[i] ?? trig)).join(' · ')}
                </span>
              )}
            </div>
          </div>

          {showActions && (
            <div className="flex flex-wrap items-center gap-2">
              {(result.urgency === 'emergency' || result.urgency === 'unable_to_assess') && (
                <a href="tel:999" className="btn-emergency min-h-[40px] text-xs sm:text-sm">
                  <PhoneCall className="w-4 h-4" />
                  {t('Call 999', '৯৯৯ কল করুন')}
                </a>
              )}
              <button
                type="button"
                onClick={() => handleAction('emergency')}
                className={
                  result.urgency === 'emergency' || result.urgency === 'urgent'
                    ? 'inline-flex items-center justify-center gap-2 rounded-md bg-red-50 border border-red-300 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-red-800 hover:bg-red-100 transition-colors'
                    : 'btn-secondary min-h-[40px] text-xs sm:text-sm'
                }
              >
                <BedDouble className="w-4 h-4" />
                {t('Emergency Hub', 'জরুরি সেবা হাব')}
              </button>
              <button type="button" onClick={() => setActivePage('guidance')} className="btn-secondary min-h-[40px] text-xs sm:text-sm">
                <Building2 className="w-4 h-4 text-[#0B5E6B]" />
                {t('Hospital Guide', 'হাসপাতাল গাইড')}
              </button>
              <button type="button" onClick={() => handleAction('pathway')} className="btn-primary min-h-[40px] text-xs sm:text-sm">
                <Stethoscope className="w-4 h-4" />
                {t('Care Plan', 'চিকিৎসা পরিকল্পনা')}
              </button>
              {extraAction}
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs sm:text-sm text-slate-500">
          {t(
            'Select symptoms above and click Check Urgency. Incomplete details safely return "Unable to Assess".',
            'উপরে লক্ষণ নির্বাচন করে "জরুরিতা যাচাই করুন" চাপুন। তথ্য অসম্পূর্ণ থাকলে এটি "মূল্যায়ন অসম্ভব" দেখাবে।'
          )}
        </p>
      )}
    </section>
  );
};

export default HealthRiskBar;
