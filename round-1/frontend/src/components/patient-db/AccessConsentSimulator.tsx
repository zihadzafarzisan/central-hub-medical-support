import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, Building2, CheckCircle2, ChevronDown, Compass, FilePlus2, FlaskConical,
  GitBranch, HeartPulse, KeyRound, Lock, Pill, Printer, Search, ShieldAlert, ShieldOff,
  Stethoscope, Unlock, User, UserCheck, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_NEED_OPTIONS, INCOME_TIER_OPTIONS, hasActiveConsent } from '../../data/mockData';
import {
  AccessAuditOutcome, ConsentGrant, ConsentGranteeRole, ConsentScope, ConsentStatus,
  PatientRecord, RecordAccessRole,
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
  onScreenMedicines?: () => void;
}

const SCOPE_LABELS: Record<ConsentScope, { en: string; bn: string }> = {
  full_clinical: { en: 'Full Clinical Access', bn: 'সম্পূর্ণ ক্লিনিক্যাল অ্যাক্সেস' },
  diagnostics_and_referrals: { en: 'Diagnostics & Referrals Only', bn: 'শুধু ডায়াগনস্টিক ও রেফারেল' },
  agent_navigation_only: { en: 'Agent Navigation Only', bn: 'শুধু এজেন্ট নেভিগেশন' },
};

const CONSENT_STATUS_STYLE: Record<ConsentStatus, string> = {
  Active: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  Pending: 'bg-amber-50 border-amber-200 text-amber-800',
  Revoked: 'bg-red-50 border-red-200 text-red-700',
  Expired: 'bg-slate-100 border-slate-200 text-slate-600',
};

const AUDIT_OUTCOME_STYLE: Record<AccessAuditOutcome, string> = {
  Granted: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  'Denied — Consent Required': 'bg-red-50 border-red-200 text-red-700',
  Revoked: 'bg-amber-50 border-amber-200 text-amber-800',
  'Scoped View': 'bg-[#EBF5F6] border-[#0B5E6B]/25 text-[#0B5E6B]',
};

const EXAMPLES: { id: string; patientId: string; role: RecordAccessRole; en: string; bn: string }[] = [
  { id: 'id-only', patientId: 'SHS-K7M4-P9X2', role: 'unauthenticated_id_only', en: 'ID-Only Blocked (SHS-K7M4-P9X2)', bn: 'শুধু আইডি ব্লক (SHS-K7M4-P9X2)' },
  { id: 'pending-otp', patientId: 'SHS-R3V8-N6Q5', role: 'authorized_doctor', en: 'Pending Doctor OTP (Md. Solaiman)', bn: 'ওটিপি অপেক্ষমাণ (মোঃ সোলাইমান)' },
  { id: 'dup-lab', patientId: 'SHS-W9C2-H5T8', role: 'authorized_doctor', en: 'Duplicate Lab & Referrals (Anowara)', bn: 'ডুপ্লিকেট ল্যাব ও রেফারেল (আনোয়ারা)' },
  { id: 'agent-returning', patientId: 'SHS-K7M4-P9X2', role: 'healthcare_agent', en: 'Returning Patient Agent (Rahima)', bn: 'পূর্বের রোগী এজেন্ট (রহিমা)' },
  { id: 'agent-locked', patientId: 'SHS-D6F9-Y4B7', role: 'healthcare_agent', en: 'Locked Agent — No Consent (Tanvir)', bn: 'লকড এজেন্ট — সম্মতি নেই (তানভীর)' },
];

export const AccessConsentSimulator: React.FC<AccessConsentSimulatorProps> = ({
  patient, activeRole, onChangeRole, onSelectPatient, onOpenSlip, onScreenMedicines,
}) => {
  const {
    t, patients, consentGrants, accessAuditLog, requestPatientConsent, approveConsentGrant,
    revokeConsentGrant, logAccessAttempt, addClinicalFollowUp, setActivePage, startTriageWithDraft,
  } = useApp();

  const [lookupInput, setLookupInput] = useState(patient.id);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [blockedAttemptLogged, setBlockedAttemptLogged] = useState(false);

  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrorId, setOtpErrorId] = useState<string | null>(null);
  const [showAllAudit, setShowAllAudit] = useState(false);

  const [directName, setDirectName] = useState('Dr. Tanvir Ahmed Siddiqui');
  const [directRole, setDirectRole] = useState<ConsentGranteeRole>('doctor');
  const [directCred, setDirectCred] = useState('BMDC-A-58410');
  const [directFacility, setDirectFacility] = useState('Dhaka Medical College Hospital');
  const [directScope, setDirectScope] = useState<ConsentScope>('full_clinical');

  const [docName, setDocName] = useState('Dr. Sharmin Sultana');
  const [docBmdc, setDocBmdc] = useState('BMDC-A-67311');
  const [docHospital, setDocHospital] = useState('Mugda Medical College & Hospital');
  const [docScope, setDocScope] = useState<'full_clinical' | 'diagnostics_and_referrals'>('full_clinical');

  const [doctorTab, setDoctorTab] = useState<'summary' | 'labs' | 'referrals'>('summary');
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDept, setFollowUpDept] = useState('Internal Medicine Follow-Up');
  const [followUpSummary, setFollowUpSummary] = useState('');
  const [followUpNext, setFollowUpNext] = useState('In 14 days');
  const [followUpNote, setFollowUpNote] = useState<string | null>(null);

  useEffect(() => {
    setLookupInput(patient.id);
    setLookupError(null);
    setBlockedAttemptLogged(false);
    setFollowUpNote(null);
    setShowFollowUp(false);
    setOtpErrorId(null);
  }, [patient.id]);

  const patientGrants = useMemo(() => consentGrants.filter((g) => g.patientId === patient.id), [consentGrants, patient.id]);
  const pendingGrants = useMemo(() => patientGrants.filter((g) => g.status === 'Pending'), [patientGrants]);
  const activeDoctorGrant = useMemo(
    () => hasActiveConsent(consentGrants, patient.id, 'doctor', ['full_clinical', 'diagnostics_and_referrals']),
    [consentGrants, patient.id]
  );
  const pendingDoctorGrant = useMemo(() => patientGrants.find((g) => g.granteeRole === 'doctor' && g.status === 'Pending'), [patientGrants]);
  const activeAgentGrant = useMemo(
    () => hasActiveConsent(consentGrants, patient.id, 'agent', ['agent_navigation_only']),
    [consentGrants, patient.id]
  );
  const pendingAgentGrant = useMemo(() => patientGrants.find((g) => g.granteeRole === 'agent' && g.status === 'Pending'), [patientGrants]);
  const filteredAuditLog = useMemo(
    () => (showAllAudit ? accessAuditLog : accessAuditLog.filter((e) => e.patientId === patient.id)),
    [accessAuditLog, patient.id, showAllAudit]
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim().toLowerCase();
    const matched = patients.find((p) => p.id.toLowerCase() === q || p.fullName.toLowerCase().includes(q));
    if (matched) {
      onSelectPatient(matched.id);
      setLookupError(null);
    } else {
      setLookupError(t(`No Shastho ID matched "${lookupInput.trim()}".`, `"${lookupInput.trim()}"-এর সাথে কোনো স্বাস্থ্য আইডি মেলেনি।`));
    }
  };

  const handleExampleChange = (exampleId: string) => {
    const ex = EXAMPLES.find((item) => item.id === exampleId);
    if (!ex) return;
    onSelectPatient(patients.some((p) => p.id === ex.patientId) ? ex.patientId : (patients[0]?.id ?? patient.id));
    onChangeRole(ex.role);
  };

  const handleLogBlocked = () => {
    logAccessAttempt({
      patientId: patient.id,
      actorName: 'Unverified External Lookup (ID-Only)',
      actorRole: 'unauthenticated_id_only',
      actionEn: `Entered Shastho ID ${patient.id} without patient consent or a verified clinical role; access blocked.`,
      actionBn: `রোগীর সম্মতি বা যাচাইকৃত ভূমিকা ছাড়াই ${patient.id} দিয়ে তথ্য দেখার চেষ্টা; অ্যাক্সেস ব্লক করা হয়েছে।`,
      outcome: 'Denied — Consent Required',
    });
    setBlockedAttemptLogged(true);
  };

  const handleApproveOtp = (grantId: string, expectedOtp: string) => {
    const entered = (otpInputs[grantId] ?? '').trim();
    if (entered && entered !== expectedOtp) {
      setOtpErrorId(grantId);
      return;
    }
    setOtpErrorId(null);
    approveConsentGrant(grantId);
  };

  const handleDirectGrant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directName.trim() || !directFacility.trim()) return;
    requestPatientConsent({
      patientId: patient.id,
      granteeName: directName.trim(),
      granteeRole: directRole,
      granteeCredential: directCred.trim() || 'VERIFIED-ID',
      facilityName: directFacility.trim(),
      scope: directRole === 'agent' ? 'agent_navigation_only' : directScope,
      expiresAt: directRole === 'agent' ? 'Valid 7 days (Navigation Only)' : 'Valid 30 days',
      autoApprove: true,
    });
  };

  const handleDoctorRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docHospital.trim()) return;
    requestPatientConsent({
      patientId: patient.id,
      granteeName: docName.trim(),
      granteeRole: 'doctor',
      granteeCredential: docBmdc.trim() || 'BMDC-A-67311',
      facilityName: docHospital.trim(),
      scope: docScope,
      expiresAt: 'Valid 72 hours once approved',
      autoApprove: false,
    });
  };

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpSummary.trim() || activeDoctorGrant?.scope !== 'full_clinical') return;
    const created = addClinicalFollowUp(patient.id, {
      providerName: activeDoctorGrant.facilityName,
      doctorName: activeDoctorGrant.granteeName,
      bmdcNumber: activeDoctorGrant.granteeCredential,
      department: followUpDept.trim() || 'Clinical Follow-Up',
      summaryEn: followUpSummary.trim(),
      summaryBn: followUpSummary.trim(),
      followUpDate: followUpNext.trim() || undefined,
    });
    if (created) {
      setFollowUpSummary('');
      setShowFollowUp(false);
      setFollowUpNote(t('Follow-up saved & recorded in Audit Log.', 'ফলো-আপ নোট সংরক্ষিত ও অডিট লগে যুক্ত হয়েছে।'));
    }
  };

  const handleAgentRequest = () => {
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
  const hasAllergy = patient.knownAllergies.trim().length > 0 && !patient.knownAllergies.toLowerCase().includes('none');

  const roleTabs: { id: RecordAccessRole; label: string; state: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'unauthenticated_id_only', label: t('ID Only', 'শুধু আইডি'), state: t('Blocked', 'ব্লকড'), icon: ShieldOff },
    { id: 'patient_self', label: t('Patient', 'রোগী'), state: pendingGrants.length ? t(`${pendingGrants.length} OTP`, `${pendingGrants.length} ওটিপি`) : t('Owner', 'মালিক'), icon: User },
    { id: 'authorized_doctor', label: t('Doctor', 'চিকিৎসক'), state: activeDoctorGrant ? t('Active', 'সক্রিয়') : t('Locked', 'লকড'), icon: Stethoscope },
    { id: 'healthcare_agent', label: t('Agent', 'এজেন্ট'), state: activeAgentGrant ? t('Navigation', 'নেভিগেশন') : t('Locked', 'লকড'), icon: UserCheck },
  ];

  const renderPendingBanner = (grant: ConsentGrant) => (
    <div className="rounded-md bg-[#EBF5F6]/60 border border-[#0B5E6B]/30 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="space-y-0.5">
        <div className="font-semibold text-[#0F2942]">
          {grant.granteeName} ({grant.granteeCredential}) · {grant.facilityName}
        </div>
        <div className="text-slate-600">
          {t(SCOPE_LABELS[grant.scope].en, SCOPE_LABELS[grant.scope].bn)} ·{' '}
          <span className="font-mono font-bold text-[#0B5E6B]">OTP #{grant.consentTokenCode}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChangeRole('patient_self')} className="btn-primary py-1.5 px-3 text-xs">
          {t('Approve as Patient →', 'রোগী হিসেবে অনুমোদন →')}
        </button>
        <button type="button" onClick={() => approveConsentGrant(grant.id)} className="btn-secondary py-1.5 px-3 text-xs">
          {t('Simulate OTP Approval', 'ওটিপি অনুমোদন সিমুলেট')}
        </button>
      </div>
    </div>
  );

  return (
    <section className="space-y-5">
      {/* Compact 1-Row Lookup Bar + 4-Role Switcher */}
      <div className="card-surface overflow-hidden">
        <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <form onSubmit={handleLookup} className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="SHS-XXXX-XXXX"
                aria-label={t('Search Shastho ID', 'স্বাস্থ্য আইডি খুঁজুন')}
                className="medical-input w-44 sm:w-48 pl-9 py-2 font-mono text-xs font-semibold tabular-nums"
              />
            </div>
            <button type="submit" className="btn-primary py-2 px-3 text-xs min-h-[38px]">
              {t('Find', 'খুঁজুন')}
            </button>
          </form>

          <select
            value={patient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            aria-label={t('Select Registered Patient', 'নিবন্ধিত রোগী নির্বাচন করুন')}
            className="medical-input py-2 text-xs sm:text-sm flex-1 min-w-[200px]"
          >
            {patients.map((pt) => (
              <option key={pt.id} value={pt.id}>
                {pt.id} — {pt.fullName} ({pt.district}, {pt.age}y)
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="patient-db-example" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              {t('Try an example:', 'উদাহরণ:')}
            </label>
            <select
              id="patient-db-example"
              defaultValue=""
              onChange={(e) => {
                handleExampleChange(e.target.value);
                e.target.value = '';
              }}
              className="medical-input py-2 text-xs w-48 sm:w-56"
            >
              <option value="" disabled>{t('Jump to scenario...', 'দৃশ্যপট বেছে নিন...')}</option>
              {EXAMPLES.map((ex) => (
                <option key={ex.id} value={ex.id}>{t(ex.en, ex.bn)}</option>
              ))}
            </select>
          </div>
        </div>

        {lookupError && (
          <div className="px-4 pb-3">
            <div className="clinical-notice-danger py-2 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
              <span>{lookupError}</span>
            </div>
          </div>
        )}

        <div
          role="tablist"
          aria-label={t('Access Role Switcher', 'অ্যাক্সেস ভূমিকা')}
          className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-200 bg-slate-50/70 divide-x divide-slate-200"
        >
          {roleTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeRole === tab.id;
            const activeCls = tab.id === 'unauthenticated_id_only'
              ? 'border-b-2 border-b-red-700 bg-white text-[#0F2942]'
              : 'border-b-2 border-b-[#0B5E6B] bg-white text-[#0F2942]';
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeRole(tab.id)}
                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold transition-colors ${
                  active ? activeCls : 'border-b-2 border-b-transparent text-slate-600 hover:bg-white/70 hover:text-[#0F2942]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${tab.id === 'unauthenticated_id_only' ? 'text-red-700' : 'text-[#0B5E6B]'}`} />
                  {tab.label}
                </span>
                <span className="text-[11px] font-medium text-slate-500 shrink-0">{tab.state}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ROLE 1: ID ONLY (STRICT LOCK) */}
      {activeRole === 'unauthenticated_id_only' && (
        <div className="card-surface border-l-4 border-l-red-700 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700">
                <Lock className="w-3.5 h-3.5" />
                {t('Denied — Consent Required · 0 clinical fields shown', 'প্রত্যাখ্যাত — সম্মতি আবশ্যক · ০টি ক্লিনিক্যাল তথ্য')}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0F2942]">
                {t(`Knowing Shastho ID ${patient.id} alone never grants access to medical records`, `শুধু স্বাস্থ্য আইডি ${patient.id} জানলেই কখনোই চিকিৎসা তথ্য দেখা যায় না`)}
              </h3>
              <p className="text-sm text-slate-600">
                {t(
                  'Clinical notes, lab results, prescriptions, allergies, phone numbers, and NID remain hidden until explicit patient OTP consent and verified role authorization.',
                  'রোগীর স্পষ্ট ওটিপি সম্মতি ও যাচাইকৃত ভূমিকা ছাড়া ক্লিনিক্যাল নোট, টেস্ট রিপোর্ট, ওষুধ, অ্যালার্জি, ফোন ও এনআইডি সম্পূর্ণ গোপন থাকে।'
                )}
              </p>
            </div>
            <div className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2 shrink-0 tabular-nums">
              <div className="text-red-700 font-bold">403 · ACCESS BLOCKED</div>
              <div>ID: {patient.id} · 0 clinical fields</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={handleLogBlocked} className="btn-emergency py-2 text-xs min-h-[38px]">
                <ShieldAlert className="w-4 h-4" />
                {t('Log Blocked Attempt', 'ব্লকড চেষ্টা লগ করুন')}
              </button>
              {blockedAttemptLogged && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('Logged in Audit Trail (see Patient tab)', 'অডিট লগে যুক্ত হয়েছে (রোগী ট্যাবে দেখুন)')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onChangeRole('patient_self')} className="btn-secondary py-1.5 px-3 text-xs">
                {t('Patient Portal', 'রোগী পোর্টাল')}
              </button>
              <button type="button" onClick={() => onChangeRole('authorized_doctor')} className="btn-primary py-1.5 px-3 text-xs">
                {t('Request as Doctor', 'ডাক্তার হিসেবে অনুরোধ')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROLE 2: PATIENT SELF-PORTAL */}
      {activeRole === 'patient_self' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-3">
              <ShasthoIdCard patient={patient} compact onOpenSlip={() => onOpenSlip(patient)} />
              {onScreenMedicines && (
                <button type="button" onClick={onScreenMedicines} className="btn-secondary w-full py-2 text-xs">
                  <Pill className="w-4 h-4 text-[#0B5E6B]" />
                  {t('Screen Medicines', 'ওষুধ যাচাই করুন')}
                </button>
              )}
            </div>

            <div className="lg:col-span-7 card-surface p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <h3 className="font-serif text-base font-semibold text-[#0F2942]">
                  {t(`Consent Grants (${patientGrants.length})`, `সম্মতি ব্যবস্থাপনা (${patientGrants.length}টি)`)}
                </h3>
                <span className="text-xs text-slate-500">{t('Approve OTP or revoke in 1 click', '১ ক্লিকে অনুমোদন বা বাতিল')}</span>
              </div>

              {pendingGrants.map((grant) => (
                <div key={grant.id} className="rounded-md bg-amber-50/70 border border-amber-200 border-l-4 border-l-amber-600 p-3.5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#0F2942]">
                        {grant.granteeName} <span className="font-mono text-[#0B5E6B]">({grant.granteeCredential})</span>
                      </div>
                      <div className="text-slate-600">
                        {grant.facilityName} · <strong className="text-[#0F2942]">{t(SCOPE_LABELS[grant.scope].en, SCOPE_LABELS[grant.scope].bn)}</strong>
                      </div>
                    </div>
                    <span className="rounded bg-white border border-amber-300 px-2 py-0.5 font-mono font-bold text-[#0F2942] tabular-nums">
                      OTP: {grant.consentTokenCode}
                    </span>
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
                      aria-label="Simulated 6-digit OTP"
                      className="medical-input w-28 py-1.5 font-mono text-xs font-semibold text-center tabular-nums"
                    />
                    <button type="button" onClick={() => handleApproveOtp(grant.id, grant.consentTokenCode)} className="inline-flex items-center gap-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('Approve OTP', 'ওটিপি অনুমোদন')}
                    </button>
                    <button type="button" onClick={() => revokeConsentGrant(grant.id)} className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1.5 font-semibold">
                      <XCircle className="w-3.5 h-3.5" />
                      {t('Decline', 'প্রত্যাখ্যান')}
                    </button>
                  </div>
                  {otpErrorId === grant.id && (
                    <p className="font-semibold text-red-700">
                      {t(`OTP mismatch. Enter ${grant.consentTokenCode}.`, `ওটিপি মেলেনি। ${grant.consentTokenCode} লিখুন।`)}
                    </p>
                  )}
                </div>
              ))}

              {patientGrants.length === 0 ? (
                <p className="text-xs text-slate-500 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                  {t('No external consents granted. All records remain locked.', 'কোনো বাহ্যিক সম্মতি নেই। সকল তথ্য লকড।')}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                  {patientGrants.map((grant) => (
                    <div key={grant.id} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${CONSENT_STATUS_STYLE[grant.status]}`}>{grant.status}</span>
                          <span className="font-semibold text-[#0F2942]">{grant.granteeName}</span>
                          <span className="text-slate-500">· {grant.facilityName}</span>
                        </div>
                        <div className="text-slate-500">
                          <span className="text-[#0B5E6B] font-medium">{t(SCOPE_LABELS[grant.scope].en, SCOPE_LABELS[grant.scope].bn)}</span> · {grant.expiresAt}
                        </div>
                      </div>
                      {grant.status === 'Active' && (
                        <button type="button" onClick={() => revokeConsentGrant(grant.id)} className="rounded-md border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-1 font-semibold text-red-700">
                          {t('Revoke', 'বাতিল')}
                        </button>
                      )}
                      {grant.status === 'Pending' && (
                        <button type="button" onClick={() => approveConsentGrant(grant.id)} className="rounded-md bg-emerald-700 hover:bg-emerald-800 px-2.5 py-1 font-semibold text-white">
                          {t('Approve', 'অনুমোদন')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <details className="rounded-md bg-slate-50 border border-slate-200 group">
                <summary className="px-3.5 py-2.5 text-xs font-semibold text-[#0F2942] cursor-pointer list-none flex items-center justify-between">
                  <span>{t('+ Grant New Consent', '+ নতুন সম্মতি প্রদান করুন')}</span>
                  <ChevronDown className="w-4 h-4 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <form onSubmit={handleDirectGrant} className="px-3.5 pb-3.5 pt-2 border-t border-slate-200 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={directName} onChange={(e) => setDirectName(e.target.value)} placeholder={t('Doctor / Agent Name', 'ডাক্তার / এজেন্টের নাম')} className="medical-input py-1.5 text-xs" />
                    <select
                      value={directRole}
                      onChange={(e) => {
                        const r = e.target.value as ConsentGranteeRole;
                        setDirectRole(r);
                        setDirectScope(r === 'agent' ? 'agent_navigation_only' : 'full_clinical');
                        setDirectCred(r === 'agent' ? 'AGT-DHK-014' : 'BMDC-A-58410');
                      }}
                      className="medical-input py-1.5 text-xs"
                    >
                      <option value="doctor">{t('Doctor (BMDC)', 'চিকিৎসক (বিএমডিসি)')}</option>
                      <option value="agent">{t('Healthcare Agent', 'হেলথকেয়ার এজেন্ট')}</option>
                      <option value="facility">{t('Diagnostic / Facility', 'ডায়াগনস্টিক / হাসপাতাল')}</option>
                    </select>
                    <input type="text" value={directFacility} onChange={(e) => setDirectFacility(e.target.value)} placeholder={t('Facility Name', 'প্রতিষ্ঠানের নাম')} className="medical-input py-1.5 text-xs" />
                    <select
                      value={directRole === 'agent' ? 'agent_navigation_only' : directScope}
                      disabled={directRole === 'agent'}
                      onChange={(e) => setDirectScope(e.target.value as ConsentScope)}
                      className="medical-input py-1.5 text-xs disabled:bg-slate-100"
                    >
                      <option value="full_clinical">{t('Full Clinical', 'সম্পূর্ণ ক্লিনিক্যাল')}</option>
                      <option value="diagnostics_and_referrals">{t('Diagnostics & Referrals Only', 'শুধু টেস্ট ও রেফারেল')}</option>
                      <option value="agent_navigation_only">{t('Agent Navigation Only', 'শুধু এজেন্ট নেভিগেশন')}</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">{t('Agents are restricted to Navigation-Only scope.', 'এজেন্টদের অনুমতি শুধু নেভিগেশনে সীমাবদ্ধ।')}</span>
                    <button type="submit" className="btn-primary py-1.5 px-3 text-xs">
                      <Unlock className="w-3.5 h-3.5" />
                      {t('Grant Consent', 'সম্মতি দিন')}
                    </button>
                  </div>
                </form>
              </details>
            </div>
          </div>

          {/* Collapsible Access Audit Log */}
          <details className="card-surface group">
            <summary className="px-5 py-3.5 cursor-pointer list-none flex items-center justify-between gap-2 select-none">
              <span className="font-serif text-base font-semibold text-[#0F2942] tabular-nums">
                {t(`Access Audit Log (${filteredAuditLog.length})`, `অ্যাক্সেস অডিট লগ (${filteredAuditLog.length}টি)`)}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-500 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-5 pb-5 pt-3 border-t border-slate-200 space-y-3">
              <div className="inline-flex rounded-md bg-slate-100 p-0.5 border border-slate-200 text-xs font-semibold">
                <button type="button" onClick={() => setShowAllAudit(false)} className={`px-2.5 py-1 rounded ${!showAllAudit ? 'bg-[#0B5E6B] text-white' : 'text-slate-600'}`}>
                  {t(`This Patient (${patient.id})`, `এই রোগী (${patient.id})`)}
                </button>
                <button type="button" onClick={() => setShowAllAudit(true)} className={`px-2.5 py-1 rounded ${showAllAudit ? 'bg-[#0B5E6B] text-white' : 'text-slate-600'}`}>
                  {t('All Events', 'সকল ইভেন্ট')}
                </button>
              </div>
              <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-md border border-slate-200">
                <table className="w-full text-left border-collapse min-w-[600px] text-xs">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="py-2 px-3">{t('Outcome', 'ফলাফল')}</th>
                      <th className="py-2 px-3">{t('Actor', 'ব্যবহারকারী')}</th>
                      {showAllAudit && <th className="py-2 px-3">{t('ID', 'আইডি')}</th>}
                      <th className="py-2 px-3">{t('Event', 'বিবরণ')}</th>
                      <th className="py-2 px-3 text-right">{t('Time', 'সময়')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredAuditLog.map((entry) => (
                      <tr key={entry.id}>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${AUDIT_OUTCOME_STYLE[entry.outcome]}`}>
                            {entry.outcome}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-semibold text-[#0F2942] whitespace-nowrap">{entry.actorName}</td>
                        {showAllAudit && <td className="py-2 px-3 font-mono text-[#0B5E6B] whitespace-nowrap">{entry.patientId}</td>}
                        <td className="py-2 px-3 text-slate-700">{t(entry.actionEn, entry.actionBn)}</td>
                        <td className="py-2 px-3 text-right text-slate-500 whitespace-nowrap tabular-nums">{entry.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </details>
        </div>
      )}

      {/* ROLE 3: AUTHORIZED DOCTOR */}
      {activeRole === 'authorized_doctor' && (
        <div className="space-y-4">
          {!activeDoctorGrant ? (
            <div className="card-surface border-l-4 border-l-amber-600 p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700">
                  <Lock className="w-3.5 h-3.5" />
                  {t('Locked — Patient Consent Required', 'লকড — রোগীর সম্মতি আবশ্যক')}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#0F2942]">
                  {t(`Request OTP consent for ${patient.fullName} (${patient.id})`, `${patient.fullName} (${patient.id})-এর জন্য ওটিপি সম্মতি নিন`)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t('Verified BMDC doctors still require time-bound patient OTP approval before accessing clinical records.', 'যাচাইকৃত বিএমডিসি চিকিৎসকদেরও রেকর্ড দেখার আগে রোগীর সময়-সীমাবদ্ধ ওটিপি অনুমোদন প্রয়োজন।')}
                </p>
              </div>

              {pendingDoctorGrant ? (
                renderPendingBanner(pendingDoctorGrant)
              ) : (
                <form onSubmit={handleDoctorRequest} className="rounded-md bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <input type="text" value={docName} onChange={(e) => setDocName(e.target.value)} placeholder={t('Doctor Name', 'চিকিৎসকের নাম')} className="medical-input py-2 text-xs" />
                    <input type="text" value={docBmdc} onChange={(e) => setDocBmdc(e.target.value)} placeholder="BMDC Reg" className="medical-input py-2 font-mono text-xs" />
                    <input type="text" value={docHospital} onChange={(e) => setDocHospital(e.target.value)} placeholder={t('Hospital / Clinic', 'হাসপাতাল / ক্লিনিক')} className="medical-input py-2 text-xs" />
                    <select value={docScope} onChange={(e) => setDocScope(e.target.value as 'full_clinical' | 'diagnostics_and_referrals')} className="medical-input py-2 text-xs">
                      <option value="full_clinical">{t('Full Clinical History', 'সম্পূর্ণ ক্লিনিক্যাল ইতিহাস')}</option>
                      <option value="diagnostics_and_referrals">{t('Diagnostics & Referrals Only', 'শুধু ডায়াগনস্টিক ও রেফারেল')}</option>
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="btn-primary py-2 text-xs">
                      <KeyRound className="w-3.5 h-3.5" />
                      {t('Request Patient Consent (Simulated OTP)', 'রোগীর সম্মতি অনুরোধ (ওটিপি)')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="card-surface border-l-4 border-l-[#0B5E6B] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-base font-bold text-[#0F2942]">{activeDoctorGrant.granteeName}</span>
                    <span className="font-mono text-[#0B5E6B] font-semibold">{activeDoctorGrant.granteeCredential}</span>
                    <span className="rounded bg-[#EBF5F6] border border-[#0B5E6B]/25 px-2 py-0.5 font-semibold text-[#0B5E6B]">
                      {t(SCOPE_LABELS[activeDoctorGrant.scope].en, SCOPE_LABELS[activeDoctorGrant.scope].bn)}
                    </span>
                  </div>
                  <div className="text-slate-600">{activeDoctorGrant.facilityName} · {activeDoctorGrant.expiresAt}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onScreenMedicines && (
                    <button type="button" onClick={onScreenMedicines} className="btn-secondary py-1.5 px-3 text-xs">
                      <Pill className="w-3.5 h-3.5 text-[#0B5E6B]" />
                      {t('Screen Medicines', 'ওষুধ যাচাই')}
                    </button>
                  )}
                  <button type="button" onClick={() => onChangeRole('patient_self')} className="btn-secondary py-1.5 px-3 text-xs text-red-700">
                    {t('Revoke in Patient Portal', 'সম্মতি বাতিল')}
                  </button>
                </div>
              </div>

              <div className="inline-flex flex-wrap rounded-md bg-white p-1 border border-slate-200 shadow-card gap-1">
                {([
                  { id: 'summary', label: t('Clinical Summary', 'ক্লিনিক্যাল সারাংশ'), icon: Stethoscope },
                  { id: 'labs', label: t('Duplicate Lab Check', 'ডুপ্লিকেট ল্যাব যাচাই'), icon: FlaskConical },
                  { id: 'referrals', label: t('Referrals & Timeline', 'রেফারেল ও টাইমলাইন'), icon: GitBranch },
                ] as const).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDoctorTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                      doctorTab === id ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F2942]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {doctorTab === 'summary' && (
                activeDoctorGrant.scope === 'diagnostics_and_referrals' ? (
                  <div className="card-surface border-l-4 border-l-amber-600 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
                      <Lock className="w-4 h-4 text-amber-700" />
                      {t('Clinical Summary Locked Under "Diagnostics & Referrals Only" Scope', '"শুধু ডায়াগনস্টিক ও রেফারেল" স্কোপে ক্লিনিক্যাল সারাংশ লকড')}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {t(
                        'Allergies, chronic conditions, medications, clinical encounters, and follow-up notes require Full Clinical Access consent. Diagnostic labs and referrals remain unlocked.',
                        'অ্যালার্জি, দীর্ঘমেয়াদি রোগ, ওষুধ, ভিজিট নোট ও ফলো-আপ যুক্ত করতে সম্পূর্ণ ক্লিনিক্যাল সম্মতি প্রয়োজন। ল্যাব ও রেফারেল ট্যাব খোলা আছে।'
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setDoctorTab('labs')} className="btn-primary py-1.5 px-3 text-xs">
                        {t('Duplicate Lab Check', 'ডুপ্লিকেট ল্যাব যাচাই')}
                      </button>
                      <button type="button" onClick={() => setDoctorTab('referrals')} className="btn-secondary py-1.5 px-3 text-xs">
                        {t('Referrals & Timeline', 'রেফারেল ও টাইমলাইন')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="card-surface p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`rounded border px-2 py-0.5 font-semibold ${hasAllergy ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                          {t('Allergies:', 'অ্যালার্জি:')} {patient.knownAllergies}
                        </span>
                        {patient.chronicConditions.map((cond) => (
                          <span key={cond} className="rounded bg-[#EBF5F6] border border-[#0B5E6B]/20 px-2 py-0.5 font-medium text-[#0F2942]">
                            {cond}
                          </span>
                        ))}
                      </div>
                      <button type="button" onClick={() => setShowFollowUp((v) => !v)} className="btn-primary py-1.5 px-3 text-xs">
                        <FilePlus2 className="w-3.5 h-3.5" />
                        {showFollowUp ? t('Close', 'বন্ধ') : t('Add Follow-Up', 'ফলো-আপ যুক্ত করুন')}
                      </button>
                    </div>

                    {followUpNote && (
                      <div className="clinical-notice py-2 text-xs font-medium flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0B5E6B]" />
                        <span>{followUpNote}</span>
                      </div>
                    )}

                    {showFollowUp && (
                      <form onSubmit={handleAddFollowUp} className="rounded-md bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input type="text" value={followUpDept} onChange={(e) => setFollowUpDept(e.target.value)} placeholder={t('Department', 'বিভাগ')} className="medical-input py-1.5 text-xs" />
                          <input type="text" value={followUpNext} onChange={(e) => setFollowUpNext(e.target.value)} placeholder={t('Next Follow-Up', 'পরবর্তী ফলো-আপ')} className="medical-input py-1.5 text-xs" />
                        </div>
                        <textarea rows={2} value={followUpSummary} onChange={(e) => setFollowUpSummary(e.target.value)} placeholder={t('Clinical summary & plan...', 'ক্লিনিক্যাল সারাংশ ও নির্দেশনা...')} className="medical-input py-1.5 text-xs" />
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setShowFollowUp(false)} className="btn-secondary py-1.5 px-3 text-xs">{t('Cancel', 'বাতিল')}</button>
                          <button type="submit" disabled={!followUpSummary.trim()} className="btn-primary py-1.5 px-3 text-xs">{t('Save Note', 'সংরক্ষণ করুন')}</button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-2">
                        <h4 className="font-semibold uppercase tracking-wide text-slate-500">
                          {t(`Active Medications (${patient.activeMedications.length})`, `চলমান ওষুধ (${patient.activeMedications.length}টি)`)}
                        </h4>
                        {patient.activeMedications.length === 0 ? (
                          <p className="text-slate-500">{t('None logged.', 'কোনো ওষুধ নেই।')}</p>
                        ) : (
                          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                            {patient.activeMedications.map((med, i) => (
                              <div key={`${med.name}-${i}`} className="p-2.5 space-y-0.5">
                                <div className="font-semibold text-[#0F2942]">{med.name}</div>
                                <div className="text-slate-700">{med.dosage}</div>
                                <div className="text-[11px] text-slate-500">{med.prescribedBy} · {med.startDate}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-semibold uppercase tracking-wide text-slate-500">
                          {t(`Recent Encounters (${patient.clinicalEncounters.length})`, `সাম্প্রতিক ভিজিট (${patient.clinicalEncounters.length}টি)`)}
                        </h4>
                        {patient.clinicalEncounters.length === 0 ? (
                          <p className="text-slate-500">{t('No prior encounters.', 'পূর্ববর্তী ভিজিট নেই।')}</p>
                        ) : (
                          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md max-h-64 overflow-y-auto">
                            {patient.clinicalEncounters.map((enc) => (
                              <div key={enc.id} className="p-2.5 space-y-0.5">
                                <div className="flex justify-between gap-2">
                                  <span className="font-semibold text-[#0F2942]">{enc.doctorName}</span>
                                  <span className="text-slate-500 tabular-nums">{enc.date}</span>
                                </div>
                                <div className="text-[11px] text-[#0B5E6B]">{enc.providerName} · {enc.department}</div>
                                <p className="text-slate-700">{t(enc.summaryEn, enc.summaryBn)}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}

              {doctorTab === 'labs' && (
                <DiagnosticRepeatGuard
                  key={`diag-${patient.id}`}
                  patient={patient}
                  actorName={`${activeDoctorGrant.granteeName} (${activeDoctorGrant.granteeCredential})`}
                />
              )}

              {doctorTab === 'referrals' && (
                <ReferralContinuityPanel
                  key={`ref-${patient.id}-${activeDoctorGrant.scope}`}
                  patient={patient}
                  canManageReferrals={true}
                  defaultFromProvider={activeDoctorGrant.facilityName}
                  consentScope={activeDoctorGrant.scope}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* ROLE 4: HEALTHCARE AGENT (STRICT NAVIGATION-ONLY CONSENT) */}
      {activeRole === 'healthcare_agent' && (
        <div className="space-y-4">
          {!activeAgentGrant ? (
            <div className="card-surface border-l-4 border-l-amber-600 p-5 space-y-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  <Lock className="w-3.5 h-3.5" />
                  {t('Agent Navigation Consent Required', 'এজেন্ট নেভিগেশন সম্মতি আবশ্যক')}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#0F2942]">
                  {t(`Shastho ID ${patient.id} has no active agent consent`, `স্বাস্থ্য আইডি ${patient.id}-এর সক্রিয় এজেন্ট সম্মতি নেই`)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t('Contact details, referral destination, and slip reprinting stay locked until Navigation-Only OTP approval.', 'নেভিগেশন-অনলি ওটিপি অনুমোদন ছাড়া যোগাযোগ, রেফারেল গন্তব্য ও স্লিপ প্রিন্ট লক থাকবে।')}
                </p>
              </div>

              {pendingAgentGrant ? (
                renderPendingBanner(pendingAgentGrant)
              ) : (
                <button type="button" onClick={handleAgentRequest} className="btn-primary py-2 text-xs">
                  <KeyRound className="w-3.5 h-3.5" />
                  {t('Request Navigation Consent', 'নেভিগেশন সম্মতি চান')}
                </button>
              )}

              <p className="clinical-notice-danger py-2 text-xs">
                {t('Clinical notes, lab values, diagnoses, and prescriptions remain permanently blocked for Healthcare Agents.', 'ক্লিনিক্যাল নোট, ল্যাব ফলাফল ও প্রেসক্রিপশন এজেন্টদের জন্য স্থায়ীভাবে ব্লক থাকে।')}
              </p>
            </div>
          ) : (
            <div className="card-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-bold text-[#0F2942]">{patient.fullName}</h3>
                    <span className="font-mono text-xs font-semibold text-[#0B5E6B] bg-[#EBF5F6] px-2 py-0.5 rounded">{patient.id}</span>
                    <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      {t('No Repeat Registration', 'পুনরায় নিবন্ধন লাগবে না')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {activeAgentGrant.granteeName} ({activeAgentGrant.granteeCredential}) · {t('Navigation Only', 'শুধু নেভিগেশন')}
                  </p>
                </div>
                <button type="button" onClick={() => onOpenSlip(patient)} className="btn-primary py-2 px-3.5 text-xs">
                  <Printer className="w-4 h-4" />
                  {t('Print / SMS Slip', 'প্রিন্ট / এসএমএস স্লিপ')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {[
                  {
                    label: t('Identity', 'পরিচয়'),
                    main: `${patient.age}y · ${patient.gender} · ${patient.bloodGroup}`,
                    sub: `${patient.upazilaOrArea}, ${patient.district}`,
                  },
                  {
                    label: t('Emergency Contact', 'জরুরি যোগাযোগ'),
                    main: patient.emergencyContact,
                    sub: patient.hasSmartphone ? t('Smartphone', 'স্মার্টফোন') : t('Feature phone / Card', 'সাধারণ ফোন / কার্ড'),
                  },
                  {
                    label: t('Care & Subsidy', 'সেবা ও ভর্তুকি'),
                    main: needInfo ? t(needInfo.labelEn, needInfo.labelBn) : patient.needCategory,
                    sub: incomeInfo ? t(incomeInfo.labelEn, incomeInfo.labelBn) : patient.incomeTier,
                  },
                  {
                    label: t('Active Referral', 'সক্রিয় রেফারেল'),
                    main: patient.referrals[0]?.toProvider ?? (patient.referralSummary || t('No active referral', 'সক্রিয় রেফারেল নেই')),
                    sub: patient.referrals[0] ? `${patient.referrals[0].department} (${patient.referrals[0].status})` : '',
                  },
                ].map((box) => (
                  <div key={box.label} className="rounded-md bg-slate-50 border border-slate-200 p-3">
                    <div className="text-slate-500 font-semibold">{box.label}</div>
                    <div className="font-semibold text-[#0F2942] mt-0.5">{box.main}</div>
                    {box.sub && <div className="text-slate-600">{box.sub}</div>}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => startTriageWithDraft({ sourceMode: 'agent', patientName: patient.fullName, age: patient.age, district: patient.district })}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <HeartPulse className="w-3.5 h-3.5 text-red-700" />
                  {t('Start Triage', 'ট্রায়াজ শুরু')}
                </button>
                <button type="button" onClick={() => setActivePage('guidance')} className="btn-secondary py-1.5 px-3 text-xs">
                  <Building2 className="w-3.5 h-3.5 text-[#0B5E6B]" />
                  {t('Hospital Guide', 'হাসপাতাল গাইড')}
                </button>
                <button type="button" onClick={() => setActivePage('pathway')} className="btn-secondary py-1.5 px-3 text-xs">
                  <Compass className="w-3.5 h-3.5 text-[#0B5E6B]" />
                  {t('Care Pathway', 'চিকিৎসা পথ')}
                </button>
                <button type="button" onClick={() => setActivePage('agent')} className="btn-secondary py-1.5 px-3 text-xs">
                  <UserCheck className="w-3.5 h-3.5 text-[#0B5E6B]" />
                  {t('Agent Portal', 'এজেন্ট পোর্টাল')}
                </button>
              </div>

              <p className="clinical-notice-danger py-2 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="font-semibold">{t('Facilitator-Only Boundary: ', 'শুধু সহায়তাকারী সীমা: ')}</strong>
                  {t('Clinical notes, lab values, diagnoses, and prescriptions remain permanently blocked for agents.', 'ক্লিনিক্যাল নোট, ল্যাব ফলাফল ও প্রেসক্রিপশন এজেন্টদের জন্য স্থায়ীভাবে ব্লক থাকে।')}
                </span>
                <button type="button" onClick={() => onChangeRole('authorized_doctor')} className="underline font-semibold text-red-800 hover:text-red-950">
                  {t('Doctor View →', 'চিকিৎসক ভিউ →')}
                </button>
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default AccessConsentSimulator;
