import React, { useState } from 'react';
import { Check, Copy, Lock, Printer, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PatientRecord } from '../../types/healthcare';
import { DeterministicQrSvg } from '../core/DeterministicQrSvg';

interface ShasthoIdCardProps {
  patient: PatientRecord;
  compact?: boolean;
  onOpenSlip?: () => void;
  onInspectPatient?: () => void;
}

export const ShasthoIdCard: React.FC<ShasthoIdCardProps> = ({
  patient,
  compact = false,
  onOpenSlip,
  onInspectPatient,
}) => {
  const { t } = useApp();
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(patient.id).catch(() => {});
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const genderLabel =
    patient.gender === 'Female'
      ? t('Female', 'নারী')
      : patient.gender === 'Male'
        ? t('Male', 'পুরুষ')
        : t('Other', 'অন্যান্য');

  return (
    <div className="print-slip rounded-lg overflow-hidden border border-slate-300 bg-white shadow-card">
      <div className="bg-[#0B5E6B] px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="font-serif text-sm sm:text-base font-semibold tracking-tight">
          {t('Shastho ID Card', 'স্বাস্থ্য আইডি কার্ড')}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <span className="rounded bg-white/15 border border-white/25 px-2 py-0.5">
            {patient.registrationChannel === 'self'
              ? t('Self-Registered', 'স্ব-নিবন্ধিত')
              : t('Agent-Assisted', 'এজেন্ট-সহায়িত')}
          </span>
          <span className="rounded bg-white/15 border border-white/25 px-2 py-0.5">
            {t('NID-Independent', 'এনআইডি-স্বাধীন')}
          </span>
        </div>
      </div>

      <div className={compact ? 'p-4 space-y-3' : 'p-5 space-y-3.5'}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="flex flex-col items-center shrink-0">
            <div className="p-1.5 rounded-md bg-white border border-slate-200">
              <DeterministicQrSvg value={patient.id} size={compact ? 86 : 100} fgColor="#0F2942" />
            </div>
            <div className="mt-2 flex items-center gap-1">
              <span className="font-mono text-xs font-bold tracking-wider text-[#0F2942] bg-[#EBF5F6] border border-[#0B5E6B]/30 px-2 py-0.5 rounded tabular-nums">
                {patient.id}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title={t('Copy Shastho ID', 'স্বাস্থ্য আইডি কপি করুন')}
                aria-label={t('Copy Shastho ID', 'স্বাস্থ্য আইডি কপি করুন')}
                className="no-print p-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-[#EBF5F6] text-slate-600 hover:text-[#0B5E6B] transition-colors"
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 w-full space-y-1.5 text-center sm:text-left text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="font-serif text-base sm:text-lg font-bold text-[#0F2942] leading-tight">
                {patient.fullName}
              </h3>
              <span className="rounded bg-red-50 border border-red-200 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                {patient.bloodGroup || t('Unknown', 'অজানা')}
              </span>
            </div>
            <p className="tabular-nums">
              {patient.age} {t('yrs', 'বছর')} · {genderLabel} ·{' '}
              {patient.upazilaOrArea},{' '}
              <strong className="font-semibold text-[#0F2942]">{patient.district}</strong>
            </p>
            <p className="truncate">
              {t('Registered at:', 'নিবন্ধন কেন্দ্র:')} {patient.registeredFacilityOrPoint}
            </p>
            <p className="text-[#0B5E6B] font-medium tabular-nums">
              {t(
                `${patient.participatingProvidersVisited.length} linked provider(s) · ${patient.hasSmartphone ? 'Digital / Print' : 'Printed Card / 2G SMS'}`,
                `${patient.participatingProvidersVisited.length}টি সংযুক্ত প্রতিষ্ঠান · ${patient.hasSmartphone ? 'ডিজিটাল / প্রিন্ট' : 'প্রিন্ট কার্ড / ২জি এসএমএস'}`
              )}
            </p>
          </div>
        </div>

        <p className="rounded-r-md border border-slate-200 border-l-4 border-l-[#0B5E6B] bg-slate-50 px-3 py-2 text-xs text-slate-700 flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0 mt-0.5" />
          <span>
            {t(
              'Random & NID-independent. This ID and QR never grant medical record access without explicit patient consent.',
              'র‍্যান্ডম ও এনআইডি-স্বাধীন। রোগীর স্পষ্ট সম্মতি ছাড়া এই আইডি বা কিউআর কখনোই চিকিৎসা তথ্যের অ্যাক্সেস দেয় না।'
            )}
          </span>
        </p>

        {(onOpenSlip || onInspectPatient) && (
          <div className="no-print flex flex-wrap items-center gap-2 pt-0.5">
            {onInspectPatient && (
              <button
                type="button"
                onClick={onInspectPatient}
                className="btn-primary flex-1 min-h-[38px] py-1.5 text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {t('Open in Records & Consent', 'রেকর্ড ও সম্মতিতে দেখুন')}
              </button>
            )}
            {onOpenSlip && (
              <button
                type="button"
                onClick={onOpenSlip}
                className="btn-secondary flex-1 min-h-[38px] py-1.5 text-xs"
              >
                <Printer className="w-3.5 h-3.5 text-[#0B5E6B]" />
                {t('Print / 2G SMS Slip', 'প্রিন্ট / ২জি এসএমএস স্লিপ')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShasthoIdCard;
