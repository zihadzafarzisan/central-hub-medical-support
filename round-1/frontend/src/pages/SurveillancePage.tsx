import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Globe2,
  Lock,
  MapPin,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { SURVEILLANCE_DISTRICTS, SURVEILLANCE_TRENDS } from '../data/mockData';
import { RiskLevel, SurveillanceDistrict } from '../types/healthcare';

const RISK_CARD_STYLES: Record<
  RiskLevel,
  {
    card: string;
    badge: string;
    dot: string;
    labelEn: string;
    labelBn: string;
  }
> = {
  Alert: {
    card: 'border-red-300 bg-red-50/75 hover:border-red-400',
    badge: 'bg-red-600 text-white',
    dot: 'bg-red-600 animate-pulse',
    labelEn: 'Alert',
    labelBn: 'উচ্চ সতর্কতা',
  },
  Elevated: {
    card: 'border-amber-300 bg-amber-50/75 hover:border-amber-400',
    badge: 'bg-amber-600 text-white',
    dot: 'bg-amber-500',
    labelEn: 'Elevated',
    labelBn: 'বর্ধিত ঝুঁকি',
  },
  Moderate: {
    card: 'border-sky-200 bg-sky-50/70 hover:border-sky-400',
    badge: 'bg-sky-700 text-white',
    dot: 'bg-sky-500',
    labelEn: 'Moderate',
    labelBn: 'মাঝারি',
  },
  Low: {
    card: 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-400',
    badge: 'bg-emerald-700 text-white',
    dot: 'bg-emerald-500',
    labelEn: 'Low',
    labelBn: 'নিম্ন ঝুঁকি',
  },
};

export default function SurveillancePage() {
  const { lang, t, setActivePage } = useApp();
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(
    SURVEILLANCE_DISTRICTS[0].id
  );

  const selectedDistrict: SurveillanceDistrict = useMemo(
    () =>
      SURVEILLANCE_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      SURVEILLANCE_DISTRICTS[0],
    [selectedDistrictId]
  );

  const alertDistricts = useMemo(
    () => SURVEILLANCE_DISTRICTS.filter((d) => d.riskLevel === 'Alert'),
    []
  );

  const aggregateStats = useMemo(() => {
    const totalReports = SURVEILLANCE_DISTRICTS.reduce((sum, d) => sum + d.weeklyReports, 0);
    const totalDengue = SURVEILLANCE_DISTRICTS.reduce((sum, d) => sum + d.dengueSuspected, 0);
    const totalDiarrheal = SURVEILLANCE_DISTRICTS.reduce((sum, d) => sum + d.diarrhealCases, 0);
    const totalAgents = SURVEILLANCE_DISTRICTS.reduce((sum, d) => sum + d.reportingAgents, 0);
    return { totalReports, totalDengue, totalDiarrheal, totalAgents };
  }, []);

  const chartData = useMemo(
    () =>
      SURVEILLANCE_TRENDS.map((pt) => ({
        ...pt,
        label: lang === 'bn' ? pt.weekBn : pt.week,
      })),
    [lang]
  );

  const selectedTotal = Math.max(
    1,
    selectedDistrict.dengueSuspected +
      selectedDistrict.diarrhealCases +
      selectedDistrict.respiratoryCases
  );

  return (
    <div className="space-y-6">
      {/* Privacy & Ethics Header Banner (SDG 3.d) */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-950 via-teal-900 to-slate-900 text-white p-5 sm:p-6 shadow-elevated">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/40 px-3 py-1 text-xs font-bold text-teal-100">
                <Globe2 className="h-3.5 w-3.5" />
                {t('UN SDG 3.d — Early Warning & Health Risk Reduction', 'এসডিজি ৩.ডি — প্রারম্ভিক রোগ সতর্কতা ও ঝুঁকি হ্রাস')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-0.5 text-xs font-semibold text-emerald-100">
                <Lock className="h-3 w-3" />
                {t('Zero PII Exposed', 'কোনো ব্যক্তিগত তথ্য নেই')}
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                {t('Simulated Surveillance Preview', 'সিমুলেটেড সার্ভেইলেন্স প্রিভিউ')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t(
                'Community Disease Surveillance Dashboard',
                'কমিউনিটি রোগ পর্যবেক্ষণ ও প্রারম্ভিক সতর্কতা ড্যাশবোর্ড'
              )}
            </h1>

            <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed flex items-start gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                {t(
                  '100% Anonymized & Aggregated Community Encounter Data — No Patient Identifiers Exposed. Synthesized strictly at district/upazila cluster level to help DGHS & hospitals prepare beds and supplies early.',
                  '১০০% বেনামী ও সমষ্টিগত কমিউনিটি স্বাস্থ্য তথ্য — কোনো রোগীর ব্যক্তিগত পরিচয় প্রকাশ করা হয় না। জেলা পর্যায়ে আগাম প্রস্তুতি ও বেড/ওষুধ সরবরাহ নিশ্চিত করতে এটি ব্যবহৃত হয়।'
                )}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] font-medium text-teal-200">
                {t('Weekly Reports', 'সাপ্তাহিক রিপোর্ট')}
              </p>
              <p className="text-2xl font-extrabold text-white">{aggregateStats.totalReports}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] font-medium text-teal-200">
                {t('Active Agents', 'সক্রিয় এজেন্ট')}
              </p>
              <p className="text-2xl font-extrabold text-emerald-300">
                {aggregateStats.totalAgents}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Outbreak Alert Banner */}
      <section className="rounded-2xl border-2 border-red-300 bg-red-50/90 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shrink-0 shadow-sm">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                {t('Simulated Outbreak Alert', 'সিমুলেটেড প্রাদুর্ভাব সতর্কতা')}
              </span>
              <span className="text-xs font-bold text-red-800">
                {t(
                  `Threshold Exceeded (>180 weekly febrile reports): ${alertDistricts
                    .map((d) => d.district)
                    .join(' & ')}`,
                  `সতর্কতা সীমা অতিক্রম (>১৮০ সাপ্তাহিক জ্বর রিপোর্ট): ${alertDistricts
                    .map((d) => d.districtBn)
                    .join(' ও ')}`
                )}
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {t(
                'Dengue-Like Acute Febrile Cluster Rising (+46% WoW in Dhaka, +38% WoW in Cumilla)',
                'ডেঙ্গু-সদৃশ তীব্র জ্বরের ক্লাস্টার বৃদ্ধি পাচ্ছে (ঢাকায় +৪৬% এবং কুমিল্লায় +৩৮% সাপ্তাহিক বৃদ্ধি)'
              )}
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              {t(
                'Recommended Public Health Readiness: Pre-position NS1 antigen kits & ORS buffers at public labs, notify Mugda/DMCH & Cumilla MCH dengue wards, and broadcast Bangla mosquito-source reduction alerts via Community Agents.',
                'প্রস্তাবিত জনস্বাস্থ্য পদক্ষেপ: সরকারি ল্যাবে এনএস১ কিট ও স্যালাইন মজুদ বৃদ্ধি, মুগদা/ঢামেক ও কুমিল্লা মেডিকেল ডেঙ্গু ওয়ার্ড প্রস্তুত রাখা এবং কমিউনিটি এজেন্টদের মাধ্যমে বাংলায় সচেতনতা বার্তা পাঠানো।'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSelectedDistrictId('surv-dhaka')}
            className="btn-secondary py-2 px-3 text-xs border-red-200 text-red-800 hover:bg-red-100"
          >
            {t('Inspect Dhaka', 'ঢাকা দেখুন')}
          </button>
          <button
            type="button"
            onClick={() => setSelectedDistrictId('surv-cumilla')}
            className="btn-secondary py-2 px-3 text-xs border-red-200 text-red-800 hover:bg-red-100"
          >
            {t('Inspect Cumilla', 'কুমিল্লা দেখুন')}
          </button>
          <button
            type="button"
            onClick={() => setActivePage('emergency')}
            className="btn-emergency py-2 px-3 text-xs"
          >
            {t('Check ICU & Beds', 'আইসিইউ ও বেড দেখুন')}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Main Split: Interactive District Risk Heatmap Grid + Selected District Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: District Risk Heatmap Grid */}
        <div className="xl:col-span-7 card-surface p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-teal-700" />
                {t('Bangladesh District Risk Heatmap', 'বাংলাদেশ জেলাভিত্তিক ঝুঁকি হিটম্যাপ')}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'Click any district card to inspect anonymized symptom breakdown & readiness guidance.',
                  'যেকোনো জেলায় ক্লিক করে বেনামী লক্ষণ বিভাজন ও প্রস্তুতি নির্দেশিকা দেখুন।'
                )}
              </p>
            </div>

            {/* Risk Legend */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              {(['Alert', 'Elevated', 'Moderate', 'Low'] as RiskLevel[]).map((level) => (
                <span key={level} className="inline-flex items-center gap-1 text-slate-600">
                  <span className={`h-2.5 w-2.5 rounded-full ${RISK_CARD_STYLES[level].dot}`} />
                  {lang === 'bn' ? RISK_CARD_STYLES[level].labelBn : RISK_CARD_STYLES[level].labelEn}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SURVEILLANCE_DISTRICTS.map((dist) => {
              const style = RISK_CARD_STYLES[dist.riskLevel];
              const isSelected = dist.id === selectedDistrict.id;
              const isUp = dist.weekOverWeekChangePct >= 0;
              return (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => setSelectedDistrictId(dist.id)}
                  className={`text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-3 ${
                    style.card
                  } ${
                    isSelected
                      ? 'ring-2 ring-teal-700 ring-offset-2 shadow-md scale-[1.01]'
                      : 'opacity-95 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-extrabold text-slate-900">
                        {lang === 'bn' ? dist.districtBn : dist.district}
                      </p>
                      <p className="text-[11px] text-slate-600">{dist.division}</p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${style.badge}`}
                    >
                      {lang === 'bn' ? style.labelBn : style.labelEn}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-extrabold text-slate-900">
                        {dist.weeklyReports}
                      </span>
                      <span
                        className={`inline-flex items-center gap-0.5 text-xs font-bold ${
                          isUp ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {isUp ? `+${dist.weekOverWeekChangePct}%` : `${dist.weekOverWeekChangePct}%`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 line-clamp-2 leading-snug">
                      {lang === 'bn' ? dist.activeClusterBn : dist.activeCluster}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected District Detailed Breakdown */}
        <div className="xl:col-span-5 card-surface p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                  {t('Selected District Cluster Detail', 'নির্বাচিত জেলার বিস্তারিত বিশ্লেষণ')}
                </p>
                <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {lang === 'bn'
                    ? `${selectedDistrict.districtBn} (${selectedDistrict.district})`
                    : selectedDistrict.district}
                </h2>
                <p className="text-xs text-slate-500">{selectedDistrict.division}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                  RISK_CARD_STYLES[selectedDistrict.riskLevel].badge
                }`}
              >
                {lang === 'bn'
                  ? RISK_CARD_STYLES[selectedDistrict.riskLevel].labelBn
                  : RISK_CARD_STYLES[selectedDistrict.riskLevel].labelEn}
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase text-slate-500">
                {t('Active Signal / Cluster', 'সক্রিয় লক্ষণ ক্লাস্টার')}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {lang === 'bn'
                  ? selectedDistrict.activeClusterBn
                  : selectedDistrict.activeCluster}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-teal-700" />
                  {selectedDistrict.reportingAgents} {t('Reporting Agents', 'রিপোর্টিং এজেন্ট')}
                </span>
                <span>•</span>
                <span>
                  {selectedDistrict.weeklyReports} {t('weekly encounters', 'সাপ্তাহিক রিপোর্ট')}
                </span>
              </p>
            </div>

            {/* Symptom Breakdown Progress Bars */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                {t('Anonymized Symptom Breakdown (7-Day)', 'বেনামী লক্ষণ বিভাজন (৭ দিন)')}
              </p>

              {/* Dengue-like Fever */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-red-800 flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5" />
                    {t('Dengue-like Acute Fever', 'ডেঙ্গু-সদৃশ তীব্র জ্বর')}
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedDistrict.dengueSuspected} (
                    {Math.round((selectedDistrict.dengueSuspected / selectedTotal) * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-red-500 transition-all duration-300"
                    style={{
                      width: `${Math.round((selectedDistrict.dengueSuspected / selectedTotal) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Acute Diarrheal */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-amber-800 flex items-center gap-1.5">
                    <Droplets className="h-3.5 w-3.5" />
                    {t('Acute Diarrheal Cases', 'তীব্র ডায়রিয়া')}
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedDistrict.diarrhealCases} (
                    {Math.round((selectedDistrict.diarrhealCases / selectedTotal) * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{
                      width: `${Math.round((selectedDistrict.diarrhealCases / selectedTotal) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Respiratory */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-teal-800 flex items-center gap-1.5">
                    <Wind className="h-3.5 w-3.5" />
                    {t('Respiratory Symptoms', 'শ্বাসকষ্ট ও শ্বাসতন্ত্র')}
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedDistrict.respiratoryCases} (
                    {Math.round((selectedDistrict.respiratoryCases / selectedTotal) * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-300"
                    style={{
                      width: `${Math.round((selectedDistrict.respiratoryCases / selectedTotal) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Recommended Action */}
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase text-teal-800 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t('Recommended Public Health Action', 'প্রস্তাবিত জনস্বাস্থ্য পদক্ষেপ')}
              </p>
              <p className="text-xs font-medium text-teal-950 leading-relaxed">
                {lang === 'bn'
                  ? selectedDistrict.recommendedActionBn
                  : selectedDistrict.recommendedAction}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
              <p className="text-[10px] font-bold uppercase text-slate-500">
                {t('Projected Bed Demand', 'সম্ভাব্য বেড চাহিদা')}
              </p>
              <p className="font-bold text-slate-900 mt-0.5">
                {selectedDistrict.projectedBedDemand}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
              <p className="text-[10px] font-bold uppercase text-slate-500">
                {t('Supply Buffer Need', 'সরবরাহ প্রস্তুতি')}
              </p>
              <p className="font-bold text-slate-900 mt-0.5">
                {selectedDistrict.projectedSupplyNeed}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recharts 8-Week Multi-Series Symptom Trend Chart */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t(
                '8-Week Anonymized Community Symptom Trends',
                '৮-সপ্তাহের বেনামী কমিউনিটি রোগ লক্ষণ প্রবণতা'
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                'Weekly aggregated encounters reported across 7 districts vs. outbreak early-warning baseline threshold (180 cases/week).',
                '৭টি জেলা থেকে সংগৃহীত সাপ্তাহিক সমষ্টিগত রিপোর্ট বনাম প্রারম্ভিক সতর্কতা সীমা (সপ্তাহে ১৮০)।'
              )}
            </p>
          </div>
          <span className="badge-simulated self-start md:self-center">
            {t('Simulated 8-Week Epidemiological Series', 'সিমুলেটেড ৮-সপ্তাহের তথ্য')}
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="dengueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dc2626" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="diarrhealGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d97706" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="respGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#475569' }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#475569' }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <ReferenceLine
                y={180}
                stroke="#991b1b"
                strokeDasharray="6 4"
                label={{
                  value: t('Alert Threshold (180)', 'সতর্কতা সীমা (১৮০)'),
                  position: 'insideTopRight',
                  fill: '#991b1b',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              />
              <Area
                type="monotone"
                dataKey="dengueFever"
                name={t('Dengue-like Fever', 'ডেঙ্গু-সদৃশ জ্বর')}
                stroke="#dc2626"
                strokeWidth={2.5}
                fill="url(#dengueGrad)"
              />
              <Area
                type="monotone"
                dataKey="acuteDiarrheal"
                name={t('Acute Diarrheal', 'তীব্র ডায়রিয়া')}
                stroke="#d97706"
                strokeWidth={2.5}
                fill="url(#diarrhealGrad)"
              />
              <Area
                type="monotone"
                dataKey="respiratory"
                name={t('Respiratory', 'শ্বাসকষ্ট')}
                stroke="#0f766e"
                strokeWidth={2.5}
                fill="url(#respGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Resource Demand Readiness Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            {t(
              '7-Day Resource Demand & Readiness Indicators',
              '৭-দিনের স্বাস্থ্য সম্পদ চাহিদা ও প্রস্তুতি সূচক'
            )}
          </h2>
          <span className="badge-simulated">
            {t(
              'Simulated Forecast Preview — Statistical Modeling Built in Round 3 (Dec 11–20)',
              'সিমুলেটেড পূর্বাভাস প্রিভিউ — পূর্ণাঙ্গ মডেলিং রাউন্ড ৩-এ (১১–২০ ডিসেম্বর) নির্মিত হবে'
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-4 space-y-2 border-l-4 border-l-red-500">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">
                {t('Projected Dengue Beds', 'সম্ভাব্য ডেঙ্গু বেড চাহিদা')}
              </span>
              <BedDouble className="h-5 w-5 text-red-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">+77 {t('Beds', 'বেড')}</p>
            <p className="text-xs text-slate-600">
              {t(
                'Concentrated in Dhaka (+35), Cumilla (+18), Rangpur (+14), Savar (+10).',
                'ঢাকা (+৩৫), কুমিল্লা (+১৮), রংপুর (+১৪) ও সাভারে (+১০) সর্বাধিক চাহিদা।'
              )}
            </p>
          </div>

          <div className="card-surface p-4 space-y-2 border-l-4 border-l-teal-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">
                {t('NS1 Antigen Test Kits', 'এনএস১ টেস্ট কিট প্রস্তুতি')}
              </span>
              <FlaskConical className="h-5 w-5 text-teal-700" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">2,250 {t('Kits', 'কিট')}</p>
            <p className="text-xs text-slate-600">
              {t(
                'Recommended 7-day buffer for Mugda, DMCH, Cumilla & Savar public labs.',
                'মুগদা, ঢামেক, কুমিল্লা ও সাভারের সরকারি ল্যাবের জন্য ৭ দিনের বাফার মজুদ।'
              )}
            </p>
          </div>

          <div className="card-surface p-4 space-y-2 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">
                {t('ORS & IV Fluid Buffer', 'খাবার স্যালাইন ও আইভি ফ্লুইড')}
              </span>
              <Droplets className="h-5 w-5 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">14,200 {t('Sachets', 'প্যাকেট')}</p>
            <p className="text-xs text-slate-600">
              {t(
                'Priority rural distribution in Rangpur diarrheal cluster & Dhaka dengue wards.',
                'রংপুর ডায়রিয়া ক্লাস্টার এবং ঢাকার ডেঙ্গু ওয়ার্ডে অগ্রাধিকার বিতরণ।'
              )}
            </p>
          </div>

          <div className="card-surface p-4 space-y-2 border-l-4 border-l-emerald-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">
                {t('Community Agent Network', 'কমিউনিটি এজেন্ট নেটওয়ার্ক')}
              </span>
              <Users className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {aggregateStats.totalAgents} {t('Nodes', 'কেন্দ্র')}
            </p>
            <p className="text-xs text-slate-600">
              {t(
                'Submitting anonymized symptom tallies across 7 districts with zero PII.',
                'ব্যক্তিগত তথ্য ছাড়াই ৭টি জেলা থেকে বেনামী রোগ লক্ষণ রিপোর্ট জমা দিচ্ছে।'
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
