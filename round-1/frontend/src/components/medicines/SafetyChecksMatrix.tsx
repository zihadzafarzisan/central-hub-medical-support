import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Ban,
  BookmarkCheck,
  CheckCircle2,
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

const BANNER_STYLES: Record<
  MedicationSafetyScreeningResult['overallStatus'],
  { wrapper: string; badge: string; title: string; iconColor: string }
> = {
  pharmacist_review_clear: {
    wrapper: 'bg-white border-emerald-200 border-l-4 border-l-emerald-700',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    title: 'text-[#0F2942]',
    iconColor: 'text-emerald-700',
  },
  review_required: {
    wrapper: 'bg-amber-50/60 border-amber-200 border-l-4 border-l-amber-600',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    title: 'text-amber-950',
    iconColor: 'text-amber-700',
  },
  high_alert_review: {
    wrapper: 'bg-red-50/60 border-red-200 border-l-4 border-l-red-700',
    badge: 'bg-red-100 text-red-900 border-red-300',
    title: 'text-red-950',
    iconColor: 'text-red-700',
  },
  blocked_dispense: {
    wrapper: 'bg-red-50/90 border-red-300 border-l-4 border-l-red-700',
    badge: 'bg-red-700 text-white border-red-700',
    title: 'text-red-950',
    iconColor: 'text-red-700',
  },
};

const CHECK_META: Record<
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
    rowTint: 'bg-white',
    labelEn: 'No Flag',
    labelBn: 'সতর্কতা নেই',
    Icon: CheckCircle2,
  },
  info: {
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    rowTint: 'bg-slate-50/30',
    labelEn: 'Reference',
    labelBn: 'তথ্যসূত্র',
    Icon: Info,
  },
  review_required: {
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    rowTint: 'bg-amber-50/30',
    labelEn: 'Review',
    labelBn: 'পর্যালোচনা',
    Icon: AlertTriangle,
  },
  high_alert: {
    badgeClass: 'bg-red-50 text-red-800 border-red-300',
    rowTint: 'bg-red-50/40',
    labelEn: 'High Alert',
    labelBn: 'উচ্চ সতর্কতা',
    Icon: AlertOctagon,
  },
  blocked: {
    badgeClass: 'bg-red-700 text-white border-red-700',
    rowTint: 'bg-red-50/75',
    labelEn: 'Blocked',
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
  const banner = BANNER_STYLES[result.overallStatus];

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
      {/* Overall Status Banner */}
      <div className={`rounded-lg border p-4 shadow-card space-y-3 ${banner.wrapper}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <OverallIcon className={`h-5 w-5 shrink-0 ${banner.iconColor}`} />
              <h3 className={`font-serif text-base sm:text-lg font-bold ${banner.title}`}>
                {lang === 'bn' ? result.overallHeadlineBn : result.overallHeadlineEn}
              </h3>
              <span
                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${banner.badge}`}
              >
                {t(
                  `${result.flaggedCount}/${result.checks.length} Flagged`,
                  `${result.checks.length}টির মধ্যে ${result.flaggedCount}টি সতর্কতা`
                )}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {lang === 'bn' ? result.overallGuidanceBn : result.overallGuidanceEn}
            </p>
          </div>

          <button
            type="button"
            disabled={!result.canReserveForPharmacistPickup && !isReserved}
            onClick={() => onToggleReserve(pharmacy, medicine)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md min-h-[38px] px-4 py-2 text-xs font-semibold shrink-0 transition-colors ${
              isReserved
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                : !result.canReserveForPharmacistPickup
                  ? 'bg-red-100 text-red-800 border border-red-300 cursor-not-allowed'
                  : 'bg-[#0B5E6B] text-white hover:bg-[#084C57]'
            }`}
          >
            {!result.canReserveForPharmacistPickup && !isReserved ? (
              <Ban className="h-3.5 w-3.5" />
            ) : (
              <BookmarkCheck className="h-3.5 w-3.5" />
            )}
            {isReserved
              ? t('Reserved ✓', 'রিজার্ভ ✓')
              : !result.canReserveForPharmacistPickup
                ? t('Reservation Blocked', 'রিজার্ভেশন ব্লকড')
                : t('Reserve for Pharmacist', 'ফার্মাসিস্টের জন্য রিজার্ভ')}
          </button>
        </div>

        {blockedReasons.length > 0 && (
          <ul className="rounded bg-white border border-red-200 px-3.5 py-2.5 list-disc list-inside text-xs text-red-800 space-y-0.5">
            {blockedReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Crisp 9-Row Clinical Verification Table (Canonical Order 1–9) */}
      <div className="card-surface overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-serif text-base font-bold text-[#0F2942]">
            {t('9-Point Medication Safety Checks', '৯-দফা ওষুধ নিরাপত্তা যাচাই')}
          </h4>
          <span className="text-xs text-slate-500">{result.referenceSource}</span>
        </div>

        {/* Responsive 9-Row Clinical Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pl-4 pr-2 w-10 hidden sm:table-cell">#</th>
                <th className="py-2.5 pl-4 sm:pl-3 pr-3 sm:w-56">{t('Safety Check', 'যাচাই')}</th>
                <th className="py-2.5 px-3 w-36 hidden md:table-cell">{t('Status', 'অবস্থা')}</th>
                <th className="py-2.5 pl-3 pr-4">{t('Finding', 'ফলাফল')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-xs sm:text-[13px]">
              {result.checks.map((check, index) => {
                const meta = CHECK_META[check.status];
                const StatusIcon = meta.Icon;
                const badge = (
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.badgeClass}`}
                  >
                    <StatusIcon className="h-3 w-3 shrink-0" />
                    {lang === 'bn' ? meta.labelBn : meta.labelEn}
                  </span>
                );
                return (
                  <tr key={check.id} className={`align-top ${meta.rowTint}`}>
                    <td className="py-3 pl-4 pr-2 font-mono font-semibold text-slate-400 tabular-nums hidden sm:table-cell">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 pl-4 sm:pl-3 pr-3 space-y-1">
                      <p className="font-semibold text-[#0F2942]">
                        <span className="sm:hidden font-mono text-[11px] text-slate-400 mr-1">
                          {index + 1}.
                        </span>
                        {lang === 'bn' ? check.titleBn : check.titleEn}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-snug hidden sm:block">
                        {lang === 'bn' ? check.purposeBn : check.purposeEn}
                      </p>
                      <div className="md:hidden pt-0.5">{badge}</div>
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell">{badge}</td>
                    <td className="py-3 pl-3 pr-4 space-y-0.5">
                      <p className="font-semibold text-[#0F2942]">
                        {lang === 'bn' ? check.summaryBn : check.summaryEn}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {lang === 'bn' ? check.detailBn : check.detailEn}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ONE Prominent Clinical Pharmacist / Physician Review Guardrail */}
      <div className="clinical-notice-warn flex items-start gap-2.5 text-xs sm:text-[13px]">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-amber-950">
          {lang === 'bn' ? result.disclaimerBn : result.disclaimerEn}
        </p>
      </div>
    </div>
  );
};

export default SafetyChecksMatrix;
