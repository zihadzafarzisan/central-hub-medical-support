import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Compass,
  Copy,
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
  onJumpToPathway: () => void;
}

export const HealthPassportCard: React.FC<HealthPassportCardProps> = ({
  patient,
  onOpenSlip,
  onJumpToPathway,
}) => {
  const { t } = useApp();

  const needInfo = CARE_NEED_OPTIONS.find((c) => c.value === patient.needCategory);
  const incomeInfo = INCOME_TIER_OPTIONS.find((i) => i.value === patient.incomeTier);
  const hasAllergy =
    patient.knownAllergies.trim().length > 0 &&
    !patient.knownAllergies.toLowerCase().includes('none');

  return (
    <div className="space-y-4">
      {/* Printable Passport Card */}
      <div className="print-slip rounded-2xl overflow-hidden border border-teal-200/90 bg-white shadow-elevated">
        {/* Card Header Banner */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0">
                <HeartPulse className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
                  {t('ShasthoSetu Digital Health Passport', 'স্বাস্থ্যসেতু ডিজিটাল স্বাস্থ্য পাসপোর্ট')}
                </div>
                <div className="text-sm font-extrabold tracking-tight">
                  {t('Patient Identity & Referral Card', 'রোগীর পরিচয় ও রেফারেল কার্ড')}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-semibold text-white shrink-0">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              {t('Agent Verified', 'এজেন্ট যাচাইকৃত')}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            {/* QR Code Block */}
            <div className="flex flex-col items-center shrink-0">
              <div className="p-2 rounded-xl bg-white border-2 border-teal-700/20 shadow-sm">
                <DeterministicQrSvg value={patient.id} size={112} fgColor="#0f172a" />
              </div>
              <span className="mt-2 font-mono text-xs font-extrabold tracking-wider text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-md">
                {patient.id}
              </span>
            </div>

            {/* Patient Core Details */}
            <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 leading-tight">
                    {patient.fullName}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-bold text-red-700">
                    <Droplets className="w-3 h-3" />
                    {patient.bloodGroup || 'Unknown'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {patient.age} {t('yrs', 'বছর')} •{' '}
                  {patient.gender === 'Female'
                    ? t('Female', 'নারী')
                    : patient.gender === 'Male'
                      ? t('Male', 'পুরুষ')
                      : t('Other', 'অন্যান্য')}{' '}
                  • {!patient.hasSmartphone && (
                    <span className="font-semibold text-teal-700">
                      {t('No Smartphone (Print/SMS Mode)', 'স্মার্টফোন নেই (প্রিন্ট/এসএমএস)')}
                    </span>
                  )}
                  {patient.hasSmartphone && (
                    <span className="text-slate-500">{t('Smartphone User', 'স্মার্টফোন ব্যবহারকারী')}</span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-1.5 text-xs">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>
                    {patient.upazilaOrArea}, <strong>{patient.district}</strong>
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>
                    {t('Emergency Contact:', 'জরুরি যোগাযোগ:')}{' '}
                    <strong className="font-mono">{patient.emergencyContact}</strong>
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-700">
                  <User className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span className="truncate">
                    {t('Assisted by:', 'সহায়তাকারী:')} {patient.registeredByAgentId}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Allergies & Care Tier Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
            <div
              className={`rounded-xl px-3 py-2 border text-xs ${
                hasAllergy
                  ? 'bg-red-50/80 border-red-200 text-red-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="font-bold flex items-center gap-1 text-[11px] uppercase tracking-wide">
                <AlertCircle
                  className={`w-3.5 h-3.5 ${hasAllergy ? 'text-red-600' : 'text-slate-500'}`}
                />
                {t('Known Allergies', 'পরিচিত অ্যালার্জি')}
              </div>
              <div className="mt-0.5 font-semibold">{patient.knownAllergies || t('None reported', 'উল্লেখ নেই')}</div>
            </div>

            <div className="rounded-xl px-3 py-2 bg-teal-50/70 border border-teal-200/80 text-xs text-teal-950">
              <div className="font-bold text-[11px] uppercase tracking-wide text-teal-800">
                {t('Care Need & Subsidy Tier', 'চিকিৎসার প্রয়োজন ও ভর্তুকি স্তর')}
              </div>
              <div className="mt-0.5 font-semibold truncate">
                {needInfo ? t(needInfo.labelEn, needInfo.labelBn) : patient.needCategory}
              </div>
              <div className="text-[11px] text-teal-700">
                {incomeInfo ? incomeInfo.monthlyBdtRange : patient.incomeTier}
              </div>
            </div>
          </div>

          {/* Explicit Privacy & Consent Badge */}
          <div className="rounded-xl bg-slate-900 text-slate-100 px-3.5 py-2.5 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong className="text-emerald-300">
                {t('Privacy-First QR Guarantee: ', 'গোপনীয়তা সুরক্ষা নিশ্চয়তা: ')}
              </strong>
              {t(
                'QR contains Patient ID only — sensitive medical records require authorized clinical consent.',
                'কিউআর কোডে শুধুমাত্র রোগীর আইডি সংরক্ষিত থাকে — সংবেদনশীল চিকিৎসা তথ্যের জন্য অনুমোদিত সম্মতি প্রয়োজন।'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons Below Card */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenSlip}
          className="btn-primary w-full py-2.5 text-xs sm:text-sm"
        >
          <Printer className="w-4 h-4" />
          {t('Open Print / SMS Referral Slip', 'প্রিন্ট / এসএমএস রেফারেল স্লিপ')}
        </button>
        <button
          type="button"
          onClick={onJumpToPathway}
          className="btn-secondary w-full py-2.5 text-xs sm:text-sm border-teal-300 text-teal-800 hover:bg-teal-50"
        >
          <Compass className="w-4 h-4 text-teal-700" />
          {t('Find Affordable Care Pathway', 'সাশ্রয়ী চিকিৎসার পথ খুঁজুন')}
        </button>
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
  const [smsLang, setSmsLang] = useState<'bn' | 'en'>(lang === 'bn' ? 'bn' : 'bn');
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
বিঃদ্রঃ এই স্লিপটি শুধুমাত্র সমন্বয়ের জন্য। জরুরি অবস্থায় ৯৯৯-এ কল করুন।`;

  const smsTextEn = `ShasthoSetu Referral Slip
ID: ${patient.id}
Patient: ${patient.fullName} (${patient.age}y)
Token: ${tokenNumber}
Need: ${needInfo ? needInfo.labelEn : patient.needCategory}
District: ${patient.district}
Agent: ${patient.registeredByAgentId}
Note: Navigation aid only (non-diagnostic). Emergency: Call 999.`;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t('Printed & SMS Referral Slip', 'প্রিন্ট ও এসএমএস রেফারেল স্লিপ')}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl my-8 overflow-hidden">
        {/* Modal Header */}
        <div className="no-print flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {t('Printed Thermal Slip & Feature-Phone SMS', 'প্রিন্ট রসিদ ও সাধারণ ফোনের এসএমএস')}
              </h3>
              <span className="badge-simulated">
                {t('No Smartphone Required', 'স্মার্টফোন প্রয়োজন নেই')}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {t(
                'Hand the thermal slip to the patient and send the bilingual SMS to their feature phone or guardian.',
                'রোগীকে প্রিন্ট স্লিপ দিন এবং তাদের সাধারণ ফোন বা অভিভাবকের নম্বরে বাংলা/ইংরেজি এসএমএস পাঠান।'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Side-by-Side Print Receipt + Feature-Phone SMS */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left: Thermal Receipt Slip */}
          <div className="space-y-3">
            <div className="no-print flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5 text-teal-700" />
                {t('Thermal Receipt Preview (80mm)', 'থার্মাল রসিদ প্রিভিউ (৮০মিমি)')}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-3 py-1.5 text-xs font-semibold transition"
              >
                <Printer className="w-3.5 h-3.5" />
                {t('Print Slip', 'প্রিন্ট করুন')}
              </button>
            </div>

            <div className="print-slip bg-amber-50/30 border-2 border-dashed border-slate-400 rounded-xl p-4 font-mono text-xs text-slate-900 space-y-3">
              <div className="text-center border-b border-dashed border-slate-400 pb-2.5">
                <div className="text-sm font-black tracking-tight">SHASTHOSETU • স্বাস্থ্যসেতু</div>
                <div className="text-[11px] text-slate-600">
                  Community Healthcare Coordination Slip
                </div>
                <div className="mt-1 inline-block bg-slate-900 text-white px-2 py-0.5 rounded text-[11px] font-bold">
                  TOKEN: {tokenNumber}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1 text-[11px]">
                  <div>
                    <span className="text-slate-500">ID:</span>{' '}
                    <strong>{patient.id}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">NAME:</span>{' '}
                    <strong>{patient.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">AGE/SEX:</span> {patient.age}y / {patient.gender}
                  </div>
                  <div>
                    <span className="text-slate-500">AREA:</span> {patient.district}
                  </div>
                  <div>
                    <span className="text-slate-500">PHONE:</span> {patient.emergencyContact}
                  </div>
                </div>
                <div className="p-1 bg-white border border-slate-300 rounded shrink-0">
                  <DeterministicQrSvg value={patient.id} size={68} />
                </div>
              </div>

              <div className="border-t border-b border-dashed border-slate-400 py-2 space-y-1 text-[11px]">
                <div>
                  <span className="text-slate-500">CATEGORY:</span>{' '}
                  <strong>{needInfo ? needInfo.labelEn : patient.needCategory}</strong>
                </div>
                <div>
                  <span className="text-slate-500">NOTE:</span> {patient.chiefConcern}
                </div>
                {patient.referralSummary && (
                  <div>
                    <span className="text-slate-500">PLAN:</span> {patient.referralSummary}
                  </div>
                )}
                <div>
                  <span className="text-slate-500">SUBSIDY CHECK:</span>{' '}
                  {patient.incomeTier === 'ultra-low' || patient.incomeTier === 'low'
                    ? 'ELIGIBLE (SSK / Welfare Aid)'
                    : 'Standard / Partial Discount'}
                </div>
              </div>

              <div className="text-[10px] text-slate-600 space-y-1">
                <div>
                  AGENT: {patient.registeredByAgentId} ({patient.registeredAt})
                </div>
                <div>CONSENT: Informed Consent Recorded (ID-Only QR)</div>
                <div className="font-bold text-slate-800 pt-1">
                  * Facilitator slip only — NOT a medical diagnosis or prescription. Emergency: 999.
                </div>
              </div>
            </div>
          </div>

          {/* Right: Feature-Phone SMS Preview */}
          <div className="no-print space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-teal-700" />
                {t('Feature-Phone SMS Preview', 'সাধারণ ফোনের এসএমএস প্রিভিউ')}
              </span>
              <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setSmsLang('bn')}
                  className={`px-2 py-0.5 rounded-md transition ${
                    smsLang === 'bn' ? 'bg-teal-700 text-white' : 'text-slate-600'
                  }`}
                >
                  বাংলা SMS
                </button>
                <button
                  type="button"
                  onClick={() => setSmsLang('en')}
                  className={`px-2 py-0.5 rounded-md transition ${
                    smsLang === 'en' ? 'bg-teal-700 text-white' : 'text-slate-600'
                  }`}
                >
                  EN SMS
                </button>
              </div>
            </div>

            {/* Mock Phone Frame */}
            <div className="rounded-2xl bg-slate-900 p-3.5 text-slate-100 shadow-lg border border-slate-700">
              <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 border-b border-slate-800">
                <span className="flex items-center gap-1 font-semibold text-emerald-400">
                  <Smartphone className="w-3 h-3" />
                  GP / Robi / Teletalk 2G SMS
                </span>
                <span>To: {patient.emergencyContact}</span>
              </div>

              <div className="mt-3 rounded-xl bg-emerald-950/80 border border-emerald-700/50 p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
                  From: SHASTHOSETU (16263 Partner Demo)
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-emerald-50">
                  {activeSms}
                </pre>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400">
                  {t('Simulated SMS preview (Round 1 Static UI)', 'সিমুলেটেড এসএমএস প্রিভিউ (রাউন্ড ১)')}
                </span>
                <button
                  type="button"
                  onClick={handleCopySms}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      {t('Copied', 'কপি হয়েছে')}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      {t('Copy SMS', 'কপি করুন')}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-900 leading-relaxed">
              <strong>{t('Why Printed + SMS Matters:', 'কেন প্রিন্ট ও এসএমএস গুরুত্বপূর্ণ:')}</strong>{' '}
              {t(
                'Patients in rural unions or low-income families with basic feature phones can show this printed QR slip or SMS token directly at any partnered hospital, lab, or pharmacy.',
                'গ্রামাঞ্চল বা স্বল্প-আয়ের রোগীরা স্মার্টফোন ছাড়াই এই প্রিন্ট স্লিপ বা এসএমএস টোকেন দেখিয়ে যেকোনো সংযুক্ত হাসপাতাল, ল্যাব বা ফার্মেসিতে সেবা নিতে পারেন।'
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="no-print px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary text-xs sm:text-sm">
            {t('Close', 'বন্ধ করুন')}
          </button>
        </div>
      </div>
    </div>
  );
};
