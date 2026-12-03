import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Ambulance,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Compass,
  HeartPulse,
  HelpCircle,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  UserCheck,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import { useApp } from '../context/AppContext';
import {
  DISTRICTS,
  TRIAGE_CONDITIONS,
  TRIAGE_DURATIONS,
  TRIAGE_PRESETS,
  TRIAGE_SYMPTOMS,
} from '../data/mockData';
import {
  DistrictName,
  TriageAssessmentInput,
  TriageCondition,
  TriageDuration,
  TriagePreset,
  TriageSourceMode,
  TriageSymptomId,
} from '../types/healthcare';

interface TriageFormState {
  sourceMode: TriageSourceMode;
  patientName: string;
  district: DistrictName;
  age: string;
  symptoms: TriageSymptomId[];
  symptomDuration: TriageDuration;
  existingConditions: TriageCondition[];
  previousHistory: string;
  vitalsUnavailable: boolean;
  tempF: string;
  spo2: string;
  systolicBp: string;
  pulseBpm: string;
}

const DEFAULT_FORM: TriageFormState = {
  sourceMode: 'self',
  patientName: '',
  district: 'Dhaka',
  age: '',
  symptoms: [],
  symptomDuration: '1-3d',
  existingConditions: ['none'],
  previousHistory: '',
  vitalsUnavailable: false,
  tempF: '',
  spo2: '',
  systolicBp: '',
  pulseBpm: '',
};

function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function inputToFormState(input: Partial<TriageAssessmentInput>): TriageFormState {
  return {
    sourceMode: input.sourceMode ?? 'self',
    patientName: input.patientName ?? '',
    district: input.district ?? 'Dhaka',
    age: input.age !== undefined ? String(input.age) : '',
    symptoms: input.symptoms ? [...input.symptoms] : [],
    symptomDuration: input.symptomDuration ?? '1-3d',
    existingConditions:
      input.existingConditions && input.existingConditions.length > 0
        ? [...input.existingConditions]
        : ['none'],
    previousHistory: input.previousHistory ?? '',
    vitalsUnavailable: input.vitals?.vitalsUnavailable ?? false,
    tempF: input.vitals?.tempF !== undefined ? String(input.vitals.tempF) : '',
    spo2: input.vitals?.spo2 !== undefined ? String(input.vitals.spo2) : '',
    systolicBp:
      input.vitals?.systolicBp !== undefined ? String(input.vitals.systolicBp) : '',
    pulseBpm: input.vitals?.pulseBpm !== undefined ? String(input.vitals.pulseBpm) : '',
  };
}

const TriagePage: React.FC = () => {
  const {
    t,
    triageAssessment,
    triageDraftInput,
    runTriageAssessment,
    clearTriageAssessment,
    clearTriageDraft,
    setActivePage,
  } = useApp();

  const [form, setForm] = useState<TriageFormState>(() => {
    if (triageDraftInput) return inputToFormState(triageDraftInput);
    if (triageAssessment) return inputToFormState(triageAssessment.input);
    return DEFAULT_FORM;
  });
  const [prefilledNotice, setPrefilledNotice] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  useEffect(() => {
    if (triageDraftInput) {
      setForm(inputToFormState(triageDraftInput));
      setActivePresetId(null);
      setPrefilledNotice(
        triageDraftInput.patientName
          ? triageDraftInput.patientName
          : 'Community Agent Session'
      );
      clearTriageDraft();
    }
  }, [triageDraftInput, clearTriageDraft]);

  const redFlagSymptoms = TRIAGE_SYMPTOMS.filter((s) => s.group === 'red_flag');
  const warningSymptoms = TRIAGE_SYMPTOMS.filter((s) => s.group === 'warning');
  const generalSymptoms = TRIAGE_SYMPTOMS.filter((s) => s.group === 'general');

  const toggleSymptom = (id: TriageSymptomId) => {
    setActivePresetId(null);
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(id)
        ? prev.symptoms.filter((s) => s !== id)
        : [...prev.symptoms, id],
    }));
  };

  const toggleCondition = (cond: TriageCondition) => {
    setActivePresetId(null);
    setForm((prev) => {
      if (cond === 'none') {
        return { ...prev, existingConditions: ['none'] };
      }
      const withoutNone = prev.existingConditions.filter((c) => c !== 'none');
      const exists = withoutNone.includes(cond);
      const next = exists
        ? withoutNone.filter((c) => c !== cond)
        : [...withoutNone, cond];
      return {
        ...prev,
        existingConditions: next.length > 0 ? next : ['none'],
      };
    });
  };

  const buildPayload = (state: TriageFormState): TriageAssessmentInput => ({
    sourceMode: state.sourceMode,
    patientName: state.patientName.trim() || undefined,
    district: state.district,
    age: parseOptionalNumber(state.age),
    symptoms: state.symptoms,
    symptomDuration: state.symptomDuration,
    existingConditions: state.existingConditions,
    previousHistory: state.previousHistory.trim() || undefined,
    vitals: {
      vitalsUnavailable: state.vitalsUnavailable,
      tempF: state.vitalsUnavailable ? undefined : parseOptionalNumber(state.tempF),
      spo2: state.vitalsUnavailable ? undefined : parseOptionalNumber(state.spo2),
      systolicBp: state.vitalsUnavailable
        ? undefined
        : parseOptionalNumber(state.systolicBp),
      pulseBpm: state.vitalsUnavailable ? undefined : parseOptionalNumber(state.pulseBpm),
    },
  });

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    runTriageAssessment(buildPayload(form));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleApplyPreset = (preset: TriagePreset) => {
    setForm(inputToFormState(preset.input));
    setActivePresetId(preset.id);
    setPrefilledNotice(null);
    runTriageAssessment(preset.input);
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    setActivePresetId(null);
    setPrefilledNotice(null);
    clearTriageAssessment();
  };

  const presetBadgeClasses: Record<TriagePreset['expectedUrgency'], string> = {
    emergency: 'bg-red-100 text-red-800 border-red-200',
    urgent: 'bg-orange-100 text-orange-800 border-orange-200',
    soon: 'bg-amber-100 text-amber-900 border-amber-200',
    routine: 'bg-teal-100 text-teal-800 border-teal-200',
    unable_to_assess: 'bg-slate-200 text-slate-800 border-slate-300',
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
              <HeartPulse className="w-3.5 h-3.5" />
              {t(
                'Feature 1 • Health Risk Bar: Intelligent Patient Triage',
                'ফিচার ১ • হেলথ রিস্ক বার: স্মার্ট রোগী ট্রায়াজ'
              )}
            </span>
            <span className="badge-simulated">
              {t(
                'Round 1 Static Protocol Preview • Zero Backend / Zero AI',
                'রাউন্ড ১ স্ট্যাটিক প্রোটোকল প্রিভিউ • কোনো ব্যাকএন্ড বা এআই নেই'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {t(
              'Health Risk Bar — Structured Clinical Triage',
              'হেলথ রিস্ক বার — ক্লিনিক্যাল জরুরিতা নির্ণয়'
            )}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            {t(
              'Evaluate symptoms, duration, comorbidities, and optional vitals into 5 discrete clinical urgency tiers — guiding patients and Community Agents safely to 999, ICU beds, ambulances, or affordable doctors without ever showing a misleading numeric risk score.',
              'লক্ষণ, সময়কাল, পূর্ববর্তী রোগ ও ঐচ্ছিক ভাইটালস যাচাই করে ৫টি পৃথক ক্লিনিক্যাল জরুরিতার স্তরে শ্রেণিবিন্যাস করুন — যাতে বিভ্রান্তিকর সংখ্যাগত স্কোর ছাড়াই রোগী ও এজেন্টরা নিরাপদে ৯৯৯, আইসিইউ, অ্যাম্বুলেন্স বা ডাক্তারের কাছে পৌঁছাতে পারেন।'
            )}
          </p>
        </div>

        <a href="tel:999" className="btn-emergency self-start lg:self-auto text-xs sm:text-sm shrink-0">
          <PhoneCall className="w-4 h-4" />
          {t('Life-Threatening Emergency? Call 999', 'প্রাণঘাতী জরুরি অবস্থা? ৯৯৯-এ কল করুন')}
        </a>
      </div>

      {/* Clinical Non-Diagnostic Safety Banner */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong className="font-extrabold">
            {t('Clinical Safety Guardrail: ', 'ক্লিনিক্যাল নিরাপত্তা নির্দেশিকা: ')}
          </strong>
          {t(
            'This triage scale classifies urgency into discrete protocol categories ONLY (Emergency, Urgent, Soon, Routine, or Unable to Assess). It NEVER diagnoses illness, prescribes medicine, or produces an arbitrary numeric risk score. When information is incomplete, it explicitly displays "Unable to Assess".',
            'এই ট্রায়াজ স্কেল শুধুমাত্র নির্দিষ্ট ক্লিনিক্যাল স্তরে জরুরিতা নির্দেশ করে (জরুরি, আর্জেন্ট, শীঘ্রই, রুটিন অথবা মূল্যায়ন অসম্ভব)। এটি কখনোই রোগ নির্ণয়, ওষুধ প্রেসক্রাইব বা অনুমাননির্ভর সংখ্যাগত ঝুঁকি স্কোর প্রদান করে না। তথ্য অসম্পূর্ণ থাকলে এটি স্পষ্টভাবে "মূল্যায়ন অসম্ভব" দেখায়।'
          )}
        </p>
      </div>

      {/* Agent Portal Prefill Notice */}
      {prefilledNotice && (
        <div className="rounded-2xl bg-teal-50 border border-teal-300 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-teal-950">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              <strong>{t('Agent Portal Handoff Loaded: ', 'এজেন্ট পোর্টাল তথ্য যুক্ত হয়েছে: ')}</strong>
              {t(
                `Pre-filled intake details for ${prefilledNotice} in Agent-Assisted Mode. Select symptoms below and click Evaluate.`,
                `এজেন্ট-সহায়িত মোডে ${prefilledNotice}-এর তথ্য লোড করা হয়েছে। নিচে লক্ষণ নির্বাচন করে মূল্যায়ন করুন।`
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('agent')}
            className="text-xs font-bold text-teal-800 underline underline-offset-2"
          >
            {t('Return to Agent Portal', 'এজেন্ট পোর্টালে ফিরুন')}
          </button>
        </div>
      )}

      {/* QUICK-FILL CLINICAL DEMO PRESETS */}
      <section className="card-surface p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700">
              {t('Quick Clinical Demo Scenarios (One-Click Test)', 'দ্রুত ক্লিনিক্যাল ডেমো দৃশ্যপট (এক ক্লিকে যাচাই)')}
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            {t(
              'Click any preset to test Emergency, Urgent, Routine, and Unable-to-Assess safety handling.',
              'যেকোনো প্রিসেটে ক্লিক করে জরুরি, আর্জেন্ট, রুটিন ও মূল্যায়ন-অসম্ভব অবস্থা পরীক্ষা করুন।'
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TRIAGE_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`rounded-xl border p-3.5 text-left transition flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/30 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-teal-400 hover:bg-slate-50'
                }`}
              >
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      presetBadgeClasses[preset.expectedUrgency]
                    }`}
                  >
                    {preset.expectedUrgency.replace(/_/g, ' ')}
                  </span>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {t(preset.titleEn, preset.titleBn)}
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {t(preset.subtitleEn, preset.subtitleBn)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* LIVE HEALTH RISK BAR OUTPUT */}
      <HealthRiskBar
        result={triageAssessment}
        showActions={true}
        extraAction={
          triageAssessment ? (
            <button
              type="button"
              onClick={() => setActivePage('agent')}
              className="btn-secondary text-xs sm:text-sm"
            >
              <UserCheck className="w-4 h-4 text-teal-700" />
              {t('View in Agent Portal', 'এজেন্ট পোর্টালে দেখুন')}
            </button>
          ) : undefined
        }
      />

      {/* STRUCTURED PATIENT TRIAGE INTAKE FORM */}
      <form onSubmit={handleEvaluate} className="card-surface p-5 sm:p-6 space-y-6">
        {/* Form Header + Agent / Patient Mode Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {t('Structured Symptom & Risk Intake', 'লক্ষণ ও শারীরিক তথ্যের ফর্ম')}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'Usable directly by patients/families OR assisted by a ShasthoSetu Community Agent.',
                  'রোগী/পরিবার সরাসরি অথবা স্বাস্থ্যসেতু কমিউনিটি এজেন্টের সহায়তায় পূরণ করতে পারবেন।'
                )}
              </p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, sourceMode: 'self' }))}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                form.sourceMode === 'self'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              {t('Direct Patient', 'সরাসরি রোগী')}
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, sourceMode: 'agent' }))}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                form.sourceMode === 'agent'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {t('Community Agent-Assisted', 'এজেন্ট-সহায়িত')}
            </button>
          </div>
        </div>

        {/* Section A: Basic Context (Name, Age, District) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="triage-name"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              {t('Patient Name (Optional)', 'রোগীর নাম (ঐচ্ছিক)')}
            </label>
            <input
              id="triage-name"
              type="text"
              value={form.patientName}
              onChange={(e) => {
                setActivePresetId(null);
                setForm((p) => ({ ...p, patientName: e.target.value }));
              }}
              placeholder={t('e.g., Rahima Begum', 'যেমন: রহিমা বেগম')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="triage-age"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              {t('Age in Years', 'বয়স (বছর)')}
            </label>
            <input
              id="triage-age"
              type="number"
              min={0}
              max={120}
              value={form.age}
              onChange={(e) => {
                setActivePresetId(null);
                setForm((p) => ({ ...p, age: e.target.value }));
              }}
              placeholder={t('e.g., 45 (leave blank if unknown)', 'যেমন: ৪৫')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="triage-district"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              {t('District (For Hospital & Doctor Matching)', 'জেলা (হাসপাতাল ও ডাক্তার সমন্বয়ের জন্য)')}
            </label>
            <select
              id="triage-district"
              value={form.district}
              onChange={(e) => {
                setActivePresetId(null);
                setForm((p) => ({ ...p, district: e.target.value as DistrictName }));
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {t(d.labelEn, d.labelBn)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section B: Symptoms Grouped by Red-Flag vs Warning vs General */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('1. Select Current Symptoms', '১. বর্তমান লক্ষণসমূহ নির্বাচন করুন')}
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {t(
                `${form.symptoms.length} selected`,
                `${form.symptoms.length}টি নির্বাচিত`
              )}
            </span>
          </div>

          {/* Red-Flag Danger Signs */}
          <div className="rounded-2xl bg-red-50/60 border border-red-200 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-800">
              <AlertOctagon className="w-4 h-4 text-red-600" />
              {t(
                'Red-Flag Emergency Danger Signs (Immediate 999 / ER)',
                'জরুরি বিপদচিহ্নসমূহ (তাৎক্ষণিক ৯৯৯ / জরুরি বিভাগ)'
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {redFlagSymptoms.map((sym) => {
                const checked = form.symptoms.includes(sym.id);
                return (
                  <label
                    key={sym.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition text-xs sm:text-sm ${
                      checked
                        ? 'bg-red-600 border-red-700 text-white font-bold shadow-sm'
                        : 'bg-white border-red-200/80 text-slate-800 hover:border-red-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSymptom(sym.id)}
                      className="mt-0.5 h-4 w-4 rounded border-red-300 text-red-600 focus:ring-red-500 shrink-0"
                    />
                    <span className="leading-snug">{t(sym.labelEn, sym.labelBn)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Acute Warning Signs */}
          <div className="rounded-2xl bg-orange-50/50 border border-orange-200 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-800">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              {t(
                'Acute Warning Symptoms (Prompt Same-Day Evaluation)',
                'সতর্কতামূলক তীব্র লক্ষণ (আজই চিকিৎসকের মূল্যায়ন)'
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {warningSymptoms.map((sym) => {
                const checked = form.symptoms.includes(sym.id);
                return (
                  <label
                    key={sym.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition text-xs sm:text-sm ${
                      checked
                        ? 'bg-orange-600 border-orange-700 text-white font-bold shadow-sm'
                        : 'bg-white border-orange-200/80 text-slate-800 hover:border-orange-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSymptom(sym.id)}
                      className="mt-0.5 h-4 w-4 rounded border-orange-300 text-orange-600 focus:ring-orange-500 shrink-0"
                    />
                    <span className="leading-snug">{t(sym.labelEn, sym.labelBn)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* General / Routine Symptoms */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-teal-700" />
              {t('General & Follow-Up Symptoms', 'সাধারণ ও ফলো-আপ লক্ষণসমূহ')}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {generalSymptoms.map((sym) => {
                const checked = form.symptoms.includes(sym.id);
                return (
                  <label
                    key={sym.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition text-xs sm:text-sm ${
                      checked
                        ? 'bg-teal-700 border-teal-800 text-white font-bold shadow-sm'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSymptom(sym.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600 shrink-0"
                    />
                    <span className="leading-snug">{t(sym.labelEn, sym.labelBn)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section C: Duration + Existing Conditions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Symptom Duration */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('2. Symptom Duration', '২. লক্ষণের সময়কাল')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {TRIAGE_DURATIONS.map((dur) => {
                const active = form.symptomDuration === dur.value;
                return (
                  <button
                    key={dur.value}
                    type="button"
                    onClick={() => {
                      setActivePresetId(null);
                      setForm((p) => ({ ...p, symptomDuration: dur.value }));
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold text-left transition ${
                      active
                        ? 'bg-teal-700 border-teal-700 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
                    }`}
                  >
                    {t(dur.labelEn, dur.labelBn)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Existing Conditions */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">
              {t('3. Existing Medical Conditions', '৩. পূর্ববর্তী বা চলমান রোগ')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {TRIAGE_CONDITIONS.map((cond) => {
                const active = form.existingConditions.includes(cond.value);
                return (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => toggleCondition(cond.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-teal-700 border-teal-700 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
                    }`}
                  >
                    {t(cond.labelEn, cond.labelBn)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section D: Previous Medical History + Optional Vitals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Previous History */}
          <div className="lg:col-span-5 space-y-2">
            <label
              htmlFor="triage-history"
              className="block text-sm font-extrabold text-slate-900"
            >
              {t('4. Previous Medical History (Optional)', '৪. পূর্ববর্তী চিকিৎসার ইতিহাস (ঐচ্ছিক)')}
            </label>
            <textarea
              id="triage-history"
              rows={4}
              value={form.previousHistory}
              onChange={(e) => {
                setActivePresetId(null);
                setForm((p) => ({ ...p, previousHistory: e.target.value }));
              }}
              placeholder={t(
                'e.g., Recent hospitalization, current medications, missed BP doses, or local dengue exposure...',
                'যেমন: সাম্প্রতিক হাসপাতালে ভর্তি, চলমান ওষুধ, বা এলাকায় ডেঙ্গু প্রাদুর্ভাব...'
              )}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          {/* Optional Basic Vitals */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Thermometer className="w-4 h-4 text-teal-700" />
                {t('5. Basic Vitals (Optional)', '৫. প্রাথমিক ভাইটালস (ঐচ্ছিক)')}
              </div>

              <label className="inline-flex items-center gap-2 rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer hover:border-teal-500">
                <input
                  type="checkbox"
                  checked={form.vitalsUnavailable}
                  onChange={(e) => {
                    setActivePresetId(null);
                    setForm((p) => ({ ...p, vitalsUnavailable: e.target.checked }));
                  }}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                {t('Vitals not available', 'ভাইটালস পরিমাপ নেই')}
              </label>
            </div>

            <div
              className={`grid grid-cols-2 sm:grid-cols-4 gap-3 transition-opacity ${
                form.vitalsUnavailable ? 'opacity-45 pointer-events-none' : ''
              }`}
            >
              <div>
                <label
                  htmlFor="vital-temp"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  {t('Temp (°F)', 'তাপমাত্রা (°ফা)')}
                </label>
                <input
                  id="vital-temp"
                  type="number"
                  step="0.1"
                  disabled={form.vitalsUnavailable}
                  value={form.tempF}
                  onChange={(e) => {
                    setActivePresetId(null);
                    setForm((p) => ({ ...p, tempF: e.target.value }));
                  }}
                  placeholder="98.6"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vital-spo2"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  {t('SpO2 (0–100)', 'অক্সিজেন (SpO2)')}
                </label>
                <input
                  id="vital-spo2"
                  type="number"
                  min={50}
                  max={100}
                  disabled={form.vitalsUnavailable}
                  value={form.spo2}
                  onChange={(e) => {
                    setActivePresetId(null);
                    setForm((p) => ({ ...p, spo2: e.target.value }));
                  }}
                  placeholder="98"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vital-bp"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  {t('Systolic BP', 'সিস্টোলিক বিপি')}
                </label>
                <input
                  id="vital-bp"
                  type="number"
                  min={50}
                  max={260}
                  disabled={form.vitalsUnavailable}
                  value={form.systolicBp}
                  onChange={(e) => {
                    setActivePresetId(null);
                    setForm((p) => ({ ...p, systolicBp: e.target.value }));
                  }}
                  placeholder="120"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vital-pulse"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  {t('Pulse (bpm)', 'নাড়ি (bpm)')}
                </label>
                <input
                  id="vital-pulse"
                  type="number"
                  min={30}
                  max={220}
                  disabled={form.vitalsUnavailable}
                  value={form.pulseBpm}
                  onChange={(e) => {
                    setActivePresetId(null);
                    setForm((p) => ({ ...p, pulseBpm: e.target.value }));
                  }}
                  placeholder="78"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {t(
                'No pulse oximeter or thermometer on hand? Check "Vitals not available" — triage safely evaluates symptoms and flags "Unable to Assess" if information is insufficient.',
                'যন্ত্রপাতি না থাকলে "ভাইটালস পরিমাপ নেই" নির্বাচন করুন — তথ্য অসম্পূর্ণ থাকলে নিরাপদে "মূল্যায়ন অসম্ভব" দেখানো হবে।'
              )}
            </p>
          </div>
        </div>

        {/* Submit / Reset Row */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary text-xs sm:text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            {t('Clear & Reset Triage', 'ফর্ম ও ফলাফল রিসেট করুন')}
          </button>

          <button type="submit" className="btn-primary px-6 py-3 text-sm">
            <Activity className="w-4 h-4" />
            {t('Evaluate on Health Risk Bar', 'হেলথ রিস্ক বারে মূল্যায়ন করুন')}
          </button>
        </div>
      </form>

      {/* CROSS-MODULE INTEGRATION OVERVIEW */}
      <section className="card-surface p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-700" />
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
            {t(
              'Direct Care Coordination Integration Across ShasthoSetu',
              'স্বাস্থ্যসেতুর অন্যান্য মডিউলের সাথে সরাসরি সমন্বয়'
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <button
            type="button"
            onClick={() => setActivePage('pathway')}
            className="rounded-xl border border-slate-200 bg-slate-50/80 hover:border-teal-400 hover:bg-teal-50/40 p-3.5 text-left space-y-1.5 transition"
          >
            <div className="font-extrabold text-teal-800 flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              {t('Doctor Finder & Pathway', 'ডাক্তার ও সাশ্রয়ী পথ')}
            </div>
            <p className="text-slate-600 leading-relaxed">
              {t(
                'Auto-carries recommended specialty & district, plus redirects Emergency cases straight to 999.',
                'সুপারিশকৃত বিশেষজ্ঞ ও জেলা নিয়ে যায় এবং জরুরি রোগীদের ৯৯৯-এ সতর্ক করে।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('emergency')}
            className="rounded-xl border border-slate-200 bg-slate-50/80 hover:border-red-400 hover:bg-red-50/40 p-3.5 text-left space-y-1.5 transition"
          >
            <div className="font-extrabold text-red-700 flex items-center gap-1.5">
              <BedDouble className="w-4 h-4" />
              {t('Hospital Bed & ICU Tracker', 'হাসপাতাল বেড ও আইসিইউ')}
            </div>
            <p className="text-slate-600 leading-relaxed">
              {t(
                'Highlights hospitals with matching ICU, CCU, NICU, or Oxygen bed capacity.',
                'উপযুক্ত আইসিইউ, সিসিইউ, এনআইসিইউ বা অক্সিজেন বেডসমৃদ্ধ হাসপাতাল চিহ্নিত করে।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('emergency')}
            className="rounded-xl border border-slate-200 bg-slate-50/80 hover:border-red-400 hover:bg-red-50/40 p-3.5 text-left space-y-1.5 transition"
          >
            <div className="font-extrabold text-red-700 flex items-center gap-1.5">
              <Ambulance className="w-4 h-4" />
              {t('Categorized Ambulance Finder', 'অ্যাম্বুলেন্স ফাইন্ডার')}
            </div>
            <p className="text-slate-600 leading-relaxed">
              {t(
                'Matches required transport tier (ICU, ALS, Oxygen, or Basic) to urgency level.',
                'জরুরিতার স্তর অনুযায়ী প্রয়োজনীয় আইসিইউ, এএলএস, অক্সিজেন বা বেসিক অ্যাম্বুলেন্স দেখায়।'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('agent')}
            className="rounded-xl border border-slate-200 bg-slate-50/80 hover:border-teal-400 hover:bg-teal-50/40 p-3.5 text-left space-y-1.5 transition"
          >
            <div className="font-extrabold text-teal-800 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4" />
              {t('Community Agent Portal', 'কমিউনিটি এজেন্ট পোর্টাল')}
            </div>
            <p className="text-slate-600 leading-relaxed">
              {t(
                'Lets neighborhood agents run structured triage for walk-in non-smartphone patients.',
                'স্মার্টফোনবিহীন রোগীদের জন্য কমিউনিটি এজেন্টরা সরাসরি ট্রায়াজ পরিচালনা করতে পারেন।'
              )}
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};

export default TriagePage;
