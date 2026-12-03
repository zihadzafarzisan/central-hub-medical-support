import React, { useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Check,
  Copy,
  Droplets,
  Fingerprint,
  Lock,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  User,
  UserCheck,
} from 'lucide-react';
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

  const isSelfRegistered = patient.registrationChannel === 'self';

  return (
    <div className="print-slip rounded-2xl overflow-hidden border border-teal-200/90 bg-white shadow-elevated">
      {/* Top Clinical Teal Gradient Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 px-5 py-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Fingerprint className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-200">
                {t('ShasthoSetu Centralized Patient Registry', 'স্বাস্থ্যসেতু কেন্দ্রীয় রোগী নিবন্ধন')}
              </div>
              <div className="text-sm sm:text-base font-extrabold tracking-tight">
                {t('Unique Shastho ID Card', 'ইউনিক স্বাস্থ্য আইডি কার্ড')}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-100">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              {t('NID-Independent', 'এনআইডি-স্বাধীন')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-bold text-white">
              {isSelfRegistered ? (
                <>
                  <User className="w-3 h-3 text-teal-200" />
                  {t('Self-Registered', 'স্ব-নিবন্ধিত')}
                </>
              ) : (
                <>
                  <UserCheck className="w-3 h-3 text-teal-200" />
                  {t('Agent-Assisted', 'এজেন্ট-সহায়িত')}
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className={compact ? 'p-4 space-y-3.5' : 'p-5 space-y-4'}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          {/* ID-Only QR Block */}
          <div className="flex flex-col items-center shrink-0">
            <div className="p-2 rounded-xl bg-white border-2 border-teal-700/20 shadow-sm">
              <DeterministicQrSvg value={patient.id} size={compact ? 96 : 112} fgColor="#0f172a" />
            </div>
            <div className="mt-2 flex items-center gap-1">
              <span className="font-mono text-xs sm:text-sm font-black tracking-wider text-teal-950 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-md">
                {patient.id}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title={t('Copy Shastho ID', 'স্বাস্থ্য আইডি কপি করুন')}
                className="no-print p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 text-slate-600 hover:text-teal-800 transition"
                aria-label={t('Copy Shastho ID', 'স্বাস্থ্য আইডি কপি করুন')}
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Patient Identity Metadata (Non-Clinical) */}
          <div className="flex-1 w-full space-y-2 text-center sm:text-left">
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="text-lg font-black text-slate-900 leading-tight">
                  {patient.fullName}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-bold text-red-700">
                  <Droplets className="w-3 h-3" />
                  {patient.bloodGroup || t('Unknown', 'অজানা')}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {patient.age} {t('yrs', 'বছর')} •{' '}
                {patient.gender === 'Female'
                  ? t('Female', 'নারী')
                  : patient.gender === 'Male'
                    ? t('Male', 'পুরুষ')
                    : t('Other', 'অন্যান্য')}{' '}
                •{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                  <Smartphone className="w-3 h-3 inline" />
                  {patient.hasSmartphone
                    ? t('Digital & Printable Card', 'ডিজিটাল ও প্রিন্ট কার্ড')
                    : t('Printed Card / 2G SMS Mode', 'প্রিন্ট কার্ড / ২জি এসএমএস মোড')}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-700">
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>
                  {patient.upazilaOrArea}, <strong>{patient.district}</strong>
                </span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <BadgeCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span className="truncate">
                  {t('Registered at:', 'নিবন্ধন কেন্দ্র:')} {patient.registeredFacilityOrPoint}
                </span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>
                  {t(
                    `${patient.participatingProvidersVisited.length} participating provider(s) linked — no re-registration needed`,
                    `${patient.participatingProvidersVisited.length}টি সংযুক্ত প্রতিষ্ঠানে ব্যবহারযোগ্য — পুনরায় নিবন্ধন লাগে না`
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Strict Privacy Lock Notice */}
        <div className="rounded-xl bg-slate-900 text-slate-100 px-3.5 py-2.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong className="text-emerald-300">
              {t('Zero-Exposure Privacy Lock: ', 'গোপনীয়তা সুরক্ষা লক: ')}
            </strong>
            {t(
              'ID & QR never expose clinical records or National ID (NID). Knowing this Shastho ID alone NEVER grants medical record access — explicit patient consent & authorization are strictly required.',
              'এই আইডি ও কিউআর কোডে কোনো চিকিৎসা তথ্য বা জাতীয় পরিচয়পত্র (এনআইডি) থাকে না। শুধুমাত্র স্বাস্থ্য আইডি জানলেই চিকিৎসা তথ্য দেখা যাবে না — রোগীর স্পষ্ট সম্মতি ও অনুমোদন বাধ্যতামূলক।'
            )}
          </p>
        </div>

        {/* Optional Action Buttons */}
        {(onOpenSlip || onInspectPatient) && (
          <div className="no-print flex flex-wrap items-center gap-2 pt-1">
            {onInspectPatient && (
              <button
                type="button"
                onClick={onInspectPatient}
                className="btn-primary flex-1 py-2 text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {t('Test in Consent & Access Simulator', 'সম্মতি ও অ্যাক্সেস সিমুলেটরে দেখুন')}
              </button>
            )}
            {onOpenSlip && (
              <button
                type="button"
                onClick={onOpenSlip}
                className="btn-secondary flex-1 py-2 text-xs border-teal-300 text-teal-800 hover:bg-teal-50"
              >
                <Printer className="w-3.5 h-3.5 text-teal-700" />
                {t('Print Card / 2G SMS Slip', 'প্রিন্ট কার্ড / ২জি এসএমএস স্লিপ')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShasthoIdCard;
