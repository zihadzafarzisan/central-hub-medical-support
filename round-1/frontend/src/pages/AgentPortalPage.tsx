import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Database,
  FileText,
  HeartPulse,
  PhoneCall,
  Printer,
  QrCode,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import { HealthPassportCard, ReferralSlipModal } from '../components/core/HealthPassportCard';
import { useApp } from '../context/AppContext';
import { CARE_NEED_OPTIONS, DISTRICTS, INCOME_TIER_OPTIONS } from '../data/mockData';
import { CareNeedCategory, DistrictName, IncomeTier, PatientRecord } from '../types/healthcare';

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
    currentUser,
    patients,
    addPatient,
    setActivePage,
    selectedPatientId: globalSelectedPatientId,
    setSelectedPatientId: setGlobalSelectedPatientId,
    triageAssessment,
    startTriageWithDraft,
  } = useApp();

  const isSignedInAgent = currentUser?.role === 'agent';
  const agentId = isSignedInAgent ? (currentUser.linkedAgentId ?? currentUser.credentialCode) : 'AGT-DHK-014';
  const agentNameEn = isSignedInAgent ? currentUser.displayName : 'Farhana Yasmin';
  const agentNameBn = isSignedInAgent ? currentUser.displayNameBn : 'ফারহানা ইয়াসমিন';
  const agentDistrict: DistrictName = isSignedInAgent ? currentUser.district : 'Savar';
  const agentDistrictMeta = DISTRICTS.find((d) => d.value === agentDistrict);

  const [activeTab, setActiveTab] = useState<'register' | 'patients'>('register');
  const [registryFilter, setRegistryFilter] = useState<'mine' | 'all'>('all');
  const [form, setForm] = useState<IntakeFormState>(() => ({ ...INITIAL_FORM, district: agentDistrict }));
  const [selectedPatientId, setSelectedPatientId] = useState<string>(globalSelectedPatientId ?? patients[0]?.id ?? '');
  const [viewingListCardId, setViewingListCardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [slipModalPatient, setSlipModalPatient] = useState<PatientRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [justRegisteredId, setJustRegisteredId] = useState<string | null>(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, district: agentDistrict }));
  }, [agentDistrict]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const viewingListCardPatient = viewingListCardId ? patients.find((p) => p.id === viewingListCardId) : undefined;

  const myDeskPatients = useMemo(
    () => patients.filter((pt) => pt.registeredByAgentId === agentId),
    [patients, agentId]
  );

  const scopedPatients = registryFilter === 'mine' ? myDeskPatients : patients;

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return scopedPatients;
    return scopedPatients.filter(
      (pt) =>
        pt.fullName.toLowerCase().includes(q) ||
        pt.id.toLowerCase().includes(q) ||
        pt.district.toLowerCase().includes(q) ||
        pt.upazilaOrArea.toLowerCase().includes(q) ||
        pt.phoneOrGuardian.toLowerCase().includes(q)
    );
  }, [scopedPatients, searchQuery]);

  const handleOpenInPatientDb = (pt?: PatientRecord) => {
    const targetId = pt?.id ?? selectedPatient?.id ?? null;
    if (targetId) setGlobalSelectedPatientId(targetId);
    setActivePage('patient-db');
  };

  const handleLaunchTriage = (pt?: PatientRecord) =>
    startTriageWithDraft({
      sourceMode: 'agent',
      patientName: pt?.fullName,
      age: pt?.age,
      district: pt?.district,
      previousHistory: pt?.chiefConcern,
    });

  const setField = <K extends keyof IntakeFormState>(field: K, value: IntakeFormState[K]) => {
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
      phoneOrGuardian: '01715-224490 (Feature phone)',
      emergencyContact: '01715-224490',
      bloodGroup: 'B+',
      knownAllergies: 'Penicillin allergy',
      needCategory: 'fever-dengue',
      chiefConcern: '4 days of high fever and weakness; seeking Dengue NS1 test and low-cost doctor referral',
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
    if (!trimmedName) return setFormError(t('Enter the patient’s full name.', 'রোগীর পূর্ণ নাম লিখুন।'));
    if (!Number.isFinite(numericAge) || numericAge <= 0 || numericAge > 120)
      return setFormError(t('Enter a valid age (1–120).', '১ থেকে ১২০-এর মধ্যে সঠিক বয়স লিখুন।'));
    if (!form.upazilaOrArea.trim() || !form.phoneOrGuardian.trim())
      return setFormError(t('Enter Upazila/Area and Phone or Guardian contact.', 'উপজেলা/এলাকা এবং ফোন বা অভিভাবকের নম্বর দিন।'));
    if (!form.chiefConcern.trim())
      return setFormError(t('Record the patient’s stated symptom or referral note.', 'রোগীর উপসর্গ বা রেফারেল নোট লিখুন।'));
    if (!form.informedConsentGiven)
      return setFormError(t('Informed consent must be confirmed before issuing a Shastho ID.', 'স্বাস্থ্য আইডি তৈরির আগে রোগীর সম্মতি নিশ্চিত করা আবশ্যক।'));

    const needMeta = CARE_NEED_OPTIONS.find((n) => n.value === form.needCategory);
    const created = addPatient({
      fullName: trimmedName,
      age: Math.round(numericAge),
      gender: form.gender,
      district: form.district,
      upazilaOrArea: form.upazilaOrArea.trim(),
      phoneOrGuardian: form.phoneOrGuardian.trim(),
      emergencyContact: form.emergencyContact.trim() || form.phoneOrGuardian.trim().split(' ')[0],
      bloodGroup: form.bloodGroup,
      knownAllergies: form.knownAllergies.trim() || 'None reported',
      needCategory: form.needCategory,
      chiefConcern: form.chiefConcern.trim(),
      incomeTier: form.incomeTier,
      informedConsentGiven: true,
      hasSmartphone: form.hasSmartphone,
      registeredByAgentId: agentId,
      registeredByAgentName: `${agentNameEn} (${agentDistrict} Agent)`,
      registeredFacilityOrPoint: isSignedInAgent ? currentUser.subtitleEn : `Community Health Kiosk (${agentDistrict})`,
      referralSummary: needMeta ? `Ready for ${needMeta.labelEn} coordination (${form.district})` : undefined,
    });

    setSelectedPatientId(created.id);
    setGlobalSelectedPatientId(created.id);
    setJustRegisteredId(created.id);
    setSlipModalPatient(created);
    setForm({ ...INITIAL_FORM, district: agentDistrict });
    setFormError(null);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Compact 1-Row Page Header + Facilitator-Only 1-Line Rule */}
      <header className="no-print medical-page-header py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-[#0F2942] tracking-tight">
                {t('Community Agent Portal', 'কমিউনিটি এজেন্ট পোর্টাল')}
              </h1>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5E6B]">
                <BadgeCheck className="w-3.5 h-3.5" />
                {t(agentNameEn, agentNameBn)} ({agentId}) · {agentDistrictMeta ? t(agentDistrictMeta.labelEn, agentDistrictMeta.labelBn) : agentDistrict}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t(
                'Facilitator-only desk: Agents register patients and coordinate referrals — never diagnose or prescribe. Round 1 simulated data.',
                'শুধুমাত্র সহায়তাকারী ডেস্ক: এজেন্টরা নিবন্ধন ও রেফারেল সমন্বয় করেন — কখনো রোগ নির্ণয় বা প্রেসক্রাইব করেন না। রাউন্ড ১ সিমুলেটেড ডেটা।'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" onClick={() => handleLaunchTriage(selectedPatient)} className="btn-secondary py-2 px-3 text-xs min-h-[38px]">
              <HeartPulse className="w-3.5 h-3.5 text-[#0B5E6B]" />
              {t('Agent Triage', 'এজেন্ট ট্রায়াজ')}
            </button>
            <a href="tel:999" className="btn-emergency py-2 px-3 text-xs min-h-[38px]">
              <PhoneCall className="w-3.5 h-3.5" />
              {t('Call 999', '৯৯৯ কল')}
            </a>
          </div>
        </div>
      </header>

      {triageAssessment && (
        <div className="no-print">
          <HealthRiskBar result={triageAssessment} compact />
        </div>
      )}

      {/* Clean 2-Tab Clinic Desk */}
      <div className="no-print flex items-center gap-1 border-b border-slate-200" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'register'}
          onClick={() => setActiveTab('register')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'register' ? 'border-[#0B5E6B] text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          {t('Register Patient', 'রোগী নিবন্ধন')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'patients'}
          onClick={() => setActiveTab('patients')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'patients' ? 'border-[#0B5E6B] text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'
          }`}
        >
          <Users className="w-4 h-4" />
          {t('Registered Patients', 'নিবন্ধিত রোগী')}
          <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs tabular-nums text-slate-700">{patients.length}</span>
        </button>
      </div>

      {/* TAB 1: REGISTER PATIENT */}
      {activeTab === 'register' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="no-print lg:col-span-7 card-surface p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">{t('Patient Intake Form', 'রোগী নিবন্ধন ফর্ম')}</h2>
              <button type="button" onClick={handleAutofillDemo} className="text-xs font-semibold text-[#0B5E6B] hover:underline inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                {t('Fill example', 'নমুনা পূরণ')}
              </button>
            </div>

            {formError && (
              <div className="clinical-notice-danger flex items-center gap-2 py-2.5 text-xs sm:text-sm font-medium">
                <AlertTriangle className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6">
                  <label htmlFor="patient-name" className="block text-xs font-semibold text-slate-700 mb-1">{t('Full Name *', 'পূর্ণ নাম *')}</label>
                  <input id="patient-name" type="text" value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} placeholder={t('e.g., Rahima Begum', 'যেমন: রহিমা বেগম')} className="medical-input py-2 text-sm" />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="patient-age" className="block text-xs font-semibold text-slate-700 mb-1">{t('Age *', 'বয়স *')}</label>
                  <input id="patient-age" type="number" min={1} max={120} value={form.age} onChange={(e) => setField('age', e.target.value)} placeholder="38" className="medical-input py-2 text-sm tabular-nums" />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="patient-gender" className="block text-xs font-semibold text-slate-700 mb-1">{t('Gender *', 'লিঙ্গ *')}</label>
                  <select id="patient-gender" value={form.gender} onChange={(e) => setField('gender', e.target.value as 'Female' | 'Male' | 'Other')} className="medical-input py-2 text-sm">
                    <option value="Female">{t('Female', 'নারী')}</option>
                    <option value="Male">{t('Male', 'পুরুষ')}</option>
                    <option value="Other">{t('Other', 'অন্যান্য')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="patient-district" className="block text-xs font-semibold text-slate-700 mb-1">{t('District *', 'জেলা *')}</label>
                  <select id="patient-district" value={form.district} onChange={(e) => setField('district', e.target.value as DistrictName)} className="medical-input py-2 text-sm">
                    {DISTRICTS.map((d) => <option key={d.value} value={d.value}>{t(d.labelEn, d.labelBn)}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="patient-area" className="block text-xs font-semibold text-slate-700 mb-1">{t('Upazila / Area *', 'উপজেলা / এলাকা *')}</label>
                  <input id="patient-area" type="text" value={form.upazilaOrArea} onChange={(e) => setField('upazilaOrArea', e.target.value)} placeholder={t('e.g., Ashulia Union, Savar', 'যেমন: আশুলিয়া, সাভার')} className="medical-input py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="patient-phone" className="block text-xs font-semibold text-slate-700 mb-1">{t('Phone / Guardian *', 'ফোন / অভিভাবক *')}</label>
                  <input id="patient-phone" type="text" value={form.phoneOrGuardian} onChange={(e) => setField('phoneOrGuardian', e.target.value)} placeholder="017XX-XXXXXX" className="medical-input py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="patient-emergency" className="block text-xs font-semibold text-slate-700 mb-1">{t('Emergency Contact', 'জরুরি নম্বর')}</label>
                  <input id="patient-emergency" type="text" value={form.emergencyContact} onChange={(e) => setField('emergencyContact', e.target.value)} placeholder="017XX-XXXXXX" className="medical-input py-2 text-sm font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label htmlFor="patient-blood" className="block text-xs font-semibold text-slate-700 mb-1">{t('Blood Group', 'রক্তের গ্রুপ')}</label>
                  <select id="patient-blood" value={form.bloodGroup} onChange={(e) => setField('bloodGroup', e.target.value)} className="medical-input py-2 text-sm">
                    {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="patient-allergies" className="block text-xs font-semibold text-slate-700 mb-1">{t('Known Allergies', 'অ্যালার্জি')}</label>
                  <input id="patient-allergies" type="text" value={form.knownAllergies} onChange={(e) => setField('knownAllergies', e.target.value)} placeholder={t('None reported', 'উল্লেখ নেই')} className="medical-input py-2 text-sm" />
                </div>
                <div className="sm:col-span-5">
                  <label htmlFor="patient-income" className="block text-xs font-semibold text-slate-700 mb-1">{t('Income Tier (Subsidy) *', 'আয়ের স্তর (ভর্তুকি) *')}</label>
                  <select id="patient-income" value={form.incomeTier} onChange={(e) => setField('incomeTier', e.target.value as IncomeTier)} className="medical-input py-2 text-sm">
                    {INCOME_TIER_OPTIONS.map((tier) => <option key={tier.value} value={tier.value}>{t(tier.labelEn, tier.labelBn)}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="patient-need" className="block text-xs font-semibold text-slate-700 mb-1">{t('Care Need *', 'চিকিৎসার প্রয়োজন *')}</label>
                  <select id="patient-need" value={form.needCategory} onChange={(e) => setField('needCategory', e.target.value as CareNeedCategory)} className="medical-input py-2 text-sm">
                    {CARE_NEED_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{t(opt.labelEn, opt.labelBn)}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="w-full flex items-center gap-2 rounded-md bg-slate-50 border border-slate-200 px-3 py-2 min-h-[38px] text-xs font-semibold text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={!form.hasSmartphone} onChange={(e) => setField('hasSmartphone', !e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#0B5E6B]" />
                    {t('No smartphone (Print & 2G SMS)', 'স্মার্টফোন নেই (প্রিন্ট ও এসএমএস)')}
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="patient-concern" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('Patient Stated Concern / Doctor Note (Non-Diagnostic) *', 'রোগীর বিবরণ / ডাক্তারের নোট (রোগ নির্ণয় নয়) *')}
                </label>
                <textarea
                  id="patient-concern"
                  rows={2}
                  value={form.chiefConcern}
                  onChange={(e) => setField('chiefConcern', e.target.value)}
                  placeholder={t('Patient’s own words or doctor referral advice (do not enter agent diagnosis)...', 'রোগীর নিজস্ব বিবরণ বা ডাক্তারের পরামর্শ লিখুন...')}
                  className="medical-input py-2 text-sm"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-r-md bg-[#EBF5F6]/70 border border-teal-200 border-l-4 border-l-[#0B5E6B] p-3 cursor-pointer text-xs text-[#0F2942]">
                <input id="informed-consent" type="checkbox" checked={form.informedConsentGiven} onChange={(e) => setField('informedConsentGiven', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-teal-400 text-[#0B5E6B] shrink-0" />
                <span className="leading-relaxed">
                  <strong>{t('Informed consent confirmed *: ', 'অবহিত সম্মতি নিশ্চিত *: ')}</strong>
                  {t(
                    'Patient/guardian consents to create a random NID-independent Shastho ID and share details only with authorized care providers.',
                    'রোগী/অভিভাবক র‍্যান্ডম এনআইডি-স্বাধীন স্বাস্থ্য আইডি তৈরি ও অনুমোদিত সেবাদাতার সাথে তথ্য বিনিময়ে সম্মতি দিয়েছেন।'
                  )}
                </span>
              </label>

              <button type="submit" disabled={!form.informedConsentGiven} className="btn-primary w-full sm:w-auto px-5 py-2.5 min-h-[42px] text-sm">
                <QrCode className="w-4 h-4" />
                {t('Register & Issue Health Passport', 'নিবন্ধন ও স্বাস্থ্য পাসপোর্ট তৈরি করুন')}
              </button>
            </form>
          </section>

          <aside className="lg:col-span-5 space-y-3">
            {justRegisteredId && selectedPatient?.id === justRegisteredId && (
              <div className="no-print rounded-md bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {t('Issued random NID-independent ID', 'নতুন এনআইডি-স্বাধীন আইডি তৈরি হয়েছে')}:{' '}
                  <strong className="font-mono">{selectedPatient.id}</strong>
                </span>
              </div>
            )}
            {selectedPatient ? (
              <HealthPassportCard
                patient={selectedPatient}
                onOpenSlip={() => setSlipModalPatient(selectedPatient)}
                onOpenPatientDb={() => handleOpenInPatientDb(selectedPatient)}
              />
            ) : (
              <div className="card-surface p-6 text-center text-sm text-slate-500">
                {t('Register a patient to preview their Health Passport.', 'স্বাস্থ্য পাসপোর্ট দেখতে একজন রোগী নিবন্ধন করুন।')}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: REGISTERED PATIENTS */}
      {activeTab === 'patients' && (
        <div className="space-y-4">
          <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
              <div className="inline-flex rounded-md bg-slate-100 p-0.5 border border-slate-200 self-start shrink-0">
                <button
                  type="button"
                  onClick={() => setRegistryFilter('mine')}
                  className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                    registryFilter === 'mine' ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'
                  }`}
                >
                  {t(`My Desk Patients (${myDeskPatients.length})`, `আমার ডেস্কের রোগী (${myDeskPatients.length})`)}
                </button>
                <button
                  type="button"
                  onClick={() => setRegistryFilter('all')}
                  className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                    registryFilter === 'all' ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'
                  }`}
                >
                  {t(`All Registry Patients (${patients.length})`, `সকল নিবন্ধিত রোগী (${patients.length})`)}
                </button>
              </div>
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('Search by name, Shastho ID, district, or phone...', 'নাম, স্বাস্থ্য আইডি, জেলা বা ফোন দিয়ে খুঁজুন...')}
                  className="medical-input pl-9 py-2 text-sm"
                />
              </div>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {t(`Showing ${filteredPatients.length} of ${scopedPatients.length}`, `${scopedPatients.length} জনের মধ্যে ${filteredPatients.length} জন`)}
            </span>
          </div>

          {viewingListCardPatient && (
            <div className="card-surface p-4 space-y-3 border-l-4 border-l-[#0B5E6B]">
              <div className="no-print flex items-center justify-between gap-2">
                <span className="font-serif text-sm font-bold text-[#0F2942]">
                  {t('Health Passport Card', 'স্বাস্থ্য পাসপোর্ট কার্ড')} — {viewingListCardPatient.fullName}
                </span>
                <button type="button" onClick={() => setViewingListCardId(null)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F2942]">
                  <X className="w-4 h-4" />
                  {t('Close', 'বন্ধ করুন')}
                </button>
              </div>
              <div className="max-w-lg">
                <HealthPassportCard
                  patient={viewingListCardPatient}
                  onOpenSlip={() => setSlipModalPatient(viewingListCardPatient)}
                  onOpenPatientDb={() => handleOpenInPatientDb(viewingListCardPatient)}
                />
              </div>
            </div>
          )}

          <section className="no-print card-surface divide-y divide-slate-200">
            {filteredPatients.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 space-y-2.5">
                <p>
                  {registryFilter === 'mine' && !searchQuery.trim()
                    ? t(
                        `No patients registered under ${agentId} yet. Register a patient in Tab 1 or view all registry patients.`,
                        `${agentId}-এর অধীনে এখনো কোনো রোগী নিবন্ধিত হয়নি। প্রথম ট্যাবে নিবন্ধন করুন অথবা সকল নিবন্ধিত রোগী দেখুন।`
                      )
                    : t('No matching patients found.', 'কোনো মিল থাকা রোগী পাওয়া যায়নি।')}
                </p>
                {registryFilter === 'mine' && !searchQuery.trim() && (
                  <div className="flex items-center justify-center gap-2">
                    <button type="button" onClick={() => setActiveTab('register')} className="btn-primary py-1.5 px-3 text-xs">
                      {t('Register Patient', 'রোগী নিবন্ধন')}
                    </button>
                    <button type="button" onClick={() => setRegistryFilter('all')} className="btn-secondary py-1.5 px-3 text-xs">
                      {t('View All Registry', 'সকল নিবন্ধিত দেখুন')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              filteredPatients.map((pt) => {
                const needObj = CARE_NEED_OPTIONS.find((n) => n.value === pt.needCategory);
                const isViewing = viewingListCardId === pt.id;
                return (
                  <div key={pt.id} className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${isViewing ? 'bg-[#EBF5F6]/50' : 'hover:bg-slate-50/70'}`}>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#0F2942]">{pt.fullName}</span>
                        <span className="font-mono text-xs font-bold text-[#0B5E6B] bg-[#EBF5F6] border border-teal-200 px-2 py-0.5 rounded">{pt.id}</span>
                        {!pt.hasSmartphone && (
                          <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                            {t('Print / SMS', 'প্রিন্ট / এসএমএস')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {pt.age} {t('yrs', 'বছর')} · {pt.gender} · {pt.district} ({pt.upazilaOrArea}) · {needObj ? t(needObj.labelEn, needObj.labelBn) : pt.needCategory} · <span className="font-mono text-[11px] text-slate-500">{pt.registeredByAgentId}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPatientId(pt.id);
                          setGlobalSelectedPatientId(pt.id);
                          setViewingListCardId(isViewing ? null : pt.id);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isViewing ? 'bg-[#0B5E6B] border-[#084C57] text-white' : 'bg-white border-slate-300 text-[#0F2942] hover:border-[#0B5E6B]'
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        {t('View Card', 'কার্ড দেখুন')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPatientId(pt.id);
                          setSlipModalPatient(pt);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0B5E6B] transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#0B5E6B]" />
                        {t('Print / SMS Slip', 'প্রিন্ট / এসএমএস স্লিপ')}
                      </button>
                      <button type="button" onClick={() => handleOpenInPatientDb(pt)} className="btn-primary py-1.5 px-3 text-xs">
                        <Database className="w-3.5 h-3.5" />
                        {t('Open Records', 'রেকর্ড খুলুন')}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      )}

      <ReferralSlipModal patient={slipModalPatient} onClose={() => setSlipModalPatient(null)} />
    </div>
  );
};

export default AgentPortalPage;
