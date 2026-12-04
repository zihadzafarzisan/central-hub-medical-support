import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GuidanceUrgencyTier, RoutingReferenceTableProps } from '../../types/healthcare';

const URGENCY_META: Record<GuidanceUrgencyTier, { en: string; bn: string; cls: string }> = {
  emergency: { en: 'Emergency', bn: 'জরুরি', cls: 'bg-red-50 text-red-800 border-red-200' },
  urgent: { en: 'Urgent', bn: 'আর্জেন্ট', cls: 'bg-amber-50 text-amber-900 border-amber-200' },
  scheduled: { en: 'Scheduled', bn: 'নির্ধারিত', cls: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200' },
};

export const RoutingReferenceTable: React.FC<RoutingReferenceTableProps> = ({
  categories,
  activeConcernId,
  onSelectConcern,
}) => {
  const { lang, t } = useApp();
  const [filter, setFilter] = useState<'all' | GuidanceUrgencyTier>('all');

  const rows = useMemo(
    () => (filter === 'all' ? categories : categories.filter((c) => c.urgencyTier === filter)),
    [categories, filter]
  );

  return (
    <div className="border-t border-slate-200" aria-label={t('Healthcare Routing Categories Table', 'স্বাস্থ্যসেবা রাউটিং বিভাগসমূহ')}>
      <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          {t('Illustrative examples only — click a row to inspect matches.', 'নমুনা উদাহরণ — উপযুক্ত হাসপাতাল দেখতে সারিতে ক্লিক করুন।')}
        </p>
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'all', en: `All (${categories.length})`, bn: `সব (${categories.length})` },
              { id: 'emergency', en: 'Emergency', bn: 'জরুরি' },
              { id: 'urgent', en: 'Urgent', bn: 'আর্জেন্ট' },
              { id: 'scheduled', en: 'Scheduled', bn: 'নির্ধারিত' },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setFilter(o.id)}
              className={`rounded px-2.5 py-1 text-xs font-semibold border ${
                filter === o.id ? 'bg-[#0B5E6B] text-white border-[#0B5E6B]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {t(o.en, o.bn)}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <th className="py-2 pl-4 pr-2 w-8">#</th>
              <th className="py-2 px-3">{t('Concern', 'স্বাস্থ্য সমস্যা')}</th>
              <th className="py-2 px-3">{t('Recommended Facility', 'উপযুক্ত প্রতিষ্ঠান')}</th>
              <th className="py-2 px-3">{t('Specialty', 'বিভাগ')}</th>
              <th className="py-2 px-3">{t('Urgency', 'জরুরিতা')}</th>
              <th className="py-2 pl-3 pr-4 text-right">{t('Action', 'নির্বাচন')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 text-sm">
            {rows.map((cat, i) => {
              const selected = cat.id === activeConcernId;
              const u = URGENCY_META[cat.urgencyTier];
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
                  aria-pressed={selected}
                  className={`cursor-pointer transition-colors focus:outline-none focus:bg-[#EBF5F6] ${
                    selected ? 'bg-[#EBF5F6]/70' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <td className="py-2.5 pl-4 pr-2 text-xs text-slate-500 tabular-nums">{i + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#0F2942]">{lang === 'bn' ? cat.concernBn : cat.concernEn}</td>
                  <td className="py-2.5 px-3 text-xs font-medium text-[#0B5E6B]">{lang === 'bn' ? cat.destinationBn : cat.destinationEn}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">{lang === 'bn' ? cat.specialtyBn : cat.specialtyEn}</td>
                  <td className="py-2.5 px-3">
                    <span className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold ${u.cls}`}>
                      {lang === 'bn' ? u.bn : u.en}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 pr-4 text-right">
                    {selected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5E6B]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t('Active', 'নির্বাচিত')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0B5E6B]">
                        {t('View', 'দেখুন')}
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

      {/* Mobile List */}
      <div className="md:hidden divide-y divide-slate-200">
        {rows.map((cat) => {
          const selected = cat.id === activeConcernId;
          const u = URGENCY_META[cat.urgencyTier];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectConcern(cat.id)}
              aria-pressed={selected}
              className={`w-full text-left px-4 py-2.5 space-y-1 ${selected ? 'bg-[#EBF5F6]/70 border-l-4 border-l-[#0B5E6B]' : 'bg-white'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-[#0F2942]">{lang === 'bn' ? cat.concernBn : cat.concernEn}</span>
                <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${u.cls}`}>{lang === 'bn' ? u.bn : u.en}</span>
              </div>
              <p className="text-xs text-[#0B5E6B]">→ {lang === 'bn' ? cat.destinationBn : cat.destinationEn}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RoutingReferenceTable;
