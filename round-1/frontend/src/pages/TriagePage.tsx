import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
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

const VITAL_FIELDS: Array<{
  key: 'tempF' | 'spo2' | 'systolicBp' | 'pulseBpm';
  id: string;
  labelEn: string;
  labelBn: string;
  placeholder: string;
  min?: number;
  max?: number;
  step?: string;
}> = [
  { key: 'tempF', id: 'vital-temp', labelEn: 'Temp (°F)', labelBn: 'তাপমাত্রা (°ফা)', placeholder: '98.6', step: '0.1' },
  { key: 'spo2', id: 'vital-spo2', labelEn: 'SpO2 (0–100)', labelBn: 'অক্সিজেন (SpO2)', placeholder: '98', min: 50, max: 100 },
  { key: 'systolicBp', id: 'vital-bp', labelEn: 'Systolic BP', labelBn: 'সিস্টোলিক বিপি', placeholder: '120', min: 50, max: 260 },
  { key: 'pulseBpm', id: 'vital-pulse', labelEn: 'Pulse (bpm)', labelBn: 'নাড়ি (bpm)', placeholder: '78', min: 30, max: 220 },
];

const parseOptNum = (raw: string): number | undefined => {
  const n = Number(raw.trim());
  return raw.trim() && Number.isFinite(n) ? n : undefined;
};

const inputToFormState = (input: Partial<TriageAssessmentInput>): TriageFormState => ({
  sourceMode: input.sourceMode ?? 'self',
  patientName: input.patientName ?? '',
  district: input.district ?? 'Dhaka',
  age: input.age !== undefined ? String(input.age) : '',
  symptoms: input.symptoms ? [...input.symptoms] : [],
  symptomDuration: input.symptomDuration ?? '1-3d',
  existingConditions: input.existingConditions?.length ? [...input.existingConditions] : ['none'],
  previousHistory: input.previousHistory ?? '',
  vitalsUnavailable: input.vitals?.vitalsUnavailable ?? false,
  tempF: input.vitals?.tempF !== undefined ? String(input.vitals.tempF) : '',
  spo2: input.vitals?.spo2 !== undefined ? String(input.vitals.spo2) : '',
  systolicBp: input.vitals?.systolicBp !== undefined ? String(input.vitals.systolicBp) : '',
  pulseBpm: input.vitals?.pulseBpm !== undefined ? String(input.vitals.pulseBpm) : '',
});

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

  const [form, setForm] = useState<TriageFormState>(() =>
    triageDraftInput
      ? inputToFormState(triageDraftInput)
      : triageAssessment
        ? inputToFormState(triageAssessment.input)
        : DEFAULT_FORM
  );
  const [prefilledNotice, setPrefilledNotice] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!triageDraftInput) return;
    setForm(inputToFormState(triageDraftInput));
    setActivePresetId(null);
    setPrefilledNotice(triageDraftInput.patientName || 'Community Agent Session');
    clearTriageDraft();
  }, [triageDraftInput, clearTriageDraft]);

  const redFlagSymptoms = TRIAGE_SYMPTOMS.filter((s) => s.group === 'red_flag');
  const generalSymptoms = TRIAGE_SYMPTOMS.filter((s) => s.group !== 'red_flag');

  const updateField = <K extends keyof TriageFormState>(key: K, val: TriageFormState[K]) => {
    setActivePresetId(null);
    setForm((prev) => ({ ...prev, [key]: val }));
  };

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
      if (cond === 'none') return { ...prev, existingConditions: ['none'] };
      const base = prev.existingConditions.filter((c) => c !== 'none');
      const next = base.includes(cond) ? base.filter((c) => c !== cond) : [...base, cond];
      return { ...prev, existingConditions: next.length ? next : ['none'] };
    });
  };

  const scrollToResult = () =>
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    runTriageAssessment({
      sourceMode: form.sourceMode,
      patientName: form.patientName.trim() || undefined,
      district: form.district,
      age: parseOptNum(form.age),
      symptoms: form.symptoms,
      symptomDuration: form.symptomDuration,
      existingConditions: form.existingConditions,
      previousHistory: form.previousHistory.trim() || undefined,
      vitals: {
        vitalsUnavailable: form.vitalsUnavailable,
        tempF: form.vitalsUnavailable ? undefined : parseOptNum(form.tempF),
        spo2: form.vitalsUnavailable ? undefined : parseOptNum(form.spo2),
        systolicBp: form.vitalsUnavailable ? undefined : parseOptNum(form.systolicBp),
        pulseBpm: form.vitalsUnavailable ? undefined : parseOptNum(form.pulseBpm),
      },
    });
    scrollToResult();
  };

  const handleApplyPreset = (preset: TriagePreset) => {
    setForm(inputToFormState(preset.input));
    setActivePresetId(preset.id);
    setPrefilledNotice(null);
    runTriageAssessment(preset.input);
    scrollToResult();
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    setActivePresetId(null);
    setPrefilledNotice(null);
    clearTriageAssessment();
  };

  const optionalSummary = [
    form.district,
    form.age ? `${form.age}y` : null,
    form.vitalsUnavailable
      ? t('No vitals', 'ভাইটালস নেই')
      : form.tempF || form.spo2 || form.systolicBp || form.pulseBpm
        ? t('Vitals set', 'ভাইটালস যুক্ত')
        : null,
  ].filter(Boolean);

  return (
    <div className="space-y-4 pb-8">
      {/* Compact 1-Row Page Header */}
      <header className="medical-page-header py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#0F2942] tracking-tight">
              {t('Symptom Triage', 'লক্ষণ ট্রায়াজ')}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {t(
                'Sort symptoms into 5 urgency tiers to know when to call 999 or see a doctor.',
                '৫টি জরুরিতার স্তর যাচাই করে জানুন কখন ৯৯৯ কল করতে হবে বা ডাক্তার দেখাতে হবে।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div role="group" aria-label={t('Triage mode', 'ট্রায়াজ মোড')} className="inline-flex rounded-md bg-slate-100 p-0.5 border border-slate-200">
              {(['self', 'agent'] as TriageSourceMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateField('sourceMode', mode)}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold min-h-[34px] transition-colors ${
                    form.sourceMode === mode ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'
                  }`}
                >
                  {mode === 'self' ? <User className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                  {mode === 'self' ? t('Self', 'নিজে') : t('Agent', 'এজেন্ট')}
                </button>
              ))}
            </div>
            <a href="tel:999" className="btn-emergency py-2 px-3 text-xs min-h-[38px]">
              <PhoneCall className="w-3.5 h-3.5" />
              {t('Call 999', '৯৯৯ কল')}
            </a>
          </div>
        </div>
      </header>

      {/* Single Concise Non-Diagnostic Notice */}
      <div className="clinical-notice-warn flex items-start gap-2.5 py-2.5 text-xs sm:text-sm">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-snug">
          {t(
            'Non-diagnostic triage preview (Round 1 simulated): sorts into 5 urgency tiers with no % risk score and shows "Unable to Assess" if information is incomplete.',
            'রোগ নির্ণয় নয় (রাউন্ড ১ সিমুলেটেড): ৫টি জরুরিতার স্তর দেখায়, কোনো % ঝুঁকি স্কোর দেয় না এবং তথ্য অসম্পূর্ণ থাকলে "মূল্যায়ন অসম্ভব" দেখায়।'
          )}
        </p>
      </div>

      {prefilledNotice && (
        <div className="clinical-notice flex flex-wrap items-center justify-between gap-2 py-2 text-xs sm:text-sm">
          <span>
            <strong className="text-[#0F2942]">{t('Agent handoff:', 'এজেন্ট তথ্য:')}</strong> {prefilledNotice}
          </span>
          <button type="button" onClick={() => setActivePage('agent')} className="text-xs font-semibold text-[#0B5E6B] hover:underline">
            {t('Back to Agent Portal', 'এজেন্ট পোর্টালে ফিরুন')}
          </button>
        </div>
      )}

      {/* 1-Line Example Strip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-600">{t('Load example:', 'নমুনা দেখুন:')}</span>
        {TRIAGE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handleApplyPreset(preset)}
            className={`rounded-md border px-2.5 py-1.5 font-semibold transition-colors ${
              activePresetId === preset.id
                ? 'bg-[#0B5E6B] border-[#084C57] text-white'
                : preset.expectedUrgency === 'emergency'
                  ? 'bg-white border-red-200 text-red-800 hover:bg-red-50'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B5E6B] hover:bg-[#EBF5F6]/50'
            }`}
          >
            {t(preset.titleEn, preset.titleBn)}
          </button>
        ))}
      </div>

      {/* Focused Symptom Intake Form */}
      <form onSubmit={handleEvaluate} className="card-surface p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#B91C1C] flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              {t('Emergency Danger Signs (Immediate 999)', 'জরুরি বিপদচিহ্ন (তাৎক্ষণিক ৯৯৯)')}
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {t(`${form.symptoms.length} selected`, `${form.symptoms.length}টি নির্বাচিত`)}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {redFlagSymptoms.map((sym) => {
              const checked = form.symptoms.includes(sym.id);
              return (
                <label
                  key={sym.id}
                  className={`flex items-center gap-2.5 rounded-md border px-3 py-2 min-h-[40px] cursor-pointer transition-colors text-xs sm:text-sm ${
                    checked
                      ? 'bg-[#B91C1C] border-red-800 text-white font-semibold'
                      : 'bg-red-50/30 border-red-200 text-slate-900 hover:border-red-400'
                  }`}
                >
                  <input type="checkbox" checked={checked} onChange={() => toggleSymptom(sym.id)} className="h-4 w-4 rounded border-red-300 text-[#B91C1C] shrink-0" />
                  <span className="leading-snug">{t(sym.labelEn, sym.labelBn)}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2942] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0B5E6B] shrink-0" />
            {t('Warning & General Symptoms', 'সতর্কতামূলক ও সাধারণ লক্ষণসমূহ')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {generalSymptoms.map((sym) => {
              const checked = form.symptoms.includes(sym.id);
              const isWarn = sym.group === 'warning';
              return (
                <label
                  key={sym.id}
                  className={`flex items-center gap-2.5 rounded-md border px-3 py-2 min-h-[40px] cursor-pointer transition-colors text-xs sm:text-sm ${
                    checked
                      ? isWarn
                        ? 'bg-orange-700 border-orange-800 text-white font-semibold'
                        : 'bg-[#0B5E6B] border-[#084C57] text-white font-semibold'
                      : isWarn
                        ? 'bg-orange-50/30 border-orange-200 text-slate-900 hover:border-orange-400'
                        : 'bg-white border-slate-200 text-slate-900 hover:border-[#0B5E6B]/60'
                  }`}
                >
                  <input type="checkbox" checked={checked} onChange={() => toggleSymptom(sym.id)} className="h-4 w-4 rounded border-slate-300 text-[#0B5E6B] shrink-0" />
                  <span className="leading-snug flex-1">{t(sym.labelEn, sym.labelBn)}</span>
                  {isWarn && !checked && <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                </label>
              );
            })}
          </div>
        </div>

        {/* Collapsible Optional Details */}
        <details className="group rounded-md border border-slate-200 bg-slate-50/70">
          <summary className="flex items-center justify-between gap-2 px-4 py-2.5 cursor-pointer list-none select-none text-sm font-semibold text-[#0F2942] hover:bg-slate-100/60 rounded-md">
            <span>{t('Add age, duration, conditions or vitals (optional)', 'বয়স, সময়কাল, পূর্ববর্তী রোগ বা ভাইটালস যোগ করুন (ঐচ্ছিক)')}</span>
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>{optionalSummary.join(' · ')}</span>
              <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>

          <div className="px-4 pb-4 pt-3 border-t border-slate-200 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="triage-name" className="block text-xs font-semibold text-slate-700 mb-1">{t('Patient Name', 'রোগীর নাম')}</label>
                <input id="triage-name" type="text" value={form.patientName} onChange={(e) => updateField('patientName', e.target.value)} placeholder={t('Optional', 'ঐচ্ছিক')} className="medical-input py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="triage-age" className="block text-xs font-semibold text-slate-700 mb-1">{t('Age (Years)', 'বয়স (বছর)')}</label>
                <input id="triage-age" type="number" min={0} max={120} value={form.age} onChange={(e) => updateField('age', e.target.value)} placeholder="45" className="medical-input py-2 text-sm tabular-nums" />
              </div>
              <div>
                <label htmlFor="triage-district" className="block text-xs font-semibold text-slate-700 mb-1">{t('District', 'জেলা')}</label>
                <select id="triage-district" value={form.district} onChange={(e) => updateField('district', e.target.value as DistrictName)} className="medical-input py-2 text-sm">
                  {DISTRICTS.map((d) => <option key={d.value} value={d.value}>{t(d.labelEn, d.labelBn)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="triage-duration" className="block text-xs font-semibold text-slate-700 mb-1">{t('Duration', 'সময়কাল')}</label>
                <select id="triage-duration" value={form.symptomDuration} onChange={(e) => updateField('symptomDuration', e.target.value as TriageDuration)} className="medical-input py-2 text-sm">
                  {TRIAGE_DURATIONS.map((dur) => <option key={dur.value} value={dur.value}>{t(dur.labelEn, dur.labelBn)}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">{t('Existing Conditions', 'পূর্ববর্তী রোগ')}</div>
              <div className="flex flex-wrap gap-1.5">
                {TRIAGE_CONDITIONS.map((cond) => (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => toggleCondition(cond.value)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      form.existingConditions.includes(cond.value)
                        ? 'bg-[#0B5E6B] border-[#084C57] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B5E6B]'
                    }`}
                  >
                    {t(cond.labelEn, cond.labelBn)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">{t('Vitals (if measured)', 'ভাইটালস (পরিমাপ থাকলে)')}</span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.vitalsUnavailable} onChange={(e) => updateField('vitalsUnavailable', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#0B5E6B]" />
                  {t('Vitals not available', 'ভাইটালস পরিমাপ নেই')}
                </label>
              </div>
              <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 transition-opacity ${form.vitalsUnavailable ? 'opacity-45 pointer-events-none' : ''}`}>
                {VITAL_FIELDS.map((vf) => (
                  <div key={vf.key}>
                    <label htmlFor={vf.id} className="block text-[11px] font-medium text-slate-600 mb-1">{t(vf.labelEn, vf.labelBn)}</label>
                    <input
                      id={vf.id}
                      type="number"
                      min={vf.min}
                      max={vf.max}
                      step={vf.step}
                      disabled={form.vitalsUnavailable}
                      value={form[vf.key]}
                      onChange={(e) => updateField(vf.key, e.target.value)}
                      placeholder={vf.placeholder}
                      className="medical-input py-2 text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="triage-history" className="block text-xs font-semibold text-slate-700 mb-1">{t('Brief Medical History', 'সংক্ষিপ্ত চিকিৎসার ইতিহাস')}</label>
              <input
                id="triage-history"
                type="text"
                value={form.previousHistory}
                onChange={(e) => updateField('previousHistory', e.target.value)}
                placeholder={t('Recent hospitalization, medications, or local dengue exposure...', 'সাম্প্রতিক হাসপাতালে ভর্তি, চলমান ওষুধ বা ডেঙ্গু প্রাদুর্ভাব...')}
                className="medical-input py-2 text-sm"
              />
            </div>
          </div>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button type="submit" className="btn-primary px-6 py-2.5 min-h-[44px] text-sm">
            <Activity className="w-4 h-4" />
            {t('Check Urgency', 'জরুরিতা যাচাই করুন')}
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary min-h-[40px] py-2 px-3.5 text-xs sm:text-sm">
            <RotateCcw className="w-3.5 h-3.5" />
            {t('Reset', 'রিসেট')}
          </button>
        </div>
      </form>

      {/* Calm 5-Tier Urgency Result */}
      <div ref={resultRef}>
        <HealthRiskBar result={triageAssessment} showActions />
      </div>
    </div>
  );
};

export default TriagePage;
