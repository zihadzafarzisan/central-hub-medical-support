import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Database,
  FileText,
  Fingerprint,
  HeartPulse,
  Lock,
  Mic,
  Printer,
  QrCode,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import {
  HealthPassportCard,
  ReferralSlipModal,
} from '../components/core/HealthPassportCard';
import { useApp } from '../context/AppContext';
import {
  CARE_NEED_OPTIONS,
  DISTRICTS,
  INCOME_TIER_OPTIONS,
} from '../data/mockData';
import {
  CareNeedCategory,
  DistrictName,
  IncomeTier,
  PatientRecord,
} from '../types/healthcare';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Unknown'];

interface IntakeFormState {
  fullName: string;
  age: string;
  gender: 'Female' | 'Male' | 'Other';
  district: DistrictName;
  upazilaOrArea: string;
  phoneOrGuardian: string;
  emergencyContact: string;
  bloodGroup: string;
  knownAllergies: string;
  needCategory: CareNeedCategory;
  chiefConcern: string;
  incomeTier: IncomeTier;
  hasSmartphone: boolean;
  informedConsentGiven: boolean;
}

const INITIAL_FORM: IntakeFormState = {
  fullName: '',
  age: '',
  gender: 'Female',
  district: 'Dhaka',
  upazilaOrArea: '',
  phoneOrGuardian: '',
  emergencyContact: '',
  bloodGroup: 'O+',
  knownAllergies: 'None reported',
  needCategory: 'fever-dengue',
  chiefConcern: '',
  incomeTier: 'low',
  hasSmartphone: false,
  informedConsentGiven: false,
};

const AgentPortalPage: React.FC = () => {
  const {
    t,
    patients,
    addPatient,
    setActivePage,
    selectedPatientId: globalSelectedPatientId,
    setSelectedPatientId: setGlobalSelectedPatientId,
    triageAssessment,
    startTriageWithDraft,
  } = useApp();

  const [form, setForm] = useState<IntakeFormState>(INITIAL_FORM);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    globalSelectedPatientId ?? patients[0]?.id ?? ''
  );
  const [slipModalPatient, setSlipModalPatient] = useState<PatientRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [justRegisteredId, setJustRegisteredId] = useState<string | null>(null);

  const selectedPatient: PatientRecord | undefined =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const handleOpenInPatientDb = (pt?: PatientRecord) => {
    const targetId = pt?.id ?? selectedPatient?.id ?? null;
    if (targetId) {
      setGlobalSelectedPatientId(targetId);
    }
    setActivePage('patient-db');
  };

  const handleLaunchTriage = (pt?: PatientRecord) => {
    startTriageWithDraft({
      sourceMode: 'agent',
      patientName: pt?.fullName,
      age: pt?.age,
      district: pt?.district,
      previousHistory: pt?.chiefConcern,
    });
  };

  const handleFieldChange = <K extends keyof IntakeFormState>(
    field: K,
    value: IntakeFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const handleAutofillDemo = () => {
    setForm({
      fullName: 'Salma Akter',
      age: '44',
      gender: 'Female',
      district: 'Dhaka',
      upazilaOrArea: 'Jatrabari Ward 48, Dhaka',
      phoneOrGuardian: '01715-224490 (Feature phone — Daughter)',
      emergencyContact: '01715-224490',
      bloodGroup: 'B+',
      knownAllergies: 'Penicillin allergy',
      needCategory: 'fever-dengue',
      chiefConcern:
        '4 days persistent high fever & weakness — seeking Dengue NS1 test and low-cost doctor referral',
      incomeTier: 'low',
      hasSmartphone: false,
      informedConsentGiven: true,
    });
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.fullName.trim();
    const numericAge = Number(form.age);

    if (!trimmedName) {
      setFormError(
        t('Please enter the patient’s full name.', 'অনুগ্রহ করে রোগীর পূর্ণ নাম লিখুন।')
      );
      return;
    }
    if (!Number.isFinite(numericAge) || numericAge <= 0 || numericAge > 120) {
      setFormError(
        t('Please enter a valid age between 1 and 120.', 'অনুগ্রহ করে ১ থেকে ১২০-এর মধ্যে সঠিক বয়স লিখুন।')
      );
      return;
    }
    if (!form.upazilaOrArea.trim() || !form.phoneOrGuardian.trim()) {
      setFormError(
        t(
          'Please provide Upazila/Area and Phone or Guardian contact.',
          'অনুগ্রহ করে উপজেলা/এলাকা এবং ফোন বা অভিভাবকের নম্বর দিন।'
        )
      );
      return;
    }
    if (!form.chiefConcern.trim()) {
      setFormError(
        t(
          'Please record the patient’s stated symptom or referral note.',
          'অনুগ্রহ করে রোগীর উপসর্গ বা রেফারেল নোট লিখুন।'
        )
      );
      return;
    }
    if (!form.informedConsentGiven) {
      setFormError(
        t(
          'Mandatory informed consent must be confirmed before generating a Digital Health Passport.',
          'ডিজিটাল স্বাস্থ্য পাসপোর্ট তৈরির আগে রোগীর অবহিত সম্মতি নিশ্চিত করা বাধ্যতামূলক।'
        )
      );
      return;
    }

    const needMeta = CARE_NEED_OPTIONS.find((n) => n.value === form.needCategory);
    const created = addPatient({
      fullName: trimmedName,
      age: Math.round(numericAge),
      gender: form.gender,
      district: form.district,
      upazilaOrArea: form.upazilaOrArea.trim(),
      phoneOrGuardian: form.phoneOrGuardian.trim(),
      emergencyContact:
        form.emergencyContact.trim() || form.phoneOrGuardian.trim().split(' ')[0],
      bloodGroup: form.bloodGroup,
      knownAllergies: form.knownAllergies.trim() || 'None reported',
      needCategory: form.needCategory,
      chiefConcern: form.chiefConcern.trim(),
      incomeTier: form.incomeTier,
      informedConsentGiven: true,
      hasSmartphone: form.hasSmartphone,
      referralSummary: needMeta
        ? `Ready for ${needMeta.labelEn} pathway coordination (${form.district})`
        : undefined,
    });

    setSelectedPatientId(created.id);
    setGlobalSelectedPatientId(created.id);
    setJustRegisteredId(created.id);
    setSlipModalPatient(created);
    setForm(INITIAL_FORM);
    setFormError(null);
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Page Header + Verified Agent Desk Strip */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
              <UserCheck className="w-3.5 h-3.5" />
              {t('View 2 • Community Healthcare Agent Portal', 'ভিউ ২ • কমিউনিটি হেলথকেয়ার এজেন্ট পোর্টাল')}
            </span>
            <span className="badge-simulated">
              {t('Simulated Local State • Zero Backend', 'সিমুলেটেড লোকাল স্টেট • ব্যাকএন্ডবিহীন')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {t('Assisted Patient Intake & Health Passport Desk', 'রোগী নিবন্ধন ও স্বাস্থ্য পাসপোর্ট ডেস্ক')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t(
              'Register walk-in patients without smartphones, issue privacy-first ID-only QR Health Passports, and print thermal or SMS referral slips.',
              'স্মার্টফোনবিহীন রোগীদের নিবন্ধন করুন, শুধুমাত্র আইডি-সমৃদ্ধ কিউআর স্বাস্থ্য পাসপোর্ট তৈরি করুন এবং প্রিন্ট বা এসএমএস রেফারেল স্লিপ দিন।'
            )}
          </p>
        </div>

        {/* Active Verified Agent Badge */}
        <div className="card-surface px-4 py-3 flex items-center gap-3 shrink-0 bg-gradient-to-r from-white to-teal-50/50">
          <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
            FY
          </div>
          <div className="text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
              <span>Farhana Yasmin</span>
              <BadgeCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-slate-600 font-mono">AGT-DHK-014 • Motijheel Kiosk</div>
            <div className="text-teal-700 font-semibold mt-0.5">
              {t(`${patients.length} Patients in Session Log`, `সেশনে ${patients.length} জন রোগী নিবন্ধিত`)}
            </div>
          </div>
        </div>
      </div>

      {/* PROMINENT FACILITATOR-ONLY MEDICAL ETHICS BANNER */}
      <div className="no-print rounded-2xl bg-amber-50 border-2 border-amber-300/90 p-4 flex items-start gap-3.5 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="text-sm font-extrabold text-amber-950">
            {t(
              'Facilitator-Only Ethics Rule: Community Agents facilitate navigation & booking — NEVER diagnose or prescribe.',
              'নৈতিক নির্দেশিকা: কমিউনিটি এজেন্টরা শুধুমাত্র সেবা সমন্বয় ও বুকিংয়ে সহায়তা করেন — কখনোই রোগ নির্ণয় বা ওষুধ প্রেসক্রাইব করেন না।'
            )}
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            {t(
              'Record only the patient’s own stated symptoms or a licensed doctor’s referral note. Always obtain explicit informed consent before generating a QR Health Passport. For chest pain, severe breathing difficulty, or danger signs, call 999 immediately.',
              'শুধুমাত্র রোগীর নিজের বর্ণিত উপসর্গ অথবা নিবন্ধিত চিকিৎসকের রেফারেল নোট লিপিবদ্ধ করুন। কিউআর পাসপোর্ট তৈরির আগে রোগীর স্পষ্ট সম্মতি নিন। জরুরি বিপদচিহ্নে অবিলম্বে ৯৯৯-এ কল করুন।'
            )}
          </p>
        </div>
      </div>

      {/* RETURNING PATIENT / CENTRALIZED SHASTHO ID DATABASE BANNER */}
      <div className="no-print rounded-2xl bg-indigo-50/90 border border-indigo-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Fingerprint className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-indigo-950">
                {t(
                  'Returning Patient with an Existing Shastho ID? No Re-Registration Needed',
                  'আগে থেকেই স্বাস্থ্য আইডি থাকা রোগী? পুনরায় নিবন্ধনের প্রয়োজন নেই'
                )}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                <Lock className="w-3 h-3" />
                {t('Consent-Gated', 'সম্মতি-সুরক্ষিত')}
              </span>
            </div>
            <p className="text-xs text-indigo-900/90 leading-relaxed">
              {t(
                'Every Shastho ID is randomly generated and strictly NID-independent — ID alone never grants medical record access. Open the Centralized Patient Database to assist returning patients with scoped navigation, check duplicate lab tests, or track referrals.',
                'প্রতিটি স্বাস্থ্য আইডি র‍্যান্ডমভাবে তৈরি এবং সম্পূর্ণ এনআইডি-স্বাধীন — শুধুমাত্র আইডি জানা থাকলেই কখনো মেডিকেল রেকর্ড দেখা যায় না। কেন্দ্রীয় রোগী ডাটাবেজ খুলে সীমিত নেভিগেশন সহায়তা, ডুপ্লিকেট টেস্ট যাচাই ও রেফারেল ট্র্যাক করুন।'
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleOpenInPatientDb(selectedPatient)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-sm transition shrink-0 self-start md:self-auto"
        >
          <Database className="w-4 h-4" />
          {t('Assist Returning Patient by Shastho ID', 'স্বাস্থ্য আইডি দিয়ে রোগীকে সহায়তা করুন')}
        </button>
      </div>

      {/* HEALTH RISK BAR TRIAGE CONTEXT / ONE-CLICK LAUNCHER */}
      <div className="no-print">
        {triageAssessment ? (
          <HealthRiskBar
            result={triageAssessment}
            compact
            extraAction={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePage('guidance')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 hover:bg-cyan-100 px-3 py-2 text-xs font-bold text-cyan-900 transition"
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-700" />
                  {t('Find Right Hospital / Dept', 'সঠিক হাসপাতাল গাইড')}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('voice')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 px-3 py-2 text-xs font-bold text-violet-900 transition"
                >
                  <Mic className="w-3.5 h-3.5 text-violet-700" />
                  {t('Regional Voice Assistant', 'আঞ্চলিক ভয়েস')}
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchTriage(selectedPatient)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-3 py-2 text-xs font-bold text-white shadow-sm transition"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  {t('New Agent Triage', 'নতুন এজেন্ট ট্রায়াজ')}
                </button>
              </div>
            }
          />
        ) : (
          <div className="rounded-2xl bg-gradient-to-r from-teal-50 via-white to-rose-50/50 border border-teal-200/80 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold text-slate-900">
                  {t(
                    'Need to Assess Urgency Before Referral? Run Health Risk Bar Triage',
                    'রেফারেলের আগে জরুরিতা যাচাই করতে চান? হেলথ রিস্ক বার ট্রায়াজ চালান'
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {t(
                    'Launch structured 5-tier triage in Agent-Assisted mode for walk-in patients without smartphones.',
                    'স্মার্টফোনবিহীন রোগীদের জন্য এজেন্ট-সহায়িত মোডে ৫-স্তরের ক্লিনিক্যাল ট্রায়াজ শুরু করুন।'
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActivePage('guidance')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 hover:bg-cyan-100 px-3.5 py-2 text-xs sm:text-sm font-bold text-cyan-900 transition"
              >
                <Building2 className="w-4 h-4 text-cyan-700" />
                {t('Find Right Hospital / Dept (Guidance)', 'সঠিক হাসপাতাল ও বিভাগ গাইড')}
              </button>
              <button
                type="button"
                onClick={() => setActivePage('voice')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 px-3.5 py-2 text-xs sm:text-sm font-bold text-violet-900 transition"
              >
                <Mic className="w-4 h-4 text-violet-700" />
                {t('Launch Regional Voice Assistant', 'আঞ্চলিক ভয়েস অ্যাসিস্ট্যান্ট খুলুন')}
              </button>
              <button
                type="button"
                onClick={() => handleLaunchTriage(selectedPatient)}
                className="btn-primary py-2 text-xs sm:text-sm"
              >
                <HeartPulse className="w-4 h-4" />
                {t('Run Health Risk Triage', 'হেলথ রিস্ক ট্রায়াজ চালান')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Banner when a new patient is registered */}
      {justRegisteredId && selectedPatient?.id === justRegisteredId && (
        <div className="no-print rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-950 space-y-1">
              <div>
                <strong className="font-extrabold">
                  {t(
                    'Patient Registered & Unique Shastho ID Issued! ',
                    'রোগী নিবন্ধিত ও ইউনিক স্বাস্থ্য আইডি তৈরি হয়েছে! '
                  )}
                </strong>
                <span>
                  {selectedPatient.fullName} —{' '}
                  <span className="font-mono font-extrabold bg-white border border-emerald-300 text-emerald-900 px-2 py-0.5 rounded">
                    {selectedPatient.id}
                  </span>{' '}
                  {t(
                    'has been added to the Centralized Patient Database.',
                    'কেন্দ্রীয় রোগী ডাটাবেজে যুক্ত হয়েছে।'
                  )}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                {t(
                  'Randomly generated, NID-independent — ID alone never grants medical record access.',
                  'র‍্যান্ডমভাবে তৈরি, এনআইডি-স্বাধীন — শুধুমাত্র আইডি দিয়ে কখনো মেডিকেল রেকর্ড অ্যাক্সেস পাওয়া যায় না।'
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenInPatientDb(selectedPatient)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white px-3.5 py-2 text-xs font-bold transition"
            >
              <Database className="w-3.5 h-3.5" />
              {t('Open in Centralized Patient Database', 'কেন্দ্রীয় রোগী ডাটাবেজে খুলুন')}
            </button>
            <button
              type="button"
              onClick={() => setSlipModalPatient(selectedPatient)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 text-xs font-bold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              {t('Re-open Print/SMS Slip', 'প্রিন্ট/এসএমএস স্লিপ খুলুন')}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('pathway')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 px-3.5 py-2 text-xs font-bold transition"
            >
              <Compass className="w-3.5 h-3.5" />
              {t('Match Pathway', 'চিকিৎসা পথ দেখুন')}
            </button>
          </div>
        </div>
      )}

      {/* MAIN TWO-COLUMN WORKFLOW: Left Intake Form | Right Live QR Passport Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 cols): Assisted Patient Intake Form */}
        <section className="no-print lg:col-span-7 card-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {t('Assisted Patient Intake Form', 'এজেন্ট-সহায়িত রোগী নিবন্ধন ফর্ম')}
                </h2>
                <p className="text-xs text-slate-500">
                  {t(
                    'Completing intake issues an ID-only QR Passport + printable referral slip.',
                    'নিবন্ধন সম্পন্ন হলে সাথে সাথে কিউআর পাসপোর্ট ও প্রিন্ট/এসএমএস স্লিপ তৈরি হবে।'
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAutofillDemo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 text-xs font-bold text-teal-800 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t('Fill Demo Patient', 'ডেমো তথ্য পূরণ করুন')}
            </button>
          </div>

          {formError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-red-800 font-medium">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row 1: Name, Age, Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-6">
                <label
                  htmlFor="patient-name"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Patient Full Name *', 'রোগীর পূর্ণ নাম *')}
                </label>
                <input
                  id="patient-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder={t('e.g., Rahima Begum', 'যেমন: রহিমা বেগম')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="patient-age"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Age (Years) *', 'বয়স (বছর) *')}
                </label>
                <input
                  id="patient-age"
                  type="number"
                  min={1}
                  max={120}
                  value={form.age}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  placeholder="38"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="patient-gender"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Gender *', 'লিঙ্গ *')}
                </label>
                <select
                  id="patient-gender"
                  value={form.gender}
                  onChange={(e) =>
                    handleFieldChange('gender', e.target.value as 'Female' | 'Male' | 'Other')
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Female">{t('Female', 'নারী')}</option>
                  <option value="Male">{t('Male', 'পুরুষ')}</option>
                  <option value="Other">{t('Other', 'অন্যান্য')}</option>
                </select>
              </div>
            </div>

            {/* Row 2: District & Upazila/Area */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="patient-district"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('District *', 'জেলা *')}
                </label>
                <select
                  id="patient-district"
                  value={form.district}
                  onChange={(e) =>
                    handleFieldChange('district', e.target.value as DistrictName)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {t(d.labelEn, d.labelBn)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="patient-area"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Upazila / Union / Area *', 'উপজেলা / ইউনিয়ন / এলাকা *')}
                </label>
                <input
                  id="patient-area"
                  type="text"
                  value={form.upazilaOrArea}
                  onChange={(e) => handleFieldChange('upazilaOrArea', e.target.value)}
                  placeholder={t('e.g., Ashulia Union, Savar', 'যেমন: আশুলিয়া ইউনিয়ন, সাভার')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {/* Row 3: Phone/Guardian & Emergency Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="patient-phone"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Phone / Guardian Contact *', 'ফোন / অভিভাবকের যোগাযোগ *')}
                </label>
                <input
                  id="patient-phone"
                  type="text"
                  value={form.phoneOrGuardian}
                  onChange={(e) => handleFieldChange('phoneOrGuardian', e.target.value)}
                  placeholder={t('017XX-XXXXXX (Husband / Feature phone)', '০১৭XX-XXXXXX (অভিভাবক / সাধারণ ফোন)')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="patient-emergency"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Emergency Contact Number', 'জরুরি যোগাযোগের নম্বর')}
                </label>
                <input
                  id="patient-emergency"
                  type="text"
                  value={form.emergencyContact}
                  onChange={(e) => handleFieldChange('emergencyContact', e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {/* Row 4: Blood Group, Known Allergies, Income Tier */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-3">
                <label
                  htmlFor="patient-blood"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Blood Group', 'রক্তের গ্রুপ')}
                </label>
                <select
                  id="patient-blood"
                  value={form.bloodGroup}
                  onChange={(e) => handleFieldChange('bloodGroup', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="patient-allergies"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Known Allergies', 'পরিচিত অ্যালার্জি')}
                </label>
                <input
                  id="patient-allergies"
                  type="text"
                  value={form.knownAllergies}
                  onChange={(e) => handleFieldChange('knownAllergies', e.target.value)}
                  placeholder={t('e.g., Sulfa drugs / None', 'যেমন: সালফা ওষুধ / নেই')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="patient-income"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Monthly Income Tier (For Subsidy Match) *', 'মাসিক আয়ের স্তর (ভর্তুকির জন্য) *')}
                </label>
                <select
                  id="patient-income"
                  value={form.incomeTier}
                  onChange={(e) =>
                    handleFieldChange('incomeTier', e.target.value as IncomeTier)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {INCOME_TIER_OPTIONS.map((tier) => (
                    <option key={tier.value} value={tier.value}>
                      {t(tier.labelEn, tier.labelBn)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 5: Care Need Category & Symptom / Referral Note */}
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="patient-need"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('Care Need / Referral Category *', 'চিকিৎসার প্রয়োজন / রেফারেল বিভাগ *')}
                </label>
                <select
                  id="patient-need"
                  value={form.needCategory}
                  onChange={(e) =>
                    handleFieldChange('needCategory', e.target.value as CareNeedCategory)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {CARE_NEED_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.labelEn, opt.labelBn)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="patient-concern"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t(
                    'Patient Stated Symptom / Doctor Referral Note (Non-Diagnostic) *',
                    'রোগীর বর্ণিত উপসর্গ / চিকিৎসকের রেফারেল নোট (রোগ নির্ণয় নয়) *'
                  )}
                </label>
                <textarea
                  id="patient-concern"
                  rows={3}
                  value={form.chiefConcern}
                  onChange={(e) => handleFieldChange('chiefConcern', e.target.value)}
                  placeholder={t(
                    'Record patient’s stated concern or referral advice (e.g., "3 days high fever, doctor advised Dengue NS1 + CBC"). Do NOT enter an agent diagnosis.',
                    'রোগীর নিজস্ব বিবরণ বা ডাক্তারের পরামর্শ লিখুন (যেমন: "৩ দিন ধরে জ্বর, ডাক্তার ডেঙ্গু এনএস১ ও সিবিসি করতে বলেছেন")। এজেন্ট নিজে কোনো রোগ নির্ণয় লিখবেন না।'
                  )}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {/* Non-Smartphone Mode Toggle */}
            <label className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3 cursor-pointer hover:bg-slate-100/70 transition">
              <input
                type="checkbox"
                checked={!form.hasSmartphone}
                onChange={(e) => handleFieldChange('hasSmartphone', !e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <div className="text-xs text-slate-700">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-teal-700" />
                  {t(
                    'Patient does not have a smartphone — generate Printed Slip + 2G SMS Token',
                    'রোগীর স্মার্টফোন নেই — প্রিন্ট স্লিপ ও ২জি এসএমএস টোকেন তৈরি করুন'
                  )}
                </div>
                <span className="text-slate-500">
                  {t(
                    'Default inclusive mode for rural & feature-phone patients.',
                    'গ্রামীণ ও সাধারণ ফোন ব্যবহারকারী রোগীদের জন্য ডিফল্ট অন্তর্ভুক্তিমূলক মোড।'
                  )}
                </span>
              </div>
            </label>

            {/* MANDATORY INFORMED CONSENT CHECKBOX */}
            <label className="flex items-start gap-3 rounded-xl bg-teal-50/70 border-2 border-teal-200 p-3.5 cursor-pointer hover:border-teal-300 transition">
              <input
                id="informed-consent"
                type="checkbox"
                checked={form.informedConsentGiven}
                onChange={(e) => handleFieldChange('informedConsentGiven', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-teal-400 text-teal-700 focus:ring-teal-600"
              />
              <div className="text-xs leading-relaxed text-teal-950">
                <div className="font-extrabold flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  {t('Mandatory Informed Consent Confirmed *', 'বাধ্যতামূলক অবহিত সম্মতি নিশ্চিত *')}
                </div>
                <p className="mt-0.5 text-teal-900">
                  {t(
                    'The patient (or legal guardian) has given verbal/written consent to create an ID-only ShasthoSetu Digital Health Passport and share intake details strictly with authorized healthcare providers for care coordination.',
                    'রোগী (বা বৈধ অভিভাবক) শুধুমাত্র আইডি-সমৃদ্ধ স্বাস্থ্যসেতু ডিজিটাল পাসপোর্ট তৈরি এবং সমন্বয়ের জন্য অনুমোদিত স্বাস্থ্যসেবা প্রদানকারীর সাথে তথ্য বিনিময়ে সম্মতি দিয়েছেন।'
                  )}
                </p>
              </div>
            </label>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">
                {t(
                  'All data remains in client-side browser memory for Round 1 demo.',
                  'রাউন্ড ১ ডেমোর জন্য সমস্ত তথ্য শুধুমাত্র ব্রাউজারে সীমাবদ্ধ থাকবে।'
                )}
              </span>
              <button
                type="submit"
                disabled={!form.informedConsentGiven}
                className="btn-primary px-6 py-3 text-sm"
              >
                <QrCode className="w-4 h-4" />
                {t('Register & Generate QR Passport + Slip', 'নিবন্ধন ও কিউআর পাসপোর্ট তৈরি করুন')}
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT COLUMN (5 cols): Live Digital Health Passport QR Card Preview */}
        <aside className="lg:col-span-5 space-y-3">
          <div className="no-print flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <QrCode className="w-4 h-4 text-teal-700" />
              {t('Digital Health Passport Preview', 'ডিজিটাল স্বাস্থ্য পাসপোর্ট প্রিভিউ')}
            </h2>
            {selectedPatient && (
              <span className="text-xs font-mono font-bold text-teal-700">
                {selectedPatient.id}
              </span>
            )}
          </div>

          {selectedPatient ? (
            <div className="space-y-2.5">
              {/* Unique NID-Independent Shastho ID + Strict Privacy Guardrail */}
              <div className="no-print rounded-xl bg-indigo-50/90 border border-indigo-200 px-3.5 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
                    <Fingerprint className="w-3.5 h-3.5 text-indigo-700" />
                    {t('Unique Shastho ID', 'ইউনিক স্বাস্থ্য আইডি')}
                  </span>
                  <span className="font-mono text-xs font-black text-indigo-950 bg-white border border-indigo-200 px-2 py-0.5 rounded">
                    {selectedPatient.id}
                  </span>
                </div>
                <p className="text-[11px] text-indigo-900/90 leading-snug flex items-start gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-700 shrink-0 mt-0.5" />
                  <span>
                    {t(
                      'Randomly generated, NID-independent — ID alone never grants medical record access.',
                      'র‍্যান্ডমভাবে তৈরি, এনআইডি-স্বাধীন — শুধুমাত্র আইডি দিয়ে কখনো মেডিকেল রেকর্ড অ্যাক্সেস পাওয়া যায় না।'
                    )}
                  </span>
                </p>
              </div>

              <HealthPassportCard
                patient={selectedPatient}
                onOpenSlip={() => setSlipModalPatient(selectedPatient)}
                onJumpToPathway={() => setActivePage('pathway')}
              />

              <button
                type="button"
                onClick={() => handleOpenInPatientDb(selectedPatient)}
                className="no-print w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition"
              >
                <Database className="w-4 h-4" />
                {t(
                  `Open ${selectedPatient.fullName} in Centralized Patient Database`,
                  `${selectedPatient.fullName}-কে কেন্দ্রীয় রোগী ডাটাবেজে খুলুন`
                )}
              </button>

              <button
                type="button"
                onClick={() => handleLaunchTriage(selectedPatient)}
                className="no-print w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-800 transition"
              >
                <HeartPulse className="w-4 h-4 text-rose-600" />
                {t(
                  `Run Health Risk Triage for ${selectedPatient.fullName}`,
                  `${selectedPatient.fullName}-এর হেলথ রিস্ক ট্রায়াজ চালান`
                )}
              </button>
            </div>
          ) : (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              {t(
                'Register a patient to preview their Digital Health Passport QR Card.',
                'ডিজিটাল স্বাস্থ্য পাসপোর্ট দেখতে একজন রোগী নিবন্ধন করুন।'
              )}
            </div>
          )}
        </aside>
      </div>

      {/* RECENT AGENT-ASSISTED PATIENTS TABLE */}
      <section className="no-print card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {t('Recent Agent-Assisted Patients', 'সাম্প্রতিক এজেন্ট-সহায়িত রোগীদের তালিকা')}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'Select any patient to inspect their QR Passport, re-open their Print/SMS slip, or coordinate an affordable care pathway.',
                  'যেকোনো রোগীর কিউআর পাসপোর্ট দেখতে, প্রিন্ট/এসএমএস স্লিপ খুলতে বা সাশ্রয়ী চিকিৎসা পথ খুঁজতে নিচের বাটনে ক্লিক করুন।'
                )}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center rounded-full bg-teal-100 text-teal-800 px-3 py-1 text-xs font-bold self-start sm:self-auto">
            {patients.length} {t('Total Records', 'মোট রেকর্ড')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">{t('Shastho ID & Name', 'স্বাস্থ্য আইডি ও নাম')}</th>
                <th className="px-4 py-3">{t('Location & Access', 'এলাকা ও অ্যাক্সেস')}</th>
                <th className="px-4 py-3">{t('Care Need & Tier', 'চিকিৎসার প্রয়োজন')}</th>
                <th className="px-4 py-3">{t('Registered By', 'নিবন্ধনকারী')}</th>
                <th className="px-4 py-3 text-right">{t('Quick Actions', 'দ্রুত পদক্ষেপ')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {patients.map((pt) => {
                const isSelected = selectedPatient?.id === pt.id;
                const needObj = CARE_NEED_OPTIONS.find((n) => n.value === pt.needCategory);
                const incomeObj = INCOME_TIER_OPTIONS.find((i) => i.value === pt.incomeTier);
                return (
                  <tr
                    key={pt.id}
                    className={`transition ${
                      isSelected ? 'bg-teal-50/50' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-indigo-900 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                          {pt.id}
                        </span>
                        <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          <Lock className="w-2.5 h-2.5" />
                          {t('NID-Free', 'এনআইডি-স্বাধীন')}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-bold uppercase text-emerald-700">
                            {t('Viewing', 'নির্বাচিত')}
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-slate-900 mt-1">{pt.fullName}</div>
                      <div className="text-xs text-slate-500">
                        {pt.age} {t('yrs', 'বছর')} • {pt.gender} • {pt.bloodGroup}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-slate-800">{pt.district}</div>
                      <div className="text-xs text-slate-500">{pt.upazilaOrArea}</div>
                      <div className="mt-1">
                        {!pt.hasSmartphone ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            <FileText className="w-3 h-3" />
                            {t('Print / 2G SMS', 'প্রিন্ট / ২জি এসএমএস')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {t('Smartphone', 'স্মার্টফোন')}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top max-w-xs">
                      <div className="font-semibold text-slate-800">
                        {needObj ? t(needObj.labelEn, needObj.labelBn) : pt.needCategory}
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {pt.chiefConcern}
                      </p>
                      <div className="text-[11px] font-semibold text-teal-700 mt-1">
                        {incomeObj ? incomeObj.monthlyBdtRange : pt.incomeTier}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{pt.registeredByAgentId}</div>
                      <div className="text-slate-500">{pt.registeredAt}</div>
                    </td>

                    <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenInPatientDb(pt)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition"
                        >
                          <Database className="w-3.5 h-3.5" />
                          {t('Patient DB', 'ডাটাবেজ')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPatientId(pt.id);
                            setGlobalSelectedPatientId(pt.id);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                            isSelected
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500 hover:text-teal-800'
                          }`}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          {t('QR Card', 'কিউআর কার্ড')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPatientId(pt.id);
                            setSlipModalPatient(pt);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-500 hover:text-teal-800 transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          {t('Slip / SMS', 'স্লিপ / এসএমএস')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLaunchTriage(pt)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 transition"
                        >
                          <HeartPulse className="w-3.5 h-3.5" />
                          {t('Triage', 'ট্রায়াজ')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePage('pathway')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          {t('Pathway', 'চিকিৎসা পথ')}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* PRINTED THERMAL RECEIPT + FEATURE-PHONE SMS MODAL */}
      <ReferralSlipModal
        patient={slipModalPatient}
        onClose={() => setSlipModalPatient(null)}
      />
    </div>
  );
};

export default AgentPortalPage;
