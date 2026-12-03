import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Ban,
  BookmarkCheck,
  CheckCircle2,
  Database,
  Info,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MedicationSafetyScreeningResult,
  MedicineItem,
  Pharmacy,
  SafetyCheckStatus,
} from '../../types/healthcare';

interface SafetyChecksMatrixProps {
  result: MedicationSafetyScreeningResult;
  pharmacy: Pharmacy;
  medicine: MedicineItem;
  isReserved: boolean;
  onToggleReserve: (pharmacy: Pharmacy, medicine: MedicineItem) => void;
}

const OVERALL_BANNER_STYLES: Record<
  MedicationSafetyScreeningResult['overallStatus'],
  {
    wrapper: string;
    iconBg: string;
    title: string;
    body: string;
    badge: string;
  }
> = {
  pharmacist_review_clear: {
    wrapper: 'bg-teal-50 border-teal-300',
    iconBg: 'bg-teal-600 text-white',
    title: 'text-teal-950',
    body: 'text-teal-900',
    badge: 'bg-teal-100 text-teal-900 border-teal-300',
  },
  review_required: {
    wrapper: 'bg-amber-50 border-amber-300',
    iconBg: 'bg-amber-600 text-white',
    title: 'text-amber-950',
    body: 'text-amber-900',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  high_alert_review: {
    wrapper: 'bg-orange-50 border-orange-300',
    iconBg: 'bg-red-600 text-white',
    title: 'text-red-950',
    body: 'text-red-900',
    badge: 'bg-red-100 text-red-900 border-red-300',
  },
  blocked_dispense: {
    wrapper: 'bg-red-50 border-red-400 ring-2 ring-red-200',
    iconBg: 'bg-red-700 text-white',
    title: 'text-red-950',
    body: 'text-red-900',
    badge: 'bg-red-700 text-white border-red-700',
  },
};

const CHECK_STATUS_META: Record<
  SafetyCheckStatus,
  {
    badgeClass: string;
    rowTint: string;
    labelEn: string;
    labelBn: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  no_flag: {
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    rowTint: '',
    labelEn: 'No Flag',
    labelBn: 'সতর্কতা নেই',
    Icon: CheckCircle2,
  },
  info: {
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    rowTint: 'bg-sky-50/20',
    labelEn: 'Reference Info',
    labelBn: 'তথ্যসূত্র',
    Icon: Info,
  },
  review_required: {
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    rowTint: 'bg-amber-50/40',
    labelEn: 'Review Required',
    labelBn: 'পর্যালোচনা আবশ্যক',
    Icon: AlertTriangle,
  },
  high_alert: {
    badgeClass: 'bg-red-100 text-red-900 border-red-300',
    rowTint: 'bg-red-50/50',
    labelEn: 'High Alert',
    labelBn: 'উচ্চ সতর্কতা',
    Icon: AlertOctagon,
  },
  blocked: {
    badgeClass: 'bg-red-700 text-white border-red-800',
    rowTint: 'bg-red-100/60',
    labelEn: 'BLOCKED',
    labelBn: 'ব্লকড',
    Icon: Ban,
  },
};

const SafetyChecksMatrix: React.FC<SafetyChecksMatrixProps> = ({
  result,
  pharmacy,
  medicine,
  isReserved,
  onToggleReserve,
}) => {
  const { lang, t } = useApp();
  const bannerStyle = OVERALL_BANNER_STYLES[result.overallStatus];

  const OverallIcon =
    result.overallStatus === 'blocked_dispense'
      ? ShieldOff
      : result.overallStatus === 'high_alert_review'
        ? ShieldAlert
        : result.overallStatus === 'review_required'
          ? AlertTriangle
          : ShieldCheck;

  const blockedReasons = lang === 'bn' ? result.blockedReasonsBn : result.blockedReasonsEn;

  return (
    <div className="space-y-4">
      {/* Overall Screening Outcome Card */}
      <div className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${bannerStyle.wrapper}`}>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${bannerStyle.iconBg}`}
            >
              <OverallIcon className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${bannerStyle.badge}`}
                >
                  {result.flaggedCount === 0
                    ? t('0 of 9 Checks Flagged', '৯টির মধ্যে ০টি সতর্কতা')
                    : t(
                        `${result.flaggedCount} of ${result.checks.length} Checks Flagged`,
                        `${result.checks.length}টির মধ্যে ${result.flaggedCount}টি সতর্কতা শনাক্ত`
                      )}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  <Database className="h-3 w-3 text-teal-700" />
                  {result.referenceSource}
                </span>
              </div>
              <h3 className={`text-base sm:text-lg font-extrabold ${bannerStyle.title}`}>
                {lang === 'bn' ? result.overallHeadlineBn : result.overallHeadlineEn}
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${bannerStyle.body}`}>
                {lang === 'bn' ? result.overallGuidanceBn : result.overallGuidanceEn}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
            <button
              type="button"
              disabled={!result.canReserveForPharmacistPickup && !isReserved}
              onClick={() => onToggleReserve(pharmacy, medicine)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isReserved
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200'
                  : !result.canReserveForPharmacistPickup
                    ? 'bg-red-100 text-red-800 border border-red-300 cursor-not-allowed'
                    : 'bg-teal-700 text-white hover:bg-teal-800 shadow-sm'
              }`}
            >
              {!result.canReserveForPharmacistPickup && !isReserved ? (
                <Ban className="h-4 w-4" />
              ) : (
                <BookmarkCheck className="h-4 w-4" />
              )}
              {isReserved
                ? t('Reserved for Pharmacist Review ✓', 'ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ ✓')
                : !result.canReserveForPharmacistPickup
                  ? t('Reservation Blocked by Safety Gate', 'নিরাপত্তা যাচাইয়ে রিজার্ভেশন ব্লকড')
                  : t('Reserve for Pharmacist Review', 'ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ')}
            </button>
            <span className="text-[11px] text-slate-600 text-left sm:text-right">
              {medicine.name} • {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
            </span>
          </div>
        </div>

        {blockedReasons.length > 0 && (
          <div className="rounded-xl bg-white/90 border border-red-300 p-3 space-y-1">
            <p className="text-xs font-extrabold text-red-900 uppercase tracking-wide">
              {t('Active Distribution Blocks:', 'সক্রিয় বিতরণ প্রতিবন্ধকতা:')}
            </p>
            <ul className="list-disc pl-5 text-xs text-red-800 space-y-0.5">
              {blockedReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Complete 9-Verification Safety Matrix */}
      <div className="card-surface overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              {t(
                '9-Point Medication Eligibility & Safety Verification Matrix',
                '৯-দফা ওষুধ উপযোগিতা ও নিরাপত্তা যাচাই ম্যাট্রিক্স'
              )}
            </h4>
            <p className="text-xs text-slate-500">
              {t(
                'Deterministic reference screening against verified medication database — all 9 checks evaluated.',
                'যাচাইকৃত ওষুধ রেফারেন্স ডেটাবেসের বিপরীতে ৯টি নিরাপত্তা যাচাইয়ের পূর্ণ বিবরণ।'
              )}
            </p>
          </div>
          <span className="badge-simulated">
            {t('9 / 9 Mandatory Checks Active', '৯ / ৯ বাধ্যতামূলক যাচাই সক্রিয়')}
          </span>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-5 pr-2 w-10">#</th>
                <th className="py-3 px-3 w-52">{t('Verification', 'যাচাই')}</th>
                <th className="py-3 px-3 w-64">{t('Purpose', 'উদ্দেশ্য')}</th>
                <th className="py-3 px-3 w-40">{t('Status', 'অবস্থা')}</th>
                <th className="py-3 pl-3 pr-5">{t('Detailed Finding', 'বিস্তারিত ফলাফল')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {result.checks.map((check, index) => {
                const meta = CHECK_STATUS_META[check.status];
                const StatusIcon = meta.Icon;
                return (
                  <tr key={check.id} className={`align-top ${meta.rowTint}`}>
                    <td className="py-3.5 pl-5 pr-2 font-mono font-bold text-slate-400">
                      {index + 1}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-900">
                        {lang === 'bn' ? check.titleBn : check.titleEn}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 leading-relaxed">
                      {lang === 'bn' ? check.purposeBn : check.purposeEn}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                        {lang === 'bn' ? meta.labelBn : meta.labelEn}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 space-y-1">
                      <p className="font-bold text-slate-900">
                        {lang === 'bn' ? check.summaryBn : check.summaryEn}
                      </p>
                      <p className="text-slate-600 leading-relaxed">
                        {lang === 'bn' ? check.detailBn : check.detailEn}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack View */}
        <div className="md:hidden divide-y divide-slate-200">
          {result.checks.map((check, index) => {
            const meta = CHECK_STATUS_META[check.status];
            const StatusIcon = meta.Icon;
            return (
              <div key={check.id} className={`p-4 space-y-2 ${meta.rowTint}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-teal-700 mr-1.5">
                      #{index + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {lang === 'bn' ? check.titleBn : check.titleEn}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${meta.badgeClass}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {lang === 'bn' ? meta.labelBn : meta.labelEn}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  <strong>{t('Purpose:', 'উদ্দেশ্য:')}</strong>{' '}
                  {lang === 'bn' ? check.purposeBn : check.purposeEn}
                </p>
                <div className="rounded-lg bg-white/90 border border-slate-200/80 p-2.5 space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    {lang === 'bn' ? check.summaryBn : check.summaryEn}
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {lang === 'bn' ? check.detailBn : check.detailEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mandatory Non-Negotiable Safety Footer */}
      <div className="rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 p-4 sm:p-5 space-y-2">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          {t(
            'Mandatory Clinical Safety & Ethical Boundary',
            'বাধ্যতামূলক ক্লিনিক্যাল নিরাপত্তা ও নৈতিক সীমারেখা'
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {lang === 'bn' ? result.disclaimerBn : result.disclaimerEn}
        </p>
        <div className="pt-1 flex flex-wrap gap-2 text-[11px] text-slate-300">
          <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5">
            {t('Verified Medication Database Only', 'শুধুমাত্র যাচাইকৃত ওষুধ ডেটাবেস')}
          </span>
          <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5">
            {t('Licensed Pharmacist / Physician Review Mandatory', 'নিবন্ধিত ফার্মাসিস্ট / চিকিৎসকের যাচাই বাধ্যতামূলক')}
          </span>
          <span className="rounded-full bg-red-500/20 border border-red-400/30 text-red-200 px-2.5 py-0.5 font-semibold">
            {t(
              'Never Authorizes Use • Never Changes Dosage • Never Substitutes Rx',
              'স্বাধীন অনুমোদন নয় • ডোজ পরিবর্তন নয় • প্রেসক্রিপশন পরিবর্তন নয়'
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SafetyChecksMatrix;
