import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Fingerprint,
  HelpCircle,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_NEED_OPTIONS, DISTRICTS, INCOME_TIER_OPTIONS } from '../../data/mockData';
import {
  CareNeedCategory,
  DistrictName,
  IncomeTier,
  PatientRecord,
  RegistrationChannel,
} from '../../types/healthcare';
import ShasthoIdCard from './ShasthoIdCard';

const BLOOD_GROUPS = ['O+', 'B+', 'A+', 'AB+', 'O-', 'B-', 'A-', 'AB-', 'Unknown'];

interface RegistrationFormState {
  fullName: string;
  age: string;
  gender: 'Female' | 'Male' | 'Other';
  district: DistrictName;
  upazilaOrArea: string;
  phoneOrGuardian: string;
  emergencyContact: string;
  bloodGroup: string;
  knownAllergies: string;
  chronicCondition: string;
  needCategory: CareNeedCategory;
  chiefConcern: string;
  incomeTier: IncomeTier;
  hasSmartphone: boolean;
  informedConsentGiven: boolean;
}

const makeInitialForm = (channel: RegistrationChannel): RegistrationFormState => ({
  fullName: '',
  age: '',
  gender: 'Female',
  district: 'Dhaka',
  upazilaOrArea: '',
  phoneOrGuardian: '',
  emergencyContact: '',
  bloodGroup: 'O+',
  knownAllergies: 'None reported',
  chronicCondition: '',
  needCategory: 'general-medicine',
  chiefConcern: '',
  incomeTier: channel === 'agent' ? 'low' : 'lower-middle',
  hasSmartphone: channel === 'self',
  informedConsentGiven: false,
});

interface DualRegistrationHubProps {
  onPatientCreated: (patient: PatientRecord) => void;
  onInspectPatient: (patient: PatientRecord) => void;
  onOpenSlip: (patient: PatientRecord) => void;
}

export const DualRegistrationHub: React.FC<DualRegistrationHubProps> = ({
  onPatientCreated,
  onInspectPatient,
  onOpenSlip,
}) => {
  const { t, addPatient } = useApp();

  const [channel, setChannel] = useState<RegistrationChannel>('self');
  const [form, setForm] = useState<RegistrationFormState>(() => makeInitialForm('self'));
  const [formError, setFormError] = useState<string | null>(null);
  const [createdPatient, setCreatedPatient] = useState<PatientRecord | null>(null);
  const [showNidExplainer, setShowNidExplainer] = useState<boolean>(false);

  const handleSwitchChannel = (nextChannel: RegistrationChannel) => {
    setChannel(nextChannel);
    setForm((prev) => ({
      ...prev,
      hasSmartphone: nextChannel === 'self',
      incomeTier: nextChannel === 'agent' ? 'low' : prev.incomeTier,
    }));
    setFormError(null);
  };

  const handleFieldChange = <K extends keyof RegistrationFormState>(
    field: K,
    value: RegistrationFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const handleFillDemo = () => {
    if (channel === 'self') {
      setForm({
        fullName: 'Farzana Yasmin Mitu',
        age: '29',
        gender: 'Female',
        district: 'Chattogram',
        upazilaOrArea: 'Panchlaish, Chattogram',
        phoneOrGuardian: '01718-550912 (Personal Mobile)',
        emergencyContact: '01718-550913',
        bloodGroup: 'A+',
        knownAllergies: 'None reported',
        chronicCondition: 'Hypothyroidism (Levothyroxine 50mcg)',
        needCategory: 'general-medicine',
        chiefConcern: 'Setting up reusable Shastho ID for clinic visits without repeat forms',
        incomeTier: 'lower-middle',
        hasSmartphone: true,
        informedConsentGiven: true,
      });
    } else {
      setForm({
        fullName: 'Abdul Karim Mia',
        age: '58',
        gender: 'Male',
        district: 'Rangpur',
        upazilaOrArea: 'Mithapukur Union, Rangpur',
        phoneOrGuardian: '01714-339021 (Feature phone — Son: Hasan)',
        emergencyContact: '01714-339021',
        bloodGroup: 'O+',
        knownAllergies: 'Penicillin allergy',
        chronicCondition: 'Type 2 Diabetes (Oral medication)',
        needCategory: 'diabetes-followup',
        chiefConcern:
          'Needs quarterly diabetes follow-up & printed Shastho ID card for Rangpur MCH OPD',
        incomeTier: 'low',
        hasSmartphone: false,
        informedConsentGiven: true,
      });
    }
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.fullName.trim();
    const numericAge = Number(form.age);

    if (!trimmedName) {
      setFormError(t('Please enter the patient’s full name.', 'অনুগ্রহ করে রোগীর পূর্ণ নাম লিখুন।'));
      return;
    }
    if (!Number.isFinite(numericAge) || numericAge <= 0 || numericAge > 120) {
      setFormError(
        t(
          'Please enter a valid age between 1 and 120.',
          'অনুগ্রহ করে ১ থেকে ১২০-এর মধ্যে সঠিক বয়স লিখুন।'
        )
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
    if (!form.informedConsentGiven) {
      setFormError(
        t(
          'Explicit informed consent is mandatory before generating a Shastho ID.',
          'স্বাস্থ্য আইডি তৈরির আগে স্পষ্ট অবহিত সম্মতি নিশ্চিত করা বাধ্যতামূলক।'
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
      chiefConcern:
        form.chiefConcern.trim() ||
        `Enrolled via ${channel === 'self' ? 'Patient Self-Registration' : 'Community Healthcare Agent'} (${needMeta?.labelEn ?? 'General Care'})`,
      incomeTier: form.incomeTier,
      informedConsentGiven: true,
      hasSmartphone: form.hasSmartphone,
      registrationChannel: channel,
      registeredByAgentId: channel === 'self' ? 'SELF-PORTAL' : 'AGT-DHK-014',
      registeredByAgentName:
        channel === 'self'
          ? 'Self-Registered via ShasthoSetu Portal'
          : 'Farhana Yasmin (Verified Community Agent)',
      registeredFacilityOrPoint:
        channel === 'self'
          ? `ShasthoSetu Self-Registration Portal (${form.district})`
          : `Motijheel / ${form.district} Community Health Kiosk (AGT-DHK-014)`,
      chronicConditions: form.chronicCondition.trim() ? [form.chronicCondition.trim()] : [],
      referralSummary: needMeta
        ? `Ready for ${needMeta.labelEn} across participating ${form.district} providers`
        : undefined,
    });

    setCreatedPatient(created);
    onPatientCreated(created);
    setForm(makeInitialForm(channel));
    setFormError(null);
  };

  return (
    <section className="card-surface p-5 sm:p-6 space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {t(
                  'Dual Registration Hub — One Shastho ID Across All Providers',
                  'দ্বৈত নিবন্ধন হাব — সব প্রতিষ্ঠানের জন্য একটি স্বাস্থ্য আইডি'
                )}
              </h2>
              <button
                type="button"
                onClick={() => setShowNidExplainer((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 transition"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {t('Why Random & NID-Independent?', 'কেন র‍্যান্ডম ও এনআইডি-স্বাধীন?')}
              </button>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {t(
                'Patients can self-register directly OR register via a Community Healthcare Agent (no smartphone required). Register once — eliminate repeated intake forms everywhere.',
                'রোগীরা নিজে নিবন্ধন করতে পারেন অথবা কমিউনিটি হেলথকেয়ার এজেন্টের মাধ্যমে (স্মার্টফোন ছাড়াই) নিবন্ধন করতে পারেন। একবার নিবন্ধন করলেই সব সংযুক্ত প্রতিষ্ঠানে ব্যবহার করা যাবে।'
              )}
            </p>
          </div>
        </div>

        {/* Interactive Channel Mode Switcher */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => handleSwitchChannel('self')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              channel === 'self'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            {t('Patient Self-Registration', 'রোগীর স্ব-নিবন্ধন')}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchChannel('agent')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              channel === 'agent'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            {t('Agent-Assisted Registration', 'এজেন্ট-সহায়িত নিবন্ধন')}
          </button>
        </div>
      </div>

      {/* Expandable "Why Random & NID-Independent?" Privacy Explainer */}
      {showNidExplainer && (
        <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 sm:p-5 border border-slate-700 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-300">
              <Fingerprint className="w-4 h-4 shrink-0" />
              {t(
                'Privacy-by-Design: Why Shastho ID Is Randomly Generated & Independent of National ID (NID)',
                'গোপনীয়তা-ভিত্তিক নকশা: কেন স্বাস্থ্য আইডি র‍্যান্ডম এবং জাতীয় পরিচয়পত্র (এনআইডি) থেকে সম্পূর্ণ আলাদা'
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowNidExplainer(false)}
              className="text-xs font-bold text-slate-400 hover:text-white"
            >
              {t('Hide', 'লুকান')}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3 space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t('1. Zero NID Exposure', '১. এনআইডি সুরক্ষিত থাকে')}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {t(
                  'Format SHS-XXXX-XXXX uses cryptographically random unambiguous characters. It never embeds NID numbers, birth year, phone number, or district codes — preventing identity correlation or stigma.',
                  'SHS-XXXX-XXXX ফরম্যাটটি সম্পূর্ণ র‍্যান্ডম অক্ষর-সংখ্যা দিয়ে তৈরি। এতে এনআইডি, জন্মসাল বা ফোন নম্বর যুক্ত থাকে না।'
                )}
              </p>
            </div>
            <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3 space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-teal-400" />
                {t('2. Inclusive for Children & Rural Citizens', '২. শিশু ও এনআইডিবিহীন নাগরিকদের জন্য অন্তর্ভুক্তিমূলক')}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {t(
                  'Minors, expectant mothers without NID on hand, or rural walk-in patients can still receive a lifelong Shastho ID via Community Agents without barriers.',
                  'শিশু বা এনআইডি সাথে না থাকা গ্রামীণ রোগীরাও কমিউনিটি এজেন্টের মাধ্যমে বাধাহীনভাবে আজীবন ব্যবহারযোগ্য স্বাস্থ্য আইডি পেতে পারেন।'
                )}
              </p>
            </div>
            <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3 space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-300" />
                {t('3. Identifier ≠ Authorization', '৩. আইডি মানেই অ্যাক্সেস নয়')}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {t(
                  'Even if someone reads a printed Shastho ID card or scans its QR code, medical records remain strictly locked behind patient consent & verified role permissions.',
                  'কেউ প্রিন্ট কার্ড বা কিউআর কোড দেখলেও রোগীর সম্মতি ও অনুমোদিত ভূমিকা ছাড়া কোনো চিকিৎসা তথ্য দেখতে পারবে না।'
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Channel Context Strip */}
      {channel === 'agent' ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold">
                {t('Agent-Assisted Station Active: ', 'এজেন্ট-সহায়িত স্টেশন সক্রিয়: ')}
              </strong>
              <span>
                {t(
                  'Farhana Yasmin (AGT-DHK-014 • Motijheel Kiosk). Agents receive navigation-only scope on intake — clinical records remain locked and agents NEVER diagnose or prescribe.',
                  'ফারহানা ইয়াসমিন (AGT-DHK-014 • মতিঝিল কিয়স্ক)। এজেন্টরা শুধু নেভিগেশন অনুমতি পান — ক্লিনিক্যাল তথ্য লক থাকে এবং এজেন্টরা কখনোই রোগ নির্ণয় করেন না।'
                )}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-amber-300 px-2.5 py-1 text-[11px] font-mono font-bold text-amber-900 shrink-0 self-start sm:self-auto">
            <BadgeCheck className="w-3.5 h-3.5 text-teal-700" />
            AGT-DHK-014
          </span>
        </div>
      ) : (
        <div className="rounded-2xl bg-teal-50/70 border border-teal-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-teal-950">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold">
                {t('Direct Patient Self-Registration Portal: ', 'রোগীর সরাসরি স্ব-নিবন্ধন পোর্টাল: ')}
              </strong>
              <span>
                {t(
                  'You own your Shastho ID and consent controls. Clinical access starts LOCKED for every external doctor until you approve an OTP consent request.',
                  'আপনি নিজেই আপনার স্বাস্থ্য আইডি ও সম্মতির মালিক। আপনি ওটিপি সম্মতি না দেওয়া পর্যন্ত কোনো ডাক্তার আপনার চিকিৎসা তথ্য দেখতে পারবেন না।'
                )}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-bold text-teal-800 shrink-0">
            {t('Zero NID Required', 'এনআইডি বাধ্যতামূলক নয়')}
          </span>
        </div>
      )}

      {/* Two-Column Body: Form (Left) + Generated Shastho ID Card Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              {channel === 'self'
                ? t('Self-Registration Details', 'স্ব-নিবন্ধনের তথ্য')
                : t('Agent Intake Details (No Smartphone Needed)', 'এজেন্ট নিবন্ধন তথ্য (স্মার্টফোন ছাড়াই)')}
            </span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 text-xs font-bold text-teal-800 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t('Fill Demo Patient', 'ডেমো তথ্য পূরণ করুন')}
            </button>
          </div>

          {formError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Name, Age, Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label htmlFor="db-reg-name" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Patient Full Name *', 'রোগীর পূর্ণ নাম *')}
              </label>
              <input
                id="db-reg-name"
                type="text"
                value={form.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder={t('e.g., Farzana Yasmin Mitu', 'যেমন: ফারজানা ইয়াসমিন মিতু')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="db-reg-age" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Age *', 'বয়স *')}
              </label>
              <input
                id="db-reg-age"
                type="number"
                min={1}
                max={120}
                value={form.age}
                onChange={(e) => handleFieldChange('age', e.target.value)}
                placeholder="32"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="db-reg-gender"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t('Gender *', 'লিঙ্গ *')}
              </label>
              <select
                id="db-reg-gender"
                value={form.gender}
                onChange={(e) =>
                  handleFieldChange('gender', e.target.value as 'Female' | 'Male' | 'Other')
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="Female">{t('Female', 'নারী')}</option>
                <option value="Male">{t('Male', 'পুরুষ')}</option>
                <option value="Other">{t('Other', 'অন্যান্য')}</option>
              </select>
            </div>
          </div>

          {/* District & Upazila/Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="db-reg-district"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t('District *', 'জেলা *')}
              </label>
              <select
                id="db-reg-district"
                value={form.district}
                onChange={(e) => handleFieldChange('district', e.target.value as DistrictName)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {t(d.labelEn, d.labelBn)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="db-reg-area" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Upazila / Area *', 'উপজেলা / এলাকা *')}
              </label>
              <input
                id="db-reg-area"
                type="text"
                value={form.upazilaOrArea}
                onChange={(e) => handleFieldChange('upazilaOrArea', e.target.value)}
                placeholder={t('e.g., Panchlaish, Chattogram', 'যেমন: পাঁচলাইশ, চট্টগ্রাম')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          {/* Phone & Blood Group & Income Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label htmlFor="db-reg-phone" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Phone / Guardian Contact *', 'ফোন / অভিভাবকের নম্বর *')}
              </label>
              <input
                id="db-reg-phone"
                type="text"
                value={form.phoneOrGuardian}
                onChange={(e) => handleFieldChange('phoneOrGuardian', e.target.value)}
                placeholder="017XX-XXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="db-reg-blood" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Blood Group', 'রক্তের গ্রুপ')}
              </label>
              <select
                id="db-reg-blood"
                value={form.bloodGroup}
                onChange={(e) => handleFieldChange('bloodGroup', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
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
                htmlFor="db-reg-income"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t('Income Tier (Subsidy Match)', 'আয়ের স্তর (ভর্তুকি যাচাই)')}
              </label>
              <select
                id="db-reg-income"
                value={form.incomeTier}
                onChange={(e) => handleFieldChange('incomeTier', e.target.value as IncomeTier)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {INCOME_TIER_OPTIONS.map((tier) => (
                  <option key={tier.value} value={tier.value}>
                    {t(tier.labelEn, tier.labelBn)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Allergies, Chronic Condition, Care Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="db-reg-allergies"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t('Known Allergies', 'পরিচিত অ্যালার্জি')}
              </label>
              <input
                id="db-reg-allergies"
                type="text"
                value={form.knownAllergies}
                onChange={(e) => handleFieldChange('knownAllergies', e.target.value)}
                placeholder={t('e.g., Penicillin / None', 'যেমন: পেনিসিলিন / নেই')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="db-reg-chronic"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t('Chronic Condition (Optional)', 'দীর্ঘমেয়াদি রোগ (ঐচ্ছিক)')}
              </label>
              <input
                id="db-reg-chronic"
                type="text"
                value={form.chronicCondition}
                onChange={(e) => handleFieldChange('chronicCondition', e.target.value)}
                placeholder={t('e.g., Type 2 Diabetes', 'যেমন: ডায়াবেটিস / উচ্চ রক্তচাপ')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="db-reg-need" className="block text-xs font-bold text-slate-700 mb-1">
                {t('Primary Care Focus', 'প্রাথমিক চিকিৎসার প্রয়োজন')}
              </label>
              <select
                id="db-reg-need"
                value={form.needCategory}
                onChange={(e) =>
                  handleFieldChange('needCategory', e.target.value as CareNeedCategory)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {CARE_NEED_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(opt.labelEn, opt.labelBn)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Non-Smartphone Printed / SMS Card Option */}
          <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 cursor-pointer hover:bg-slate-100/70 transition">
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
                  'Issue Printed Shastho ID Card + 2G SMS Token (Non-Smartphone Mode)',
                  'প্রিন্ট স্বাস্থ্য আইডি কার্ড ও ২জি এসএমএস টোকেন তৈরি করুন (স্মার্টফোন ছাড়া)'
                )}
              </div>
              <span className="text-[11px] text-slate-500">
                {t(
                  'Ideal for rural patients, elders, and feature-phone households.',
                  'গ্রামীণ, প্রবীণ ও সাধারণ ফোন ব্যবহারকারীদের জন্য বিশেষভাবে উপযোগী।'
                )}
              </span>
            </div>
          </label>

          {/* Mandatory Consent Confirmation */}
          <label className="flex items-start gap-2.5 rounded-xl bg-teal-50/70 border-2 border-teal-200 p-3 cursor-pointer hover:border-teal-300 transition">
            <input
              type="checkbox"
              checked={form.informedConsentGiven}
              onChange={(e) => handleFieldChange('informedConsentGiven', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-teal-400 text-teal-700 focus:ring-teal-600"
            />
            <div className="text-xs text-teal-950 leading-relaxed">
              <div className="font-extrabold flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-teal-700 shrink-0" />
                {t(
                  'Informed Consent & NID-Independent Shastho ID Agreement *',
                  'অবহিত সম্মতি ও এনআইডি-স্বাধীন স্বাস্থ্য আইডি নিশ্চিতকরণ *'
                )}
              </div>
              <p className="text-[11px] text-teal-900 mt-0.5">
                {t(
                  'I confirm consent to generate a random NID-independent Shastho ID. Medical records stay locked by default and are shared ONLY when explicitly authorized by the patient.',
                  'আমি একটি র‍্যান্ডম এনআইডি-স্বাধীন স্বাস্থ্য আইডি তৈরিতে সম্মতি দিচ্ছি। রোগীর সুস্পষ্ট অনুমোদন ছাড়া চিকিৎসা তথ্য লক থাকবে।'
                )}
              </p>
            </div>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-teal-700" />
              {t(
                'Generates cryptographically random SHS-XXXX-XXXX in local session state.',
                'সেশন স্টেটে র‍্যান্ডম SHS-XXXX-XXXX স্বাস্থ্য আইডি তৈরি হবে।'
              )}
            </span>
            <button
              type="submit"
              disabled={!form.informedConsentGiven}
              className="btn-primary px-5 py-2.5 text-xs sm:text-sm"
            >
              <Fingerprint className="w-4 h-4" />
              {channel === 'self'
                ? t('Generate My Shastho ID', 'আমার স্বাস্থ্য আইডি তৈরি করুন')
                : t('Register Patient & Issue Shastho ID', 'রোগী নিবন্ধন ও স্বাস্থ্য আইডি তৈরি করুন')}
            </button>
          </div>
        </form>

        {/* Right Preview Column: Newly Generated Card or Privacy Preview */}
        <div className="lg:col-span-5 space-y-3">
          {createdPatient ? (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-950 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {t(
                    `New random Shastho ID ${createdPatient.id} issued! Clinical access starts LOCKED.`,
                    `নতুন র‍্যান্ডম স্বাস্থ্য আইডি ${createdPatient.id} তৈরি হয়েছে! ক্লিনিক্যাল তথ্য ডিফল্টভাবে লক আছে।`
                  )}
                </span>
              </div>
              <ShasthoIdCard
                patient={createdPatient}
                compact
                onInspectPatient={() => onInspectPatient(createdPatient)}
                onOpenSlip={() => onOpenSlip(createdPatient)}
              />
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/80 p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 border border-teal-200 text-teal-700 flex items-center justify-center mx-auto">
                <Fingerprint className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {t(
                    'Instant Random Shastho ID Preview',
                    'তাৎক্ষণিক র‍্যান্ডম স্বাস্থ্য আইডি প্রিভিউ'
                  )}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {t(
                    'Complete either Self-Registration or Agent-Assisted Registration (or click "Fill Demo Patient") to generate a brand-new random NID-independent Shastho ID card and immediately test its consent lock.',
                    'স্ব-নিবন্ধন বা এজেন্ট-সহায়িত ফর্ম পূরণ করে (অথবা "ডেমো তথ্য পূরণ করুন" ক্লিক করে) তাৎক্ষণিক নতুন র‍্যান্ডম স্বাস্থ্য আইডি কার্ড তৈরি করুন এবং এর সম্মতি লক পরীক্ষা করুন।'
                  )}
                </p>
              </div>
              <div className="inline-flex flex-wrap justify-center gap-1.5 pt-1 text-[11px] font-semibold">
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-slate-700">
                  {t('Format: SHS-XXXX-XXXX', 'ফরম্যাট: SHS-XXXX-XXXX')}
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-teal-800">
                  {t('Zero NID Leakage', 'এনআইডি মুক্ত')}
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-amber-800">
                  {t('Default Locked Records', 'ডিফল্ট লকড রেকর্ড')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DualRegistrationHub;
