import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardList, Fingerprint, Lock, User, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_NEED_OPTIONS, DISTRICTS, INCOME_TIER_OPTIONS } from '../../data/mockData';
import { CareNeedCategory, DistrictName, IncomeTier, PatientRecord, RegistrationChannel } from '../../types/healthcare';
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
  fullName: '', age: '', gender: 'Female', district: 'Dhaka', upazilaOrArea: '', phoneOrGuardian: '',
  emergencyContact: '', bloodGroup: 'O+', knownAllergies: 'None reported', chronicCondition: '',
  needCategory: 'general-medicine', chiefConcern: '',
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
  onPatientCreated, onInspectPatient, onOpenSlip,
}) => {
  const { t, addPatient } = useApp();
  const [channel, setChannel] = useState<RegistrationChannel>('self');
  const [form, setForm] = useState<RegistrationFormState>(() => makeInitialForm('self'));
  const [formError, setFormError] = useState<string | null>(null);
  const [createdPatient, setCreatedPatient] = useState<PatientRecord | null>(null);

  const handleSwitchChannel = (next: RegistrationChannel) => {
    setChannel(next);
    setForm((prev) => ({ ...prev, hasSmartphone: next === 'self', incomeTier: next === 'agent' ? 'low' : prev.incomeTier }));
    setFormError(null);
  };

  const setField = <K extends keyof RegistrationFormState>(field: K, value: RegistrationFormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const handleFillDemo = () => {
    setForm(
      channel === 'self'
        ? {
            fullName: 'Farzana Yasmin Mitu', age: '29', gender: 'Female', district: 'Chattogram',
            upazilaOrArea: 'Panchlaish, Chattogram', phoneOrGuardian: '01718-550912 (Personal Mobile)',
            emergencyContact: '01718-550913', bloodGroup: 'A+', knownAllergies: 'None reported',
            chronicCondition: 'Hypothyroidism (Levothyroxine 50mcg)', needCategory: 'general-medicine',
            chiefConcern: 'Reusable Shastho ID for clinic visits without repeat forms',
            incomeTier: 'lower-middle', hasSmartphone: true, informedConsentGiven: true,
          }
        : {
            fullName: 'Abdul Karim Mia', age: '58', gender: 'Male', district: 'Rangpur',
            upazilaOrArea: 'Mithapukur Union, Rangpur', phoneOrGuardian: '01714-339021 (Feature phone, Son: Hasan)',
            emergencyContact: '01714-339021', bloodGroup: 'O+', knownAllergies: 'Penicillin allergy',
            chronicCondition: 'Type 2 Diabetes (Oral medication)', needCategory: 'diabetes-followup',
            chiefConcern: 'Quarterly diabetes follow-up & printed Shastho ID card',
            incomeTier: 'low', hasSmartphone: false, informedConsentGiven: true,
          }
    );
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.fullName.trim();
    const numericAge = Number(form.age);
    if (!trimmedName) return setFormError(t('Please enter the patient’s full name.', 'অনুগ্রহ করে রোগীর পূর্ণ নাম লিখুন।'));
    if (!Number.isFinite(numericAge) || numericAge <= 0 || numericAge > 120) {
      return setFormError(t('Please enter a valid age (1–120).', 'অনুগ্রহ করে ১–১২০ এর মধ্যে সঠিক বয়স লিখুন।'));
    }
    if (!form.upazilaOrArea.trim() || !form.phoneOrGuardian.trim()) {
      return setFormError(t('Please enter Upazila/Area and Phone/Guardian contact.', 'অনুগ্রহ করে এলাকা ও ফোন/অভিভাবকের নম্বর দিন।'));
    }
    if (!form.informedConsentGiven) {
      return setFormError(t('Informed consent is required before issuing a Shastho ID.', 'স্বাস্থ্য আইডি তৈরির আগে অবহিত সম্মতি বাধ্যতামূলক।'));
    }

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
      chiefConcern: form.chiefConcern.trim() || `Enrolled via ${channel === 'self' ? 'Self-Registration' : 'Community Agent'} (${needMeta?.labelEn ?? 'General Care'})`,
      incomeTier: form.incomeTier,
      informedConsentGiven: true,
      hasSmartphone: form.hasSmartphone,
      registrationChannel: channel,
      registeredByAgentId: channel === 'self' ? 'SELF-PORTAL' : 'AGT-DHK-014',
      registeredByAgentName: channel === 'self' ? 'Self-Registered via ShasthoSetu Portal' : 'Farhana Yasmin (Verified Community Agent)',
      registeredFacilityOrPoint: channel === 'self' ? `ShasthoSetu Self-Registration Portal (${form.district})` : `Motijheel / ${form.district} Community Health Kiosk (AGT-DHK-014)`,
      chronicConditions: form.chronicCondition.trim() ? [form.chronicCondition.trim()] : [],
      referralSummary: needMeta ? `Ready for ${needMeta.labelEn} across participating ${form.district} providers` : undefined,
    });

    setCreatedPatient(created);
    onPatientCreated(created);
    setForm(makeInitialForm(channel));
    setFormError(null);
  };

  return (
    <section className="card-surface p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#0F2942]">
            {t('Register Once for a Lifelong Shastho ID', 'একবার নিবন্ধন করুন, সব ক্লিনিকে ব্যবহার করুন')}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
            {t('Random & NID-independent (SHS-XXXX-XXXX) — works without an NID, and clinical records stay locked by default.', 'র‍্যান্ডম ও এনআইডি-স্বাধীন (SHS-XXXX-XXXX) — এনআইডি ছাড়াই তৈরি হয় এবং চিকিৎসা তথ্য ডিফল্টভাবে লক থাকে।')}
          </p>
        </div>

        <div role="tablist" aria-label={t('Registration Channel', 'নিবন্ধন মাধ্যম')} className="inline-flex rounded-md bg-slate-100 p-1 border border-slate-200 self-start shrink-0">
          {([
            { id: 'self', label: t('Self-Registration', 'স্ব-নিবন্ধন'), icon: User },
            { id: 'agent', label: t('Agent-Assisted', 'এজেন্ট-সহায়িত'), icon: UserCheck },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={channel === id}
              onClick={() => handleSwitchChannel(id)}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                channel === id ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {channel === 'agent' && (
        <div className="clinical-notice-warn py-2.5 text-xs">
          <strong className="font-semibold">{t('Agent Desk (AGT-DHK-014 · Facilitator Only): ', 'এজেন্ট ডেস্ক (AGT-DHK-014 · শুধু সহায়তাকারী): ')}</strong>
          {t('Agents assist registration & print cards with navigation scope only — never view clinical notes, diagnose, or prescribe.', 'এজেন্টরা শুধু নিবন্ধন ও কার্ড প্রিন্টে সহায়তা করেন — কখনোই ক্লিনিক্যাল নোট দেখেন না, রোগ নির্ণয় বা ওষুধের পরামর্শ দেন না।')}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {channel === 'self' ? t('Patient Details', 'রোগীর তথ্য') : t('Agent Intake (No Smartphone Needed)', 'এজেন্ট নিবন্ধন (স্মার্টফোন ছাড়াই)')}
            </span>
            <button type="button" onClick={handleFillDemo} className="btn-secondary py-1.5 px-2.5 text-xs">
              <ClipboardList className="w-3.5 h-3.5 text-[#0B5E6B]" />
              {t('Fill Demo', 'ডেমো পূরণ')}
            </button>
          </div>

          {formError && (
            <div className="clinical-notice-danger py-2.5 flex items-center gap-2 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label htmlFor="db-reg-name" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Full Name *', 'পূর্ণ নাম *')}</label>
              <input id="db-reg-name" type="text" value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} placeholder={t('e.g., Farzana Yasmin Mitu', 'যেমন: ফারজানা ইয়াসমিন মিতু')} className="medical-input py-2 text-sm" />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="db-reg-age" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Age *', 'বয়স *')}</label>
              <input id="db-reg-age" type="number" min={1} max={120} value={form.age} onChange={(e) => setField('age', e.target.value)} placeholder="32" className="medical-input py-2 text-sm tabular-nums" />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="db-reg-gender" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Gender *', 'লিঙ্গ *')}</label>
              <select id="db-reg-gender" value={form.gender} onChange={(e) => setField('gender', e.target.value as 'Female' | 'Male' | 'Other')} className="medical-input py-2 text-sm">
                <option value="Female">{t('Female', 'নারী')}</option>
                <option value="Male">{t('Male', 'পুরুষ')}</option>
                <option value="Other">{t('Other', 'অন্যান্য')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="db-reg-district" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('District *', 'জেলা *')}</label>
              <select id="db-reg-district" value={form.district} onChange={(e) => setField('district', e.target.value as DistrictName)} className="medical-input py-2 text-sm">
                {DISTRICTS.map((d) => <option key={d.value} value={d.value}>{t(d.labelEn, d.labelBn)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="db-reg-area" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Upazila / Area *', 'উপজেলা / এলাকা *')}</label>
              <input id="db-reg-area" type="text" value={form.upazilaOrArea} onChange={(e) => setField('upazilaOrArea', e.target.value)} placeholder={t('e.g., Panchlaish', 'যেমন: পাঁচলাইশ')} className="medical-input py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="db-reg-phone" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Phone / Guardian *', 'ফোন / অভিভাবক *')}</label>
              <input id="db-reg-phone" type="text" value={form.phoneOrGuardian} onChange={(e) => setField('phoneOrGuardian', e.target.value)} placeholder="017XX-XXXXXX" className="medical-input py-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="db-reg-blood" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Blood Group', 'রক্তের গ্রুপ')}</label>
              <select id="db-reg-blood" value={form.bloodGroup} onChange={(e) => setField('bloodGroup', e.target.value)} className="medical-input py-2 text-sm">
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="db-reg-income" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Income Tier', 'আয়ের স্তর')}</label>
              <select id="db-reg-income" value={form.incomeTier} onChange={(e) => setField('incomeTier', e.target.value as IncomeTier)} className="medical-input py-2 text-sm">
                {INCOME_TIER_OPTIONS.map((tier) => <option key={tier.value} value={tier.value}>{t(tier.labelEn, tier.labelBn)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="db-reg-need" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Primary Care Focus', 'প্রাথমিক চিকিৎসা')}</label>
              <select id="db-reg-need" value={form.needCategory} onChange={(e) => setField('needCategory', e.target.value as CareNeedCategory)} className="medical-input py-2 text-sm">
                {CARE_NEED_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{t(opt.labelEn, opt.labelBn)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="db-reg-allergies" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Known Allergies', 'পরিচিত অ্যালার্জি')}</label>
              <input id="db-reg-allergies" type="text" value={form.knownAllergies} onChange={(e) => setField('knownAllergies', e.target.value)} placeholder={t('e.g., Penicillin / None', 'যেমন: পেনিসিলিন / নেই')} className="medical-input py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="db-reg-chronic" className="block text-xs font-semibold text-[#0F2942] mb-1">{t('Chronic Condition (Optional)', 'দীর্ঘমেয়াদি রোগ (ঐচ্ছিক)')}</label>
              <input id="db-reg-chronic" type="text" value={form.chronicCondition} onChange={(e) => setField('chronicCondition', e.target.value)} placeholder={t('e.g., Type 2 Diabetes', 'যেমন: ডায়াবেটিস')} className="medical-input py-2 text-sm" />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" checked={!form.hasSmartphone} onChange={(e) => setField('hasSmartphone', !e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#0B5E6B] focus:ring-[#0B5E6B]" />
              <span>{t('Issue printed Shastho ID card + 2G SMS token (no smartphone needed)', 'প্রিন্ট স্বাস্থ্য আইডি কার্ড ও ২জি এসএমএস টোকেন (স্মার্টফোন ছাড়া)')}</span>
            </label>

            <label className="flex items-start gap-2.5 rounded-r-md bg-[#EBF5F6]/60 border border-[#0B5E6B]/25 border-l-4 border-l-[#0B5E6B] p-3 text-xs text-slate-800 cursor-pointer">
              <input type="checkbox" checked={form.informedConsentGiven} onChange={(e) => setField('informedConsentGiven', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-400 text-[#0B5E6B] focus:ring-[#0B5E6B]" />
              <span>
                <strong className="font-semibold text-[#0F2942]">{t('Informed Consent *: ', 'অবহিত সম্মতি *: ')}</strong>
                {t('I agree to generate a random, NID-independent Shastho ID. Medical records remain locked until I explicitly grant consent.', 'আমি একটি র‍্যান্ডম এনআইডি-স্বাধীন স্বাস্থ্য আইডি তৈরিতে সম্মত। আমার স্পষ্ট সম্মতি ছাড়া চিকিৎসা তথ্য লক থাকবে।')}
              </span>
            </label>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={!form.informedConsentGiven} className="btn-primary min-h-[40px]">
              <Fingerprint className="w-4 h-4" />
              {channel === 'self' ? t('Generate My Shastho ID', 'আমার স্বাস্থ্য আইডি তৈরি করুন') : t('Register & Issue Shastho ID', 'নিবন্ধন ও স্বাস্থ্য আইডি তৈরি করুন')}
            </button>
          </div>
        </form>

        <div className="lg:col-span-5">
          {createdPatient ? (
            <div className="space-y-3">
              <div className="rounded-r-md border border-emerald-200 border-l-4 border-l-emerald-700 bg-emerald-50/80 px-3 py-2 flex items-center gap-2 text-xs text-emerald-900 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{t(`Shastho ID ${createdPatient.id} issued. Clinical access starts locked.`, `স্বাস্থ্য আইডি ${createdPatient.id} তৈরি হয়েছে। ক্লিনিক্যাল তথ্য লকড আছে।`)}</span>
              </div>
              <ShasthoIdCard patient={createdPatient} compact onInspectPatient={() => onInspectPatient(createdPatient)} onOpenSlip={() => onOpenSlip(createdPatient)} />
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2">
              <h3 className="font-serif text-base font-semibold text-[#0F2942]">{t('Shastho ID Card Preview', 'স্বাস্থ্য আইডি কার্ড প্রিভিউ')}</h3>
              <p className="text-xs text-slate-600">
                {t('Submit the form (or click Fill Demo) to issue a random SHS-XXXX-XXXX card with QR code and default consent lock.', 'ফর্ম পূরণ করে (বা ডেমো পূরণ ক্লিক করে) কিউআর কোড ও ডিফল্ট লকসহ র‍্যান্ডম SHS-XXXX-XXXX কার্ড তৈরি করুন।')}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DualRegistrationHub;
