import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  EyeOff,
  FilePlus2,
  Fingerprint,
  HeartPulse,
  History,
  KeyRound,
  Lock,
  Pill,
  Printer,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Stethoscope,
  Unlock,
  User,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_NEED_OPTIONS, INCOME_TIER_OPTIONS, hasActiveConsent } from '../../data/mockData';
import {
  AccessAuditOutcome,
  ConsentGranteeRole,
  ConsentScope,
  ConsentStatus,
  PatientRecord,
  RecordAccessRole,
} from '../../types/healthcare';
import DiagnosticRepeatGuard from './DiagnosticRepeatGuard';
import ReferralContinuityPanel from './ReferralContinuityPanel';
import ShasthoIdCard from './ShasthoIdCard';

interface AccessConsentSimulatorProps {
  patient: PatientRecord;
  activeRole: RecordAccessRole;
  onChangeRole: (role: RecordAccessRole) => void;
  onSelectPatient: (patientId: string) => void;
  onOpenSlip: (patient: PatientRecord) => void;
}

const SCOPE_LABELS: Record<ConsentScope, { en: string; bn: string }> = {
  full_clinical: { en: 'Full Clinical Access', bn: 'সম্পূর্ণ ক্লিনিক্যাল অ্যাক্সেস' },
  diagnostics_and_referrals: {
    en: 'Diagnostics & Referrals Only',
    bn: 'শুধু ডায়াগনস্টিক ও রেফারেল',
  },
  agent_navigation_only: {
    en: 'Agent Navigation Only (No Clinical Notes)',
    bn: 'শুধু এজেন্ট নেভিগেশন (ক্লিনিক্যাল নোট নয়)',
  },
};

const CONSENT_STATUS_STYLE: Record<ConsentStatus, string> = {
  Active: 'bg-emerald-50 border-emerald-300 text-emerald-800',
  Pending: 'bg-amber-50 border-amber-300 text-amber-900',
  Revoked: 'bg-red-50 border-red-200 text-red-800',
  Expired: 'bg-slate-100 border-slate-300 text-slate-600',
};

const AUDIT_OUTCOME_STYLE: Record<AccessAuditOutcome, string> = {
  Granted: 'bg-emerald-50 border-emerald-300 text-emerald-800',
  'Denied — Consent Required': 'bg-red-50 border-red-300 text-red-800',
  Revoked: 'bg-amber-50 border-amber-300 text-amber-900',
  'Scoped View': 'bg-teal-50 border-teal-300 text-teal-800',
};

export const AccessConsentSimulator: React.FC<AccessConsentSimulatorProps> = ({
  patient,
  activeRole,
  onChangeRole,
  onSelectPatient,
  onOpenSlip,
}) => {
  const {
    t,
    patients,
    consentGrants,
    accessAuditLog,
    requestPatientConsent,
    approveConsentGrant,
    revokeConsentGrant,
    logAccessAttempt,
    addClinicalFollowUp,
    setActivePage,
    startTriageWithDraft,
  } = useApp();

  // Lookup bar state
  const [lookupInput, setLookupInput] = useState<string>(patient.id);
  const [lookupFeedback, setLookupFeedback] = useState<{
    type: 'found' | 'not-found';
    message: string;
  } | null>(null);

  // Unauthorized tab state
  const [blockedAttemptLogged, setBlockedAttemptLogged] = useState<boolean>(false);

  // Patient self-portal OTP inputs per pending grant
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrorId, setOtpErrorId] = useState<string | null>(null);
  const [showAllAudit, setShowAllAudit] = useState<boolean>(false);

  // Patient self-portal direct grant form
  const [directGranteeName, setDirectGranteeName] = useState<string>('Dr. Tanvir Ahmed Siddiqui');
  const [directGranteeRole, setDirectGranteeRole] = useState<ConsentGranteeRole>('doctor');
  const [directCredential, setDirectCredential] = useState<string>('BMDC-A-58410');
  const [directFacility, setDirectFacility] = useState<string>('Dhaka Medical College Hospital');
  const [directScope, setDirectScope] = useState<ConsentScope>('full_clinical');

  // Doctor consent request form state
  const [docRequestName, setDocRequestName] = useState<string>('Dr. Sharmin Sultana');
  const [docRequestBmdc, setDocRequestBmdc] = useState<string>('BMDC-A-67311');
  const [docRequestHospital, setDocRequestHospital] = useState<string>(
    'Mugda Medical College & Hospital'
  );
  const [docRequestScope, setDocRequestScope] = useState<
    'full_clinical' | 'diagnostics_and_referrals'
  >('full_clinical');

  // Doctor follow-up note form state
  const [showFollowUpForm, setShowFollowUpForm] = useState<boolean>(false);
  const [followUpDept, setFollowUpDept] = useState<string>('Internal Medicine Follow-Up');
  const [followUpSummary, setFollowUpSummary] = useState<string>('');
  const [followUpNextDate, setFollowUpNextDate] = useState<string>('In 14 days');
  const [followUpFeedback, setFollowUpFeedback] = useState<string | null>(null);

  useEffect(() => {
    setLookupInput(patient.id);
    setBlockedAttemptLogged(false);
    setLookupFeedback(null);
    setFollowUpFeedback(null);
    setOtpErrorId(null);
  }, [patient.id]);

  // Derived consent state for selected patient
  const patientGrants = useMemo(
    () => consentGrants.filter((g) => g.patientId === patient.id),
    [consentGrants, patient.id]
  );

  const pendingGrants = useMemo(
    () => patientGrants.filter((g) => g.status === 'Pending'),
    [patientGrants]
  );

  const activeDoctorGrant = useMemo(
    () =>
      hasActiveConsent(consentGrants, patient.id, 'doctor', [
        'full_clinical',
        'diagnostics_and_referrals',
      ]),
    [consentGrants, patient.id]
  );

  const pendingDoctorGrant = useMemo(
    () =>
      patientGrants.find((g) => g.granteeRole === 'doctor' && g.status === 'Pending'),
    [patientGrants]
  );

  const activeAgentGrant = useMemo(
    () =>
      hasActiveConsent(consentGrants, patient.id, 'agent', ['agent_navigation_only']),
    [consentGrants, patient.id]
  );

  const pendingAgentGrant = useMemo(
    () =>
      patientGrants.find((g) => g.granteeRole === 'agent' && g.status === 'Pending'),
    [patientGrants]
  );

  const filteredAuditLog = useMemo(
    () =>
      showAllAudit
        ? accessAuditLog
        : accessAuditLog.filter((entry) => entry.patientId === patient.id),
    [accessAuditLog, patient.id, showAllAudit]
  );

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    const matched = patients.find(
      (p) =>
        p.id.toUpperCase() === cleaned ||
        p.fullName.toLowerCase().includes(lookupInput.trim().toLowerCase())
    );
    if (matched) {
      onSelectPatient(matched.id);
      setLookupFeedback({
        type: 'found',
        message: t(
          `Returning Shastho ID ${matched.id} recognized — no repeat registration needed! Clinical records remain consent-gated.`,
          `পূর্বের স্বাস্থ্য আইডি ${matched.id} শনাক্ত হয়েছে — পুনরায় নিবন্ধন লাগবে না! চিকিৎসা তথ্য সম্মতি-নিয়ন্ত্রিত থাকবে।`
        ),
      });
    } else {
      setLookupFeedback({
        type: 'not-found',
        message: t(
          `No Shastho ID matched "${lookupInput.trim()}". Select a seeded patient below or register a new one below.`,
          `"${lookupInput.trim()}"-এর সাথে কোনো স্বাস্থ্য আইডি মেলেনি। নিচের তালিকা থেকে বেছে নিন অথবা নিচে নতুন নিবন্ধন করুন।`
        ),
      });
    }
  };

  const handleLogUnauthorizedAttempt = () => {
    logAccessAttempt({
      patientId: patient.id,
      actorName: 'Unverified External Lookup (ID-Only)',
      actorRole: 'unauthenticated_id_only',
      actionEn: `Entered Shastho ID ${patient.id} without patient consent or verified clinical role — access strictly blocked.`,
      actionBn: `রোগীর সম্মতি বা যাচাইকৃত ভূমিকা ছাড়াই ${patient.id} দিয়ে তথ্য দেখার চেষ্টা — অ্যাক্সেস সম্পূর্ণ ব্লক করা হয়েছে।`,
      outcome: 'Denied — Consent Required',
    });
    setBlockedAttemptLogged(true);
  };

  const handleApproveWithOtp = (grantId: string, expectedOtp: string) => {
    const entered = (otpInputs[grantId] ?? '').trim();
    if (entered && entered !== expectedOtp) {
      setOtpErrorId(grantId);
      return;
    }
    setOtpErrorId(null);
    approveConsentGrant(grantId);
  };

  const handleDirectGrantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directGranteeName.trim() || !directFacility.trim()) return;
    requestPatientConsent({
      patientId: patient.id,
      granteeName: directGranteeName.trim(),
      granteeRole: directGranteeRole,
      granteeCredential: directCredential.trim() || 'VERIFIED-ID',
      facilityName: directFacility.trim(),
      scope: directGranteeRole === 'agent' ? 'agent_navigation_only' : directScope,
      expiresAt: directGranteeRole === 'agent' ? 'Valid 7 days (Navigation Only)' : 'Valid 30 days',
      autoApprove: true,
    });
  };

  const handleDoctorRequestConsent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docRequestName.trim() || !docRequestHospital.trim()) return;
    requestPatientConsent({
      patientId: patient.id,
      granteeName: docRequestName.trim(),
      granteeRole: 'doctor',
      granteeCredential: docRequestBmdc.trim() || 'BMDC-A-67311',
      facilityName: docRequestHospital.trim(),
      scope: docRequestScope,
      expiresAt: 'Valid 72 hours once approved',
      autoApprove: false,
    });
  };

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpSummary.trim() || !activeDoctorGrant || activeDoctorGrant.scope !== 'full_clinical') {
      return;
    }
    const created = addClinicalFollowUp(patient.id, {
      providerName: activeDoctorGrant.facilityName,
      doctorName: activeDoctorGrant.granteeName,
      bmdcNumber: activeDoctorGrant.granteeCredential,
      department: followUpDept.trim() || 'Clinical Follow-Up',
      summaryEn: followUpSummary.trim(),
      summaryBn: followUpSummary.trim(),
      followUpDate: followUpNextDate.trim() || undefined,
    });
    if (created) {
      setFollowUpSummary('');
      setShowFollowUpForm(false);
      setFollowUpFeedback(
        t(
          'Clinical follow-up note added & recorded in Access Audit Log.',
          'ক্লিনিক্যাল ফলো-আপ নোট যুক্ত ও অডিট লগে সংরক্ষিত হয়েছে।'
        )
      );
    }
  };

  const handleAgentRequestNavConsent = () => {
    requestPatientConsent({
      patientId: patient.id,
      granteeName: 'Farhana Yasmin (Verified Agent)',
      granteeRole: 'agent',
      granteeCredential: 'AGT-DHK-014',
      facilityName: 'Motijheel Community Health Kiosk',
      scope: 'agent_navigation_only',
      expiresAt: 'Valid 7 days (Navigation Only)',
      autoApprove: false,
    });
  };

  const needInfo = CARE_NEED_OPTIONS.find((c) => c.value === patient.needCategory);
  const incomeInfo = INCOME_TIER_OPTIONS.find((i) => i.value === patient.incomeTier);
  const hasAllergy =
    patient.knownAllergies.trim().length > 0 &&
    !patient.knownAllergies.toLowerCase().includes('none');

  const roleTabs: {
    id: RecordAccessRole;
    titleEn: string;
    titleBn: string;
    subEn: string;
    subBn: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: 'crimson' | 'teal' | 'emerald' | 'amber';
  }[] = [
    {
      id: 'unauthenticated_id_only',
      titleEn: 'A. ID-Only Lookup',
      titleBn: 'ক. শুধু আইডি লুকআপ',
      subEn: 'Unauthorized • Blocked',
      subBn: 'অননুমোদিত • ব্লকড',
      icon: ShieldOff,
      accent: 'crimson',
    },
    {
      id: 'patient_self',
      titleEn: 'B. Patient Self-Portal',
      titleBn: 'খ. রোগীর নিজস্ব পোর্টাল',
      subEn: 'Consent Owner & Audit',
      subBn: 'সম্মতি নিয়ন্ত্রণ ও লগ',
      icon: User,
      accent: 'teal',
    },
    {
      id: 'authorized_doctor',
      titleEn: 'C. Authorized Doctor',
      titleBn: 'গ. অনুমোদিত চিকিৎসক',
      subEn: activeDoctorGrant ? 'Consent Active • Unlocked' : 'No Consent • Locked',
      subBn: activeDoctorGrant ? 'সম্মতি সক্রিয় • আনলক' : 'সম্মতি নেই • লকড',
      icon: Stethoscope,
      accent: 'emerald',
    },
    {
      id: 'healthcare_agent',
      titleEn: 'D. Healthcare Agent',
      titleBn: 'ঘ. হেলথকেয়ার এজেন্ট',
      subEn: activeAgentGrant ? 'Returning Nav • No Notes' : 'Nav Consent Needed • Locked',
      subBn: activeAgentGrant ? 'নেভিগেশন • ক্লিনিক্যাল লক' : 'সম্মতি প্রয়োজন • লকড',
      icon: UserCheck,
      accent: 'amber',
    },
  ];

  return (
    <section className="space-y-5">
      {/* PATIENT SELECTOR & SHASTHO ID LOOKUP BAR */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {t(
                  'Interactive Access Control, Consent & Continuity Simulator',
                  'ইন্টারেক্টিভ অ্যাক্সেস কন্ট্রোল, সম্মতি ও ধারাবাহিকতা সিমুলেটর'
                )}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t(
                  'Select any patient or enter a Shastho ID below, then switch across the 4 perspectives to verify how ShasthoSetu protects privacy while eliminating repeat registration & duplicate tests.',
                  'নিচে যেকোনো রোগী বা স্বাস্থ্য আইডি নির্বাচন করুন এবং ৪টি ভূমিকায় পরিবর্তন করে দেখুন কীভাবে স্বাস্থ্যসেতু গোপনীয়তা রক্ষা করে ও পুনরাবৃত্তি রোধ করে।'
                )}
              </p>
            </div>
          </div>

          {/* Shastho ID Lookup Form */}
          <form onSubmit={handleLookupSubmit} className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="SHS-XXXX-XXXX"
                aria-label={t('Enter Shastho ID', 'স্বাস্থ্য আইডি লিখুন')}
                className="w-48 sm:w-56 rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 font-mono text-xs sm:text-sm font-bold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <button type="submit" className="btn-primary py-2 px-3.5 text-xs">
              <Fingerprint className="w-3.5 h-3.5" />
              {t('Lookup ID', 'আইডি খুঁজুন')}
            </button>
          </form>
        </div>

        {lookupFeedback && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 border ${
              lookupFeedback.type === 'found'
                ? 'bg-teal-50 border-teal-200 text-teal-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {lookupFeedback.type === 'found' ? (
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{lookupFeedback.message}</span>
          </div>
        )}

        {/* Quick Patient Selector Pills */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t(
              `Registered Patients in Centralized Registry (${patients.length}) — Click to Inspect:`,
              `কেন্দ্রীয় রেজিস্ট্রিতে নিবন্ধিত রোগী (${patients.length} জন) — দেখতে ক্লিক করুন:`
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {patients.map((pt) => {
              const isSelected = pt.id === patient.id;
              const docActive = Boolean(
                hasActiveConsent(consentGrants, pt.id, 'doctor', [
                  'full_clinical',
                  'diagnostics_and_referrals',
                ])
              );
              const hasPending = consentGrants.some(
                (g) => g.patientId === pt.id && g.status === 'Pending'
              );
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => onSelectPatient(pt.id)}
                  className={`rounded-xl border p-3 text-left transition space-y-1 ${
                    isSelected
                      ? 'bg-teal-50/90 border-teal-600 ring-2 ring-teal-500/25 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-teal-400 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] font-black text-teal-900">
                      {pt.id}
                    </span>
                    {hasPending ? (
                      <span className="rounded-full bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                        {t('Pending OTP', 'ওটিপি অপেক্ষমাণ')}
                      </span>
                    ) : docActive ? (
                      <span className="rounded-full bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800">
                        {t('Doc Active', 'ডাক্তার সক্রিয়')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 border border-red-200 px-1.5 py-0.5 text-[9px] font-extrabold text-red-800">
                        {t('Locked', 'লকড')}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 truncate">
                    {pt.fullName}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-between">
                    <span>
                      {pt.district} • {pt.age}y
                    </span>
                    <span className="font-semibold text-teal-700">
                      {pt.registrationChannel === 'self'
                        ? t('Self-Reg', 'স্ব-নিবন্ধিত')
                        : t('Agent-Reg', 'এজেন্ট')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 INTERACTIVE PERSPECTIVE TABS */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            {t(
              'Choose Perspective to Test Authorization Boundaries:',
              'অ্যাক্সেস ও গোপনীয়তা সীমা পরীক্ষা করতে ভূমিকা নির্বাচন করুন:'
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {roleTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeRole === tab.id;
              const activeClasses =
                tab.accent === 'crimson'
                  ? 'bg-red-600 border-red-700 text-white shadow-sm ring-2 ring-red-400/30'
                  : tab.accent === 'amber'
                    ? 'bg-amber-600 border-amber-700 text-white shadow-sm ring-2 ring-amber-400/30'
                    : 'bg-teal-700 border-teal-800 text-white shadow-sm ring-2 ring-teal-500/30';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeRole(tab.id)}
                  className={`rounded-xl border px-3.5 py-3 text-left transition flex items-start gap-2.5 ${
                    active
                      ? activeClasses
                      : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-slate-50'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      active
                        ? 'text-white'
                        : tab.accent === 'crimson'
                          ? 'text-red-600'
                          : tab.accent === 'amber'
                            ? 'text-amber-600'
                            : 'text-teal-700'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold leading-tight">
                      {t(tab.titleEn, tab.titleBn)}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 font-medium ${
                        active ? 'text-white/90' : 'text-slate-500'
                      }`}
                    >
                      {t(tab.subEn, tab.subBn)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          PERSPECTIVE A: ID-ONLY LOOKUP (UNAUTHORIZED — STRICT ACCESS DENIED)
         ===================================================================== */}
      {activeRole === 'unauthenticated_id_only' && (
        <div className="rounded-3xl border-2 border-red-300 bg-gradient-to-br from-red-50 via-white to-rose-50/70 p-6 sm:p-8 shadow-elevated space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 border border-red-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-red-800">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  {t('ACCESS DENIED — CONSENT REQUIRED', 'অ্যাক্সেস প্রত্যাখ্যাত — রোগীর সম্মতি আবশ্যক')}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  {t(
                    `Shastho ID ${patient.id} Alone Cannot Unlock Medical Records`,
                    `শুধুমাত্র স্বাস্থ্য আইডি ${patient.id} দিয়ে চিকিৎসা তথ্য দেখা যাবে না`
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
                  {t(
                    'Even though this Shastho ID exists in the ShasthoSetu registry, knowing or scanning someone’s Shastho ID NEVER grants access to medical history, lab results, prescriptions, contact details, or NID. Explicit patient consent + verified role authorization are mandatory.',
                    'যদিও এই স্বাস্থ্য আইডিটি নিবন্ধিত, তবুও কারো স্বাস্থ্য আইডি জানলে বা কিউআর স্ক্যান করলেই কখনোই চিকিৎসার ইতিহাস, টেস্ট রিপোর্ট, ওষুধ বা ব্যক্তিগত তথ্য দেখা যাবে না। রোগীর স্পষ্ট সম্মতি ও যাচাইকৃত অনুমোদন বাধ্যতামূলক।'
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs font-mono shrink-0 space-y-1">
              <div className="text-red-400 font-bold">HTTP 403 • SIMULATED POLICY GATE</div>
              <div>ID Queried: {patient.id}</div>
              <div>Role: unauthenticated_id_only</div>
              <div>Clinical Payload: 0 fields returned</div>
            </div>
          </div>

          {/* Redacted Zero-Data Proof Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                en: 'Clinical Encounters & Notes',
                bn: 'চিকিৎসক ভিজিট ও নোট',
                subEn: 'Redacted — Requires Full Clinical Consent',
                subBn: 'গোপনকৃত — সম্পূর্ণ সম্মতি প্রয়োজন',
              },
              {
                en: 'Diagnostic Lab Reports',
                bn: 'ডায়াগনস্টিক ল্যাব রিপোর্ট',
                subEn: 'Redacted — Zero Test Values Exposed',
                subBn: 'গোপনকৃত — কোনো রিপোর্ট প্রদর্শিত নয়',
              },
              {
                en: 'Active Prescriptions & Allergies',
                bn: 'চলমান ওষুধ ও অ্যালার্জি',
                subEn: 'Redacted — Protected Health Information',
                subBn: 'গোপনকৃত — সংরক্ষিত স্বাস্থ্য তথ্য',
              },
              {
                en: 'National ID (NID) & Phone',
                bn: 'এনআইডি ও ব্যক্তিগত ফোন',
                subEn: 'NID Never Embedded in Shastho ID',
                subBn: 'স্বাস্থ্য আইডিতে এনআইডি যুক্ত নয়',
              },
            ].map((item) => (
              <div
                key={item.en}
                className="rounded-2xl bg-white/90 border border-red-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                  <span>{t(item.en, item.bn)}</span>
                  <EyeOff className="w-4 h-4 text-red-500 shrink-0" />
                </div>
                <div className="h-3 rounded bg-slate-200/90 w-4/5" aria-hidden="true" />
                <div className="h-3 rounded bg-slate-200/70 w-3/5" aria-hidden="true" />
                <div className="text-[11px] font-semibold text-red-700 pt-1">
                  {t(item.subEn, item.subBn)}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Log Blocked Attempt Action + Jump Links */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-red-200">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleLogUnauthorizedAttempt}
                className="btn-emergency text-xs sm:text-sm"
              >
                <ShieldAlert className="w-4 h-4" />
                {t(
                  'Simulate Blocked Attempt & Record in Audit Log',
                  'অননুমোদিত চেষ্টা সিমুলেট ও অডিট লগে লিপিবদ্ধ করুন'
                )}
              </button>
              {blockedAttemptLogged && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-red-100 border border-red-300 px-3 py-2 text-xs font-extrabold text-red-900">
                  <CheckCircle2 className="w-4 h-4 text-red-700" />
                  {t(
                    'Blocked attempt logged! Check Patient Self-Portal Audit Log.',
                    'ব্লকড চেষ্টা অডিট লগে যুক্ত হয়েছে! রোগীর পোর্টালে দেখুন।'
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeRole('patient_self')}
                className="btn-secondary py-2 text-xs"
              >
                <User className="w-3.5 h-3.5 text-teal-700" />
                {t('Switch to Patient Self-Portal', 'রোগীর পোর্টালে যান')}
              </button>
              <button
                type="button"
                onClick={() => onChangeRole('authorized_doctor')}
                className="btn-primary py-2 text-xs"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                {t('Request Consent as Doctor', 'ডাক্তার হিসেবে সম্মতি চান')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PERSPECTIVE B: PATIENT SELF-PORTAL (CONSENT OWNER & AUDIT LOG)
         ===================================================================== */}
      {activeRole === 'patient_self' && (
        <div className="space-y-5">
          {/* Top Grid: Shastho ID Card + Pending Consent Requests & Grant Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5">
              <ShasthoIdCard
                patient={patient}
                onOpenSlip={() => onOpenSlip(patient)}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              {/* Pending Consent Requests (Simulated 6-Digit OTP Approval) */}
              {pendingGrants.length > 0 && (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 sm:p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-black text-amber-950">
                      <KeyRound className="w-4 h-4 text-amber-700" />
                      {t(
                        `Pending Consent Requests Awaiting Your OTP (${pendingGrants.length})`,
                        `আপনার ওটিপি অনুমোদনের অপেক্ষায় সম্মতি অনুরোধ (${pendingGrants.length}টি)`
                      )}
                    </div>
                    <span className="badge-simulated">
                      {t('Simulated 6-Digit OTP', 'সিমুলেটেড ৬-ডিজিট ওটিপি')}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {pendingGrants.map((grant) => (
                      <div
                        key={grant.id}
                        className="rounded-xl bg-white border border-amber-200 p-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-extrabold text-slate-900">
                              {grant.granteeName}{' '}
                              <span className="font-mono text-xs text-teal-800">
                                ({grant.granteeCredential})
                              </span>
                            </div>
                            <div className="text-xs text-slate-600">{grant.facilityName}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 font-bold text-teal-800">
                                {t(
                                  SCOPE_LABELS[grant.scope].en,
                                  SCOPE_LABELS[grant.scope].bn
                                )}
                              </span>
                              <span className="text-slate-500">{grant.expiresAt}</span>
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-900 text-emerald-300 px-2.5 py-1 font-mono text-xs font-black">
                            {t('Demo OTP:', 'ডেমো ওটিপি:')} {grant.consentTokenCode}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={otpInputs[grant.id] ?? grant.consentTokenCode}
                            onChange={(e) => {
                              setOtpInputs((prev) => ({ ...prev, [grant.id]: e.target.value }));
                              setOtpErrorId(null);
                            }}
                            placeholder={grant.consentTokenCode}
                            aria-label="Simulated 6-digit OTP"
                            className="w-32 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleApproveWithOtp(grant.id, grant.consentTokenCode)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 text-xs font-bold shadow-sm transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t('Confirm OTP & Approve Consent', 'ওটিপি নিশ্চিত ও অনুমোদন করুন')}
                          </button>
                          <button
                            type="button"
                            onClick={() => revokeConsentGrant(grant.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 px-3 py-1.5 text-xs font-bold transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {t('Decline', 'প্রত্যাখ্যান')}
                          </button>
                        </div>

                        {otpErrorId === grant.id && (
                          <div className="text-[11px] font-bold text-red-700">
                            {t(
                              `OTP mismatch — enter simulated code ${grant.consentTokenCode} to approve.`,
                              `ওটিপি মেলেনি — অনুমোদনের জন্য সিমুলেটেড কোড ${grant.consentTokenCode} লিখুন।`
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active & Historical Consent Grants Table */}
              <div className="card-surface p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-700" />
                    {t(
                      `Your Active & Historical Consent Grants (${patientGrants.length})`,
                      `আপনার সক্রিয় ও পূর্ববর্তী সম্মতিসমূহ (${patientGrants.length}টি)`
                    )}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {t('Revoke anytime instantaneously', 'যেকোনো সময় তাৎক্ষণিক বাতিলযোগ্য')}
                  </span>
                </div>

                {patientGrants.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                    {t(
                      'No external doctors or agents currently hold consent for this Shastho ID — all external access is LOCKED.',
                      'বর্তমানে কোনো ডাক্তার বা এজেন্টের সম্মতি নেই — সকল বাহ্যিক অ্যাক্সেস লক করা আছে।'
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {patientGrants.map((grant) => (
                      <div
                        key={grant.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${CONSENT_STATUS_STYLE[grant.status]}`}
                            >
                              {grant.status}
                            </span>
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                              {grant.granteeName}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">
                              {grant.granteeCredential}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600">{grant.facilityName}</div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-teal-800">
                              {t(
                                SCOPE_LABELS[grant.scope].en,
                                SCOPE_LABELS[grant.scope].bn
                              )}
                            </span>
                            <span>•</span>
                            <span>{grant.grantedAt}</span>
                            <span>•</span>
                            <span>{grant.expiresAt}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                          {grant.status === 'Active' && (
                            <button
                              type="button"
                              onClick={() => revokeConsentGrant(grant.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 px-3 py-1.5 text-xs font-bold text-red-800 transition"
                            >
                              <ShieldOff className="w-3.5 h-3.5" />
                              {t('Revoke Access', 'সম্মতি বাতিল')}
                            </button>
                          )}
                          {grant.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => approveConsentGrant(grant.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white transition"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {t('Approve', 'অনুমোদন')}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Grant New Time-Bound Scoped Consent Quick Form */}
                <form
                  onSubmit={handleDirectGrantSubmit}
                  className="rounded-2xl bg-teal-50/60 border border-teal-200 p-4 space-y-3 mt-3"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                    {t(
                      'Grant New Time-Bound Scoped Consent Directly',
                      'সরাসরি নতুন সময়-সীমাবদ্ধ সম্মতি প্রদান করুন'
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={directGranteeName}
                      onChange={(e) => setDirectGranteeName(e.target.value)}
                      placeholder={t('Doctor / Agent Name', 'ডাক্তার / এজেন্টের নাম')}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                    <select
                      value={directGranteeRole}
                      onChange={(e) => {
                        const r = e.target.value as ConsentGranteeRole;
                        setDirectGranteeRole(r);
                        if (r === 'agent') {
                          setDirectScope('agent_navigation_only');
                          setDirectCredential('AGT-DHK-014');
                        } else {
                          setDirectScope('full_clinical');
                          setDirectCredential('BMDC-A-58410');
                        }
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      <option value="doctor">{t('Doctor (BMDC)', 'চিকিৎসক (বিএমডিসি)')}</option>
                      <option value="agent">{t('Healthcare Agent', 'হেলথকেয়ার এজেন্ট')}</option>
                      <option value="facility">{t('Diagnostic / Facility', 'ডায়াগনস্টিক / হাসপাতাল')}</option>
                    </select>
                    <input
                      type="text"
                      value={directFacility}
                      onChange={(e) => setDirectFacility(e.target.value)}
                      placeholder={t('Facility Name', 'প্রতিষ্ঠানের নাম')}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                    <select
                      value={directGranteeRole === 'agent' ? 'agent_navigation_only' : directScope}
                      disabled={directGranteeRole === 'agent'}
                      onChange={(e) => setDirectScope(e.target.value as ConsentScope)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none disabled:bg-slate-100"
                    >
                      <option value="full_clinical">{t('Full Clinical', 'সম্পূর্ণ ক্লিনিক্যাল')}</option>
                      <option value="diagnostics_and_referrals">
                        {t('Diagnostics & Referrals Only', 'শুধু টেস্ট ও রেফারেল')}
                      </option>
                      <option value="agent_navigation_only">
                        {t('Agent Navigation Only', 'শুধু এজেন্ট নেভিগেশন')}
                      </option>
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-teal-900">
                      {t(
                        'Community Agents are strictly restricted to Navigation-Only scope.',
                        'কমিউনিটি এজেন্টদের অনুমতি সর্বদা শুধুমাত্র নেভিগেশন স্কোপে সীমাবদ্ধ থাকে।'
                      )}
                    </span>
                    <button type="submit" className="btn-primary py-2 text-xs">
                      <Unlock className="w-3.5 h-3.5" />
                      {t('Issue Scoped Consent Grant', 'সম্মতি প্রদান করুন')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* LIVE ACCESS AUDIT LOG */}
          <div className="card-surface p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-teal-700" />
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  {t(
                    `Live Access Audit Log (${filteredAuditLog.length} events)`,
                    `লাইভ অ্যাক্সেস অডিট লগ (${filteredAuditLog.length}টি ইভেন্ট)`
                  )}
                </h3>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setShowAllAudit(false)}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    !showAllAudit ? 'bg-teal-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {t(`This Patient (${patient.id})`, `এই রোগী (${patient.id})`)}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllAudit(true)}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    showAllAudit ? 'bg-teal-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {t('All Registry Events', 'সকল ইভেন্ট')}
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredAuditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${AUDIT_OUTCOME_STYLE[entry.outcome]}`}
                      >
                        {entry.outcome}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900">
                        {entry.actorName}
                      </span>
                      {showAllAudit && (
                        <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded">
                          {entry.patientId}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-snug">
                      {t(entry.actionEn, entry.actionBn)}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PERSPECTIVE C: AUTHORIZED DOCTOR VIEW (BMDC-VERIFIED + CONSENT GATED)
         ===================================================================== */}
      {activeRole === 'authorized_doctor' && (
        <div className="space-y-5">
          {!activeDoctorGrant ? (
            /* LOCKED DOCTOR VIEW — NO ACTIVE CONSENT */
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-red-50/40 p-6 sm:p-7 shadow-elevated space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 border border-red-300 px-2.5 py-0.5 text-[11px] font-extrabold text-red-800">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {t('CLINICAL RECORDS LOCKED — PATIENT CONSENT REQUIRED', 'ক্লিনিক্যাল তথ্য লকড — রোগীর সম্মতি আবশ্যক')}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">
                      {t(
                        `BMDC Doctor Verification Alone Does Not Unlock ${patient.fullName} (${patient.id})`,
                        `শুধু বিএমডিসি চিকিৎসক পরিচয়ে ${patient.fullName} (${patient.id})-এর তথ্য খোলা যাবে না`
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 max-w-2xl leading-relaxed">
                      {t(
                        'ShasthoSetu enforces zero-trust clinical privacy: even verified BMDC doctors must obtain time-bound patient consent (via simulated 6-digit OTP) before viewing medical encounters, allergies, diagnostic reports, or adding follow-up notes.',
                        'স্বাস্থ্যসেতু জিরো-ট্রাস্ট ক্লিনিক্যাল গোপনীয়তা অনুসরণ করে: যাচাইকৃত বিএমডিসি চিকিৎসকদেরও চিকিৎসা ইতিহাস, অ্যালার্জি বা টেস্ট রিপোর্ট দেখার আগে রোগীর ওটিপি সম্মতি নিতে হবে।'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pending Request Banner OR New Request Form */}
              {pendingDoctorGrant ? (
                <div className="rounded-2xl bg-white border-2 border-teal-300 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4" />
                        {t(
                          'Pending Consent Request Sent — Awaiting Patient OTP Approval',
                          'সম্মতির অনুরোধ পাঠানো হয়েছে — রোগীর ওটিপি অনুমোদনের অপেক্ষায়'
                        )}
                      </div>
                      <div className="text-sm font-black text-slate-900 mt-1">
                        {pendingDoctorGrant.granteeName} ({pendingDoctorGrant.granteeCredential}) •{' '}
                        {pendingDoctorGrant.facilityName}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {t('Requested Scope:', 'চাওয়া স্কোপ:')}{' '}
                        <strong>
                          {t(
                            SCOPE_LABELS[pendingDoctorGrant.scope].en,
                            SCOPE_LABELS[pendingDoctorGrant.scope].bn
                          )}
                        </strong>{' '}
                        • {t('Simulated OTP:', 'সিমুলেটেড ওটিপি:')}{' '}
                        <span className="font-mono font-black text-teal-900">
                          #{pendingDoctorGrant.consentTokenCode}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeRole('patient_self')}
                        className="btn-primary py-2 text-xs"
                      >
                        <User className="w-3.5 h-3.5" />
                        {t(
                          'Switch to Patient Self-Portal to Approve OTP →',
                          'ওটিপি অনুমোদনে রোগীর পোর্টালে যান →'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => approveConsentGrant(pendingDoctorGrant.id)}
                        className="btn-secondary py-2 text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        {t('Demo: Simulate Patient OTP Approval', 'ডেমো: রোগীর ওটিপি অনুমোদন সিমুলেট')}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleDoctorRequestConsent}
                  className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3.5"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    {t(
                      'Request Patient Consent (Generates Simulated 6-Digit OTP)',
                      'রোগীর সম্মতির অনুরোধ পাঠান (সিমুলেটেড ৬-ডিজিট ওটিপি)'
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        {t('Doctor Name', 'চিকিৎসকের নাম')}
                      </label>
                      <input
                        type="text"
                        value={docRequestName}
                        onChange={(e) => setDocRequestName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        {t('BMDC Registration', 'বিএমডিসি নিবন্ধন')}
                      </label>
                      <input
                        type="text"
                        value={docRequestBmdc}
                        onChange={(e) => setDocRequestBmdc(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        {t('Hospital / Clinic', 'হাসপাতাল / ক্লিনিক')}
                      </label>
                      <input
                        type="text"
                        value={docRequestHospital}
                        onChange={(e) => setDocRequestHospital(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        {t('Requested Scope', 'প্রয়োজনীয় অনুমতি স্কোপ')}
                      </label>
                      <select
                        value={docRequestScope}
                        onChange={(e) =>
                          setDocRequestScope(
                            e.target.value as 'full_clinical' | 'diagnostics_and_referrals'
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      >
                        <option value="full_clinical">
                          {t('Full Clinical History', 'সম্পূর্ণ ক্লিনিক্যাল ইতিহাস')}
                        </option>
                        <option value="diagnostics_and_referrals">
                          {t('Diagnostics & Referrals Only', 'শুধু ডায়াগনস্টিক ও রেফারেল')}
                        </option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      {t(
                        'Submitting logs the request and sends a simulated 6-digit OTP to the Patient Self-Portal.',
                        'অনুরোধ পাঠালে রোগীর পোর্টালে একটি সিমুলেটেড ৬-ডিজিট ওটিপি পৌঁছাবে।'
                      )}
                    </span>
                    <button type="submit" className="btn-primary py-2 text-xs">
                      <KeyRound className="w-3.5 h-3.5" />
                      {t('Send Consent Request (Simulated OTP)', 'সম্মতির অনুরোধ পাঠান (ওটিপি)')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* UNLOCKED AUTHORIZED DOCTOR CLINICAL WORKSPACE */
            <div className="space-y-5">
              {/* Active Authorization Verification Strip */}
              <div className="rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 text-white p-5 shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-100">
                      <Unlock className="w-3.5 h-3.5 text-emerald-300" />
                      {t('Active Patient Consent Verified', 'রোগীর সক্রিয় সম্মতি যাচাইকৃত')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[11px] font-bold">
                      {t(
                        SCOPE_LABELS[activeDoctorGrant.scope].en,
                        SCOPE_LABELS[activeDoctorGrant.scope].bn
                      )}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">
                    {activeDoctorGrant.granteeName}{' '}
                    <span className="font-mono text-sm text-teal-200">
                      ({activeDoctorGrant.granteeCredential})
                    </span>
                  </h3>
                  <div className="text-xs text-teal-100">
                    {activeDoctorGrant.facilityName} • {activeDoctorGrant.grantedAt} •{' '}
                    {activeDoctorGrant.expiresAt}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {activeDoctorGrant.scope === 'full_clinical' && (
                    <button
                      type="button"
                      onClick={() => setShowFollowUpForm((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white text-teal-900 hover:bg-teal-50 px-3.5 py-2 text-xs font-extrabold shadow-sm transition"
                    >
                      <FilePlus2 className="w-3.5 h-3.5 text-teal-700" />
                      {t('Add Clinical Follow-Up Note', 'ক্লিনিক্যাল ফলো-আপ নোট লিখুন')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onChangeRole('patient_self')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3 py-2 text-xs font-bold transition"
                  >
                    <ShieldOff className="w-3.5 h-3.5" />
                    {t('Test Revoke in Patient Portal', 'রোগী পোর্টালে বাতিল পরীক্ষা করুন')}
                  </button>
                </div>
              </div>

              {followUpFeedback && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{followUpFeedback}</span>
                </div>
              )}

              {/* Inline Add Clinical Follow-Up Form (Full Clinical Scope Only) */}
              {activeDoctorGrant.scope === 'full_clinical' && showFollowUpForm && (
                <form
                  onSubmit={handleAddFollowUp}
                  className="card-surface p-5 border-2 border-teal-300 space-y-3"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900 flex items-center gap-1.5">
                    <FilePlus2 className="w-4 h-4 text-teal-700" />
                    {t(
                      `Add Clinical Follow-Up Encounter for ${patient.fullName} (${patient.id})`,
                      `${patient.fullName} (${patient.id})-এর ক্লিনিক্যাল ফলো-আপ নোট যুক্ত করুন`
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {t('Department', 'বিভাগ')}
                      </label>
                      <input
                        type="text"
                        value={followUpDept}
                        onChange={(e) => setFollowUpDept(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {t('Next Follow-Up Date (Optional)', 'পরবর্তী ফলো-আপ (ঐচ্ছিক)')}
                      </label>
                      <input
                        type="text"
                        value={followUpNextDate}
                        onChange={(e) => setFollowUpNextDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('Clinical Summary & Continuity Plan *', 'ক্লিনিক্যাল সারসংক্ষেপ ও পরবর্তী নির্দেশনা *')}
                    </label>
                    <textarea
                      rows={3}
                      value={followUpSummary}
                      onChange={(e) => setFollowUpSummary(e.target.value)}
                      placeholder={t(
                        'e.g., Reviewed prior valid labs on Shastho ID (avoided repeat testing); vitals stable, continuing current medication...',
                        'যেমন: স্বাস্থ্য আইডির পূর্বের বৈধ রিপোর্ট পর্যালোচনা করা হয়েছে; শারীরিক অবস্থা স্থিতিশীল...'
                      )}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFollowUpForm(false)}
                      className="btn-secondary py-2 text-xs"
                    >
                      {t('Cancel', 'বাতিল')}
                    </button>
                    <button
                      type="submit"
                      disabled={!followUpSummary.trim()}
                      className="btn-primary py-2 text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('Save Clinical Note', 'নোট সংরক্ষণ করুন')}
                    </button>
                  </div>
                </form>
              )}

              {/* Clinical Snapshot: Allergies, Chronic Conditions, Active Meds */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Allergies & Chronic Conditions */}
                <div className="card-surface p-4 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    {t('Safety Alerts & Chronic Conditions', 'নিরাপত্তা সতর্কতা ও দীর্ঘমেয়াদি রোগ')}
                  </h4>
                  <div
                    className={`rounded-xl p-3 border text-xs ${
                      hasAllergy
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-wider">
                      {t('Known Drug / Food Allergies', 'পরিচিত অ্যালার্জি')}
                    </div>
                    <div className="font-black text-sm mt-0.5">{patient.knownAllergies}</div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-600">
                      {t('Chronic Conditions:', 'দীর্ঘমেয়াদি রোগসমূহ:')}
                    </div>
                    {patient.chronicConditions.length === 0 ? (
                      <div className="text-xs text-slate-500">
                        {t('None recorded', 'উল্লেখ নেই')}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {patient.chronicConditions.map((cond) => (
                          <span
                            key={cond}
                            className="rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-bold text-teal-900"
                          >
                            {cond}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Active Medications (Scope-Aware!) */}
                <div className="card-surface p-4 space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-emerald-700" />
                    {activeDoctorGrant.scope === 'diagnostics_and_referrals'
                      ? t('Active Medications (Scoped)', 'চলমান ওষুধসমূহ (সীমিত)')
                      : t(
                          `Active Medications (${patient.activeMedications.length})`,
                          `চলমান ওষুধসমূহ (${patient.activeMedications.length}টি)`
                        )}
                  </h4>
                  {activeDoctorGrant.scope === 'diagnostics_and_referrals' ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 space-y-1">
                      <div className="font-extrabold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-amber-700" />
                        {t('Locked Under Diagnostics Scope', 'ডায়াগনস্টিক স্কোপে লকড')}
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        {t(
                          'Prescription history requires "Full Clinical Access" consent. Only labs & referrals are unlocked under current consent.',
                          'প্রেসক্রিপশন দেখতে "সম্পূর্ণ ক্লিনিক্যাল অ্যাক্সেস" সম্মতি প্রয়োজন। বর্তমান সম্মতিতে শুধু ল্যাব ও রেফারেল খোলা আছে।'
                        )}
                      </p>
                    </div>
                  ) : patient.activeMedications.length === 0 ? (
                    <div className="text-xs text-slate-500">
                      {t('No active medications logged.', 'কোনো চলমান ওষুধ লিপিবদ্ধ নেই।')}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {patient.activeMedications.map((med, i) => (
                        <div
                          key={`${med.name}-${i}`}
                          className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs space-y-0.5"
                        >
                          <div className="font-extrabold text-slate-900">{med.name}</div>
                          <div className="text-slate-700">{med.dosage}</div>
                          <div className="text-[10px] text-slate-500">
                            {med.prescribedBy} • {med.startDate}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Clinical Encounters (Scope-Aware!) */}
                <div className="card-surface p-4 space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-teal-700" />
                    {activeDoctorGrant.scope === 'diagnostics_and_referrals'
                      ? t('Recent Encounters (Scoped)', 'সাম্প্রতিক চিকিৎসক ভিজিট (সীমিত)')
                      : t(
                          `Recent Encounters (${patient.clinicalEncounters.length})`,
                          `সাম্প্রতিক চিকিৎসক ভিজিট (${patient.clinicalEncounters.length}টি)`
                        )}
                  </h4>
                  {activeDoctorGrant.scope === 'diagnostics_and_referrals' ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 space-y-1">
                      <div className="font-extrabold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-amber-700" />
                        {t('Scoped View Active', 'সীমিত স্কোপ সক্রিয়')}
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        {t(
                          'Current consent scope is "Diagnostics & Referrals Only". Detailed clinical encounter notes remain hidden — labs & referrals below are unlocked.',
                          'বর্তমান অনুমতি শুধু "ডায়াগনস্টিক ও রেফারেল"-এর জন্য। বিস্তারিত ক্লিনিক্যাল নোট গোপন রাখা হয়েছে — নিচে ল্যাব ও রেফারেল দেখা যাবে।'
                        )}
                      </p>
                    </div>
                  ) : patient.clinicalEncounters.length === 0 ? (
                    <div className="text-xs text-slate-500">
                      {t('No prior encounters recorded yet.', 'কোনো পূর্ববর্তী ভিজিট রেকর্ড নেই।')}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {patient.clinicalEncounters.map((enc) => (
                        <div
                          key={enc.id}
                          className="rounded-xl bg-teal-50/50 border border-teal-200/80 p-2.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-extrabold text-slate-900">{enc.doctorName}</span>
                            <span className="text-[10px] font-semibold text-teal-800">
                              {enc.date}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-teal-800">
                            {enc.providerName} • {enc.department}
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            {t(enc.summaryEn, enc.summaryBn)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Duplicate Diagnostic Test Prevention Panel */}
              <DiagnosticRepeatGuard
                key={`diag-${patient.id}`}
                patient={patient}
                actorName={`${activeDoctorGrant.granteeName} (${activeDoctorGrant.granteeCredential})`}
              />

              {/* Tracked Referrals & Continuity of Treatment Timeline */}
              <ReferralContinuityPanel
                key={`ref-${patient.id}-${activeDoctorGrant.scope}`}
                patient={patient}
                canManageReferrals={true}
                defaultFromProvider={activeDoctorGrant.facilityName}
                consentScope={activeDoctorGrant.scope}
              />
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          PERSPECTIVE D: HEALTHCARE AGENT VIEW (RETURNING PATIENT ASSISTANT)
         ===================================================================== */}
      {activeRole === 'healthcare_agent' && (
        <div className="space-y-5">
          {!activeAgentGrant ? (
            /* LOCKED AGENT VIEW — NO ACTIVE AGENT NAVIGATION CONSENT */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-slate-50 p-6 shadow-elevated space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {t(
                        'AGENT NAVIGATION CONSENT REQUIRED — DETAILS LOCKED',
                        'এজেন্ট নেভিগেশন সম্মতি আবশ্যক — তথ্য লকড'
                      )}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                      {t(
                        `Shastho ID ${patient.id} Has No Active Agent Navigation Consent`,
                        `স্বাস্থ্য আইডি ${patient.id}-এর সক্রিয় এজেন্ট নেভিগেশন সম্মতি নেই`
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {t(
                        'This patient either self-registered or revoked agent access. Per ShasthoSetu’s strict consent policy, returning-patient contact details, referral destinations, and slip reprinting remain LOCKED until the patient approves a scoped Navigation-Only OTP request.',
                        'এই রোগী স্ব-নিবন্ধিত অথবা এজেন্টের সম্মতি বাতিল করেছেন। স্বাস্থ্যসেতুর নীতিমালা অনুযায়ী রোগী নেভিগেশন-অনলি ওটিপি অনুমোদন না করা পর্যন্ত পরিচয়, রেফারেল গন্তব্য ও স্লিপ প্রিন্ট লক থাকবে।'
                      )}
                    </p>
                  </div>
                </div>

                {pendingAgentGrant ? (
                  <div className="rounded-2xl bg-white border-2 border-teal-300 p-4 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4" />
                      {t(
                        'Pending Agent Navigation Request — Awaiting Patient OTP',
                        'এজেন্ট নেভিগেশন অনুরোধ পাঠানো হয়েছে — রোগীর ওটিপি অপেক্ষমাণ'
                      )}
                    </div>
                    <div className="text-xs text-slate-700">
                      <strong>{pendingAgentGrant.granteeName}</strong> (
                      <span className="font-mono">{pendingAgentGrant.granteeCredential}</span>) •{' '}
                      {t('Scope:', 'স্কোপ:')}{' '}
                      <strong>{t('Agent Navigation Only', 'শুধু এজেন্ট নেভিগেশন')}</strong> •{' '}
                      {t('Simulated OTP:', 'সিমুলেটেড ওটিপি:')}{' '}
                      <span className="font-mono font-black text-teal-900">
                        #{pendingAgentGrant.consentTokenCode}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeRole('patient_self')}
                        className="btn-primary py-2 text-xs"
                      >
                        <User className="w-3.5 h-3.5" />
                        {t(
                          'Switch to Patient Self-Portal to Approve OTP →',
                          'ওটিপি অনুমোদনে রোগীর পোর্টালে যান →'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => approveConsentGrant(pendingAgentGrant.id)}
                        className="btn-secondary py-2 text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        {t(
                          'Demo: Simulate Patient OTP Approval',
                          'ডেমো: রোগীর ওটিপি অনুমোদন সিমুলেট'
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-700">
                      <div className="font-extrabold text-slate-900">
                        {t(
                          'Request Scoped Returning-Patient Navigation Access',
                          'সীমিত নেভিগেশন অ্যাক্সেসের অনুরোধ পাঠান'
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {t(
                          'Sends a simulated 6-digit OTP to the patient for non-clinical navigation & slip reprinting only.',
                          'শুধু নন-ক্লিনিক্যাল নেভিগেশন ও স্লিপ প্রিন্টের জন্য রোগীর কাছে সিমুলেটেড ৬-ডিজিট ওটিপি পাঠাবে।'
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAgentRequestNavConsent}
                      className="btn-primary py-2 text-xs shrink-0"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      {t(
                        'Request Navigation-Only Consent',
                        'নেভিগেশন সম্মতি চান'
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Right (5 cols): Permanent Clinical Confidentiality Boundary */}
              <div className="lg:col-span-5 rounded-2xl border-2 border-red-200 bg-red-50/70 p-5 space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-[10px] font-black uppercase text-red-800">
                      {t('STRICTLY BLOCKED FOR AGENTS', 'এজেন্টদের জন্য সম্পূর্ণ নিষিদ্ধ')}
                    </span>
                    <h4 className="text-sm font-black text-red-950 mt-1">
                      {t(
                        'Confidential Clinical Records Permanently Hidden in Agent View',
                        'এজেন্ট ভিউতে গোপনীয় ক্লিনিক্যাল তথ্য স্থায়ীভাবে লুকানো'
                      )}
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-red-900 leading-relaxed">
                  {t(
                    'Even after a patient approves Agent Navigation Consent, Community Healthcare Agents NEVER gain access to doctor encounter notes, diagnostic lab values, chronic diagnoses, or prescriptions.',
                    'রোগী এজেন্ট নেভিগেশন সম্মতি দিলেও কমিউনিটি এজেন্টরা কখনোই চিকিৎসকের নোট, ল্যাব রিপোর্টের ফলাফল বা প্রেসক্রিপশন দেখতে পারবেন না।'
                  )}
                </p>

                <button
                  type="button"
                  onClick={() => onChangeRole('authorized_doctor')}
                  className="w-full btn-secondary py-2 text-xs border-red-300 text-red-900 hover:bg-red-100"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-red-700" />
                  {t(
                    'Only Consent-Authorized Doctors Can Unlock Clinical Records →',
                    'শুধুমাত্র সম্মতিপ্রাপ্ত চিকিৎসক ক্লিনিক্যাল তথ্য খুলতে পারবেন →'
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* UNLOCKED SCOPED AGENT NAVIGATION WORKSPACE (NON-CLINICAL ONLY) */
            <>
              {/* Returning Patient Recognition Banner (No Repeat Registration) */}
              <div className="rounded-2xl bg-gradient-to-r from-teal-800 to-teal-700 text-white p-5 shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[11px] font-extrabold">
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-300" />
                      {t(
                        'Returning Patient Recognized — Zero Re-Registration',
                        'পূর্বের রোগী শনাক্ত — পুনরায় নিবন্ধন লাগবে না'
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-100">
                      {t('Scoped: Agent Navigation Only', 'স্কোপ: শুধু এজেন্ট নেভিগেশন')}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">
                    {patient.fullName} — <span className="font-mono">{patient.id}</span>
                  </h3>
                  <p className="text-xs text-teal-100 max-w-2xl">
                    {t(
                      `Authorized Agent: ${activeAgentGrant.granteeName} (${activeAgentGrant.granteeCredential}). Instantly confirm identity, reprint QR/2G SMS slips, coordinate active referral destinations, and launch triage or hospital guidance — WITHOUT re-registering and WITHOUT accessing private clinical notes.`,
                      `অনুমোদিত এজেন্ট: ${activeAgentGrant.granteeName} (${activeAgentGrant.granteeCredential})। পুনরায় নিবন্ধন ছাড়াই পরিচয় নিশ্চিত, কিউআর/এসএমএস স্লিপ প্রিন্ট ও রেফারেল সমন্বয় করুন — গোপন ক্লিনিক্যাল নোট না দেখেই।`
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSlip(patient)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-teal-900 hover:bg-teal-50 px-4 py-2.5 text-xs sm:text-sm font-black shadow-sm transition shrink-0"
                >
                  <Printer className="w-4 h-4 text-teal-700" />
                  {t('Reprint QR / 2G SMS Slip', 'কিউআর / এসএমএস স্লিপ প্রিন্ট করুন')}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left (7 cols): Permitted Non-Clinical Navigation Assistance */}
                <div className="lg:col-span-7 card-surface p-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-teal-700" />
                      {t(
                        'Permitted Returning-Patient Navigation Details',
                        'অনুমোদিত নেভিগেশন ও সমন্বয় তথ্য'
                      )}
                    </h4>
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-800">
                      {t('Non-Clinical Scope', 'নন-ক্লিনিক্যাল স্কোপ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        {t('Identity & Location', 'পরিচয় ও এলাকা')}
                      </div>
                      <div className="font-extrabold text-slate-900 mt-0.5">
                        {patient.fullName} ({patient.age}y, {patient.gender})
                      </div>
                      <div className="text-slate-600 mt-0.5">
                        {patient.upazilaOrArea}, {patient.district}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        {t('Emergency Contact & Blood Group', 'জরুরি যোগাযোগ ও রক্তের গ্রুপ')}
                      </div>
                      <div className="font-mono font-extrabold text-slate-900 mt-0.5">
                        {patient.emergencyContact} • {patient.bloodGroup}
                      </div>
                      <div className="text-slate-600 mt-0.5">
                        {patient.hasSmartphone
                          ? t('Smartphone available', 'স্মার্টফোন আছে')
                          : t('Feature phone / Printed card', 'সাধারণ ফোন / প্রিন্ট কার্ড')}
                      </div>
                    </div>

                    <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-teal-800">
                        {t('Care Category & Subsidy Tier', 'সেবার ধরন ও ভর্তুকি স্তর')}
                      </div>
                      <div className="font-extrabold text-teal-950 mt-0.5">
                        {needInfo ? t(needInfo.labelEn, needInfo.labelBn) : patient.needCategory}
                      </div>
                      <div className="text-teal-800 mt-0.5">
                        {incomeInfo
                          ? t(incomeInfo.labelEn, incomeInfo.labelBn)
                          : patient.incomeTier}
                      </div>
                    </div>

                    <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-teal-800">
                        {t('Active Referral Destination', 'সক্রিয় রেফারেল গন্তব্য')}
                      </div>
                      {patient.referrals[0] ? (
                        <>
                          <div className="font-extrabold text-teal-950 mt-0.5">
                            {patient.referrals[0].toProvider}
                          </div>
                          <div className="text-teal-800 mt-0.5">
                            {patient.referrals[0].department} ({patient.referrals[0].status})
                          </div>
                        </>
                      ) : (
                        <div className="text-slate-600 mt-0.5">
                          {patient.referralSummary ||
                            t(
                              'No active referral destination yet',
                              'এখনো কোনো সক্রিয় রেফারেল নেই'
                            )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Ecosystem Navigation Launches */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      {t(
                        'Assist Returning Patient Across ShasthoSetu (Prefilled):',
                        'পূর্বের তথ্যসহ স্বাস্থ্যসেতুতে রোগীকে সহায়তা করুন:'
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          startTriageWithDraft({
                            sourceMode: 'agent',
                            patientName: patient.fullName,
                            age: patient.age,
                            district: patient.district,
                          })
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2.5 text-xs font-extrabold text-rose-900 transition"
                      >
                        <HeartPulse className="w-4 h-4 text-rose-600" />
                        {t('Launch Health Risk Bar Triage', 'হেলথ রিস্ক বার ট্রায়াজ চালান')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('guidance')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 px-3.5 py-2.5 text-xs font-extrabold text-cyan-900 transition"
                      >
                        <Building2 className="w-4 h-4 text-cyan-700" />
                        {t('Open Hospital & Dept Guidance', 'হাসপাতাল ও বিভাগ গাইড খুলুন')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('pathway')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3.5 py-2.5 text-xs font-extrabold text-teal-900 transition"
                      >
                        <Compass className="w-4 h-4 text-teal-700" />
                        {t('Match Affordable Care Pathway', 'সাশ্রয়ী চিকিৎসা পথ দেখুন')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('agent')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-300 px-3.5 py-2.5 text-xs font-extrabold text-slate-800 transition"
                      >
                        <UserCheck className="w-4 h-4 text-slate-700" />
                        {t('Open Community Agent Portal', 'কমিউনিটি এজেন্ট পোর্টাল')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right (5 cols): Explicit Security Boundary Blocking Confidential Clinical Notes */}
                <div className="lg:col-span-5 rounded-2xl border-2 border-red-200 bg-red-50/70 p-5 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-[10px] font-black uppercase text-red-800">
                        {t('STRICTLY BLOCKED FOR AGENTS', 'এজেন্টদের জন্য সম্পূর্ণ নিষিদ্ধ')}
                      </span>
                      <h4 className="text-sm font-black text-red-950 mt-1">
                        {t(
                          'Confidential Clinical Records Hidden in Agent View',
                          'এজেন্ট ভিউতে গোপনীয় ক্লিনিক্যাল তথ্য সম্পূর্ণ লুকানো'
                        )}
                      </h4>
                    </div>
                  </div>

                  <p className="text-xs text-red-900 leading-relaxed">
                    {t(
                      'Per ShasthoSetu’s Facilitator-Only Ethics Rule and Role-Based Privacy Architecture, Community Healthcare Agents CANNOT view doctor encounter notes, diagnostic result values, chronic diagnoses, or prescriptions.',
                      'স্বাস্থ্যসেতুর নৈতিক নীতিমালা ও ভূমিকা-ভিত্তিক গোপনীয়তা কাঠামো অনুযায়ী কমিউনিটি এজেন্টরা কখনোই চিকিৎসকের ক্লিনিক্যাল নোট, ল্যাব রিপোর্টের ফলাফল বা প্রেসক্রিপশন দেখতে পারবেন না।'
                    )}
                  </p>

                  <div className="space-y-2 text-xs">
                    {[
                      {
                        en: 'Clinical Encounter Notes — LOCKED',
                        bn: 'ক্লিনিক্যাল ভিজিট নোট — লকড',
                      },
                      {
                        en: 'Diagnostic Lab Result Values — LOCKED',
                        bn: 'ডায়াগনস্টিক রিপোর্ট ফলাফল — লকড',
                      },
                      {
                        en: 'Active Prescriptions & Diagnoses — LOCKED',
                        bn: 'চলমান প্রেসক্রিপশন ও রোগ নির্ণয় — লকড',
                      },
                    ].map((row) => (
                      <div
                        key={row.en}
                        className="rounded-xl bg-white/90 border border-red-200 px-3 py-2 flex items-center justify-between gap-2 text-red-800 font-bold"
                      >
                        <span className="flex items-center gap-1.5">
                          <EyeOff className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          {t(row.en, row.bn)}
                        </span>
                        <Lock className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeRole('authorized_doctor')}
                    className="w-full btn-secondary py-2 text-xs border-red-300 text-red-900 hover:bg-red-100"
                  >
                    <Stethoscope className="w-3.5 h-3.5 text-red-700" />
                    {t(
                      'Only Consent-Authorized Doctors Can Unlock Clinical Records →',
                      'শুধুমাত্র সম্মতিপ্রাপ্ত চিকিৎসক ক্লিনিক্যাল তথ্য খুলতে পারবেন →'
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};

export default AccessConsentSimulator;
