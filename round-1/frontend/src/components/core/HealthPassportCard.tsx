import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Compass,
  Copy,
  Database,
  Droplets,
  HeartPulse,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
  ShieldCheck,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_NEED_OPTIONS, INCOME_TIER_OPTIONS } from '../../data/mockData';
import { PatientRecord } from '../../types/healthcare';
import { DeterministicQrSvg } from './DeterministicQrSvg';

interface HealthPassportCardProps {
  patient: PatientRecord;
  onOpenSlip: () => void;
  onOpenPatientDb?: () => void;
  onJumpToPathway?: () => void;
}

export const HealthPassportCard: React.FC<HealthPassportCardProps> = ({
  patient,
  onOpenSlip,
  onOpenPatientDb,
  onJumpToPathway,
}) => {
  const { t } = useApp();

  const needInfo = CARE_NEED_OPTIONS.find((c) => c.value === patient.needCategory);
  const incomeInfo = INCOME_TIER_OPTIONS.find((i) => i.value === patient.incomeTier);
  const hasAllergy =
    patient.knownAllergies.trim().length > 0 &&
    !patient.knownAllergies.toLowerCase().includes('none');

  return (
    <div className="space-y-3">
      {/* Printed-Style Health ID Card */}
      <div className="print-slip rounded-lg overflow-hidden border border-slate-300 bg-white shadow-card">
        <div className="bg-[#0B5E6B] px-4 py-3 text-white flex items-center justify-between gap-2 border-b border-[#084C57]">
          <div className="flex items-center gap-2 min-w-0">
            <HeartPulse className="w-4 h-4 text-teal-100 shrink-0" />
            <div className="truncate">
              <div className="font-serif text-sm font-bold leading-tight">
                {t('ShasthoSetu Health Passport', 'স্বাস্থ্যসেতু স্বাস্থ্য পাসপোর্ট')}
              </div>
              <div className="text-[11px] text-teal-100">
                {t('Random NID-Independent ID', 'র‍্যান্ডম এনআইডি-স্বাধীন আইডি')}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded bg-[#084C57] border border-white/25 px-2 py-0.5 text-[11px] font-semibold shrink-0">
            <ShieldCheck className="w-3 h-3 text-teal-200" />
            {t('Verified', 'যাচাইকৃত')}
          </span>
        </div>

        <div className="p-4 space-y-3.5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="flex flex-col items-center shrink-0">
              <div className="p-1.5 rounded bg-white border border-slate-300">
                <DeterministicQrSvg value={patient.id} size={96} fgColor="#0F2942" />
              </div>
              <span className="mt-1.5 font-mono text-xs font-bold tracking-wider text-[#0F2942] bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                {patient.id}
              </span>
            </div>

            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#0F2942] leading-tight">
                    {patient.fullName}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-1.5 py-0.5 text-xs font-bold text-red-800">
                    <Droplets className="w-3 h-3" />
                    {patient.bloodGroup || 'Unknown'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                  {patient.age} {t('yrs', 'বছর')} ·{' '}
                  {patient.gender === 'Female'
                    ? t('Female', 'নারী')
                    : patient.gender === 'Male'
                      ? t('Male', 'পুরুষ')
                      : t('Other', 'অন্যান্য')}{' '}
                  ·{' '}
                  {patient.hasSmartphone
                    ? t('Smartphone', 'স্মার্টফোন')
                    : t('Print / SMS Mode', 'প্রিন্ট / এসএমএস')}
                </p>
              </div>

              <div className="space-y-1 text-xs text-slate-700 pt-1 border-t border-slate-100">
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                  <span>
                    {patient.upazilaOrArea}, <strong className="text-[#0F2942]">{patient.district}</strong>
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                  <span className="font-mono font-semibold text-[#0F2942]">
                    {patient.emergencyContact}
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-500">
                  <User className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                  <span className="font-mono truncate">{patient.registeredByAgentId}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200 text-xs">
            <div
              className={`rounded px-2.5 py-2 border ${
                hasAllergy
                  ? 'bg-red-50/70 border-red-200 text-red-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className={`w-3 h-3 ${hasAllergy ? 'text-[#B91C1C]' : 'text-slate-400'}`} />
                {t('Allergies', 'অ্যালার্জি')}
              </div>
              <div className="font-semibold mt-0.5 truncate">
                {patient.knownAllergies || t('None', 'নেই')}
              </div>
            </div>

            <div className="rounded px-2.5 py-2 bg-slate-50 border border-slate-200 text-[#0F2942]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {t('Care Need', 'চিকিৎসার প্রয়োজন')}
              </div>
              <div className="font-semibold mt-0.5 truncate">
                {needInfo ? t(needInfo.labelEn, needInfo.labelBn) : patient.needCategory}
              </div>
              <div className="text-[11px] text-[#0B5E6B] tabular-nums truncate">
                {incomeInfo ? incomeInfo.monthlyBdtRange : patient.incomeTier}
              </div>
            </div>
          </div>

          <p className="rounded bg-slate-50 border border-slate-200 border-l-4 border-l-[#0B5E6B] px-3 py-2 text-[11px] text-slate-600 flex items-start gap-2 leading-snug">
            <Lock className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0 mt-0.5" />
            <span>
              {t(
                'ID-only QR: Knowing this Shastho ID alone never grants medical record access. Patient consent is required.',
                'শুধুমাত্র আইডি কিউআর: শুধু স্বাস্থ্য আইডি জেনে কখনো মেডিকেল রেকর্ড দেখা যায় না; রোগীর সম্মতি আবশ্যক।'
              )}
            </span>
          </p>
        </div>
      </div>

      {/* Crisp Action Buttons */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenSlip}
          className="btn-primary w-full min-h-[40px] py-2 text-xs sm:text-sm"
        >
          <Printer className="w-4 h-4" />
          {t('Print / SMS Slip', 'প্রিন্ট / এসএমএস স্লিপ')}
        </button>

        {onOpenPatientDb ? (
          <button
            type="button"
            onClick={onOpenPatientDb}
            className="btn-secondary w-full min-h-[40px] py-2 text-xs sm:text-sm"
          >
            <Database className="w-4 h-4 text-[#0B5E6B]" />
            {t('Open in Shastho ID', 'স্বাস্থ্য আইডিতে খুলুন')}
          </button>
        ) : onJumpToPathway ? (
          <button
            type="button"
            onClick={onJumpToPathway}
            className="btn-secondary w-full min-h-[40px] py-2 text-xs sm:text-sm"
          >
            <Compass className="w-4 h-4 text-[#0B5E6B]" />
            {t('Care Plan', 'চিকিৎসা পরিকল্পনা')}
          </button>
        ) : null}
      </div>
    </div>
  );
};

interface ReferralSlipModalProps {
  patient: PatientRecord | null;
  onClose: () => void;
}

export const ReferralSlipModal: React.FC<ReferralSlipModalProps> = ({ patient, onClose }) => {
  const { t, lang } = useApp();
  const [smsLang, setSmsLang] = useState<'bn' | 'en'>(lang === 'en' ? 'en' : 'bn');
  const [copied, setCopied] = useState(false);

  if (!patient) return null;

  const needInfo = CARE_NEED_OPTIONS.find((c) => c.value === patient.needCategory);
  const tokenNumber = `REF-${patient.id.slice(-4)}`;

  const smsTextBn = `স্বাস্থ্যসেতু রেফারেল স্লিপ
আইডি: ${patient.id}
রোগী: ${patient.fullName} (${patient.age}ব)
টোকেন: ${tokenNumber}
সেবা: ${needInfo ? needInfo.labelBn : patient.needCategory}
এলাকা: ${patient.district}
এজেন্ট: ${patient.registeredByAgentId}
বিঃদ্রঃ সমন্বয় স্লিপ (রোগ নির্ণয় নয়)। জরুরি: ৯৯৯।`;

  const smsTextEn = `ShasthoSetu Referral Slip
ID: ${patient.id}
Patient: ${patient.fullName} (${patient.age}y)
Token: ${tokenNumber}
Need: ${needInfo ? needInfo.labelEn : patient.needCategory}
District: ${patient.district}
Agent: ${patient.registeredByAgentId}
Note: Coordination slip only (non-diagnostic). Emergency: 999.`;

  const activeSms = smsLang === 'bn' ? smsTextBn : smsTextEn;

  const handleCopySms = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(activeSms).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t('Printed & SMS Referral Slip', 'প্রিন্ট ও এসএমএস রেফারেল স্লিপ')}
    >
      <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-full max-w-2xl my-6 overflow-hidden">
        <div className="no-print flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <h3 className="font-serif text-base font-bold text-[#0F2942]">
            {t('Print Slip & 2G SMS Token', 'প্রিন্ট স্লিপ ও ২জি এসএমএস টোকেন')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            aria-label={t('Close modal', 'বন্ধ করুন')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {/* Thermal Print Receipt */}
          <div className="space-y-2.5">
            <div className="no-print flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5 text-[#0B5E6B]" />
                {t('Thermal Slip (80mm)', 'থার্মাল স্লিপ (৮০মিমি)')}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                {t('Print', 'প্রিন্ট')}
              </button>
            </div>

            <div className="print-slip bg-white border-2 border-dashed border-slate-400 rounded-md p-4 font-mono text-xs text-slate-900 space-y-2.5">
              <div className="text-center border-b border-dashed border-slate-400 pb-2">
                <div className="text-sm font-bold text-[#0F2942]">SHASTHOSETU • স্বাস্থ্যসেতু</div>
                <div className="mt-1 inline-block bg-[#0F2942] text-white px-2 py-0.5 rounded text-[11px] font-bold">
                  TOKEN: {tokenNumber}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2.5">
                <div className="space-y-0.5 text-[11px]">
                  <div><span className="text-slate-500">ID:</span> <strong>{patient.id}</strong></div>
                  <div><span className="text-slate-500">NAME:</span> <strong>{patient.fullName}</strong></div>
                  <div><span className="text-slate-500">AGE/SEX:</span> {patient.age}y / {patient.gender}</div>
                  <div><span className="text-slate-500">AREA:</span> {patient.district}</div>
                  <div><span className="text-slate-500">PHONE:</span> {patient.emergencyContact}</div>
                </div>
                <div className="p-1 bg-white border border-slate-300 rounded shrink-0">
                  <DeterministicQrSvg value={patient.id} size={64} fgColor="#0F2942" />
                </div>
              </div>

              <div className="border-t border-b border-dashed border-slate-400 py-2 space-y-0.5 text-[11px]">
                <div><span className="text-slate-500">NEED:</span> <strong>{needInfo ? needInfo.labelEn : patient.needCategory}</strong></div>
                <div><span className="text-slate-500">NOTE:</span> {patient.chiefConcern}</div>
                <div>
                  <span className="text-slate-500">SUBSIDY:</span>{' '}
                  {patient.incomeTier === 'ultra-low' || patient.incomeTier === 'low'
                    ? 'ELIGIBLE (SSK / Welfare)'
                    : 'Standard'}
                </div>
              </div>

              <div className="text-[10px] text-slate-600 space-y-0.5">
                <div>AGENT: {patient.registeredByAgentId} ({patient.registeredAt})</div>
                <div className="font-bold text-slate-800">
                  * Coordination slip only (non-diagnostic). Emergency: 999.
                </div>
              </div>
            </div>
          </div>

          {/* 2G Feature-Phone SMS Preview */}
          <div className="no-print space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#0B5E6B]" />
                {t('Feature-Phone SMS', 'সাধারণ ফোনের এসএমএস')}
              </span>
              <div className="inline-flex rounded border border-slate-300 bg-slate-100 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setSmsLang('bn')}
                  className={`px-2 py-0.5 rounded ${smsLang === 'bn' ? 'bg-[#0B5E6B] text-white' : 'text-slate-600'}`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setSmsLang('en')}
                  className={`px-2 py-0.5 rounded ${smsLang === 'en' ? 'bg-[#0B5E6B] text-white' : 'text-slate-600'}`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="rounded-md bg-slate-100 p-3 border border-slate-300 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-[#0B5E6B]">
                  <Smartphone className="w-3.5 h-3.5" />
                  2G SMS
                </span>
                <span className="font-mono">{patient.emergencyContact}</span>
              </div>

              <pre className="rounded bg-white border border-slate-200 p-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
                {activeSms}
              </pre>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  {t('Simulated SMS (Round 1)', 'সিমুলেটেড এসএমএস (রাউন্ড ১)')}
                </span>
                <button type="button" onClick={handleCopySms} className="btn-secondary py-1 px-2.5 text-xs">
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      {t('Copied', 'কপি হয়েছে')}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {t('Copy SMS', 'কপি')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
