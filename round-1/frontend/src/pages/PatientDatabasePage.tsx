import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Database,
  Fingerprint,
  FlaskConical,
  KeyRound,
  Lock,
  Pill,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ReferralSlipModal } from '../components/core/HealthPassportCard';
import AccessConsentSimulator from '../components/patient-db/AccessConsentSimulator';
import DualRegistrationHub from '../components/patient-db/DualRegistrationHub';
import { useApp } from '../context/AppContext';
import { PatientRecord, RecordAccessRole } from '../types/healthcare';

const PatientDatabasePage: React.FC = () => {
  const {
    t,
    patients,
    consentGrants,
    accessAuditLog,
    selectedPatientId,
    setSelectedPatientId,
    setActivePage,
  } = useApp();

  const [activeRole, setActiveRole] = useState<RecordAccessRole>('authorized_doctor');
  const [slipModalPatient, setSlipModalPatient] = useState<PatientRecord | null>(null);

  const simulatorRef = useRef<HTMLDivElement | null>(null);
  const registrationRef = useRef<HTMLDivElement | null>(null);

  const activePatient: PatientRecord | undefined = useMemo(() => {
    if (selectedPatientId) {
      const found = patients.find((p) => p.id === selectedPatientId);
      if (found) return found;
    }
    return patients[0];
  }, [patients, selectedPatientId]);

  const kpis = useMemo(() => {
    const activeGrants = consentGrants.filter((g) => g.status === 'Active').length;
    const pendingGrants = consentGrants.filter((g) => g.status === 'Pending').length;
    const deniedAttempts = accessAuditLog.filter(
      (a) => a.outcome === 'Denied — Consent Required'
    ).length;

    let validTestCount = 0;
    let protectedSavingsBdt = 0;
    patients.forEach((pt) => {
      pt.diagnosticHistory.forEach((d) => {
        if (d.daysAgo <= d.validityWindowDays) {
          validTestCount += 1;
          protectedSavingsBdt += d.estimatedCostBdt;
        }
      });
    });

    return {
      totalPatients: patients.length,
      activeGrants,
      pendingGrants,
      deniedAttempts,
      validTestCount,
      protectedSavingsBdt,
    };
  }, [patients, consentGrants, accessAuditLog]);

  const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
  };

  const handleInspectNewPatient = (pt: PatientRecord) => {
    setSelectedPatientId(pt.id);
    setActiveRole('authorized_doctor');
    scrollToRef(simulatorRef);
  };

  const handleQuickScenario = (patientId: string, role: RecordAccessRole) => {
    const exists = patients.some((p) => p.id === patientId);
    setSelectedPatientId(exists ? patientId : (patients[0]?.id ?? null));
    setActiveRole(role);
    scrollToRef(simulatorRef);
  };

  const handleScreenMedicinesForSelected = () => {
    if (activePatient) {
      setSelectedPatientId(activePatient.id);
    }
    setActivePage('medicines');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* HERO & PRIVACY ARCHITECTURE BANNER */}
      <header className="no-print space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
                <Database className="w-3.5 h-3.5" />
                {t(
                  'Feature 4 • Centralized Patient Database & Unique Shastho ID',
                  'ফিচার ৪ • কেন্দ্রীয় রোগী ডেটাবেস ও ইউনিক স্বাস্থ্য আইডি'
                )}
              </span>
              <span className="badge-simulated">
                {t(
                  'Round 1 Simulated Data • Client-Side State • Zero Backend / Zero AI',
                  'রাউন্ড ১ সিমুলেটেড ডেটা • ক্লায়েন্ট-সাইড স্টেট • ব্যাকএন্ড/এআইবিহীন'
                )}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t(
                'One Random Shastho ID. Zero Repeat Registration. Strictly Consent-Gated.',
                'একটি র‍্যান্ডম স্বাস্থ্য আইডি। পুনরায় নিবন্ধন নয়। শতভাগ সম্মতি-নিয়ন্ত্রিত।'
              )}
            </h1>

            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              {t(
                'Every patient receives a randomly generated, National ID (NID)-independent Shastho ID (SHS-XXXX-XXXX) through Self-Registration or a Community Healthcare Agent. Participating providers eliminate repeated intake forms, prevent duplicate diagnostic tests, and track referrals seamlessly — while knowing a Shastho ID alone NEVER grants access to medical records.',
                'প্রতিটি রোগী স্ব-নিবন্ধন বা কমিউনিটি এজেন্টের মাধ্যমে জাতীয় পরিচয়পত্র (এনআইডি)-স্বাধীন একটি র‍্যান্ডম স্বাস্থ্য আইডি (SHS-XXXX-XXXX) পান। এর ফলে পুনরায় নিবন্ধন ও অপ্রয়োজনীয় টেস্ট রোধ হয় এবং রেফারেল ট্র্যাক করা যায় — তবে শুধুমাত্র স্বাস্থ্য আইডি জানলেই কখনোই চিকিৎসা তথ্য দেখা যাবে না।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToRef(registrationRef)}
              className="btn-secondary text-xs sm:text-sm border-teal-300 text-teal-900 hover:bg-teal-50"
            >
              <UserPlus className="w-4 h-4 text-teal-700" />
              {t('Register New Shastho ID', 'নতুন স্বাস্থ্য আইডি তৈরি করুন')}
            </button>
            <button
              type="button"
              onClick={() => scrollToRef(simulatorRef)}
              className="btn-primary text-xs sm:text-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              {t('Open Consent Simulator', 'সম্মতি সিমুলেটর খুলুন')}
            </button>
          </div>
        </div>

        {/* Privacy, Consent & Non-Diagnostic Guardrail Banner */}
        <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 sm:p-5 border border-slate-700 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                <Fingerprint className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-white">
                  {t('Random & NID-Independent ID', 'র‍্যান্ডম ও এনআইডি-স্বাধীন আইডি')}
                </div>
                <p className="text-slate-300 mt-0.5 leading-relaxed">
                  {t(
                    'SHS-XXXX-XXXX never embeds or derives National ID (NID), birth date, or phone number.',
                    'SHS-XXXX-XXXX আইডিতে কখনোই এনআইডি, জন্মতারিখ বা ফোন নম্বর যুক্ত থাকে না।'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-400/30 text-red-300 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-white">
                  {t('ID Alone NEVER Grants Record Access', 'শুধু আইডি কখনোই তথ্য খোলে না')}
                </div>
                <p className="text-slate-300 mt-0.5 leading-relaxed">
                  {t(
                    'Clinical notes & labs stay locked until explicit patient consent (OTP) + authorized role.',
                    'রোগীর সুস্পষ্ট ওটিপি সম্মতি ও যাচাইকৃত ভূমিকা ছাড়া ক্লিনিক্যাল তথ্য সম্পূর্ণ লক থাকে।'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-white">
                  {t('Non-Diagnostic Continuity Prototype', 'রোগ নির্ণয়-মুক্ত ধারাবাহিকতা প্রোটোটাইপ')}
                </div>
                <p className="text-slate-300 mt-0.5 leading-relaxed">
                  {t(
                    'All patients, OTPs & lab records are clearly simulated client-side data for Round 1.',
                    'রাউন্ড ১ প্রদর্শনের জন্য সকল রোগী, ওটিপি ও ল্যাব ডেটা সম্পূর্ণ সিমুলেটেড।'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* LIVE 4-KPI REGISTRY & SECURITY SUMMARY STRIP */}
      <section className="no-print grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="card-surface p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Fingerprint className="w-3.5 h-3.5 text-teal-700" />
            {t('Active Shastho IDs', 'নিবন্ধিত স্বাস্থ্য আইডি')}
          </div>
          <div className="text-2xl font-black text-slate-900">{kpis.totalPatients}</div>
          <div className="text-[11px] text-teal-700 font-semibold">
            {t('100% Random & NID-Independent', '১০০% র‍্যান্ডম ও এনআইডি-স্বাধীন')}
          </div>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
            {t('Active Consent Grants', 'সক্রিয় সম্মতি অনুমোদন')}
          </div>
          <div className="text-2xl font-black text-emerald-800">{kpis.activeGrants}</div>
          <div className="text-[11px] text-amber-700 font-semibold">
            {t(`${kpis.pendingGrants} pending OTP request(s)`, `${kpis.pendingGrants}টি ওটিপি অপেক্ষমাণ`)}
          </div>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldOff className="w-3.5 h-3.5 text-red-600" />
            {t('Blocked Unauth Lookups', 'ব্লককৃত অননুমোদিত চেষ্টা')}
          </div>
          <div className="text-2xl font-black text-red-700">{kpis.deniedAttempts}</div>
          <div className="text-[11px] text-slate-500 font-semibold">
            {t(`${accessAuditLog.length} total audit entries`, `মোট ${accessAuditLog.length}টি অডিট লগ`)}
          </div>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
            {t('Duplicate-Test Protection', 'ডুপ্লিকেট টেস্ট সাশ্রয় সুরক্ষা')}
          </div>
          <div className="text-2xl font-black text-amber-800 font-mono">
            ৳{kpis.protectedSavingsBdt.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-600 font-semibold">
            {t(
              `Across ${kpis.validTestCount} recent valid lab report(s)`,
              `${kpis.validTestCount}টি সাম্প্রতিক বৈধ রিপোর্টে`
            )}
          </div>
        </div>
      </section>

      {/* ONE-CLICK JUDGE DEMO SCENARIOS */}
      <section className="no-print card-surface p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700">
              {t(
                'Quick Interactive Demo Flows (One-Click Test)',
                'দ্রুত ইন্টারেক্টিভ ডেমো দৃশ্যপট (এক ক্লিকে পরীক্ষা)'
              )}
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            {t(
              'Jump straight to any privacy boundary, OTP approval, duplicate-test guard, or returning-patient agent flow.',
              'যেকোনো নিরাপত্তা সীমা, ওটিপি অনুমোদন, ডুপ্লিকেট টেস্ট প্রতিরোধ বা এজেন্ট ফ্লো সরাসরি পরীক্ষা করুন।'
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickScenario('SHS-K7M4-P9X2', 'unauthenticated_id_only')}
            className="rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100/80 p-3 text-left transition space-y-1"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-red-800">
              <ShieldOff className="w-3.5 h-3.5 shrink-0" />
              {t('1. Test ID-Only Access Denied', '১. শুধু আইডি ব্লক পরীক্ষা')}
            </div>
            <p className="text-[11px] text-red-900/85 leading-snug">
              {t(
                'Enter valid ID SHS-K7M4-P9X2 without consent → zero records shown + log denial.',
                'সম্মতি ছাড়া SHS-K7M4-P9X2 দেখার চেষ্টা → শূন্য তথ্য প্রদর্শিত + লগ।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleQuickScenario('SHS-R3V8-N6Q5', 'authorized_doctor')}
            className="rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 p-3 text-left transition space-y-1"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              {t('2. Locked Doctor → OTP Unlock', '২. লকড ডাক্তার → ওটিপি আনলক')}
            </div>
            <p className="text-[11px] text-amber-950/85 leading-snug">
              {t(
                'Md. Solaiman (Cumilla) has a Pending Doctor OTP — approve in Patient Portal to unlock.',
                'মোঃ সোলাইমান (কুমিল্লা)-এর ডাক্তার ওটিপি অপেক্ষমাণ — অনুমোদন করে আনলক দেখুন।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleQuickScenario('SHS-W9C2-H5T8', 'authorized_doctor')}
            className="rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/80 p-3 text-left transition space-y-1"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-teal-900">
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              {t('3. Duplicate ECG / Lab Guard', '৩. ডুপ্লিকেট ইসিজি / ল্যাব প্রতিরোধ')}
            </div>
            <p className="text-[11px] text-teal-950/85 leading-snug">
              {t(
                'Anowara Khatun (Dhaka) has 4 valid labs — test ECG/Lipid check & continuity timeline.',
                'আনোয়ারা খাতুন (ঢাকা)-এর ৪টি বৈধ রিপোর্ট — ইসিজি/লিপিড যাচাই ও সাশ্রয় দেখুন।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleQuickScenario('SHS-K7M4-P9X2', 'healthcare_agent')}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 p-3 text-left transition space-y-1"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              {t('4. Returning Patient Agent Desk', '৪. পুনরায় আসা রোগী (এজেন্ট)')}
            </div>
            <p className="text-[11px] text-emerald-950/85 leading-snug">
              {t(
                'Assist Rahima Begum without re-registering — clinical notes stay strictly hidden.',
                'পুনরায় নিবন্ধন ছাড়াই রহিমা বেগমকে সহায়তা — গোপন ক্লিনিক্যাল নোট লুকানো।'
              )}
            </p>
          </button>
        </div>
      </section>

      {/* CROSS-VIEW HANDOFF TO FEATURE 5 MEDICATION SAFETY SCREENING */}
      {activePatient && (
        <section className="no-print rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-teal-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800">
                  {t('Feature 5 Cross-Module Handoff', 'ফিচার ৫ ক্রস-মডিউল সংযোগ')}
                </span>
                <span className="inline-flex items-center rounded-full bg-white border border-sky-200 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700">
                  {activePatient.id}
                </span>
                {activePatient.isPregnant && (
                  <span className="inline-flex items-center rounded-full bg-rose-100 border border-rose-200 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                    {t(
                      `Pregnant${activePatient.pregnancyWeeks ? ` (${activePatient.pregnancyWeeks}w)` : ''}`,
                      `গর্ভবতী${activePatient.pregnancyWeeks ? ` (${activePatient.pregnancyWeeks} সপ্তাহ)` : ''}`
                    )}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-700">
                {t(
                  `Jump directly into 9-Point Medication Safety Screening & Nearest Medicine Shop with ${activePatient.fullName} (Age ${activePatient.age}, Allergies: ${activePatient.knownAllergies || 'None reported'}) pre-loaded.`,
                  `${activePatient.fullName} (বয়স ${activePatient.age}, অ্যালার্জি: ${activePatient.knownAllergies || 'জানা নেই'})-এর প্রোফাইলসহ সরাসরি ৯-ধাপের নিরাপদ ওষুধ যাচাই ও নিকটস্থ ফার্মেসি ফাইন্ডারে যান।`
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleScreenMedicinesForSelected}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition"
          >
            <Pill className="w-4 h-4" />
            {t('Screen Medicines for Selected Patient', 'নির্বাচিত রোগীর ওষুধ যাচাই করুন')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* CORE SIMULATOR: ACCESS CONTROL, CONSENT, DUPLICATE GUARD & REFERRAL CONTINUITY */}
      {activePatient && (
        <div ref={simulatorRef} className="scroll-mt-24">
          <AccessConsentSimulator
            patient={activePatient}
            activeRole={activeRole}
            onChangeRole={setActiveRole}
            onSelectPatient={handleSelectPatient}
            onOpenSlip={(pt) => setSlipModalPatient(pt)}
          />
        </div>
      )}

      {/* DUAL REGISTRATION HUB (PATIENT SELF-REGISTRATION OR AGENT-ASSISTED) */}
      <div ref={registrationRef} className="no-print scroll-mt-24">
        <DualRegistrationHub
          onPatientCreated={(pt) => setSelectedPatientId(pt.id)}
          onInspectPatient={handleInspectNewPatient}
          onOpenSlip={(pt) => setSlipModalPatient(pt)}
        />
      </div>

      {/* REUSABLE PRINTABLE THERMAL SLIP & 2G SMS MODAL */}
      <ReferralSlipModal
        patient={slipModalPatient}
        onClose={() => setSlipModalPatient(null)}
      />
    </div>
  );
};

export default PatientDatabasePage;
