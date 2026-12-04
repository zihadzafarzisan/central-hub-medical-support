import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  Compass,
  HeartPulse,
  MapPin,
  Phone,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import RoutingReferenceTable from '../components/guidance/RoutingReferenceTable';
import { useApp } from '../context/AppContext';
import { DISTRICTS, GUIDANCE_ROUTING_CATEGORIES, evaluateHealthcareGuidance } from '../data/mockData';
import { DistrictName, GuidanceConcernId, GuidanceUrgencyTier, TriageAssessmentResult } from '../types/healthcare';

function mapTriageToConcernId(triage: TriageAssessmentResult): GuidanceConcernId {
  const syms = triage.input.symptoms;
  if (syms.includes('chest_pain') || syms.includes('chest_tightness_palpitations')) return 'severe_chest_pain';
  if (syms.includes('stroke_signs')) return 'stroke_warning';
  if (syms.includes('severe_bleeding')) return 'severe_accident_trauma';
  if (syms.includes('pregnancy_danger') || syms.includes('antenatal_routine') || triage.recommendedCareNeed === 'maternal-prenatal') {
    return 'pregnancy_routine';
  }
  if (syms.includes('blood_sugar_check') || triage.recommendedCareNeed === 'diabetes-followup') return 'diabetes_management';
  if (triage.input.age !== undefined && triage.input.age <= 14) return 'childhood_illness';
  return triage.recommendedCareNeed === 'cardiac-checkup' ? 'severe_chest_pain' : 'general_non_urgent';
}

const URGENCY_BADGE: Record<GuidanceUrgencyTier, string> = {
  emergency: 'bg-red-50 text-red-800 border-red-200',
  urgent: 'bg-amber-50 text-amber-900 border-amber-200',
  scheduled: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
};

const URGENCY_DOT: Record<GuidanceUrgencyTier, string> = {
  emergency: 'bg-red-700',
  urgent: 'bg-amber-600',
  scheduled: 'bg-[#0B5E6B]',
};

const GuidancePage: React.FC = () => {
  const { t, hospitals, triageAssessment, setActivePage } = useApp();

  const [concernId, setConcernId] = useState<GuidanceConcernId>(() =>
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess'
      ? mapTriageToConcernId(triageAssessment)
      : 'severe_chest_pain'
  );
  const [district, setDistrict] = useState<DistrictName | 'All'>(triageAssessment?.input.district ?? 'Dhaka');
  const [maxBudgetBdt, setMaxBudgetBdt] = useState<number>(500);
  const [urgencyFilter, setUrgencyFilter] = useState<GuidanceUrgencyTier | 'all'>('all');
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const activeCategory = useMemo(
    () => GUIDANCE_ROUTING_CATEGORIES.find((c) => c.id === concernId) ?? GUIDANCE_ROUTING_CATEGORIES[0],
    [concernId]
  );

  const visibleCategories = useMemo(
    () => (urgencyFilter === 'all' ? GUIDANCE_ROUTING_CATEGORIES : GUIDANCE_ROUTING_CATEGORIES.filter((c) => c.urgencyTier === urgencyFilter)),
    [urgencyFilter]
  );

  const recommendations = useMemo(
    () => evaluateHealthcareGuidance({ concernId, district, maxBudgetBdt, triageAssessment, liveHospitals: hospitals }),
    [concernId, district, maxBudgetBdt, triageAssessment, hospitals]
  );

  const isEmergency = activeCategory.urgencyTier === 'emergency' || triageAssessment?.urgency === 'emergency';

  const syncFromTriage = () => {
    if (!triageAssessment || triageAssessment.urgency === 'unable_to_assess') return;
    setConcernId(mapTriageToConcernId(triageAssessment));
    setUrgencyFilter('all');
    if (triageAssessment.input.district) setDistrict(triageAssessment.input.district);
  };

  const selectFromTable = (id: GuidanceConcernId) => {
    setConcernId(id);
    setUrgencyFilter('all');
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Compact 1-Row Header */}
      <header className="medical-page-header">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
                {t('Right Hospital & Department', 'সঠিক হাসপাতাল ও বিভাগ')}
              </h1>
              <span className="badge-simulated">{t('Round 1 simulated', 'রাউন্ড ১ সিমুলেটেড')}</span>
            </div>
            <p className="text-sm text-slate-600">
              {t(
                'Pick one of 12 health concerns to see the recommended facility type and all 6 matching reasons.',
                '১২টি স্বাস্থ্য সমস্যা থেকে বেছে নিন এবং উপযুক্ত হাসপাতালের ধরন ও ৬টি মিলের কারণ দেখুন।'
              )}
            </p>
          </div>
          <a href="tel:999" className="btn-emergency self-start sm:self-center shrink-0 min-h-[42px]">
            <PhoneCall className="w-4 h-4" />
            {t('Call 999', '৯৯৯ কল করুন')}
          </a>
        </div>
      </header>

      {/* Single Concise Disclaimer */}
      <div className="clinical-notice-warn flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong className="font-semibold">
            {t(
              'Illustrative routing categories — not a complete symptom-to-diagnosis protocol. ',
              'নমুনা রাউটিং বিভাগ — কোনো সম্পূর্ণ উপসর্গ-থেকে-রোগ-নির্ণয় প্রোটোকল নয়। '
            )}
          </strong>
          {t(
            'ShasthoSetu matches facilities using 6 factors without risk scores or diagnosis. Consult a licensed doctor, or call 999 in an emergency.',
            'স্বাস্থ্যসেতু ঝুঁকি স্কোর বা রোগ নির্ণয় ছাড়াই ৬টি মানদণ্ডে প্রতিষ্ঠান দেখায়। নিবন্ধিত চিকিৎসকের পরামর্শ নিন অথবা জরুরি অবস্থায় ৯৯৯ কল করুন।'
          )}
        </p>
      </div>

      {/* Active Triage Context */}
      {triageAssessment && (
        <HealthRiskBar
          result={triageAssessment}
          compact
          showActions={false}
          extraAction={
            triageAssessment.urgency !== 'unable_to_assess' ? (
              <button type="button" onClick={syncFromTriage} className="btn-primary py-2 px-3 text-xs">
                <HeartPulse className="w-3.5 h-3.5" />
                {t('Sync from Triage', 'ট্রায়াজ থেকে আনুন')}
              </button>
            ) : undefined
          }
        />
      )}

      {/* Top Selector: 12 Concerns + District & Max Budget */}
      <section className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
            {t('Select Health Concern (12 Categories)', 'স্বাস্থ্য সমস্যা বেছে নিন (১২টি বিভাগ)')}
          </h2>
          <div className="inline-flex rounded-md bg-slate-100 p-0.5 border border-slate-200 gap-0.5">
            {(
              [
                { id: 'all', en: 'All 12', bn: 'সব ১২টি' },
                { id: 'emergency', en: 'Emergency', bn: 'জরুরি' },
                { id: 'urgent', en: 'Urgent', bn: 'আর্জেন্ট' },
                { id: 'scheduled', en: 'Scheduled', bn: 'নির্ধারিত' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setUrgencyFilter(opt.id);
                  if (opt.id !== 'all') {
                    const first = GUIDANCE_ROUTING_CATEGORIES.find((c) => c.urgencyTier === opt.id);
                    if (first && activeCategory.urgencyTier !== opt.id) setConcernId(first.id);
                  }
                }}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  urgencyFilter === opt.id ? 'bg-[#0B5E6B] text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {t(opt.en, opt.bn)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {visibleCategories.map((cat) => {
            const active = cat.id === concernId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setConcernId(cat.id)}
                className={`rounded-md border px-3 py-2 text-left transition-colors flex items-center justify-between gap-2 min-h-[42px] ${
                  active
                    ? 'bg-[#0B5E6B] border-[#0B5E6B] text-white'
                    : 'bg-white border-slate-200 text-[#0F2942] hover:border-[#0B5E6B]/60 hover:bg-[#EBF5F6]/40'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold leading-snug">{t(cat.concernEn, cat.concernBn)}</span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${active ? 'bg-white' : URGENCY_DOT[cat.urgencyTier]}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
          <div>
            <label htmlFor="guidance-district" className="block text-xs font-semibold text-slate-700 mb-1">
              {t('District', 'জেলা')}
            </label>
            <select
              id="guidance-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value as DistrictName | 'All')}
              className="medical-input py-2"
            >
              <option value="All">{t('All Districts', 'সকল জেলা')}</option>
              {DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>{t(d.labelEn, d.labelBn)}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="guidance-budget" className="text-xs font-semibold text-slate-700">
                {t('Max Visit Budget (BDT)', 'সর্বোচ্চ ভিজিট বাজেট')}
              </label>
              <span className="font-mono text-xs font-bold text-[#0B5E6B] bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 rounded tabular-nums">
                ৳{maxBudgetBdt.toLocaleString()}
              </span>
            </div>
            <input
              id="guidance-budget"
              type="range"
              min={50}
              max={2000}
              step={50}
              value={maxBudgetBdt}
              onChange={(e) => setMaxBudgetBdt(Number(e.target.value))}
              className="w-full accent-[#0B5E6B] cursor-pointer mt-1"
            />
            <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
              <span>৳50 ({t('Govt', 'সরকারি')})</span>
              <span>৳500</span>
              <span>৳2,000</span>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Destination Strip */}
      <section ref={resultsRef} className={isEmergency ? 'medical-page-header-emergency' : 'medical-page-header'}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold ${URGENCY_BADGE[activeCategory.urgencyTier]}`}>
                {isEmergency ? <AlertOctagon className="w-3.5 h-3.5" /> : <Compass className="w-3.5 h-3.5" />}
                {activeCategory.urgencyTier === 'emergency'
                  ? t('Immediate Emergency', 'তাৎক্ষণিক জরুরি')
                  : activeCategory.urgencyTier === 'urgent'
                    ? t('Same-Day Urgent', 'আজই জরুরি')
                    : t('Recommended Specialty', 'বিশেষজ্ঞ বিভাগ')}
              </span>
              <span className="text-xs font-medium text-slate-600">{t(activeCategory.specialtyEn, activeCategory.specialtyBn)}</span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#0F2942]">
              {t(activeCategory.destinationEn, activeCategory.destinationBn)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700">
              <strong className="font-semibold text-[#0F2942]">{t('Avoid wasted visits: ', 'ভুল হাসপাতালে যাওয়া এড়ান: ')}</strong>
              {t(activeCategory.avoidRandomVisitNoteEn, activeCategory.avoidRandomVisitNoteBn)}
            </p>
            <p className="text-xs text-slate-600">
              <span className="font-semibold text-slate-700">{t('Needed: ', 'প্রয়োজন: ')}</span>
              {activeCategory.requiredFacilitiesEn.map((f, i) => t(f, activeCategory.requiredFacilitiesBn[i] ?? f)).join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 lg:w-48">
            {isEmergency ? (
              <>
                <a href="tel:999" className="btn-emergency py-2 text-xs min-h-[38px]">
                  <PhoneCall className="w-3.5 h-3.5" />
                  {t('Call 999', '৯৯৯ কল করুন')}
                </a>
                <button type="button" onClick={() => setActivePage('emergency')} className="btn-primary py-2 text-xs min-h-[38px]">
                  <BedDouble className="w-3.5 h-3.5" />
                  {t('Emergency Beds', 'জরুরি বেড')}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setActivePage('pathway')} className="btn-primary py-2 text-xs min-h-[38px]">
                  <Compass className="w-3.5 h-3.5" />
                  {t('Care Pathway', 'সাশ্রয়ী পথ')}
                </button>
                <button type="button" onClick={() => setActivePage('triage')} className="btn-secondary py-2 text-xs min-h-[38px]">
                  <HeartPulse className="w-3.5 h-3.5 text-[#0B5E6B]" />
                  {t('Risk Triage', 'রিস্ক ট্রায়াজ')}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Matched Facilities with 6-Factor Checklist (Max 2 Badges per Card) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#0F2942]">
            {t(`${recommendations.length} Matched Facilities (6 Matching Reasons)`, `${recommendations.length}টি উপযুক্ত প্রতিষ্ঠান (৬টি কারণ)`)}
          </h2>
          <button type="button" onClick={() => setActivePage('provider')} className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5E6B] hover:underline">
            <RefreshCw className="w-3.5 h-3.5" />
            {t('Live Bed Updates →', 'বেড আপডেট →')}
          </button>
        </div>

        {recommendations.map((rec) => {
          const { institution } = rec;
          const hasLive = rec.liveVacantBeds !== undefined;
          return (
            <article key={institution.id} className="card-surface p-4 sm:p-5 border-l-4 border-l-[#0B5E6B] space-y-3">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-[#0B5E6B]">
                      {t(rec.matchTierLabelEn, rec.matchTierLabelBn)}
                    </span>
                    {institution.emergency24x7 ? (
                      <span className="rounded bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-800">
                        {t('24/7 Emergency', '২৪/৭ জরুরি')}
                      </span>
                    ) : institution.hasFreeOrSubsidizedCare ? (
                      <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {t('Free / Subsidized', 'বিনামূল্যে / ভর্তুকি')}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
                    {t(institution.name, institution.nameBn)}
                  </h3>
                  <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 tabular-nums">
                    <span className="font-medium text-slate-700">{institution.institutionType}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#0B5E6B]" />
                      {institution.area}, {institution.district} (~{institution.distanceKm} km)
                    </span>
                    <span>·</span>
                    <span className="font-mono">{institution.phone}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 tabular-nums">
                  <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-1.5 text-right">
                    <div className="text-base font-bold text-[#0F2942]">৳{institution.estimatedVisitCostBdt}</div>
                    <div className={`text-[11px] font-semibold ${rec.withinBudget ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {rec.withinBudget ? t('Within budget', 'বাজেটের মধ্যে') : t('Above budget', 'বাজেটের বেশি')}
                    </div>
                  </div>
                  {hasLive && (
                    <div className="rounded-md bg-white border border-slate-200 px-3 py-1.5 text-xs">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="text-[#0F2942]">{t('Vacant', 'খালি')}: {rec.liveVacantBeds}</span>
                        <span className="text-emerald-800">{t('Free', 'ফ্রি')}: {rec.liveFreeBeds}</span>
                        <span className="text-red-700">ICU: {rec.liveIcuBeds}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{rec.liveLastUpdated}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* 6 Clear Matching Reasons — Concise 2-Col Checklist */}
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5">
                {rec.reasons.map((r) => (
                  <div key={r.factor} className="flex items-start gap-1.5 text-xs leading-snug">
                    {r.matched ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong className="font-semibold text-[#0F2942]">{t(r.labelEn, r.labelBn)}: </strong>
                      <span className="text-slate-600">{t(r.detailEn, r.detailBn)}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-xs text-slate-500">
                  {institution.departmentsEn.slice(0, 4).map((d, i) => t(d, institution.departmentsBn[i] ?? d)).join(' · ')}
                </p>
                <div className="flex items-center gap-2">
                  <a href={`tel:${institution.phone}`} className="btn-secondary py-1.5 px-3 text-xs min-h-[34px]">
                    <Phone className="w-3.5 h-3.5 text-[#0B5E6B]" />
                    {t('Call', 'কল')}
                  </a>
                  <button
                    type="button"
                    onClick={() => setActivePage(hasLive || isEmergency ? 'emergency' : 'pathway')}
                    className={
                      hasLive || isEmergency
                        ? isEmergency
                          ? 'btn-emergency py-1.5 px-3 text-xs min-h-[34px]'
                          : 'btn-primary py-1.5 px-3 text-xs min-h-[34px]'
                        : 'btn-primary py-1.5 px-3 text-xs min-h-[34px]'
                    }
                  >
                    {hasLive || isEmergency ? <BedDouble className="w-3.5 h-3.5" /> : <Compass className="w-3.5 h-3.5" />}
                    {hasLive || isEmergency ? t('Check Beds', 'বেড দেখুন') : t('Plan Pathway', 'পথ দেখুন')}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Collapsible Full 12-Row Care Routing Guidelines Table */}
      <details className="card-surface overflow-hidden group">
        <summary className="cursor-pointer list-none px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
          <div>
            <span className="font-serif text-base font-bold text-[#0F2942]">
              {t('View all 12 care routing guidelines', 'সব ১২টি স্বাস্থ্যসেবা রাউটিং গাইডলাইন দেখুন')}
            </span>
            <span className="ml-2 text-xs text-slate-500">{t('(Reference table)', '(রেফারেন্স তালিকা)')}</span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-500 transition-transform group-open:rotate-180 shrink-0" />
        </summary>
        <RoutingReferenceTable
          categories={GUIDANCE_ROUTING_CATEGORIES}
          activeConcernId={concernId}
          onSelectConcern={selectFromTable}
        />
      </details>
    </div>
  );
};

export default GuidancePage;
