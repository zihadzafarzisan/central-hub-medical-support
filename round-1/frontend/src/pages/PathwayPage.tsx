import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  BadgeCheck,
  BedDouble,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  FlaskConical,
  HandHeart,
  HeartPulse,
  Info,
  MapPin,
  Phone,
  PhoneCall,
  Pill,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  TrendingDown,
  Video,
  Wallet,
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

const INCOME_RANK: Record<IncomeTier, number> = {
  'ultra-low': 0,
  low: 1,
  'lower-middle': 2,
  standard: 3,
};

interface DiagnosticMatch {
  center: DiagnosticCenter;
  tests: DiagnosticTestPrice[];
  totalPriceBdt: number;
  totalMarketAvgBdt: number;
  inSelectedDistrict: boolean;
}

interface PharmacyMatch {
  pharmacy: Pharmacy;
  medicines: MedicineItem[];
  totalPriceBdt: number;
  inStockCount: number;
  inSelectedDistrict: boolean;
}

const PathwayPage: React.FC = () => {
  const {
    t,
    pharmacies,
    reservedMedicineIds,
    toggleReserveMedicine,
    setActivePage,
    triageAssessment,
  } = useApp();

  const [needCategory, setNeedCategory] = useState<CareNeedCategory>(
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess'
      ? triageAssessment.recommendedCareNeed
      : 'fever-dengue'
  );
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | 'All'>(
    triageAssessment?.input.district ?? 'Dhaka'
  );
  const [maxBudgetBdt, setMaxBudgetBdt] = useState<number>(1500);
  const [incomeTier, setIncomeTier] = useState<IncomeTier>('low');
  const [priority, setPriority] = useState<PriorityMode>('balanced');

  // Interactive demo booking states
  const [bookedDoctorKey, setBookedDoctorKey] = useState<string | null>(null);
  const [bookedLabKey, setBookedLabKey] = useState<string | null>(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(0);

  // Sync care need & district when a new triage assessment arrives
  useEffect(() => {
    if (triageAssessment && triageAssessment.urgency !== 'unable_to_assess') {
      setNeedCategory(triageAssessment.recommendedCareNeed);
      if (triageAssessment.input.district) {
        setSelectedDistrict(triageAssessment.input.district);
      }
      setSelectedSlotIdx(0);
    }
  }, [triageAssessment]);

  const applyTriageRecommendation = () => {
    if (!triageAssessment) return;
    setNeedCategory(triageAssessment.recommendedCareNeed);
    setSelectedDistrict(triageAssessment.input.district ?? 'All');
    setSelectedSlotIdx(0);
  };

  const isTriageSynced =
    !!triageAssessment &&
    needCategory === triageAssessment.recommendedCareNeed &&
    (!triageAssessment.input.district ||
      selectedDistrict === triageAssessment.input.district);

  const currentNeed = useMemo(
    () =>
      CARE_NEED_OPTIONS.find((opt) => opt.value === needCategory) ?? CARE_NEED_OPTIONS[0],
    [needCategory]
  );

  const qualifiesForSubsidizedDoctorFee =
    INCOME_RANK[incomeTier] <= INCOME_RANK.low || maxBudgetBdt <= 1200;

  // Step 1: Medically Suitable Doctor Selection (Clinical suitability hard-enforced)
  const doctorResult = useMemo(() => {
    const clinicallySuitable = DOCTORS.filter((doc) =>
      doc.categoryTags.includes(needCategory)
    );
    const districtPool =
      selectedDistrict === 'All'
        ? clinicallySuitable
        : clinicallySuitable.filter((d) => d.district === selectedDistrict);
    const pool = districtPool.length > 0 ? districtPool : clinicallySuitable;
    const isExactDistrict =
      selectedDistrict === 'All' || districtPool.length > 0;

    const getFee = (doc: Doctor) =>
      qualifiesForSubsidizedDoctorFee && doc.subsidizedFeeBdt !== undefined
        ? doc.subsidizedFeeBdt
        : doc.consultationFeeBdt;

    const sorted = [...pool].sort((a, b) => {
      const feeA = getFee(a);
      const feeB = getFee(b);
      if (priority === 'cost') {
        return feeA - feeB || a.distanceKm - b.distanceKm;
      }
      if (priority === 'distance') {
        return a.distanceKm - b.distanceKm || feeA - feeB;
      }
      // Balanced score
      const scoreA = (feeA / 1000) * 0.55 + (a.distanceKm / 5) * 0.45;
      const scoreB = (feeB / 1000) * 0.55 + (b.distanceKm / 5) * 0.45;
      return scoreA - scoreB;
    });

    const chosen = sorted[0];
    return {
      doctor: chosen,
      effectiveFeeBdt: chosen ? getFee(chosen) : 0,
      isExactDistrict,
      alternativesCount: Math.max(0, clinicallySuitable.length - 1),
    };
  }, [needCategory, selectedDistrict, priority, qualifiesForSubsidizedDoctorFee]);

  // Step 2: Affordable Diagnostic Center Selection
  const diagnosticResult = useMemo<DiagnosticMatch | null>(() => {
    const candidates: DiagnosticMatch[] = [];

    for (const center of DIAGNOSTIC_CENTERS) {
      const matchedTests = center.tests.filter(
        (test) =>
          currentNeed.recommendedTests.some((rec) =>
            test.testName.toLowerCase().includes(rec.toLowerCase().split(' ')[0])
          ) || test.category === needCategory
      );
      if (matchedTests.length === 0) continue;

      const selectedTests = matchedTests.slice(0, 2);
      const totalPriceBdt = selectedTests.reduce((s, item) => s + item.priceBdt, 0);
      const totalMarketAvgBdt = selectedTests.reduce(
        (s, item) => s + item.marketAvgBdt,
        0
      );

      candidates.push({
        center,
        tests: selectedTests,
        totalPriceBdt,
        totalMarketAvgBdt,
        inSelectedDistrict:
          selectedDistrict === 'All' || center.district === selectedDistrict,
      });
    }

    if (candidates.length === 0) return null;

    const districtCandidates = candidates.filter((c) => c.inSelectedDistrict);
    const pool = districtCandidates.length > 0 ? districtCandidates : candidates;

    const sorted = [...pool].sort((a, b) => {
      // Prefer centers that cover more of the recommended tests first if equal, otherwise optimize priority
      if (priority === 'cost') {
        return a.totalPriceBdt - b.totalPriceBdt || a.center.distanceKm - b.center.distanceKm;
      }
      if (priority === 'distance') {
        return a.center.distanceKm - b.center.distanceKm || a.totalPriceBdt - b.totalPriceBdt;
      }
      const scoreA = (a.totalPriceBdt / 1200) * 0.55 + (a.center.distanceKm / 5) * 0.45;
      const scoreB = (b.totalPriceBdt / 1200) * 0.55 + (b.center.distanceKm / 5) * 0.45;
      return scoreA - scoreB;
    });

    return sorted[0];
  }, [currentNeed, needCategory, selectedDistrict, priority]);

  // Step 3: Nearby Pharmacy with LIVE Medicine Stock from AppContext
  const pharmacyResult = useMemo<PharmacyMatch | null>(() => {
    const candidates: PharmacyMatch[] = [];

    for (const ph of pharmacies) {
      const matchedMeds = ph.medicines.filter((med) =>
        currentNeed.recommendedMedicines.some((rec) => {
          const keyword = rec.toLowerCase().split(' ')[0];
          return (
            med.name.toLowerCase().includes(keyword) ||
            med.genericName.toLowerCase().includes(keyword)
          );
        })
      );

      if (matchedMeds.length === 0) continue;

      const totalPriceBdt = matchedMeds.reduce((s, m) => s + m.priceBdt, 0);
      const inStockCount = matchedMeds.filter(
        (m) => m.stockStatus !== 'Out of Stock'
      ).length;

      candidates.push({
        pharmacy: ph,
        medicines: matchedMeds,
        totalPriceBdt,
        inStockCount,
        inSelectedDistrict:
          selectedDistrict === 'All' || ph.district === selectedDistrict,
      });
    }

    if (candidates.length === 0) {
      // Fallback to nearest pharmacy in district or overall
      const fallbackPh =
        pharmacies.find(
          (p) => selectedDistrict === 'All' || p.district === selectedDistrict
        ) ?? pharmacies[0];
      if (!fallbackPh) return null;
      const fallbackMeds = fallbackPh.medicines.slice(0, 2);
      return {
        pharmacy: fallbackPh,
        medicines: fallbackMeds,
        totalPriceBdt: fallbackMeds.reduce((s, m) => s + m.priceBdt, 0),
        inStockCount: fallbackMeds.filter((m) => m.stockStatus !== 'Out of Stock').length,
        inSelectedDistrict:
          selectedDistrict === 'All' || fallbackPh.district === selectedDistrict,
      };
    }

    const districtMatches = candidates.filter((c) => c.inSelectedDistrict);
    const pool = districtMatches.length > 0 ? districtMatches : candidates;

    const sorted = [...pool].sort((a, b) => {
      // Prioritize availability first
      if (b.inStockCount !== a.inStockCount) return b.inStockCount - a.inStockCount;
      if (priority === 'cost') {
        return a.totalPriceBdt - b.totalPriceBdt || a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      if (priority === 'distance') {
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm || a.totalPriceBdt - b.totalPriceBdt;
      }
      const scoreA = (a.totalPriceBdt / 400) * 0.5 + (a.pharmacy.distanceKm / 5) * 0.5;
      const scoreB = (b.totalPriceBdt / 400) * 0.5 + (b.pharmacy.distanceKm / 5) * 0.5;
      return scoreA - scoreB;
    });

    return sorted[0];
  }, [pharmacies, currentNeed, selectedDistrict, priority]);

  // Step 4: Eligible Free / Subsidized Govt, NGO & Hospital Welfare Aid
  const eligibleSubsidies = useMemo<SubsidyProgram[]>(() => {
    const effectiveIncomeRank =
      maxBudgetBdt <= 1200
        ? Math.min(INCOME_RANK[incomeTier], INCOME_RANK.low)
        : INCOME_RANK[incomeTier];

    return SUBSIDY_PROGRAMS.filter((prog) => {
      const matchesCategory = prog.applicableCategories.includes(needCategory);
      const matchesDistrict =
        selectedDistrict === 'All' ||
        prog.districtsCovered.includes(selectedDistrict);
      const matchesIncome = effectiveIncomeRank <= INCOME_RANK[prog.maxIncomeTier];
      return matchesCategory && matchesDistrict && matchesIncome;
    }).sort((a, b) => b.estimatedBenefitBdt - a.estimatedBenefitBdt);
  }, [needCategory, selectedDistrict, incomeTier, maxBudgetBdt]);

  // Aggregate Cost & Savings Calculation
  const costSummary = useMemo(() => {
    const doctorCost = doctorResult.effectiveFeeBdt;
    const labCost = diagnosticResult?.totalPriceBdt ?? 0;
    const medCost = pharmacyResult?.totalPriceBdt ?? 0;
    const grossCoordinatedBdt = doctorCost + labCost + medCost;

    // Conservative single-primary subsidy relief applied (avoids double-counting aid)
    const topAidBenefit = eligibleSubsidies[0]?.estimatedBenefitBdt ?? 0;
    const appliedSubsidyReliefBdt = Math.min(
      Math.round(grossCoordinatedBdt * 0.55),
      topAidBenefit
    );

    const netCoordinatedBdt = Math.max(0, grossCoordinatedBdt - appliedSubsidyReliefBdt);
    const standardCostBdt = currentNeed.standardUncoordinatedCostBdt;
    const savingsBdt = Math.max(0, standardCostBdt - netCoordinatedBdt);
    const savingsPct =
      standardCostBdt > 0 ? Math.round((savingsBdt / standardCostBdt) * 100) : 0;
    const withinBudget = netCoordinatedBdt <= maxBudgetBdt;

    return {
      doctorCost,
      labCost,
      medCost,
      grossCoordinatedBdt,
      appliedSubsidyReliefBdt,
      netCoordinatedBdt,
      standardCostBdt,
      savingsBdt,
      savingsPct,
      withinBudget,
    };
  }, [
    doctorResult,
    diagnosticResult,
    pharmacyResult,
    eligibleSubsidies,
    currentNeed,
    maxBudgetBdt,
  ]);

  const currentDoctorBookingKey = doctorResult.doctor
    ? `${doctorResult.doctor.id}-${selectedSlotIdx}`
    : '';
  const isDoctorBooked = bookedDoctorKey === currentDoctorBookingKey;

  const currentLabBookingKey = diagnosticResult
    ? `${diagnosticResult.center.id}-${needCategory}`
    : '';
  const isLabBooked = bookedLabKey === currentLabBookingKey;

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              <Compass className="w-3.5 h-3.5" />
              {t('View 3 • Affordable Care Pathway Coordinator', 'ভিউ ৩ • সাশ্রয়ী চিকিৎসা পথ সমন্বয়কারী')}
            </span>
            <span className="badge-simulated">
              <Cpu className="w-3 h-3" />
              {t(
                'Simulated Round 1 Preview • Real OR-Tools/NetworkX Solver Round 3 (Dec 11–20)',
                'সিমুলেটেড রাউন্ড ১ প্রিভিউ • প্রকৃত OR-Tools/NetworkX সলভার রাউন্ড ৩ (১১–২০ ডিসেম্বর)'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {t(
              'Intelligent Healthcare Coordination Engine',
              'ইন্টেলিজেন্ট হেলথকেয়ার কো-অর্ডিনেশন ইঞ্জিন'
            )}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            {t(
              'Adjust medical need, district, budget, and priority to coordinate an end-to-end affordable 4-step care pathway — combining suitable doctors, verified labs, live pharmacy stock, and eligible Govt/NGO aid.',
              'চিকিৎসার প্রয়োজন, জেলা, বাজেট ও অগ্রাধিকার নির্ধারণ করে ৪-ধাপের সাশ্রয়ী চিকিৎসা পরিকল্পনা দেখুন — যোগ্য ডাক্তার, যাচাইকৃত ল্যাব, লাইভ ফার্মেসি স্টক এবং সরকারি-এনজিও সহায়তা একসাথে।'
            )}
          </p>
        </div>
      </div>

      {/* ACTIVE HEALTH RISK BAR TRIAGE INTEGRATION BANNER */}
      {triageAssessment && (
        <div className="space-y-3">
          <HealthRiskBar
            result={triageAssessment}
            compact
            extraAction={
              triageAssessment.urgency !== 'unable_to_assess' ? (
                <button
                  type="button"
                  onClick={applyTriageRecommendation}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shadow-sm transition ${
                    isTriageSynced
                      ? 'bg-emerald-600 text-white'
                      : 'bg-teal-700 hover:bg-teal-800 text-white'
                  }`}
                >
                  {isTriageSynced ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {t('Triage Recommendation Applied', 'ট্রায়াজ সুপারিশ যুক্ত হয়েছে')}
                    </>
                  ) : (
                    <>
                      <HeartPulse className="w-3.5 h-3.5" />
                      {t('Apply Triage Recommendation', 'ট্রায়াজ সুপারিশ প্রয়োগ করুন')}
                    </>
                  )}
                </button>
              ) : undefined
            }
          />

          {/* HIGH-VISIBILITY EMERGENCY SAFETY REDIRECT */}
          {triageAssessment.urgency === 'emergency' && (
            <div
              role="alert"
              className="rounded-2xl bg-red-600 text-white p-4 sm:p-5 shadow-md border-2 border-red-700 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertOctagon className="w-6 h-6 text-red-100 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-black tracking-tight">
                    {t(
                      'EMERGENCY SAFETY OVERRIDE — Do Not Wait for Routine Outpatient Booking!',
                      'জরুরি নিরাপত্তা সতর্কতা — সাধারণ চেম্বার সিরিয়ালের জন্য অপেক্ষা করবেন না!'
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-red-50 leading-relaxed">
                    {t(
                      'Your active Health Risk Bar triage indicates an Immediate Emergency. Call 999 right now or jump to the Emergency Hub to locate live ICU/CCU/Oxygen beds and dispatch an ambulance immediately.',
                      'আপনার সক্রিয় হেলথ রিস্ক বার ট্রায়াজে তাৎক্ষণিক জরুরি অবস্থা শনাক্ত হয়েছে। এখনই ৯৯৯-এ কল করুন অথবা জরুরি সেবা হাবে গিয়ে আইসিইউ/সিসিইউ/অক্সিজেন বেড ও অ্যাম্বুলেন্স নিশ্চিত করুন।'
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="tel:999"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white text-red-700 hover:bg-red-50 px-4 py-2.5 text-xs sm:text-sm font-black shadow-sm transition"
                >
                  <PhoneCall className="w-4 h-4" />
                  {t('Call 999 Now', 'এখনই ৯৯৯ কল করুন')}
                </a>
                <button
                  type="button"
                  onClick={() => setActivePage('emergency')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-900/70 hover:bg-red-900 border border-red-300/40 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
                >
                  <BedDouble className="w-4 h-4" />
                  {t('Open Emergency ICU & Ambulance Hub', 'জরুরি আইসিইউ ও অ্যাম্বুলেন্স হাব')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Clinical Suitability Hard-Constraint Banner */}
      <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-teal-950 leading-relaxed">
          <strong className="font-extrabold">
            {t('Clinical Suitability Always Enforced: ', 'চিকিৎসা উপযোগিতা সর্বদা অগ্রাধিকার: ')}
          </strong>
          {t(
            'ShasthoSetu never compromises medical appropriateness for a lower fee. Only BMDC-verified clinicians matching your referral category and accredited labs are evaluated. This tool coordinates care navigation only and does not diagnose.',
            'স্বাস্থ্যসেতু কম খরচের জন্য কখনোই চিকিৎসার মান ছাড় দেয় না। শুধুমাত্র বিএমডিসি-যাচাইকৃত উপযুক্ত চিকিৎসক ও অনুমোদিত ল্যাব বিবেচনা করা হয়। এটি শুধুমাত্র সেবা সমন্বয়ের মাধ্যম, রোগ নির্ণয়ের নয়।'
          )}
        </p>
      </div>

      {/* INTERACTIVE COORDINATION CONTROLS */}
      <section className="card-surface p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <SlidersHorizontal className="w-4 h-4 text-teal-700" />
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
            {t('Configure Care Pathway Parameters', 'চিকিৎসা পথের তথ্য নির্ধারণ করুন')}
          </h2>
        </div>

        {/* Medical Need Category Pills */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            {t('1. Medical Need / Clinician Referral Category', '১. চিকিৎসার প্রয়োজন / রেফারেল বিভাগ')}
          </label>
          <div className="flex flex-wrap gap-2">
            {CARE_NEED_OPTIONS.map((opt) => {
              const active = needCategory === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setNeedCategory(opt.value);
                    setSelectedSlotIdx(0);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition ${
                    active
                      ? 'bg-teal-700 border-teal-700 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400 hover:bg-teal-50/40'
                  }`}
                >
                  {t(opt.labelEn, opt.labelBn)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid: District, Income Tier, Budget Slider, Priority Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 pt-1">
          {/* District */}
          <div className="lg:col-span-3">
            <label
              htmlFor="pathway-district"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              {t('2. District / Location', '২. জেলা / অবস্থান')}
            </label>
            <select
              id="pathway-district"
              value={selectedDistrict}
              onChange={(e) =>
                setSelectedDistrict(e.target.value as DistrictName | 'All')
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="All">
                {t('All Districts (Nationwide)', 'সকল জেলা (সারাদেশ)')}
              </option>
              {DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {t(d.labelEn, d.labelBn)}
                </option>
              ))}
            </select>
          </div>

          {/* Household Income Tier */}
          <div className="lg:col-span-3">
            <label
              htmlFor="pathway-income"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              {t('3. Monthly Income Tier', '৩. মাসিক আয়ের স্তর')}
            </label>
            <select
              id="pathway-income"
              value={incomeTier}
              onChange={(e) => setIncomeTier(e.target.value as IncomeTier)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {INCOME_TIER_OPTIONS.map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {t(tier.labelEn, tier.labelBn)}
                </option>
              ))}
            </select>
          </div>

          {/* Max Budget Slider */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="pathway-budget"
                className="text-xs font-bold text-slate-700"
              >
                {t('4. Target Max Budget', '৪. সর্বোচ্চ বাজেট')}
              </label>
              <span className="font-mono text-sm font-black text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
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
              className="w-full accent-teal-700 cursor-pointer mt-1"
            />
            <div className="flex justify-between text-[10px] font-semibold text-slate-500 mt-0.5">
              <span>৳500</span>
              <span>৳2,500</span>
              <span>৳5,000 BDT</span>
            </div>
          </div>

          {/* Priority Mode Toggle */}
          <div className="lg:col-span-3">
            <span className="block text-xs font-bold text-slate-700 mb-1.5">
              {t('5. Optimization Priority', '৫. সমন্বয়ের অগ্রাধিকার')}
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
              {(
                [
                  { id: 'cost', en: 'Lowest Cost', bn: 'কম খরচ' },
                  { id: 'distance', en: 'Nearest', bn: 'নিকটতম' },
                  { id: 'balanced', en: 'Balanced', bn: 'সুষম' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPriority(mode.id)}
                  className={`rounded-lg py-2 px-1.5 text-[11px] font-extrabold transition ${
                    priority === mode.id
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {t(mode.en, mode.bn)}
                </button>
              ))}
            </div>
            <div className="text-[10px] text-teal-700 font-semibold mt-1 flex items-center gap-1">
              <Scale className="w-3 h-3 shrink-0" />
              {t('Clinical suitability always enforced', 'চিকিৎসা উপযোগিতা সর্বদা বজায় থাকে')}
            </div>
          </div>
        </div>
      </section>

      {/* COST & SAVINGS COMPARISON HERO CARD */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 text-white p-6 shadow-elevated border border-teal-800/70">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Side-by-Side Comparison */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-200">
                <TrendingDown className="w-3.5 h-3.5" />
                {t('Coordinated Out-of-Pocket Comparison', 'সমন্বিত চিকিৎসা ব্যয়ের তুলনা')}
              </span>
              {costSummary.withinBudget ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-1 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t(
                    `Within Your ৳${maxBudgetBdt.toLocaleString()} Budget`,
                    `আপনার ৳${maxBudgetBdt.toLocaleString()} বাজেটের মধ্যে`
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/40 px-2.5 py-1 text-xs font-bold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {t(
                    'Exceeds Target — See Step 4 Welfare Waivers',
                    'বাজেটের বেশি — ধাপ ৪-এ কল্যাণ তহবিল দেখুন'
                  )}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Standard Uncoordinated Cost */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-xs font-semibold text-slate-300">
                  {t('Standard Uncoordinated Private Care', 'সাধারণ অসমন্বিত বেসরকারি চিকিৎসা')}
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-black text-slate-300 line-through decoration-red-400/80">
                  ৳{costSummary.standardCostBdt.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {t(
                    'Typical unguided private chamber + full-price diagnostics + brand meds',
                    'সাধারণ প্রাইভেট চেম্বার + পূর্ণমূল্য টেস্ট + ব্র্যান্ড ওষুধের আনুমানিক খরচ'
                  )}
                </div>
              </div>

              {/* ShasthoSetu Coordinated Pathway Cost */}
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-4">
                <div className="text-xs font-bold text-emerald-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  {t('ShasthoSetu Optimized Net Cost', 'স্বাস্থ্যসেতু সমন্বিত নিট খরচ')}
                </div>
                <div className="mt-1.5 text-3xl sm:text-4xl font-black text-white">
                  ৳{costSummary.netCoordinatedBdt.toLocaleString()}{' '}
                  <span className="text-xs font-semibold text-emerald-200">BDT</span>
                </div>
                <div className="text-[11px] text-emerald-100/90 mt-1">
                  {t(
                    `Gross ৳${costSummary.grossCoordinatedBdt.toLocaleString()} (Doc ৳${costSummary.doctorCost} + Lab ৳${costSummary.labCost} + Meds ৳${costSummary.medCost}) − ৳${costSummary.appliedSubsidyReliefBdt} Est. Aid`,
                    `মোট ৳${costSummary.grossCoordinatedBdt.toLocaleString()} (ডাক্তার ৳${costSummary.doctorCost} + ল্যাব ৳${costSummary.labCost} + ওষুধ ৳${costSummary.medCost}) − ৳${costSummary.appliedSubsidyReliefBdt} ভর্তুকি`
                  )}
                </div>
              </div>
            </div>

            {/* Visual Horizontal Bar Comparison */}
            <div className="space-y-2 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>{t('Standard Uncoordinated', 'সাধারণ অসমন্বিত')}</span>
                  <span className="font-mono font-bold">
                    ৳{costSummary.standardCostBdt.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-full rounded-full bg-slate-400/70" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-emerald-200 font-semibold">
                  <span>{t('ShasthoSetu Coordinated', 'স্বাস্থ্যসেতু সমন্বিত')}</span>
                  <span className="font-mono font-bold">
                    ৳{costSummary.netCoordinatedBdt.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
                    style={{
                      width: `${Math.max(
                        8,
                        Math.min(
                          100,
                          Math.round(
                            (costSummary.netCoordinatedBdt /
                              Math.max(1, costSummary.standardCostBdt)) *
                              100
                          )
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Big Estimated Savings Callout */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white text-slate-900 p-5 text-center space-y-2 shadow-lg">
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                <Wallet className="w-3.5 h-3.5" />
                {t('Estimated Out-of-Pocket Savings', 'সম্ভাব্য ব্যক্তিগত খরচ সাশ্রয়')}
              </div>
              <div className="text-4xl font-black text-teal-800 tracking-tight">
                ৳{costSummary.savingsBdt.toLocaleString()}
              </div>
              <div className="text-sm font-extrabold text-emerald-700">
                {costSummary.savingsPct}% {t('Lower Household Spend', 'কম পারিবারিক ব্যয়')}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
                {t(
                  'Simulated Round 1 estimate supporting UN SDG 3.8.2 financial risk protection.',
                  'এসডিজি ৩.৮.২ আর্থিক ঝুঁকি সুরক্ষায় সহায়তাকারী রাউন্ড ১ সিমুলেটেড হিসাব।'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COORDINATED 4-STEP CARE PATHWAY CARDS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-slate-900">
            {t('Your Coordinated 4-Step Care Pathway', 'আপনার ৪-ধাপের সমন্বিত চিকিৎসা পথ')}
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {t(
              `Need: ${currentNeed.labelEn} • Priority: ${priority.toUpperCase()}`,
              `সেবা: ${currentNeed.labelBn}`
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* STEP 1: MEDICALLY SUITABLE DOCTOR & CHAMBER */}
          <div
            className={`card-surface p-5 flex flex-col justify-between gap-4 border-t-4 border-t-teal-600 ${
              triageAssessment &&
              triageAssessment.urgency !== 'unable_to_assess' &&
              needCategory === triageAssessment.recommendedCareNeed
                ? 'ring-2 ring-teal-500/40'
                : ''
            }`}
          >
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        {t('Step 1 • Medically Suitable Doctor', 'ধাপ ১ • উপযুক্ত বিশেষজ্ঞ চিকিৎসক')}
                      </span>
                      {triageAssessment &&
                        triageAssessment.urgency !== 'unable_to_assess' &&
                        needCategory === triageAssessment.recommendedCareNeed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-extrabold text-rose-800">
                            <HeartPulse className="w-3 h-3 text-rose-600" />
                            {t('Triage Specialty Matched', 'ট্রায়াজ বিশেষজ্ঞ মিলিত')}
                          </span>
                        )}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {doctorResult.doctor
                        ? t(doctorResult.doctor.name, doctorResult.doctor.nameBn)
                        : t('No match found', 'কোনো তথ্য নেই')}
                    </h3>
                  </div>
                </div>
                {doctorResult.doctor && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-[11px] font-bold text-teal-800 shrink-0">
                    <BadgeCheck className="w-3.5 h-3.5 text-teal-600" />
                    {doctorResult.doctor.verifiedBmdc}
                  </span>
                )}
              </div>

              {doctorResult.doctor && (
                <>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>
                        {doctorResult.doctor.qualifications} •{' '}
                        {t(doctorResult.doctor.specialty, doctorResult.doctor.specialtyBn)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {doctorResult.doctor.chamberLocation} ({doctorResult.doctor.hospitalAffiliation})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-teal-700" />
                        {doctorResult.doctor.district} • {doctorResult.doctor.distanceKm} km
                      </span>
                      {doctorResult.doctor.telemedicineAvailable && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                          <Video className="w-3 h-3" />
                          {t('Agent-Assisted Tele-Consult Ready', 'এজেন্ট টেলি-কনসাল্ট উপলব্ধ')}
                        </span>
                      )}
                    </div>
                  </div>

                  {!doctorResult.isExactDistrict && (
                    <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-[11px] text-sky-900 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-sky-700 shrink-0 mt-0.5" />
                      <span>
                        {t(
                          `Nearest specialist in ${doctorResult.doctor.district} matched to enforce clinical suitability — available via Agent-assisted telemedicine from ${selectedDistrict}.`,
                          `সঠিক বিশেষজ্ঞ নিশ্চিত করতে ${doctorResult.doctor.district}-এর চিকিৎসক যুক্ত করা হয়েছে — ${selectedDistrict} থেকে এজেন্ট-সহায়িত টেলিমেডিসিন সম্ভব।`
                        )}
                      </span>
                    </div>
                  )}

                  {/* Fee & Slot Selector */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">
                        {t('Consultation Fee', 'ভিজিট ফি')}
                      </span>
                      <div className="text-right">
                        <span className="text-lg font-black text-teal-800">
                          ৳{doctorResult.effectiveFeeBdt}
                        </span>
                        {qualifiesForSubsidizedDoctorFee &&
                          doctorResult.doctor.subsidizedFeeBdt !== undefined &&
                          doctorResult.doctor.subsidizedFeeBdt <
                            doctorResult.doctor.consultationFeeBdt && (
                            <span className="ml-2 text-xs text-slate-400 line-through">
                              ৳{doctorResult.doctor.consultationFeeBdt}
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {t('Select Available Slot:', 'উপলব্ধ সময় নির্বাচন করুন:')}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {doctorResult.doctor.nextSlots.map((slot, idx) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlotIdx(idx)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                              selectedSlotIdx === idx
                                ? 'bg-teal-700 border-teal-700 text-white'
                                : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {doctorResult.doctor && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500 font-mono">
                  <Phone className="w-3 h-3 inline mr-1" />
                  {doctorResult.doctor.phone}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setBookedDoctorKey(isDoctorBooked ? null : currentDoctorBookingKey)
                  }
                  className={
                    isDoctorBooked
                      ? 'inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-sm'
                      : 'btn-primary py-2 text-xs'
                  }
                >
                  {isDoctorBooked ? (
                    <>
                      <Check className="w-4 h-4" />
                      {t('Slot Reserved (Demo)', 'স্লট বুক হয়েছে (ডেমো)')}
                    </>
                  ) : (
                    <>
                      <Calendar className="w-3.5 h-3.5" />
                      {t('Book Consultation (Demo)', 'অ্যাপয়েন্টমেন্ট বুক করুন')}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* STEP 2: AFFORDABLE DIAGNOSTIC CENTER */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-t-4 border-t-emerald-600">
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {t('Step 2 • Affordable Diagnostic Center', 'ধাপ ২ • সাশ্রয়ী ডায়াগনস্টিক ল্যাব')}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {diagnosticResult
                        ? t(diagnosticResult.center.name, diagnosticResult.center.nameBn)
                        : t('No diagnostic lab matched', 'কোনো ল্যাব পাওয়া যায়নি')}
                    </h3>
                  </div>
                </div>
                {diagnosticResult && (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shrink-0">
                    {diagnosticResult.center.type}
                  </span>
                )}
              </div>

              {diagnosticResult && (
                <>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {diagnosticResult.center.area} • {diagnosticResult.center.distanceKm} km
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {diagnosticResult.center.accreditation}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {diagnosticResult.center.openingHours}
                    </span>
                  </div>

                  {/* Test Price Comparison Rows */}
                  <div className="space-y-2">
                    {diagnosticResult.tests.map((test) => {
                      const testSavings = Math.max(0, test.marketAvgBdt - test.priceBdt);
                      return (
                        <div
                          key={test.testCode}
                          className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                              <FlaskConical className="w-3.5 h-3.5 text-emerald-700" />
                              {t(test.testName, test.testNameBn)}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {t('Report in', 'রিপোর্ট সময়:')} <strong>{test.reportDeliveryLabel}</strong> •{' '}
                              {t('Market Avg:', 'বাজার গড়:')} ৳{test.marketAvgBdt}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-base font-black text-emerald-800">
                              ৳{test.priceBdt}
                            </div>
                            {testSavings > 0 && (
                              <div className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                {t(`Save ৳${testSavings}`, `সাশ্রয় ৳${testSavings}`)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {diagnosticResult && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-700">
                  {t('Lab Subtotal:', 'ল্যাব মোট:')}{' '}
                  <span className="text-emerald-800 font-black">
                    ৳{diagnosticResult.totalPriceBdt}
                  </span>{' '}
                  <span className="text-slate-400 line-through font-normal ml-1">
                    ৳{diagnosticResult.totalMarketAvgBdt}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setBookedLabKey(isLabBooked ? null : currentLabBookingKey)
                  }
                  className={
                    isLabBooked
                      ? 'inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-sm'
                      : 'btn-secondary py-2 text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                  }
                >
                  {isLabBooked ? (
                    <>
                      <Check className="w-4 h-4" />
                      {t('Lab Slot Confirmed (Demo)', 'ল্যাব স্লট নিশ্চিত')}
                    </>
                  ) : (
                    <>
                      <FlaskConical className="w-3.5 h-3.5" />
                      {t('Reserve Lab Tests (Demo)', 'ল্যাব টেস্ট বুক করুন')}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* STEP 3: NEARBY PHARMACY WITH LIVE MEDICINE STOCK */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-t-4 border-t-sky-600">
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-sky-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                      {t(
                        'Step 3 • Nearby Pharmacy (Live Stock Sync)',
                        'ধাপ ৩ • নিকটস্থ ফার্মেসি (লাইভ স্টক সিঙ্ক)'
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {pharmacyResult
                        ? t(pharmacyResult.pharmacy.name, pharmacyResult.pharmacy.nameBn)
                        : t('No pharmacy found', 'কোনো ফার্মেসি পাওয়া যায়নি')}
                    </h3>
                  </div>
                </div>
                {pharmacyResult && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-1 text-[10px] font-bold text-sky-800 shrink-0">
                    <Clock className="w-3 h-3" />
                    {pharmacyResult.pharmacy.lastUpdated}
                  </span>
                )}
              </div>

              {pharmacyResult && (
                <>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-sky-600" />
                      {pharmacyResult.pharmacy.area} • {pharmacyResult.pharmacy.distanceKm} km
                    </span>
                    <span>{pharmacyResult.pharmacy.openingHours}</span>
                    <span className="font-mono">{pharmacyResult.pharmacy.verifiedLicense}</span>
                  </div>

                  <div className="space-y-2.5">
                    {pharmacyResult.medicines.map((med) => {
                      const isReserved = reservedMedicineIds.includes(med.id);
                      const statusStyle =
                        med.stockStatus === 'In Stock'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : med.stockStatus === 'Low Stock'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-red-50 text-red-700 border-red-200';
                      return (
                        <div
                          key={med.id}
                          className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Pill className="w-3.5 h-3.5 text-sky-700" />
                                {med.name}
                                <span
                                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusStyle}`}
                                >
                                  {med.stockStatus}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {med.genericName} • {med.packUnit}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-base font-black text-slate-900">
                                ৳{med.priceBdt}
                              </div>
                              <button
                                type="button"
                                disabled={med.stockStatus === 'Out of Stock'}
                                onClick={() => toggleReserveMedicine(med.id)}
                                className={`mt-1 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-40 disabled:cursor-not-allowed ${
                                  isReserved
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white border border-slate-300 text-slate-700 hover:border-sky-500 hover:text-sky-800'
                                }`}
                              >
                                {isReserved ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    {t('Reserved', 'রিজার্ভড')}
                                  </>
                                ) : (
                                  t('Reserve', 'রিজার্ভ করুন')
                                )}
                              </button>
                            </div>
                          </div>

                          {med.genericAlternativeName && (
                            <div className="rounded-lg bg-white border border-slate-200/80 px-2.5 py-1.5 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-1">
                              <span>
                                <strong className="text-teal-800">
                                  {t('Lower-Cost Generic Option:', 'সাশ্রয়ী জেনেরিক বিকল্প:')}
                                </strong>{' '}
                                {med.genericAlternativeName} (৳{med.genericAlternativePriceBdt})
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Mandatory Pharmacist/Doctor Generic Substitution Note */}
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                    <strong>{t('Safety Note: ', 'নিরাপত্তা নোট: ')}</strong>
                    {t(
                      'Always consult a licensed pharmacist or doctor before switching to a generic alternative or purchasing prescription medicines.',
                      'যেকোনো জেনেরিক বিকল্প বা প্রেসক্রিপশন ওষুধ কেনার আগে অবশ্যই নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের পরামর্শ নিন।'
                    )}
                  </div>
                </>
              )}
            </div>

            {pharmacyResult && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700">
                  {t('Estimated Medicine Cost:', 'আনুমানিক ওষুধের খরচ:')}{' '}
                  <span className="text-sky-800 font-black">
                    ৳{pharmacyResult.totalPriceBdt}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setActivePage('medicines')}
                  className="font-bold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                >
                  {t('Compare All Pharmacies →', 'সব ফার্মেসি তুলনা করুন →')}
                </button>
              </div>
            )}
          </div>

          {/* STEP 4: ELIGIBLE FREE / SUBSIDIZED GOVT, NGO & HOSPITAL WELFARE AID */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-t-4 border-t-amber-500">
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                    4
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      {t(
                        'Step 4 • Eligible Free & Subsidized Aid Matches',
                        'ধাপ ৪ • যোগ্য সরকারি, এনজিও ও কল্যাণ সহায়তা'
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {t(
                        `${eligibleSubsidies.length} Financial Support Program${eligibleSubsidies.length === 1 ? '' : 's'} Matched`,
                        `${eligibleSubsidies.length}টি আর্থিক সহায়তা প্রোগ্রাম পাওয়া গেছে`
                      )}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-900 shrink-0">
                  <HandHeart className="w-3.5 h-3.5 text-amber-600" />
                  SDG 3.8.2
                </span>
              </div>

              {eligibleSubsidies.length > 0 ? (
                <div className="space-y-2.5">
                  {eligibleSubsidies.map((prog) => (
                    <div
                      key={prog.id}
                      className="rounded-xl bg-amber-50/50 border border-amber-200/80 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center rounded-md bg-white border border-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                            {prog.providerType}
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1">
                            {t(prog.name, prog.nameBn)}
                          </h4>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-emerald-700">
                            ~৳{prog.estimatedBenefitBdt}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {t('Est. Relief', 'সম্ভাব্য ছাড়')}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">
                        {t(prog.coverageSummary, prog.coverageSummaryBn)}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600 border-t border-amber-200/60">
                        <span>{prog.eligibilityNotes}</span>
                        <span className="font-mono font-bold text-teal-800 shrink-0">
                          <Phone className="w-3 h-3 inline mr-1" />
                          {prog.contactPhone}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
                  <div className="font-bold text-slate-800">
                    {t(
                      'No income-restricted subsidy matched for Standard income tier.',
                      'সাধারণ আয়ের স্তরের জন্য আয়-ভিত্তিক ভর্তুকি প্রযোজ্য নয়।'
                    )}
                  </div>
                  <p>
                    {t(
                      'Try lowering the Monthly Income Tier or Target Max Budget above to preview how ShasthoSetu connects low-income families to SSK, BRAC, Gonoshasthaya, and Hospital Welfare funds.',
                      'নিম্ন-আয়ের পরিবারগুলো কীভাবে এসএসকে, ব্র্যাক, গণস্বাস্থ্য ও হাসপাতাল কল্যাণ তহবিল পায় তা দেখতে ওপরে আয়ের স্তর বা বাজেট কমিয়ে দেখুন।'
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                {t(
                  'Need agent help with subsidy paperwork?',
                  'ভর্তুকির কাগজপত্রে এজেন্টের সাহায্য লাগবে?'
                )}
              </span>
              <button
                type="button"
                onClick={() => setActivePage('agent')}
                className="font-bold text-teal-700 hover:text-teal-900 underline underline-offset-2"
              >
                {t('Generate Agent Referral Slip →', 'এজেন্ট রেফারেল স্লিপ তৈরি করুন →')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PathwayPage;
