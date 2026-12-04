import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Lock,
  TrendingDown,
  TrendingUp,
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

const RISK_STYLES: Record<
  RiskLevel,
  { badge: string; heat: string; labelEn: string; labelBn: string }
> = {
  Alert: {
    badge: 'bg-red-50 text-red-800 border-red-200',
    heat: 'bg-red-100 text-red-950 border-red-300',
    labelEn: 'Alert',
    labelBn: 'সতর্কতা',
  },
  Elevated: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    heat: 'bg-amber-100 text-amber-950 border-amber-300',
    labelEn: 'Elevated',
    labelBn: 'বর্ধিত',
  },
  Moderate: {
    badge: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
    heat: 'bg-teal-50 text-teal-950 border-teal-200',
    labelEn: 'Moderate',
    labelBn: 'মাঝারি',
  },
  Low: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    heat: 'bg-emerald-50 text-emerald-950 border-emerald-200',
    labelEn: 'Low',
    labelBn: 'নিম্ন',
  },
};

export default function SurveillancePage() {
  const { lang, t, setActivePage } = useApp();
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(
    SURVEILLANCE_DISTRICTS[0].id
  );

  const alertDistricts = useMemo(
    () => SURVEILLANCE_DISTRICTS.filter((d) => d.riskLevel === 'Alert'),
    []
  );

  const visibleDistricts = useMemo(
    () =>
      riskFilter === 'All'
        ? SURVEILLANCE_DISTRICTS
        : SURVEILLANCE_DISTRICTS.filter((d) => d.riskLevel === riskFilter),
    [riskFilter]
  );

  const totals = useMemo(() => {
    const reports = SURVEILLANCE_DISTRICTS.reduce((s, d) => s + d.weeklyReports, 0);
    const suspected = SURVEILLANCE_DISTRICTS.reduce((s, d) => s + d.dengueSuspected, 0);
    const confirmed = SURVEILLANCE_DISTRICTS.reduce((s, d) => s + d.dengueConfirmed, 0);
    const diarrheal = SURVEILLANCE_DISTRICTS.reduce((s, d) => s + d.diarrhealCases, 0);
    const agents = SURVEILLANCE_DISTRICTS.reduce((s, d) => s + d.reportingAgents, 0);
    return { reports, suspected, confirmed, diarrheal, agents };
  }, []);

  const chartData = useMemo(
    () =>
      SURVEILLANCE_TRENDS.map((pt) => ({
        ...pt,
        label: lang === 'bn' ? pt.weekBn : pt.week,
      })),
    [lang]
  );

  const districtsByDivision = new Map<string, SurveillanceDistrict[]>();
  for (const district of visibleDistricts) {
    const division = t(district.division, district.divisionBn);
    const group = districtsByDivision.get(division);
    if (group) group.push(district);
    else districtsByDivision.set(division, [district]);
  }

  const { format: formatCount } = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD');
  const toggleDistrict = (id: string) => setSelectedDistrictId((current) => current === id ? '' : id);

  return (
    <div className="space-y-5 pb-8">
      {/* Compact 1-Row Header + Anonymized Privacy Line (SDG 3.d) */}
      <header className="medical-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              {t('Disease Surveillance', 'কমিউনিটি রোগ পর্যবেক্ষণ')}
            </h1>
            <span className="badge-simulated">{t('SDG 3.d · Simulated', 'এসডিজি ৩.ডি · সিমুলেটেড')}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#0B5E6B] shrink-0" />
            {t(
              'Anonymized, district-level community health reports with zero personal identifiers for early outbreak readiness.',
              'ব্যক্তিগত তথ্যহীন বেনামী জেলাভিত্তিক স্বাস্থ্য রিপোর্ট — প্রারম্ভিক রোগ সতর্কতা ও প্রস্তুতির জন্য।'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('emergency')}
          className="btn-emergency min-h-[40px] shrink-0 self-start sm:self-center text-xs sm:text-sm"
        >
          {t('Check ICU & Beds', 'আইসিইউ ও বেড দেখুন')}
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      {/* 1 Clean Active Alert Banner */}
      <section className="clinical-notice-danger flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertOctagon className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="font-semibold text-red-950">
              {t(
                `Simulated Outbreak Alert: ${alertDistricts.map((d) => d.district).join(' & ')} — Reports of dengue-like symptoms are rising.`,
                `সিমুলেটেড প্রাদুর্ভাব সতর্কতা: ${alertDistricts.map((d) => d.districtBn).join(' ও ')} — ডেঙ্গু-সদৃশ লক্ষণের রিপোর্ট বাড়ছে।`
              )}
            </p>
            <p className="text-xs text-red-900">
              {t(
                'Readiness: pre-position NS1 kits & ORS at public labs and alert Mugda, DMCH, and Cumilla MCH dengue wards.',
                'প্রস্তুতি: সরকারি ল্যাবে এনএস১ কিট ও স্যালাইন মজুদ রাখুন এবং মুগদা, ঢামেক ও কুমিল্লা মেডিকেল ডেঙ্গু ওয়ার্ড প্রস্তুত রাখুন।'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setRiskFilter('Alert');
            setSelectedDistrictId('surv-dhaka');
          }}
          className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs border-red-300 text-red-900 hover:bg-red-100/70 shrink-0 self-start md:self-center"
        >
          {t('Filter Alert Districts', 'সতর্ক জেলা দেখুন')}
        </button>
      </section>

      {/* 1 Clean Weekly Trend Chart (Recharts) */}
      <section className="card-surface p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
          <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
            {t('8-Week Symptom and Case Trends', '৮ সপ্তাহের লক্ষণ ও রোগীর প্রবণতা')}
          </h2>
          <p className="text-xs text-slate-600 tabular-nums">
            {t(
              `7-day district totals: ${formatCount(totals.reports)} symptom reports · ${formatCount(totals.suspected)} suspected dengue · ${formatCount(totals.confirmed)} lab-confirmed dengue · ${formatCount(totals.diarrheal)} diarrheal · ${formatCount(totals.agents)} agents`,
              `জেলাভিত্তিক ৭ দিনের হিসাব: ${formatCount(totals.reports)} লক্ষণ রিপোর্ট · ${formatCount(totals.suspected)} সন্দেহভাজন ডেঙ্গু · ${formatCount(totals.confirmed)} পরীক্ষায় নিশ্চিত ডেঙ্গু · ${formatCount(totals.diarrheal)} ডায়রিয়া · ${formatCount(totals.agents)} এজেন্ট`
            )}
          </p>
        </div>

        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="dengueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#b91c1c" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#b91c1c" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="diarrhealGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d97706" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="respGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b5e6b" stopOpacity={0.16} />
                  <stop offset="95%" stopColor="#0b5e6b" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={{ stroke: '#cbd5e1' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={{ stroke: '#cbd5e1' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #d8e2eb',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
              <ReferenceLine
                y={180}
                stroke="#b91c1c"
                strokeDasharray="5 4"
                label={{
                  value: t('Suspected report threshold (180)', 'সন্দেহভাজন রিপোর্টের সীমা (১৮০)'),
                  position: 'insideTopRight',
                  fill: '#991b1b',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
              <Area
                type="monotone"
                dataKey="dengueSuspected"
                name={t('Suspected dengue symptoms', 'সন্দেহভাজন ডেঙ্গুর লক্ষণ')}
                stroke="#b91c1c"
                strokeWidth={2}
                fill="url(#dengueGrad)"
              />
              <Area
                type="monotone"
                dataKey="dengueConfirmed"
                name={t('Lab-confirmed dengue cases', 'পরীক্ষায় নিশ্চিত ডেঙ্গু রোগী')}
                stroke="#4338ca"
                strokeWidth={2}
                strokeDasharray="5 3"
                fill="#4338ca"
                fillOpacity={0.08}
              />
              <Area
                type="monotone"
                dataKey="acuteDiarrheal"
                name={t('Acute Diarrheal', 'তীব্র ডায়রিয়া')}
                stroke="#d97706"
                strokeWidth={2}
                fill="url(#diarrhealGrad)"
              />
              <Area
                type="monotone"
                dataKey="respiratory"
                name={t('Respiratory', 'শ্বাসকষ্ট')}
                stroke="#0b5e6b"
                strokeWidth={2}
                fill="url(#respGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 1 Crisp District Risk Table (Click row for details, filter by risk level) */}
      <section className="card-surface overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
              {t('District Risk Overview', 'জেলাভিত্তিক ঝুঁকি তালিকা')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('Click any district row to view readiness guidance.', 'প্রস্তুতি নির্দেশনা দেখতে যেকোনো জেলায় ক্লিক করুন।')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by risk level">
            {(['All', 'Alert', 'Elevated', 'Moderate', 'Low'] as const).map((level) => {
              const active = riskFilter === level;
              const label =
                level === 'All'
                  ? t('All', 'সব')
                  : lang === 'bn'
                    ? RISK_STYLES[level].labelBn
                    : RISK_STYLES[level].labelEn;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#0B5E6B] text-white border-[#0B5E6B]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <section aria-labelledby="district-heatmap" className="space-y-3 border-b border-slate-200 px-4 py-4">
          <h3 id="district-heatmap" className="text-sm font-semibold text-[#0F2942]">
            {t('Regional Risk Heatmap', 'আঞ্চলিক ঝুঁকির হিটম্যাপ')}
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[...districtsByDivision].map(([division, districts]) => (
              <div key={division} className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-600">{division}</h4>
                {districts.map((district) => {
                  const risk = RISK_STYLES[district.riskLevel];
                  return (
                    <button
                      key={district.id}
                      type="button"
                      aria-pressed={district.id === selectedDistrictId}
                      onClick={() => toggleDistrict(district.id)}
                      className={`w-full rounded-md border px-2.5 py-2 text-left text-xs leading-snug outline-offset-2 aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-[#0B5E6B] ${risk.heat}`}
                    >
                      <span className="block font-semibold">{t(district.district, district.districtBn)} · {t(risk.labelEn, risk.labelBn)}</span>
                      <span className="block tabular-nums">
                        {t('Suspected', 'সন্দেহভাজন')} {formatCount(district.dengueSuspected)} · {t('Confirmed', 'নিশ্চিত')} {formatCount(district.dengueConfirmed)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pl-4 pr-3">{t('District', 'জেলা')}</th>
                <th className="py-2.5 px-3">{t('Risk', 'ঝুঁকি')}</th>
                <th className="py-2.5 px-3 text-right">{t('7d Reports', '৭-দিনের রিপোর্ট')}</th>
                <th className="py-2.5 px-3 text-right">{t('Dengue · Suspected / Confirmed', 'ডেঙ্গু · সন্দেহভাজন / নিশ্চিত')}</th>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">{t('Diarrheal / Resp.', 'ডায়রিয়া / শ্বাসকষ্ট')}</th>
                <th className="py-2.5 pl-3 pr-4">{t('Active Signal', 'সক্রিয় লক্ষণ')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-xs sm:text-[13px]">
              {visibleDistricts.map((dist) => {
                const risk = RISK_STYLES[dist.riskLevel];
                const isSelected = dist.id === selectedDistrictId;
                const isUp = dist.weekOverWeekChangePct >= 0;
                return (
                  <React.Fragment key={dist.id}>
                    <tr
                      onClick={() => toggleDistrict(dist.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#EBF5F6]/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 pl-4 pr-3">
                        <p className="font-semibold text-[#0F2942]">
                          {lang === 'bn' ? dist.districtBn : dist.district}
                        </p>
                        <p className="text-[11px] text-slate-500">{t(dist.division, dist.divisionBn)}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${risk.badge}`}
                        >
                          {lang === 'bn' ? risk.labelBn : risk.labelEn}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums">
                        <span className="font-bold text-[#0F2942]">{dist.weeklyReports}</span>{' '}
                        <span
                          className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                            isUp ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          {isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {isUp ? `+${dist.weekOverWeekChangePct}%` : `${dist.weekOverWeekChangePct}%`}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums font-semibold">
                        <span className="text-red-700">{formatCount(dist.dengueSuspected)}</span> /{' '}
                        <span className="text-indigo-800">{formatCount(dist.dengueConfirmed)}</span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums text-slate-600 hidden sm:table-cell">
                        <span className="text-amber-700 font-semibold">{dist.diarrhealCases}</span> /{' '}
                        <span className="text-[#0B5E6B] font-semibold">{dist.respiratoryCases}</span>
                      </td>
                      <td className="py-3 pl-3 pr-4 text-slate-700">
                        {lang === 'bn' ? dist.activeClusterBn : dist.activeCluster}
                      </td>
                    </tr>

                    {isSelected && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={6} className="px-4 py-3 text-xs space-y-1.5 border-l-4 border-l-[#0B5E6B]">
                          <p className="text-[#0F2942]">
                            <strong>{t('Recommended Action:', 'প্রস্তাবিত পদক্ষেপ:')}</strong>{' '}
                            {lang === 'bn' ? dist.recommendedActionBn : dist.recommendedAction}
                          </p>
                          <p className="text-slate-600 flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                            <span>
                              <strong>{t('Bed demand:', 'বেড চাহিদা:')}</strong> {t(dist.projectedBedDemand, dist.projectedBedDemandBn)}
                            </span>
                            <span>
                              <strong>{t('Supply buffer:', 'সরবরাহ প্রস্তুতি:')}</strong> {t(dist.projectedSupplyNeed, dist.projectedSupplyNeedBn)}
                            </span>
                            <span>
                              <strong>{t('Agents:', 'এজেন্ট:')}</strong> {dist.reportingAgents}
                            </span>
                          </p>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
