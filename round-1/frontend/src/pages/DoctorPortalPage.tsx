import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, BadgeCheck, CalendarClock, CheckCircle2, FilePlus2, FlaskConical,
  GitBranch, KeyRound, Lock, Pill, Search, Stethoscope, User, Video,
} from 'lucide-react';
import DiagnosticRepeatGuard from '../components/patient-db/DiagnosticRepeatGuard';
import ReferralContinuityPanel from '../components/patient-db/ReferralContinuityPanel';
import { useApp } from '../context/AppContext';
import { DOCTORS, hasActiveConsent } from '../data/mockData';
import { ConsentScope, DoctorAppointmentStatus, PatientRecord } from '../types/healthcare';

const STATUS_STYLES: Record<DoctorAppointmentStatus, string> = {
  Scheduled: 'bg-slate-100 border-slate-200 text-slate-700',
  'In Consultation': 'bg-[#EBF5F6] border-[#0B5E6B]/30 text-[#0B5E6B]',
  Completed: 'bg-emerald-50 border-emerald-200 text-emerald-800',
};

const STATUS_LABEL_BN: Record<DoctorAppointmentStatus, string> = {
  Scheduled: 'নির্ধারিত',
  'In Consultation': 'পরামর্শ চলছে',
  Completed: 'সম্পন্ন',
};

const SCOPE_LABELS: Record<ConsentScope, { en: string; bn: string }> = {
  full_clinical: { en: 'Full Clinical Access', bn: 'সম্পূর্ণ ক্লিনিক্যাল অ্যাক্সেস' },
  diagnostics_and_referrals: { en: 'Diagnostics & Referrals Only', bn: 'শুধু ডায়াগনস্টিক ও রেফারেল' },
  agent_navigation_only: { en: 'Agent Navigation Only', bn: 'শুধু এজেন্ট নেভিগেশন' },
};

const DoctorPortalPage: React.FC = () => {
  const {
    t, currentUser, openLoginForRole, setActivePage, patients, selectedPatientId,
    setSelectedPatientId, doctorAppointments, updateAppointmentStatus, consentGrants,
    requestPatientConsent, approveConsentGrant, addClinicalFollowUp,
  } = useApp();

  const [deskTab, setDeskTab] = useState<'queue' | 'records'>('queue');
  const [recordSubTab, setRecordSubTab] = useState<'summary' | 'labs' | 'referrals'>('summary');
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [requestScope, setRequestScope] = useState<'full_clinical' | 'diagnostics_and_referrals'>('full_clinical');
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDept, setFollowUpDept] = useState('');
  const [followUpSummary, setFollowUpSummary] = useState('');
  const [followUpNext, setFollowUpNext] = useState('In 14 days');
  const [followUpSavedMsg, setFollowUpSavedMsg] = useState<string | null>(null);

  const isDoctor = currentUser?.role === 'doctor';
  const linkedDoctor = useMemo(() => DOCTORS.find((d) => d.id === currentUser?.linkedDoctorId), [currentUser?.linkedDoctorId]);
  const doctorFacility = linkedDoctor?.hospitalAffiliation ?? currentUser?.subtitleEn ?? 'ShasthoSetu Participating Clinic';

  const myAppointments = useMemo(
    () => (currentUser?.linkedDoctorId ? doctorAppointments.filter((a) => a.doctorId === currentUser.linkedDoctorId) : []),
    [doctorAppointments, currentUser?.linkedDoctorId]
  );

  const activePatient: PatientRecord | undefined = useMemo(() => {
    if (selectedPatientId) {
      const match = patients.find((p) => p.id === selectedPatientId);
      if (match) return match;
    }
    const firstQueued = myAppointments[0] && patients.find((p) => p.id === myAppointments[0].patientId);
    return firstQueued ?? patients[0];
  }, [patients, selectedPatientId, myAppointments]);

  useEffect(() => {
    if (!activePatient) return;
    setLookupInput(activePatient.id);
    setLookupError(null);
    setShowFollowUp(false);
    setFollowUpSavedMsg(null);
  }, [activePatient?.id]);

  useEffect(() => {
    setFollowUpDept(linkedDoctor?.specialty ?? 'Clinical Follow-Up');
  }, [linkedDoctor?.specialty]);

  const activeDoctorGrant = useMemo(
    () => (activePatient ? hasActiveConsent(consentGrants, activePatient.id, 'doctor') : undefined),
    [consentGrants, activePatient]
  );

  const pendingDoctorGrant = useMemo(
    () => activePatient ? consentGrants.find((g) => g.patientId === activePatient.id && g.granteeRole === 'doctor' && g.status === 'Pending') : undefined,
    [consentGrants, activePatient]
  );

  if (!isDoctor || !currentUser) {
    return (
      <div className="card-surface border-l-4 border-l-[#0B5E6B] p-6 max-w-xl mx-auto my-8 space-y-3">
        <h1 className="font-serif text-xl font-bold text-[#0F2942]">{t('Doctor Sign-In Required', 'চিকিৎসক সাইন-ইন প্রয়োজন')}</h1>
        <p className="text-sm text-slate-600">
          {t('Sign in with a verified BMDC demo doctor account to view your clinic queue and consented patient records.', 'আপনার ক্লিনিক সিরিয়াল এবং সম্মতিপ্রাপ্ত রোগীর রেকর্ড দেখতে যাচাইকৃত বিএমডিসি ডেমো অ্যাকাউন্টে সাইন ইন করুন।')}
        </p>
        <button type="button" onClick={() => openLoginForRole('doctor')} className="btn-primary text-xs">
          <Stethoscope className="w-4 h-4" />
          {t('Sign In as Doctor', 'চিকিৎসক হিসেবে সাইন ইন')}
        </button>
      </div>
    );
  }

  const handleAdvanceAppointment = (id: string, status: DoctorAppointmentStatus) => {
    if (status === 'Scheduled') updateAppointmentStatus(id, 'In Consultation');
    else if (status === 'In Consultation') updateAppointmentStatus(id, 'Completed');
  };

  const handleOpenPatientRecord = (patientId: string) => {
    setSelectedPatientId(patientId);
    setDeskTab('records');
    setRecordSubTab('summary');
  };

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim().toLowerCase();
    if (!q) return;
    const matched = patients.find((p) => p.id.toLowerCase() === q || p.fullName.toLowerCase().includes(q));
    if (matched) {
      setSelectedPatientId(matched.id);
      setLookupError(null);
    } else {
      setLookupError(t(`No Shastho ID matched "${lookupInput.trim()}".`, `"${lookupInput.trim()}"-এর সাথে কোনো স্বাস্থ্য আইডি মেলেনি।`));
    }
  };

  const handleRequestConsent = () => {
    if (!activePatient) return;
    requestPatientConsent({
      patientId: activePatient.id,
      granteeName: currentUser.displayName,
      granteeRole: 'doctor',
      granteeCredential: currentUser.credentialCode,
      facilityName: doctorFacility,
      scope: requestScope,
      expiresAt: 'Valid 72 hours once approved',
      autoApprove: false,
    });
  };

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !followUpSummary.trim() || activeDoctorGrant?.scope !== 'full_clinical') return;
    const saved = addClinicalFollowUp(activePatient.id, {
      providerName: doctorFacility,
      doctorName: currentUser.displayName,
      bmdcNumber: currentUser.credentialCode,
      department: followUpDept.trim() || linkedDoctor?.specialty || 'Clinical Follow-Up',
      summaryEn: followUpSummary.trim(),
      summaryBn: followUpSummary.trim(),
      followUpDate: followUpNext.trim() || undefined,
    });
    if (saved) {
      setFollowUpSummary('');
      setShowFollowUp(false);
      setFollowUpSavedMsg(t('Follow-up note saved & added to audit log.', 'ফলো-আপ নোট সংরক্ষিত ও অডিট লগে যুক্ত হয়েছে।'));
    }
  };

  const hasAllergy = !!activePatient && activePatient.knownAllergies.trim().length > 0 && !activePatient.knownAllergies.toLowerCase().includes('none');

  return (
    <div className="space-y-4 pb-8">
      {/* Compact 1-Row Clinical Header */}
      <header className="medical-page-header py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942] tracking-tight">
                {t(currentUser.displayName, currentUser.displayNameBn)}
              </h1>
              <span className="inline-flex items-center gap-1 rounded bg-[#EBF5F6] border border-[#0B5E6B]/25 px-2 py-0.5 font-mono text-xs font-semibold text-[#0B5E6B]">
                <BadgeCheck className="w-3.5 h-3.5" />
                {currentUser.credentialCode}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t(currentUser.subtitleEn, currentUser.subtitleBn)}</p>
          </div>
          <button type="button" onClick={() => setActivePage('medicines')} className="btn-secondary py-2 px-3 text-xs min-h-[38px] self-start sm:self-center shrink-0">
            <Pill className="w-3.5 h-3.5 text-[#0B5E6B]" />
            {t('Safety Reference', 'ওষুধ নিরাপত্তা রেফারেন্স')}
          </button>
        </div>
      </header>

      {/* Clean 2-Tab Doctor Desk */}
      <div className="flex items-center gap-1 border-b border-slate-200" role="tablist">
        <button type="button" role="tab" aria-selected={deskTab === 'queue'} onClick={() => setDeskTab('queue')} className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${deskTab === 'queue' ? 'border-[#0B5E6B] text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'}`}>
          <CalendarClock className="w-4 h-4" />
          {t("Today's Queue", 'আজকের রোগীর সিরিয়াল')}
          <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs tabular-nums text-slate-700">{myAppointments.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={deskTab === 'records'} onClick={() => setDeskTab('records')} className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${deskTab === 'records' ? 'border-[#0B5E6B] text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'}`}>
          <Stethoscope className="w-4 h-4" />
          {t('Consented Patient Records', 'সম্মতিপ্রাপ্ত রোগীর রেকর্ড')}
        </button>
      </div>

      {/* TAB 1: TODAY'S QUEUE */}
      {deskTab === 'queue' && (
        <section className="card-surface divide-y divide-slate-200">
          {myAppointments.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              {t('No appointments scheduled for your clinic queue today.', 'আজ আপনার ক্লিনিকে কোনো অ্যাপয়েন্টমেন্ট নির্ধারিত নেই।')}
            </div>
          ) : (
            myAppointments.map((appt) => {
              const nextLabel = appt.status === 'Scheduled' ? t('Start Consultation', 'পরামর্শ শুরু') : appt.status === 'In Consultation' ? t('Mark Completed', 'সম্পন্ন করুন') : null;
              return (
                <div key={appt.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#0B5E6B] tabular-nums">{appt.timeSlot}</span>
                      <span className="font-semibold text-sm text-[#0F2942]">{appt.patientName}</span>
                      <span className="font-mono text-xs text-slate-600">{appt.patientId}</span>
                      <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[appt.status]}`}>
                        {t(appt.status, STATUS_LABEL_BN[appt.status])}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 font-medium text-[#0F2942]">
                        {appt.visitType === 'Telemedicine' ? <Video className="w-3.5 h-3.5 text-[#0B5E6B]" /> : <User className="w-3.5 h-3.5 text-[#0B5E6B]" />}
                        {appt.visitType === 'Telemedicine' ? t('Telemedicine', 'টেলিমেডিসিন') : t('In-Person', 'সরাসরি সাক্ষাৎ')}
                      </span>
                      <span>·</span>
                      <span>{t(appt.reasonEn, appt.reasonBn)}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {nextLabel ? (
                      <button type="button" onClick={() => handleAdvanceAppointment(appt.id, appt.status)} className="btn-secondary py-1.5 px-3 text-xs">
                        {nextLabel}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 px-2">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('Done', 'সম্পন্ন')}
                      </span>
                    )}
                    <button type="button" onClick={() => handleOpenPatientRecord(appt.patientId)} className="btn-primary py-1.5 px-3 text-xs">
                      {t('Open Record', 'রেকর্ড খুলুন')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: CONSENTED PATIENT RECORDS */}
      {deskTab === 'records' && activePatient && (
        <div className="space-y-4">
          <div className="card-surface p-4 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center gap-2.5">
              <form onSubmit={handleLookup} className="flex items-center gap-2 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" value={lookupInput} onChange={(e) => setLookupInput(e.target.value)} placeholder="SHS-XXXX-XXXX" aria-label={t('Lookup Shastho ID', 'স্বাস্থ্য আইডি খুঁজুন')} className="medical-input w-44 sm:w-48 pl-9 py-2 font-mono text-xs font-semibold tabular-nums" />
                </div>
                <button type="submit" className="btn-primary py-2 px-3 text-xs min-h-[38px]">{t('Find', 'খুঁজুন')}</button>
              </form>
              <select value={activePatient.id} onChange={(e) => setSelectedPatientId(e.target.value)} aria-label={t('Select Patient by Shastho ID', 'রোগী নির্বাচন করুন')} className="medical-input py-2 text-xs sm:text-sm flex-1">
                {patients.map((pt) => (
                  <option key={pt.id} value={pt.id}>{pt.id} — {pt.fullName} ({pt.district}, {pt.age}y)</option>
                ))}
              </select>
            </div>
            {lookupError && (
              <div className="clinical-notice-danger py-2 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}
          </div>

          {!activeDoctorGrant ? (
            <section className="card-surface border-l-4 border-l-red-700 p-5 space-y-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700">
                  <Lock className="w-3.5 h-3.5" />
                  {t('Locked — Active Patient Consent Required', 'লকড — রোগীর সক্রিয় সম্মতি আবশ্যক')}
                </span>
                <h2 className="font-serif text-lg font-bold text-[#0F2942]">
                  {t('Knowing a Shastho ID alone never grants access to medical records', 'শুধু স্বাস্থ্য আইডি জানলেই কখনোই চিকিৎসা তথ্যে প্রবেশাধিকার পাওয়া যায় না')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t(`Patient ${activePatient.fullName} (${activePatient.id}) has not granted active doctor access yet. Request time-bound OTP consent below.`, `রোগী ${activePatient.fullName} (${activePatient.id}) এখনো সক্রিয় চিকিৎসক সম্মতি দেননি। নিচে সময়-সীমাবদ্ধ ওটিপি সম্মতির অনুরোধ পাঠান।`)}
                </p>
              </div>
              {pendingDoctorGrant ? (
                <div className="rounded-md bg-[#EBF5F6]/70 border border-[#0B5E6B]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#0F2942]">{t('Pending Request:', 'অপেক্ষমাণ অনুরোধ:')} {pendingDoctorGrant.granteeName} ({pendingDoctorGrant.granteeCredential})</div>
                    <div className="text-slate-600">
                      {t(SCOPE_LABELS[pendingDoctorGrant.scope].en, SCOPE_LABELS[pendingDoctorGrant.scope].bn)} ·{' '}
                      <span className="font-mono font-bold text-[#0B5E6B] tabular-nums">{t('Simulated OTP:', 'সিমুলেটেড ওটিপি:')} {pendingDoctorGrant.consentTokenCode}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => approveConsentGrant(pendingDoctorGrant.id)} className="btn-primary py-2 px-3.5 text-xs shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('Demo: Simulate Patient OTP Approval', 'ডেমো: রোগীর ওটিপি অনুমোদন সিমুলেট')}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                  <select value={requestScope} onChange={(e) => setRequestScope(e.target.value as 'full_clinical' | 'diagnostics_and_referrals')} aria-label={t('Consent Scope', 'সম্মতির পরিসর')} className="medical-input py-2 text-xs sm:w-64">
                    <option value="full_clinical">{t('Full Clinical History', 'সম্পূর্ণ ক্লিনিক্যাল ইতিহাস')}</option>
                    <option value="diagnostics_and_referrals">{t('Diagnostics & Referrals Only', 'শুধু ডায়াগনস্টিক ও রেফারেল')}</option>
                  </select>
                  <button type="button" onClick={handleRequestConsent} className="btn-primary py-2 px-4 text-xs">
                    <KeyRound className="w-3.5 h-3.5" />
                    {t('Request Patient Consent (Simulated OTP)', 'রোগীর সম্মতি অনুরোধ (সিমুলেটেড ওটিপি)')}
                  </button>
                </div>
              )}
            </section>
          ) : (
            <div className="space-y-4">
              <div className="card-surface border-l-4 border-l-[#0B5E6B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-base font-bold text-[#0F2942]">{activePatient.fullName}</span>
                    <span className="font-mono text-[#0B5E6B] font-semibold">{activePatient.id}</span>
                    <span className="rounded bg-[#EBF5F6] border border-[#0B5E6B]/25 px-2 py-0.5 font-semibold text-[#0B5E6B]">
                      {t(SCOPE_LABELS[activeDoctorGrant.scope].en, SCOPE_LABELS[activeDoctorGrant.scope].bn)}
                    </span>
                  </div>
                  <div className="text-slate-600 tabular-nums">{activePatient.age} {t('yrs', 'বছর')} · {activePatient.gender} · {activePatient.bloodGroup} · {activePatient.district} · {activeDoctorGrant.expiresAt}</div>
                </div>
                <div className="inline-flex flex-wrap rounded-md bg-slate-100 p-0.5 border border-slate-200 gap-0.5 self-start sm:self-center">
                  {([
                    { id: 'summary', label: t('Clinical Summary', 'ক্লিনিক্যাল সারাংশ'), icon: Stethoscope },
                    { id: 'labs', label: t('Repeat Lab Guard', 'ডুপ্লিকেট ল্যাব'), icon: FlaskConical },
                    { id: 'referrals', label: t('Referrals', 'রেফারেল'), icon: GitBranch },
                  ] as const).map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" onClick={() => setRecordSubTab(id)} className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${recordSubTab === id ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {recordSubTab === 'summary' && (
                activeDoctorGrant.scope === 'diagnostics_and_referrals' ? (
                  <div className="card-surface border-l-4 border-l-amber-600 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
                      <Lock className="w-4 h-4 text-amber-700" />
                      {t('Clinical Notes Restricted — "Diagnostics & Referrals Only" Consent Active', 'ক্লিনিক্যাল নোট সীমাবদ্ধ — "শুধু ডায়াগনস্টিক ও রেফারেল" সম্মতি সক্রিয়')}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {t('Allergies, chronic conditions, active medications, past encounters, and follow-up notes require Full Clinical Access. Repeat Lab Guard and Referrals remain unlocked.', 'অ্যালার্জি, দীর্ঘমেয়াদি রোগ, ওষুধ, পূর্বের ভিজিট এবং ফলো-আপ নোটের জন্য সম্পূর্ণ ক্লিনিক্যাল সম্মতি প্রয়োজন। ডুপ্লিকেট ল্যাব ও রেফারেল খোলা আছে।')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setRecordSubTab('labs')} className="btn-primary py-1.5 px-3 text-xs">{t('Open Repeat Lab Guard', 'ডুপ্লিকেট ল্যাব খুলুন')}</button>
                      <button type="button" onClick={() => setRecordSubTab('referrals')} className="btn-secondary py-1.5 px-3 text-xs">{t('Open Referrals', 'রেফারেল খুলুন')}</button>
                    </div>
                  </div>
                ) : (
                  <div className="card-surface p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`rounded border px-2 py-0.5 font-semibold ${hasAllergy ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                          {t('Allergies:', 'অ্যালার্জি:')} {activePatient.knownAllergies}
                        </span>
                        {activePatient.chronicConditions.length > 0 && (
                          <span className="text-slate-600 font-medium">{t('Conditions:', 'দীর্ঘমেয়াদি রোগ:')} {activePatient.chronicConditions.join(', ')}</span>
                        )}
                      </div>
                      <button type="button" onClick={() => setShowFollowUp((v) => !v)} className="btn-primary py-1.5 px-3 text-xs">
                        <FilePlus2 className="w-3.5 h-3.5" />
                        {showFollowUp ? t('Close Form', 'বন্ধ করুন') : t('Add Follow-Up Note', 'ফলো-আপ নোট যুক্ত করুন')}
                      </button>
                    </div>

                    {followUpSavedMsg && (
                      <div className="clinical-notice py-2 text-xs font-medium flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0B5E6B]" />
                        <span>{followUpSavedMsg}</span>
                      </div>
                    )}

                    {showFollowUp && (
                      <form onSubmit={handleAddFollowUp} className="rounded-md bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input type="text" value={followUpDept} onChange={(e) => setFollowUpDept(e.target.value)} placeholder={t('Department', 'বিভাগ')} className="medical-input py-1.5 text-xs" />
                          <input type="text" value={followUpNext} onChange={(e) => setFollowUpNext(e.target.value)} placeholder={t('Next Follow-Up', 'পরবর্তী ফলো-আপ')} className="medical-input py-1.5 text-xs" />
                        </div>
                        <textarea rows={2} value={followUpSummary} onChange={(e) => setFollowUpSummary(e.target.value)} placeholder={t('Clinical findings, advice & plan...', 'ক্লিনিক্যাল পর্যবেক্ষণ, পরামর্শ ও পরিকল্পনা...')} className="medical-input py-1.5 text-xs" />
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setShowFollowUp(false)} className="btn-secondary py-1.5 px-3 text-xs">{t('Cancel', 'বাতিল')}</button>
                          <button type="submit" disabled={!followUpSummary.trim()} className="btn-primary py-1.5 px-3 text-xs">{t('Save Note', 'নোট সংরক্ষণ')}</button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-2">
                        <h3 className="font-semibold uppercase tracking-wide text-slate-500">
                          {t(`Active Medications (${activePatient.activeMedications.length})`, `চলমান ওষুধ (${activePatient.activeMedications.length}টি)`)}
                        </h3>
                        {activePatient.activeMedications.length === 0 ? (
                          <p className="text-slate-500">{t('No active medications recorded.', 'কোনো চলমান ওষুধ নেই।')}</p>
                        ) : (
                          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                            {activePatient.activeMedications.map((med, i) => (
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
                        <h3 className="font-semibold uppercase tracking-wide text-slate-500">
                          {t(`Past Clinical Encounters (${activePatient.clinicalEncounters.length})`, `পূর্বের ভিজিট (${activePatient.clinicalEncounters.length}টি)`)}
                        </h3>
                        {activePatient.clinicalEncounters.length === 0 ? (
                          <p className="text-slate-500">{t('No prior clinical encounters.', 'পূর্ববর্তী কোনো ভিজিট নেই।')}</p>
                        ) : (
                          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md max-h-64 overflow-y-auto">
                            {activePatient.clinicalEncounters.map((enc) => (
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

              {recordSubTab === 'labs' && (
                <DiagnosticRepeatGuard key={`doc-diag-${activePatient.id}`} patient={activePatient} actorName={`${currentUser.displayName} (${currentUser.credentialCode})`} />
              )}

              {recordSubTab === 'referrals' && (
                <ReferralContinuityPanel key={`doc-ref-${activePatient.id}-${activeDoctorGrant.scope}`} patient={activePatient} canManageReferrals={true} defaultFromProvider={doctorFacility} consentScope={activeDoctorGrant.scope} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorPortalPage;
