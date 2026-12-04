import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  BadgeCheck,
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
  HandHeart,
  HeartPulse,
  MapPin,
  Phone,
  PhoneCall,
  Pill,
  Stethoscope,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import { useApp } from '../context/AppContext';
import {
  CARE_NEED_OPTIONS,
  DIAGNOSTIC_CENTERS,
  DISTRICTS,
  DOCTORS,
  INCOME_TIER_OPTIONS,
  SUBSIDY_PROGRAMS,
} from '../data/mockData';
import {
  CareNeedCategory,
  DiagnosticCenter,
  DiagnosticTestPrice,
  DistrictName,
  Doctor,
  IncomeTier,
  MedicineItem,
  Pharmacy,
  SubsidyProgram,
} from '../types/healthcare';

type PriorityMode = 'cost' | 'distance' | 'balanced';

const INCOME_RANK: Record<IncomeTier, number> = { 'ultra-low': 0, low: 1, 'lower-middle': 2, standard: 3 };

function comparePriority(mode: PriorityMode, costA: number, distA: number, costB: number, distB: number, scale: number) {
  if (mode === 'cost') return costA - costB || distA - distB;
  if (mode === 'distance') return distA - distB || costA - costB;
  return (costA / scale) * 0.55 + (distA / 5) * 0.45 - ((costB / scale) * 0.55 + (distB / 5) * 0.45);
}

interface DiagnosticMatch {
  center: DiagnosticCenter;
  tests: DiagnosticTestPrice[];
  totalPriceBdt: number;
  totalMarketAvgBdt: number;
}

interface PharmacyMatch {
  pharmacy: Pharmacy;
  medicines: MedicineItem[];
  totalPriceBdt: number;
  inStockCount: number;
}

const PathwayPage: React.FC = () => {
  const { t, pharmacies, reservedMedicineIds, toggleReserveMedicine, setActivePage, triageAssessment } = useApp();

  const [needCategory, setNeedCategory] = useState<CareNeedCategory>(
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess'
      ? triageAssessment.recommendedCareNeed
      : 'fever-dengue'
  );
  const [district, setDistrict] = useState<DistrictName | 'All'>(triageAssessment?.input.district ?? 'Dhaka');
  const [maxBudgetBdt, setMaxBudgetBdt] = useState<number>(1500);
  const [incomeTier, setIncomeTier] = useState<IncomeTier>('low');
  const [priority, setPriority] = useState<PriorityMode>('balanced');
  const [bookedDoctorKey, setBookedDoctorKey] = useState<string | null>(null);
  const [bookedLabKey, setBookedLabKey] = useState<string | null>(null);
  const [slotIdx, setSlotIdx] = useState<number>(0);

  useEffect(() => {
    if (triageAssessment && triageAssessment.urgency !== 'unable_to_assess') {
      setNeedCategory(triageAssessment.recommendedCareNeed);
      if (triageAssessment.input.district) setDistrict(triageAssessment.input.district);
      setSlotIdx(0);
    }
  }, [triageAssessment]);

  const syncTriage = () => {
    if (!triageAssessment || triageAssessment.urgency === 'unable_to_assess') return;
    setNeedCategory(triageAssessment.recommendedCareNeed);
    setDistrict(triageAssessment.input.district ?? 'All');
    setSlotIdx(0);
  };

  const triageSynced =
    !!triageAssessment &&
    needCategory === triageAssessment.recommendedCareNeed &&
    (!triageAssessment.input.district || district === triageAssessment.input.district);

  const currentNeed = useMemo(
    () => CARE_NEED_OPTIONS.find((o) => o.value === needCategory) ?? CARE_NEED_OPTIONS[0],
    [needCategory]
  );

  const subsidizedEligible = INCOME_RANK[incomeTier] <= INCOME_RANK.low || maxBudgetBdt <= 1200;

  const doctorResult = useMemo(() => {
    const suitable = DOCTORS.filter((d) => d.categoryTags.includes(needCategory));
    const local = district === 'All' ? suitable : suitable.filter((d) => d.district === district);
    const pool = local.length > 0 ? local : suitable;
    const fee = (d: Doctor) => (subsidizedEligible && d.subsidizedFeeBdt !== undefined ? d.subsidizedFeeBdt : d.consultationFeeBdt);
    const chosen = [...pool].sort((a, b) => comparePriority(priority, fee(a), a.distanceKm, fee(b), b.distanceKm, 1000))[0];
    return { doctor: chosen, effectiveFeeBdt: chosen ? fee(chosen) : 0, isExactDistrict: district === 'All' || local.length > 0 };
  }, [needCategory, district, priority, subsidizedEligible]);

  const diagnosticResult = useMemo<DiagnosticMatch | null>(() => {
    const list: (DiagnosticMatch & { local: boolean })[] = [];
    for (const center of DIAGNOSTIC_CENTERS) {
      const matched = center.tests.filter(
        (test) =>
          currentNeed.recommendedTests.some((r) => test.testName.toLowerCase().includes(r.toLowerCase().split(' ')[0])) ||
          test.category === needCategory
      );
      if (!matched.length) continue;
      const tests = matched.slice(0, 2);
      list.push({
        center,
        tests,
        totalPriceBdt: tests.reduce((s, x) => s + x.priceBdt, 0),
        totalMarketAvgBdt: tests.reduce((s, x) => s + x.marketAvgBdt, 0),
        local: district === 'All' || center.district === district,
      });
    }
    if (!list.length) return null;
    const local = list.filter((c) => c.local);
    const pool = local.length > 0 ? local : list;
    return [...pool].sort((a, b) => comparePriority(priority, a.totalPriceBdt, a.center.distanceKm, b.totalPriceBdt, b.center.distanceKm, 1200))[0];
  }, [currentNeed, needCategory, district, priority]);

  const pharmacyResult = useMemo<PharmacyMatch | null>(() => {
    const list: (PharmacyMatch & { local: boolean })[] = [];
    for (const ph of pharmacies) {
      const meds = ph.medicines.filter((m) =>
        currentNeed.recommendedMedicines.some((r) => {
          const kw = r.toLowerCase().split(' ')[0];
          return m.name.toLowerCase().includes(kw) || m.genericName.toLowerCase().includes(kw);
        })
      );
      if (!meds.length) continue;
      list.push({
        pharmacy: ph,
        medicines: meds,
        totalPriceBdt: meds.reduce((s, m) => s + m.priceBdt, 0),
        inStockCount: meds.filter((m) => m.stockStatus !== 'Out of Stock').length,
        local: district === 'All' || ph.district === district,
      });
    }
    if (!list.length) {
      const fb = pharmacies.find((p) => district === 'All' || p.district === district) ?? pharmacies[0];
      if (!fb) return null;
      const meds = fb.medicines.slice(0, 2);
      return { pharmacy: fb, medicines: meds, totalPriceBdt: meds.reduce((s, m) => s + m.priceBdt, 0), inStockCount: meds.filter((m) => m.stockStatus !== 'Out of Stock').length };
    }
    const local = list.filter((c) => c.local);
    const pool = local.length > 0 ? local : list;
    return [...pool].sort(
      (a, b) =>
        b.inStockCount - a.inStockCount ||
        comparePriority(priority, a.totalPriceBdt, a.pharmacy.distanceKm, b.totalPriceBdt, b.pharmacy.distanceKm, 400)
    )[0];
  }, [pharmacies, currentNeed, district, priority]);

  const eligibleSubsidies = useMemo<SubsidyProgram[]>(() => {
    const rank = maxBudgetBdt <= 1200 ? Math.min(INCOME_RANK[incomeTier], INCOME_RANK.low) : INCOME_RANK[incomeTier];
    return SUBSIDY_PROGRAMS.filter(
      (p) =>
        p.applicableCategories.includes(needCategory) &&
        (district === 'All' || p.districtsCovered.includes(district)) &&
        rank <= INCOME_RANK[p.maxIncomeTier]
    ).sort((a, b) => b.estimatedBenefitBdt - a.estimatedBenefitBdt);
  }, [needCategory, district, incomeTier, maxBudgetBdt]);

  const cost = useMemo(() => {
    const doc = doctorResult.effectiveFeeBdt;
    const lab = diagnosticResult?.totalPriceBdt ?? 0;
    const med = pharmacyResult?.totalPriceBdt ?? 0;
    const gross = doc + lab + med;
    const aid = Math.min(Math.round(gross * 0.55), eligibleSubsidies[0]?.estimatedBenefitBdt ?? 0);
    const net = Math.max(0, gross - aid);
    const market = currentNeed.standardUncoordinatedCostBdt;
    const saved = Math.max(0, market - net);
    const pct = market > 0 ? Math.round((saved / market) * 100) : 0;
    return { doc, lab, med, aid, net, market, saved, pct, withinBudget: net <= maxBudgetBdt };
  }, [doctorResult, diagnosticResult, pharmacyResult, eligibleSubsidies, currentNeed, maxBudgetBdt]);

  const docKey = doctorResult.doctor ? `${doctorResult.doctor.id}-${slotIdx}` : '';
  const labKey = diagnosticResult ? `${diagnosticResult.center.id}-${needCategory}` : '';

  return (
    <div className="space-y-5 pb-8">
      {/* Compact 1-Row Header */}
      <header className="medical-page-header">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              {t('Affordable Care Pathway', 'সাশ্রয়ী চিকিৎসা পথ')}
            </h1>
            <span className="badge-simulated">{t('Round 1 simulated', 'রাউন্ড ১ সিমুলেটেড')}</span>
          </div>
          <p className="text-sm text-slate-600">
            {t(
              'Match a BMDC-verified doctor, accredited lab, nearby pharmacy, and eligible Govt/NGO aid in one budget-aware plan.',
              'একই বাজেট-বান্ধব পরিকল্পনায় বিএমডিসি-যাচাইকৃত ডাক্তার, অনুমোদিত ল্যাব, নিকটস্থ ফার্মেসি ও সরকারি-এনজিও সহায়তা দেখুন।'
            )}
          </p>
        </div>
      </header>

      {/* Active Triage Banner + Emergency Redirect */}
      {triageAssessment && (
        <div className="space-y-3">
          <HealthRiskBar
            result={triageAssessment}
            compact
            showActions={false}
            extraAction={
              triageAssessment.urgency !== 'unable_to_assess' ? (
                <button
                  type="button"
                  onClick={syncTriage}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white ${
                    triageSynced ? 'bg-emerald-700' : 'bg-[#0B5E6B] hover:bg-[#084C57]'
                  }`}
                >
                  {triageSynced ? <Check className="w-3.5 h-3.5" /> : <HeartPulse className="w-3.5 h-3.5" />}
                  {triageSynced ? t('Triage Synced', 'ট্রায়াজ যুক্ত') : t('Sync Triage', 'ট্রায়াজ প্রয়োগ')}
                </button>
              ) : undefined
            }
          />
          {triageAssessment.urgency === 'emergency' && (
            <div role="alert" className="clinical-notice-danger flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertOctagon className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-red-950">
                  <strong className="font-bold">{t('Emergency detected: ', 'জরুরি সতর্কতা: ')}</strong>
                  {t('Do not wait for an outpatient booking. Call 999 now or open the Emergency Hub.', 'সিরিয়ালের অপেক্ষা করবেন না। এখনই ৯৯৯ কল করুন বা জরুরি হাবে যান।')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a href="tel:999" className="btn-emergency py-1.5 px-3 text-xs min-h-[36px]">
                  <PhoneCall className="w-3.5 h-3.5" />
                  {t('Call 999', '৯৯৯ কল')}
                </a>
                <button type="button" onClick={() => setActivePage('emergency')} className="btn-secondary py-1.5 px-3 text-xs min-h-[36px]">
                  <BedDouble className="w-3.5 h-3.5 text-red-700" />
                  {t('Emergency Hub', 'জরুরি হাব')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Simple 3-Field Filter Bar */}
      <section className="card-surface p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="pathway-need" className="block text-xs font-semibold text-slate-700 mb-1">
              {t('Health Need', 'চিকিৎসার প্রয়োজন')}
            </label>
            <select
              id="pathway-need"
              value={needCategory}
              onChange={(e) => { setNeedCategory(e.target.value as CareNeedCategory); setSlotIdx(0); }}
              className="medical-input py-2"
            >
              {CARE_NEED_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{t(o.labelEn, o.labelBn)}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pathway-district" className="block text-xs font-semibold text-slate-700 mb-1">
              {t('District', 'জেলা')}
            </label>
            <select
              id="pathway-district"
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
              <label htmlFor="pathway-budget" className="text-xs font-semibold text-slate-700">
                {t('Max Budget (BDT)', 'সর্বোচ্চ বাজেট')}
              </label>
              <span className="font-mono text-xs font-bold text-[#0B5E6B] bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 rounded tabular-nums">
                ৳{maxBudgetBdt.toLocaleString()}
              </span>
            </div>
            <input
              id="pathway-budget"
              type="range"
              min={500}
              max={5000}
              step={100}
              value={maxBudgetBdt}
              onChange={(e) => setMaxBudgetBdt(Number(e.target.value))}
              className="w-full accent-[#0B5E6B] cursor-pointer"
            />
          </div>
        </div>

        <details className="pt-2 border-t border-slate-100 group">
          <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5E6B] hover:underline">
            <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
            {t('Income tier & priority options', 'আয়ের স্তর ও অগ্রাধিকার')}
          </summary>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5">
            <div>
              <label htmlFor="pathway-income" className="block text-xs font-semibold text-slate-700 mb-1">
                {t('Household Income Tier', 'মাসিক আয়ের স্তর')}
              </label>
              <select
                id="pathway-income"
                value={incomeTier}
                onChange={(e) => setIncomeTier(e.target.value as IncomeTier)}
                className="medical-input py-1.5 text-xs"
              >
                {INCOME_TIER_OPTIONS.map((tier) => (
                  <option key={tier.value} value={tier.value}>{t(tier.labelEn, tier.labelBn)}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1">{t('Priority', 'অগ্রাধিকার')}</span>
              <div className="grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-0.5 border border-slate-200">
                {(
                  [
                    { id: 'cost', en: 'Lowest Cost', bn: 'কম খরচ' },
                    { id: 'distance', en: 'Nearest', bn: 'নিকটতম' },
                    { id: 'balanced', en: 'Balanced', bn: 'সুষম' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPriority(m.id)}
                    className={`rounded py-1.5 text-xs font-semibold ${priority === m.id ? 'bg-[#0B5E6B] text-white' : 'text-slate-700 hover:bg-white'}`}
                  >
                    {t(m.en, m.bn)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </details>
      </section>

      {/* Clean 1-Box Cost & Savings Summary */}
      <section className="card-surface border-t-4 border-t-emerald-700 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center tabular-nums">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0B5E6B]">{t('Total Estimated Cost', 'আনুমানিক মোট খরচ')}</p>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942]">৳{cost.net.toLocaleString()}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {t(`Doc ৳${cost.doc} + Lab ৳${cost.lab} + Med ৳${cost.med}${cost.aid > 0 ? ` − Aid ৳${cost.aid}` : ''}`, `ডাক্তার ৳${cost.doc} + ল্যাব ৳${cost.lab} + ওষুধ ৳${cost.med}${cost.aid > 0 ? ` − সহায়তা ৳${cost.aid}` : ''}`)}
            </p>
          </div>

          <div className="md:border-x md:border-slate-200 md:px-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Market Cost', 'বাজার খরচ')}</p>
            <p className="text-xl sm:text-2xl font-bold text-slate-400 line-through decoration-red-700/60">৳{cost.market.toLocaleString()}</p>
            <div className="h-2 w-full rounded bg-slate-200 overflow-hidden mt-2">
              <div
                className="h-full rounded bg-emerald-700 transition-all duration-300"
                style={{ width: `${Math.max(8, Math.min(100, Math.round((cost.net / Math.max(1, cost.market)) * 100)))}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between gap-2">
            <div className="md:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">{t('Estimated Saved', 'সম্ভাব্য সাশ্রয়')}</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-900">
                ৳{cost.saved.toLocaleString()} <span className="text-sm font-sans font-semibold text-emerald-800">({cost.pct}%)</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${cost.withinBudget ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
                <CheckCircle2 className="w-3 h-3" />
                {cost.withinBudget ? t('Within Budget', 'বাজেটের মধ্যে') : t('Over Budget', 'বাজেটের বেশি')}
              </span>
              {eligibleSubsidies.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-[#0B5E6B]">
                  <HandHeart className="w-3 h-3" />
                  {t(`${eligibleSubsidies.length} Aid Eligible`, `${eligibleSubsidies.length}টি সহায়তা`)}
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
          {t(
            'Planning estimate only (not diagnosis). Clinical fit comes first — BMDC-verified doctors & accredited labs only (SDG 3.8.2).',
            'এটি শুধু ব্যয় পরিকল্পনা (রোগ নির্ণয় নয়)। চিকিৎসার উপযোগিতা সবার আগে — বিএমডিসি-যাচাইকৃত ডাক্তার ও অনুমোদিত ল্যাব (এসডিজি ৩.৮.২)।'
          )}
        </p>
      </section>

      {/* Crisp 2x2 Matched Care Steps */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Doctor */}
        <article className="card-surface p-4 flex flex-col justify-between gap-3 border-t-4 border-t-[#0B5E6B]">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0B5E6B] flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5" />
                  {t('1. Doctor', '১. চিকিৎসক')}
                </p>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
                  {doctorResult.doctor ? t(doctorResult.doctor.name, doctorResult.doctor.nameBn) : t('No match', 'তথ্য নেই')}
                </h2>
              </div>
              {doctorResult.doctor && (
                <span className="inline-flex items-center gap-1 rounded bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-[#0B5E6B] shrink-0">
                  <BadgeCheck className="w-3 h-3" />
                  {doctorResult.doctor.verifiedBmdc}
                </span>
              )}
            </div>

            {doctorResult.doctor && (
              <>
                <p className="text-xs text-slate-600">
                  <strong className="text-[#0F2942]">{doctorResult.doctor.qualifications}</strong> · {t(doctorResult.doctor.specialty, doctorResult.doctor.specialtyBn)}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1 tabular-nums">
                  <MapPin className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                  {doctorResult.doctor.chamberLocation} · {doctorResult.doctor.district} ({doctorResult.doctor.distanceKm} km)
                </p>
                {!doctorResult.isExactDistrict && (
                  <p className="text-xs text-[#0B5E6B]">{t(`Tele-consult available from ${district}.`, `${district} থেকে টেলি-কনসাল্ট উপলব্ধ।`)}</p>
                )}

                <div className="rounded-md bg-slate-50 border border-slate-200 p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-slate-700">{t('Visit Fee', 'ভিজিট ফি')}</span>
                    <span>
                      <strong className="text-base text-[#0F2942]">৳{doctorResult.effectiveFeeBdt}</strong>
                      {subsidizedEligible && doctorResult.doctor.subsidizedFeeBdt !== undefined && doctorResult.doctor.subsidizedFeeBdt < doctorResult.doctor.consultationFeeBdt && (
                        <span className="ml-1.5 text-slate-400 line-through">৳{doctorResult.doctor.consultationFeeBdt}</span>
                      )}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {doctorResult.doctor.nextSlots.map((slot, i) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSlotIdx(i)}
                        className={`rounded px-2 py-1 text-xs font-semibold border ${slotIdx === i ? 'bg-[#0B5E6B] border-[#0B5E6B] text-white' : 'bg-white border-slate-300 text-slate-700'}`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {doctorResult.doctor && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <a href={`tel:${doctorResult.doctor.phone}`} className="text-xs font-mono font-semibold text-slate-600 hover:text-[#0B5E6B]">
                <Phone className="w-3 h-3 inline mr-1" />
                {doctorResult.doctor.phone}
              </a>
              <button
                type="button"
                onClick={() => setBookedDoctorKey(bookedDoctorKey === docKey ? null : docKey)}
                className={bookedDoctorKey === docKey ? 'inline-flex items-center gap-1 rounded-md bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold min-h-[34px]' : 'btn-primary py-1.5 px-3 text-xs min-h-[34px]'}
              >
                {bookedDoctorKey === docKey ? <Check className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                {bookedDoctorKey === docKey ? t('Booked (Demo)', 'বুক হয়েছে') : t('Book Slot (Demo)', 'স্লট বুক করুন')}
              </button>
            </div>
          )}
        </article>

        {/* 2. Lab Test */}
        <article className="card-surface p-4 flex flex-col justify-between gap-3 border-t-4 border-t-[#0B5E6B]">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0B5E6B] flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5" />
                  {t('2. Lab Test', '২. ল্যাব টেস্ট')}
                </p>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
                  {diagnosticResult ? t(diagnosticResult.center.name, diagnosticResult.center.nameBn) : t('No lab matched', 'কোনো ল্যাব নেই')}
                </h2>
              </div>
              {diagnosticResult && (
                <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 shrink-0">
                  {diagnosticResult.center.type}
                </span>
              )}
            </div>

            {diagnosticResult && (
              <>
                <p className="text-xs text-slate-600 tabular-nums">
                  {diagnosticResult.center.area} ({diagnosticResult.center.distanceKm} km) · {diagnosticResult.center.accreditation} · {diagnosticResult.center.openingHours}
                </p>
                <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50/70">
                  {diagnosticResult.tests.map((test) => (
                    <div key={test.testCode} className="px-3 py-2 flex items-center justify-between gap-2 text-xs tabular-nums">
                      <div>
                        <p className="font-semibold text-[#0F2942]">{t(test.testName, test.testNameBn)}</p>
                        <p className="text-slate-500">{test.reportDeliveryLabel} · {t('Avg', 'গড়')} ৳{test.marketAvgBdt}</p>
                      </div>
                      <strong className="text-sm text-[#0F2942] shrink-0">৳{test.priceBdt}</strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {diagnosticResult && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 tabular-nums">
              <span className="text-xs font-semibold text-slate-700">
                {t('Subtotal:', 'মোট:')} <strong className="text-[#0F2942]">৳{diagnosticResult.totalPriceBdt}</strong>{' '}
                <span className="text-slate-400 line-through font-normal">৳{diagnosticResult.totalMarketAvgBdt}</span>
              </span>
              <button
                type="button"
                onClick={() => setBookedLabKey(bookedLabKey === labKey ? null : labKey)}
                className={bookedLabKey === labKey ? 'inline-flex items-center gap-1 rounded-md bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold min-h-[34px]' : 'btn-secondary py-1.5 px-3 text-xs min-h-[34px]'}
              >
                {bookedLabKey === labKey ? <Check className="w-3.5 h-3.5" /> : null}
                {bookedLabKey === labKey ? t('Reserved (Demo)', 'বুক হয়েছে') : t('Reserve Lab (Demo)', 'ল্যাব বুক করুন')}
              </button>
            </div>
          )}
        </article>

        {/* 3. Medicine */}
        <article className="card-surface p-4 flex flex-col justify-between gap-3 border-t-4 border-t-[#0B5E6B]">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0B5E6B] flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5" />
                  {t('3. Medicine', '৩. ওষুধ')}
                </p>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
                  {pharmacyResult ? t(pharmacyResult.pharmacy.name, pharmacyResult.pharmacy.nameBn) : t('No pharmacy found', 'কোনো ফার্মেসি নেই')}
                </h2>
              </div>
              {pharmacyResult && <span className="text-[11px] text-slate-500 shrink-0">{pharmacyResult.pharmacy.lastUpdated}</span>}
            </div>

            {pharmacyResult && (
              <>
                <p className="text-xs text-slate-600 tabular-nums">
                  {pharmacyResult.pharmacy.area} ({pharmacyResult.pharmacy.distanceKm} km) · {pharmacyResult.pharmacy.openingHours}
                </p>
                <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50/70">
                  {pharmacyResult.medicines.map((m) => {
                    const reserved = reservedMedicineIds.includes(m.id);
                    const clr = m.stockStatus === 'In Stock' ? 'text-emerald-800' : m.stockStatus === 'Low Stock' ? 'text-amber-800' : 'text-red-700';
                    return (
                      <div key={m.id} className="px-3 py-2 space-y-0.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F2942]">
                              {m.name} <span className={`font-medium ${clr}`}>· {m.stockStatus}</span>
                            </p>
                            <p className="text-slate-500">{m.genericName} ({m.packUnit})</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums">
                            <strong className="text-sm text-[#0F2942]">৳{m.priceBdt}</strong>
                            <button
                              type="button"
                              disabled={m.stockStatus === 'Out of Stock'}
                              onClick={() => toggleReserveMedicine(m.id)}
                              className={`rounded px-2 py-1 text-xs font-semibold border disabled:opacity-40 ${reserved ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B5E6B]'}`}
                            >
                              {reserved ? t('Reserved', 'রিজার্ভড') : t('Reserve', 'রিজার্ভ')}
                            </button>
                          </div>
                        </div>
                        {m.genericAlternativeName && (
                          <p className="text-[11px] text-[#0B5E6B] tabular-nums">
                            {t('Generic:', 'জেনেরিক:')} {m.genericAlternativeName} (৳{m.genericAlternativePriceBdt})
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="clinical-notice-warn text-xs py-2">
                  <strong className="font-semibold">{t('Pharmacist review: ', 'ফার্মাসিস্ট পরামর্শ: ')}</strong>
                  {t(
                    'Always consult a licensed pharmacist or doctor before switching to a generic alternative or taking prescription medicines.',
                    'জেনেরিক বিকল্প বা প্রেসক্রিপশন ওষুধ নেওয়ার আগে অবশ্যই নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের পরামর্শ নিন।'
                  )}
                </p>
              </>
            )}
          </div>

          {pharmacyResult && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs tabular-nums">
              <span className="font-semibold text-slate-700">{t('Est. Meds:', 'ওষুধ:')} <strong className="text-[#0F2942]">৳{pharmacyResult.totalPriceBdt}</strong></span>
              <button type="button" onClick={() => setActivePage('medicines')} className="font-semibold text-[#0B5E6B] hover:underline">
                {t('Compare Pharmacies →', 'সব ফার্মেসি →')}
              </button>
            </div>
          )}
        </article>

        {/* 4. Govt / NGO Aid */}
        <article className="card-surface p-4 flex flex-col justify-between gap-3 border-t-4 border-t-emerald-700">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                  <HandHeart className="w-3.5 h-3.5" />
                  {t('4. Govt & NGO Aid', '৪. সরকারি ও এনজিও সহায়তা')}
                </p>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
                  {t(`${eligibleSubsidies.length} Eligible Aid Program${eligibleSubsidies.length === 1 ? '' : 's'}`, `${eligibleSubsidies.length}টি প্রযোজ্য সহায়তা`)}
                </h2>
              </div>
              <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 shrink-0">SDG 3.8.2</span>
            </div>

            {eligibleSubsidies.length > 0 ? (
              <div className="divide-y divide-emerald-200/70 rounded-md border border-emerald-200 bg-emerald-50/40">
                {eligibleSubsidies.map((p) => (
                  <div key={p.id} className="p-2.5 space-y-1 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-emerald-800">{p.providerType}</span>
                        <h3 className="font-semibold text-[#0F2942] text-sm">{t(p.name, p.nameBn)}</h3>
                      </div>
                      <strong className="text-sm text-emerald-800 shrink-0 tabular-nums">~৳{p.estimatedBenefitBdt}</strong>
                    </div>
                    <p className="text-slate-700 leading-snug">{t(p.coverageSummary, p.coverageSummaryBn)}</p>
                    <p className="text-slate-600 flex items-center justify-between gap-2">
                      <span className="truncate">{p.eligibilityNotes}</span>
                      <a href={`tel:${p.contactPhone}`} className="font-mono font-semibold text-[#0B5E6B] shrink-0">{p.contactPhone}</a>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-md bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
                {t('No income-restricted subsidy for Standard tier. Adjust budget or income tier above to see SSK, BRAC, and hospital aid.', 'সাধারণ আয়ের স্তরের জন্য আয়-ভিত্তিক ভর্তুকি নেই। এসএসকে, ব্র্যাক ও হাসপাতাল সহায়তা দেখতে বাজেট বা আয়ের স্তর পরিবর্তন করুন।')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-600">{t('Need help applying?', 'আবেদনে সাহায্য লাগবে?')}</span>
            <button type="button" onClick={() => setActivePage('agent')} className="font-semibold text-[#0B5E6B] hover:underline">
              {t('Agent Referral Slip →', 'এজেন্ট রেফারেল স্লিপ →')}
            </button>
          </div>
        </article>
      </section>
    </div>
  );
};

export default PathwayPage;
