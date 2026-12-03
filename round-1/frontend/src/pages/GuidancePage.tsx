import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BadgeCheck,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  HeartPulse,
  Info,
  MapPin,
  Phone,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  UserCheck,
  Wallet,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import RoutingReferenceTable from '../components/guidance/RoutingReferenceTable';
import { useApp } from '../context/AppContext';
import {
  DISTRICTS,
  GUIDANCE_ROUTING_CATEGORIES,
  evaluateHealthcareGuidance,
} from '../data/mockData';
import {
  DistrictName,
  GuidanceConcernId,
  GuidanceReasonFactor,
  GuidanceUrgencyTier,
  TriageAssessmentResult,
} from '../types/healthcare';

function mapTriageToConcernId(triage: TriageAssessmentResult): GuidanceConcernId {
  const syms = triage.input.symptoms;
  if (syms.includes('chest_pain') || syms.includes('chest_tightness_palpitations')) {
    return 'severe_chest_pain';
  }
  if (syms.includes('stroke_signs')) {
    return 'stroke_warning';
  }
  if (syms.includes('severe_bleeding')) {
    return 'severe_accident_trauma';
  }
  if (
    syms.includes('pregnancy_danger') ||
    syms.includes('antenatal_routine') ||
    triage.recommendedCareNeed === 'maternal-prenatal'
  ) {
    return 'pregnancy_routine';
  }
  if (
    syms.includes('blood_sugar_check') ||
    triage.recommendedCareNeed === 'diabetes-followup'
  ) {
    return 'diabetes_management';
  }
  if (triage.input.age !== undefined && triage.input.age <= 14) {
    return 'childhood_illness';
  }
  if (triage.recommendedCareNeed === 'cardiac-checkup') {
    return 'severe_chest_pain';
  }
  return 'general_non_urgent';
}

const FACTOR_ICON: Record<
  GuidanceReasonFactor,
  React.ComponentType<{ className?: string }>
> = {
  specialty: Stethoscope,
  facilities: Building2,
  location: MapPin,
  cost: Wallet,
  availability: BedDouble,
  urgency: Activity,
};

const GuidancePage: React.FC = () => {
  const { t, hospitals, triageAssessment, setActivePage } = useApp();

  const [concernId, setConcernId] = useState<GuidanceConcernId>(() =>
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess'
      ? mapTriageToConcernId(triageAssessment)
      : 'severe_chest_pain'
  );
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | 'All'>(
    triageAssessment?.input.district ?? 'Dhaka'
  );
  const [maxBudgetBdt, setMaxBudgetBdt] = useState<number>(500);
  const [urgencyFilter, setUrgencyFilter] = useState<GuidanceUrgencyTier | 'all'>('all');

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const activeCategory = useMemo(
    () =>
      GUIDANCE_ROUTING_CATEGORIES.find((c) => c.id === concernId) ??
      GUIDANCE_ROUTING_CATEGORIES[0],
    [concernId]
  );

  const filteredCategories = useMemo(
    () =>
      urgencyFilter === 'all'
        ? GUIDANCE_ROUTING_CATEGORIES
        : GUIDANCE_ROUTING_CATEGORIES.filter((c) => c.urgencyTier === urgencyFilter),
    [urgencyFilter]
  );

  const recommendations = useMemo(
    () =>
      evaluateHealthcareGuidance({
        concernId,
        district: selectedDistrict,
        maxBudgetBdt,
        triageAssessment,
        liveHospitals: hospitals,
      }),
    [concernId, selectedDistrict, maxBudgetBdt, triageAssessment, hospitals]
  );

  const isEmergencyConcern =
    activeCategory.urgencyTier === 'emergency' ||
    triageAssessment?.urgency === 'emergency';

  const handleSyncFromTriage = () => {
    if (!triageAssessment || triageAssessment.urgency === 'unable_to_assess') return;
    const mapped = mapTriageToConcernId(triageAssessment);
    setConcernId(mapped);
    setUrgencyFilter('all');
    if (triageAssessment.input.district) {
      setSelectedDistrict(triageAssessment.input.district);
    }
  };

  const handleSelectConcernFromTable = (id: GuidanceConcernId) => {
    setConcernId(id);
    setUrgencyFilter('all');
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const urgencyPillClasses: Record<GuidanceUrgencyTier, string> = {
    emergency: 'bg-red-100 text-red-800 border-red-300',
    urgent: 'bg-orange-100 text-orange-800 border-orange-300',
    scheduled: 'bg-teal-100 text-teal-800 border-teal-300',
  };

  const urgencyDotClasses: Record<GuidanceUrgencyTier, string> = {
    emergency: 'bg-red-500',
    urgent: 'bg-orange-500',
    scheduled: 'bg-teal-500',
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-200 px-3 py-1 text-xs font-bold text-cyan-900">
              <Building2 className="w-3.5 h-3.5 text-cyan-700" />
              {t(
                'Feature 3 • Preliminary Healthcare Guidance Engine',
                'ফিচার ৩ • প্রাথমিক স্বাস্থ্যসেবা গাইডেন্স ইঞ্জিন'
              )}
            </span>
            <span className="badge-simulated">
              {t(
                'Round 1 Static UI Preview • 6-Factor Explainable Routing • Zero Backend / AI',
                'রাউন্ড ১ স্ট্যাটিক ইউআই প্রিভিউ • ৬-মাত্রিক স্বচ্ছ রাউটিং • ব্যাকএন্ড/এআইবিহীন'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {t(
              'Right Hospital, Right Department — First Time',
              'সঠিক হাসপাতাল, সঠিক বিভাগ — প্রথমবারেই'
            )}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            {t(
              'Stop wasting time and money visiting the wrong clinics. ShasthoSetu guides patients to the appropriate healthcare institution type across 12 illustrative categories and transparently explains WHY each center is recommended across 6 clinical and access factors.',
              'ভুল হাসপাতাল বা চেম্বারে ঘুরে সময় ও অর্থ নষ্ট রোধ করুন। স্বাস্থ্যসেতু ১২টি দৃষ্টান্তমূলক স্বাস্থ্য সমস্যার জন্য সঠিক হাসপাতাল ও বিভাগ দেখায় এবং ৬টি স্বচ্ছ মানদণ্ডে কেন সেই প্রতিষ্ঠানটি উপযুক্ত তা ব্যাখ্যা করে।'
            )}
          </p>
        </div>

        <a
          href="tel:999"
          className="btn-emergency self-start lg:self-auto text-xs sm:text-sm shrink-0"
        >
          <PhoneCall className="w-4 h-4" />
          {t('Acute Emergency? Call 999', 'তীব্র জরুরি অবস্থা? ৯৯৯ কল করুন')}
        </a>
      </div>

      {/* MANDATORY ILLUSTRATIVE ROUTING DISCLAIMER BANNER */}
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300/90 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong className="font-extrabold">
            {t(
              'Important Clinical Scope Notice: These are illustrative routing categories, not a complete symptom-to-diagnosis protocol. ',
              'গুরুত্বপূর্ণ ক্লিনিক্যাল নির্দেশিকা: এগুলো দৃষ্টান্তমূলক স্বাস্থ্যসেবা রাউটিং বিভাগ — কোনো সম্পূর্ণ উপসর্গ-থেকে-রোগ-নির্ণয় প্রোটোকল নয়। '
            )}
          </strong>
          {t(
            'ShasthoSetu facilitates transparent healthcare navigation and explains institution suitability across 6 factors without diagnosing disease or using opaque numeric scores. Always consult a licensed doctor, or call 999 immediately in emergencies.',
            'স্বাস্থ্যসেতু রোগ নির্ণয় বা অস্পষ্ট সংখ্যাগত স্কোর ছাড়াই ৬টি মানদণ্ডে স্বচ্ছ হাসপাতাল নির্দেশনা দেয়। সর্বদা নিবন্ধিত চিকিৎসকের পরামর্শ নিন এবং জরুরি অবস্থায় ৯৯৯-এ কল করুন।'
          )}
        </p>
      </div>

      {/* ACTIVE HEALTH RISK BAR TRIAGE CONTEXT BANNER */}
      {triageAssessment && (
        <HealthRiskBar
          result={triageAssessment}
          compact
          extraAction={
            triageAssessment.urgency !== 'unable_to_assess' ? (
              <button
                type="button"
                onClick={handleSyncFromTriage}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-3 py-2 text-xs font-bold text-white shadow-sm transition"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                {t('Sync Concern & Urgency from Triage', 'ট্রায়াজ থেকে সমস্যা ও জরুরিতা আনুন')}
              </button>
            ) : undefined
          }
        />
      )}

      {/* INTERACTIVE 12-CATEGORY CONCERN SELECTOR + LOCATION / BUDGET / URGENCY FILTERS */}
      <section className="card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
              {t(
                '1. Choose Health Concern, District, Budget & Urgency',
                '১. স্বাস্থ্য সমস্যা, জেলা, বাজেট ও জরুরিতার স্তর নির্বাচন করুন'
              )}
            </h2>
          </div>

          {/* Urgency Filter Segmented Control */}
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 border border-slate-200 gap-0.5">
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
                    const firstInGroup = GUIDANCE_ROUTING_CATEGORIES.find(
                      (c) => c.urgencyTier === opt.id
                    );
                    if (firstInGroup && activeCategory.urgencyTier !== opt.id) {
                      setConcernId(firstInGroup.id);
                    }
                  }
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  urgencyFilter === opt.id
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                {t(opt.en, opt.bn)}
              </button>
            ))}
          </div>
        </div>

        {/* 12 Concern Selection Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {filteredCategories.map((cat) => {
            const active = cat.id === concernId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setConcernId(cat.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition flex items-start justify-between gap-2 ${
                  active
                    ? cat.urgencyTier === 'emergency'
                      ? 'bg-red-600 border-red-700 text-white shadow-sm ring-2 ring-red-400/40'
                      : 'bg-teal-700 border-teal-800 text-white shadow-sm ring-2 ring-teal-500/30'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold leading-snug">
                    {t(cat.concernEn, cat.concernBn)}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 leading-snug ${
                      active ? 'text-white/90' : 'text-slate-500'
                    }`}
                  >
                    {t(cat.specialtyEn, cat.specialtyBn)}
                  </div>
                </div>
                <span
                  className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                    active ? 'bg-white' : urgencyDotClasses[cat.urgencyTier]
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Location & Budget Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label
              htmlFor="guidance-district"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              {t('District / Preferred Region', 'জেলা / পছন্দের এলাকা')}
            </label>
            <select
              id="guidance-district"
              value={selectedDistrict}
              onChange={(e) =>
                setSelectedDistrict(e.target.value as DistrictName | 'All')
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="All">
                {t('All Districts (Nationwide Institutes + Regional Hospitals)', 'সকল জেলা (জাতীয় ও আঞ্চলিক হাসপাতাল)')}
              </option>
              {DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {t(d.labelEn, d.labelBn)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="guidance-budget"
                className="text-xs font-bold text-slate-700"
              >
                {t('Target Max Initial Visit Cost (BDT)', 'সর্বোচ্চ প্রাথমিক ভিজিট বাজেট (টাকা)')}
              </label>
              <span className="font-mono text-sm font-black text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-md">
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
              className="w-full accent-teal-700 cursor-pointer mt-1"
            />
            <div className="flex justify-between text-[10px] font-semibold text-slate-500 mt-0.5">
              <span>৳50 (Govt Ticket)</span>
              <span>৳500</span>
              <span>৳2,000 BDT</span>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED DESTINATION SUMMARY CARD (PREVENTING WASTED RANDOM VISITS) */}
      <section
        ref={resultsRef}
        className={`rounded-3xl p-6 shadow-elevated border-2 ${
          isEmergencyConcern
            ? 'bg-gradient-to-br from-red-700 via-red-700 to-rose-800 text-white border-red-800'
            : 'bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-800 text-white border-teal-700'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                {isEmergencyConcern ? (
                  <AlertOctagon className="w-3.5 h-3.5 text-amber-200" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                )}
                {activeCategory.urgencyTier === 'emergency'
                  ? t('Immediate Emergency Destination', 'তাৎক্ষণিক জরুরি গন্তব্য')
                  : activeCategory.urgencyTier === 'urgent'
                    ? t('Same-Day Urgent Destination', 'আজই জরুরি গন্তব্য')
                    : t('Recommended Specialty Destination', 'সুপারিশকৃত বিশেষজ্ঞ গন্তব্য')}
              </span>
              <span className="text-xs font-semibold text-white/85">
                {t('Selected Concern:', 'নির্বাচিত সমস্যা:')}{' '}
                <strong>{t(activeCategory.concernEn, activeCategory.concernBn)}</strong>
              </span>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-white/75">
                {t('Appropriate Healthcare Institution / Department', 'উপযুক্ত স্বাস্থ্যসেবা প্রতিষ্ঠান / বিভাগ')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5">
                {t(activeCategory.destinationEn, activeCategory.destinationBn)}
              </h2>
            </div>

            {/* Required Facilities */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs font-bold text-white/80">
                {t('Key Facilities Needed:', 'প্রয়োজনীয় সুবিধাসমূহ:')}
              </span>
              {activeCategory.requiredFacilitiesEn.map((fac, idx) => (
                <span
                  key={fac}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 border border-white/20 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                  {t(fac, activeCategory.requiredFacilitiesBn[idx] ?? fac)}
                </span>
              ))}
            </div>

            {/* Preventing Wasted Visits Insight */}
            <div className="rounded-2xl bg-slate-950/30 border border-white/15 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-white/95">
              <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <strong className="font-extrabold text-amber-200">
                  {t('Preventing Wasted Visits: ', 'ভুল হাসপাতালে যাতায়াত রোধ: ')}
                </strong>
                <span>
                  {t(
                    activeCategory.avoidRandomVisitNoteEn,
                    activeCategory.avoidRandomVisitNoteBn
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Direct Action Handoffs */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-white/80">
              {t('Next-Step Care Coordination', 'পরবর্তী সেবা সমন্বয়')}
            </div>

            {isEmergencyConcern ? (
              <>
                <a
                  href="tel:999"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-red-700 hover:bg-red-50 px-4 py-3 text-sm font-black shadow-md transition"
                >
                  <PhoneCall className="w-4 h-4" />
                  {t('Call 999 Emergency Hotline', '৯৯৯ জরুরি হটলাইনে কল করুন')}
                </a>
                <button
                  type="button"
                  onClick={() => setActivePage('emergency')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950/40 hover:bg-slate-950/60 border border-white/25 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
                >
                  <BedDouble className="w-4 h-4 text-amber-200" />
                  {t('Emergency ICU & Ambulance Hub', 'জরুরি আইসিইউ ও অ্যাম্বুলেন্স হাব')}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('triage')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
                >
                  <HeartPulse className="w-4 h-4" />
                  {t('Verify on Health Risk Bar Triage', 'হেলথ রিস্ক ট্রায়াজ যাচাই করুন')}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActivePage('pathway')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-teal-900 hover:bg-teal-50 px-4 py-3 text-sm font-black shadow-md transition"
                >
                  <Compass className="w-4 h-4 text-teal-700" />
                  {t('Coordinate Affordable Care Pathway', 'সাশ্রয়ী চিকিৎসা পথ সমন্বয় করুন')}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('triage')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950/35 hover:bg-slate-950/55 border border-white/20 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
                >
                  <HeartPulse className="w-4 h-4 text-emerald-300" />
                  {t('Check Urgency on Health Risk Bar', 'হেলথ রিস্ক বারে জরুরিতা দেখুন')}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('agent')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
                >
                  <UserCheck className="w-4 h-4 text-emerald-300" />
                  {t('Book via Community Agent Portal', 'এজেন্ট পোর্টালের মাধ্যমে বুক করুন')}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* EXPLAINABLE 6-FACTOR INSTITUTION RECOMMENDATION CARDS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                {t(
                  'Explainable 6-Factor Institution Matching (Zero Opaque Scores)',
                  '৬-মাত্রিক স্বচ্ছ প্রতিষ্ঠান সুপারিশ (কোনো অস্পষ্ট স্কোর নয়)'
                )}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {t(
                `${recommendations.length} Recommended Healthcare Institution${recommendations.length === 1 ? '' : 's'} for "${activeCategory.concernEn}"`,
                `"${activeCategory.concernBn}"-এর জন্য ${recommendations.length}টি সুপারিশকৃত স্বাস্থ্যসেবা প্রতিষ্ঠান`
              )}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('provider')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t('Test Live Bed Sync in Provider Demo →', 'প্রোভাইডার ডেমোতে লাইভ বেড সিঙ্ক দেখুন →')}
          </button>
        </div>

        <div className="space-y-5">
          {recommendations.map((rec) => {
            const { institution } = rec;
            const hasLiveHospitalLink = rec.liveVacantBeds !== undefined;

            return (
              <article
                key={institution.id}
                className="card-surface p-5 sm:p-6 space-y-4 border-l-4 border-l-teal-600"
              >
                {/* Card Top Header */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold text-teal-900">
                        <BadgeCheck className="w-3.5 h-3.5 text-teal-700" />
                        {t(rec.matchTierLabelEn, rec.matchTierLabelBn)}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {institution.institutionType}
                      </span>
                      {institution.emergency24x7 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                          <Clock className="w-3 h-3" />
                          {t('24/7 Emergency', '২৪/৭ জরুরি বিভাগ')}
                        </span>
                      )}
                      {institution.hasFreeOrSubsidizedCare && (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {t('Free / Subsidized Available', 'বিনামূল্যে / ভর্তুকি উপলব্ধ')}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                      {t(institution.name, institution.nameBn)}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-teal-700" />
                        {institution.area}, {institution.district} (~{institution.distanceKm} km)
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {institution.phone}
                      </span>
                    </div>
                  </div>

                  {/* Cost + Live Bed Snapshot Box */}
                  <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3 shrink-0">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-right min-w-[130px]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {t('Est. Visit Cost', 'আনুমানিক ভিজিট')}
                      </div>
                      <div className="text-xl font-black text-teal-800 mt-0.5">
                        ৳{institution.estimatedVisitCostBdt}
                      </div>
                      <div
                        className={`text-[10px] font-bold ${
                          rec.withinBudget ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {rec.withinBudget
                          ? t('Within Budget', 'বাজেটের মধ্যে')
                          : t('Above Target Filter', 'বাজেটের বেশি')}
                      </div>
                    </div>

                    {hasLiveHospitalLink && (
                      <div className="rounded-xl bg-teal-50/80 border border-teal-200 px-3.5 py-2.5 text-xs min-w-[185px]">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            {t('Live Bed Sync', 'লাইভ বেড সিঙ্ক')}
                          </span>
                          <span className="font-semibold normal-case text-teal-700">
                            {rec.liveLastUpdated}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 font-extrabold text-slate-900">
                          <span>
                            {rec.liveVacantBeds}{' '}
                            <span className="text-[10px] font-semibold text-slate-500">
                              {t('Vacant', 'খালি')}
                            </span>
                          </span>
                          <span className="text-emerald-700">
                            {rec.liveFreeBeds}{' '}
                            <span className="text-[10px] font-semibold text-emerald-700">
                              {t('Free', 'ফ্রি')}
                            </span>
                          </span>
                          <span className="text-red-700">
                            {rec.liveIcuBeds}{' '}
                            <span className="text-[10px] font-semibold text-red-700">ICU</span>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 6-FACTOR "WHY THIS INSTITUTION IS RECOMMENDED" EXPLAINABILITY GRID */}
                <div className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                      {t(
                        'Why This Institution Is Recommended (6 Transparent Factors)',
                        'কেন এই প্রতিষ্ঠানটি সুপারিশ করা হয়েছে (৬টি স্বচ্ছ মানদণ্ড)'
                      )}
                    </h4>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                        urgencyPillClasses[activeCategory.urgencyTier]
                      }`}
                    >
                      {t(activeCategory.specialtyEn, activeCategory.specialtyBn)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {rec.reasons.map((reason) => {
                      const FactorIcon = FACTOR_ICON[reason.factor];
                      return (
                        <div
                          key={reason.factor}
                          className={`rounded-xl border p-3 space-y-1 ${
                            reason.matched
                              ? 'bg-white border-emerald-200/90'
                              : 'bg-amber-50/40 border-amber-200/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                              <FactorIcon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  reason.matched ? 'text-teal-700' : 'text-amber-600'
                                }`}
                              />
                              {t(reason.labelEn, reason.labelBn)}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                                reason.matched
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {reason.matched
                                ? t('Matched', 'উপযুক্ত')
                                : t('Note', 'দ্রষ্টব্য')}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {t(reason.detailEn, reason.detailBn)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {institution.departmentsEn.slice(0, 4).map((dept, idx) => (
                      <span
                        key={dept}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        {t(dept, institution.departmentsBn[idx] ?? dept)}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${institution.phone}`}
                      className="btn-secondary py-2 text-xs"
                    >
                      <Phone className="w-3.5 h-3.5 text-teal-700" />
                      {t('Call Desk', 'কল করুন')}
                    </a>
                    {hasLiveHospitalLink || isEmergencyConcern ? (
                      <button
                        type="button"
                        onClick={() => setActivePage('emergency')}
                        className={
                          isEmergencyConcern
                            ? 'btn-emergency py-2 text-xs'
                            : 'btn-primary py-2 text-xs'
                        }
                      >
                        <BedDouble className="w-3.5 h-3.5" />
                        {t('Check Live Beds & Ambulance', 'লাইভ বেড ও অ্যাম্বুলেন্স দেখুন')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActivePage('pathway')}
                        className="btn-primary py-2 text-xs"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        {t('Plan Affordable Pathway', 'সাশ্রয়ী পথ দেখুন')}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 12-CATEGORY INTERACTIVE ROUTING REFERENCE TABLE */}
      <RoutingReferenceTable
        categories={GUIDANCE_ROUTING_CATEGORIES}
        activeConcernId={concernId}
        onSelectConcern={handleSelectConcernFromTable}
      />
    </div>
  );
};

export default GuidancePage;
