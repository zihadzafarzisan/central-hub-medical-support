import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  GuidanceUrgencyTier,
  RoutingReferenceTableProps,
} from '../../types/healthcare';

const URGENCY_META: Record<
  GuidanceUrgencyTier,
  {
    labelEn: string;
    labelBn: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  emergency: {
    labelEn: 'Emergency',
    labelBn: 'জরুরি',
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    icon: AlertOctagon,
  },
  urgent: {
    labelEn: 'Urgent',
    labelBn: 'আর্জেন্ট',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    icon: AlertTriangle,
  },
  scheduled: {
    labelEn: 'Scheduled',
    labelBn: 'নির্ধারিত',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-300',
    icon: CalendarClock,
  },
};

export const RoutingReferenceTable: React.FC<RoutingReferenceTableProps> = ({
  categories,
  activeConcernId,
  onSelectConcern,
}) => {
  const { lang, t } = useApp();
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | GuidanceUrgencyTier>('all');

  const visibleCategories = useMemo(
    () =>
      urgencyFilter === 'all'
        ? categories
        : categories.filter((cat) => cat.urgencyTier === urgencyFilter),
    [categories, urgencyFilter]
  );

  return (
    <section
      className="card-surface overflow-hidden"
      aria-label={t(
        'Illustrative Healthcare Routing Categories Reference Table',
        'উদাহরণমূলক স্বাস্থ্যসেবা রাউটিং বিভাগসমূহ'
      )}
    >
      {/* Header + Urgency Filter */}
      <div className="p-4 sm:p-5 border-b border-slate-200/80 bg-slate-50/70 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Compass className="h-5 w-5 text-teal-700" />
                {t(
                  'Illustrative Healthcare Routing Guide (12 Categories)',
                  'উদাহরণমূলক স্বাস্থ্যসেবা রাউটিং গাইড (১২টি বিভাগ)'
                )}
              </h2>
              <span className="badge-simulated">
                {t('Click any row to route', 'রাউট দেখতে যেকোনো সারিতে ক্লিক করুন')}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {t(
                'Select any patient concern below to immediately inspect the right institution type, department, and 6-factor recommendation reasoning.',
                'নিচের যেকোনো স্বাস্থ্য সমস্যায় ক্লিক করে সঠিক হাসপাতাল, বিভাগ এবং ৬-ফ্যাক্টর সুপারিশের কারণ দেখুন।'
              )}
            </p>
          </div>

          {/* Urgency Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', en: `All (${categories.length})`, bn: `সব (${categories.length})` },
                { id: 'emergency', en: 'Emergency', bn: 'জরুরি' },
                { id: 'urgent', en: 'Urgent', bn: 'আর্জেন্ট' },
                { id: 'scheduled', en: 'Scheduled', bn: 'নির্ধারিত' },
              ] as const
            ).map((opt) => {
              const active = urgencyFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUrgencyFilter(opt.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                    active
                      ? opt.id === 'emergency'
                        ? 'bg-red-600 text-white border-red-600'
                        : opt.id === 'urgent'
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t(opt.en, opt.bn)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mandatory Explicit Disclaimer */}
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-950">
          <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="font-bold">
              {t('Illustrative Guidance Disclaimer: ', 'নির্দেশিকা সতর্কতা: ')}
            </strong>
            {t(
              'These are illustrative routing categories, not a complete symptom-to-diagnosis protocol. Only a licensed doctor can diagnose a medical condition. In any life-threatening emergency, call 999 immediately.',
              'এগুলো উদাহরণমূলক স্বাস্থ্যসেবা রাউটিং বিভাগ, কোনো পূর্ণাঙ্গ লক্ষণ-থেকে-রোগ নির্ণয় প্রোটোকল নয়। শুধুমাত্র নিবন্ধিত চিকিৎসক রোগ নির্ণয় করতে পারেন। জীবন-সংশয়ী জরুরি অবস্থায় অবিলম্বে ৯৯৯-এ কল করুন।'
            )}
          </p>
        </div>
      </div>

      {/* Desktop Table View (md and above) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/90 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
              <th className="py-3 pl-5 pr-3 w-10">#</th>
              <th className="py-3 px-3">{t('Patient Concern', 'রোগীর স্বাস্থ্য সমস্যা')}</th>
              <th className="py-3 px-3">
                {t('Appropriate Healthcare Destination', 'উপযুক্ত স্বাস্থ্যসেবা কেন্দ্র / বিভাগ')}
              </th>
              <th className="py-3 px-3">{t('Required Specialty', 'প্রয়োজনীয় বিশেষজ্ঞ বিভাগ')}</th>
              <th className="py-3 px-3">{t('Urgency', 'জরুরিতা')}</th>
              <th className="py-3 pl-3 pr-5 text-right">{t('Route', 'নির্বাচন')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {visibleCategories.map((cat, idx) => {
              const isSelected = cat.id === activeConcernId;
              const urgency = URGENCY_META[cat.urgencyTier];
              const UrgencyIcon = urgency.icon;
              return (
                <tr
                  key={cat.id}
                  onClick={() => onSelectConcern(cat.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectConcern(cat.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  className={`cursor-pointer transition-colors focus:outline-none focus:bg-teal-50 ${
                    isSelected
                      ? 'bg-teal-50/90 hover:bg-teal-50'
                      : 'bg-white hover:bg-slate-50/90'
                  }`}
                >
                  <td className="py-3.5 pl-5 pr-3 text-xs font-bold text-slate-400 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-slate-900 leading-snug">
                      {lang === 'bn' ? cat.concernBn : cat.concernEn}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-teal-900 leading-snug">
                      {lang === 'bn' ? cat.destinationBn : cat.destinationEn}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-xs font-medium text-slate-600">
                    {lang === 'bn' ? cat.specialtyBn : cat.specialtyEn}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap ${urgency.badgeClass}`}
                    >
                      <UrgencyIcon className="h-3 w-3" />
                      {lang === 'bn' ? urgency.labelBn : urgency.labelEn}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-bold text-white whitespace-nowrap">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t('Active', 'নির্বাচিত')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-teal-700 hover:border-teal-300 whitespace-nowrap">
                        {t('Select', 'দেখুন')}
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-100">
        {visibleCategories.map((cat) => {
          const isSelected = cat.id === activeConcernId;
          const urgency = URGENCY_META[cat.urgencyTier];
          const UrgencyIcon = urgency.icon;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectConcern(cat.id)}
              aria-pressed={isSelected}
              className={`w-full text-left p-4 space-y-2 transition ${
                isSelected ? 'bg-teal-50/90' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900 leading-snug">
                  {lang === 'bn' ? cat.concernBn : cat.concernEn}
                </span>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${urgency.badgeClass}`}
                >
                  <UrgencyIcon className="h-3 w-3" />
                  {lang === 'bn' ? urgency.labelBn : urgency.labelEn}
                </span>
              </div>
              <p className="text-xs font-semibold text-teal-800">
                → {lang === 'bn' ? cat.destinationBn : cat.destinationEn}
              </p>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{lang === 'bn' ? cat.specialtyBn : cat.specialtyEn}</span>
                <span className="font-bold text-teal-700">
                  {isSelected ? t('Active ✓', 'নির্বাচিত ✓') : t('Tap to route →', 'দেখুন →')}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default RoutingReferenceTable;
