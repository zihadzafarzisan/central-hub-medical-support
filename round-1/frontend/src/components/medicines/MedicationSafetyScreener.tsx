import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Baby,
  Database,
  ExternalLink,
  FileCheck2,
  Pill,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  buildScreeningProfileFromPatient,
  evaluateMedicationSafetyScreening,
} from '../../data/mockData';
import {
  MedicineItem,
  PatientScreeningProfile,
  Pharmacy,
} from '../../types/healthcare';
import SafetyChecksMatrix from './SafetyChecksMatrix';

interface MedicationSafetyScreenerProps {
  selectedPharmacyId: string;
  selectedMedicineId: string;
  onSelectPharmacyAndMedicine: (pharmacyId: string, medicineId: string) => void;
  hasValidPrescription: boolean;
  onChangeHasValidPrescription: (val: boolean) => void;
  reservedMedicineIds: string[];
  onToggleReserve: (pharmacy: Pharmacy, medicine: MedicineItem) => void;
}

const ALLERGY_PRESETS = ['Penicillin', 'Sulfa drugs', 'Aspirin / NSAID', 'Macrolide'];
const ACTIVE_MED_PRESETS = [
  'Aspirin 75mg',
  'Comet 500mg (Metformin)',
  'Bizoran 5/20 (Amlodipine)',
  'Atova 10mg (Atorvastatin)',
  'Napa Extend (Paracetamol)',
];
const CONDITION_PRESETS = [
  'Hypertension',
  'Dengue Fever',
  'Asthma',
  'Peptic Ulcer',
  'Kidney Disease',
  'Type 2 Diabetes',
  'Liver Disease',
];

const MedicationSafetyScreener: React.FC<MedicationSafetyScreenerProps> = ({
  selectedPharmacyId,
  selectedMedicineId,
  onSelectPharmacyAndMedicine,
  hasValidPrescription,
  onChangeHasValidPrescription,
  reservedMedicineIds,
  onToggleReserve,
}) => {
  const {
    lang,
    t,
    pharmacies,
    patients,
    selectedPatientId,
    setSelectedPatientId,
    setActivePage,
  } = useApp();

  const [profileMode, setProfileMode] = useState<'shastho_id' | 'custom'>('shastho_id');

  // Custom / Quick Profile interactive state
  const [customAge, setCustomAge] = useState<number>(32);
  const [customPregnant, setCustomPregnant] = useState<boolean>(false);
  const [customAllergies, setCustomAllergies] = useState<string[]>(['Penicillin']);
  const [customActiveMeds, setCustomActiveMeds] = useState<string[]>(['Aspirin 75mg']);
  const [customConditions, setCustomConditions] = useState<string[]>(['Hypertension']);
  const [allergyInput, setAllergyInput] = useState('');
  const [activeMedInput, setActiveMedInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [activeScenarioLabel, setActiveScenarioLabel] = useState<string | null>(null);

  // Resolve active pharmacy & medicine safely
  const selectedPharmacy: Pharmacy = useMemo(() => {
    return pharmacies.find((p) => p.id === selectedPharmacyId) ?? pharmacies[0];
  }, [pharmacies, selectedPharmacyId]);

  const selectedMedicine: MedicineItem = useMemo(() => {
    return (
      selectedPharmacy.medicines.find((m) => m.id === selectedMedicineId) ??
      selectedPharmacy.medicines[0]
    );
  }, [selectedPharmacy, selectedMedicineId]);

  // Resolve active Shastho ID patient (synced with AppContext.selectedPatientId)
  const linkedPatient = useMemo(() => {
    if (selectedPatientId) {
      const match = patients.find((p) => p.id === selectedPatientId);
      if (match) return match;
    }
    return patients[0];
  }, [patients, selectedPatientId]);

  // Build PatientScreeningProfile for deterministic 9-point check engine
  const screeningProfile: PatientScreeningProfile = useMemo(() => {
    if (profileMode === 'shastho_id' && linkedPatient) {
      return buildScreeningProfileFromPatient(linkedPatient, hasValidPrescription);
    }
    return {
      source: 'custom',
      displayName: t('Custom Screening Profile', 'কাস্টম স্ক্রিনিং প্রোফাইল'),
      age: Number.isFinite(customAge) && customAge >= 0 ? customAge : 30,
      isPregnant: customPregnant,
      knownAllergies: customAllergies,
      activeMedications: customActiveMeds,
      existingConditions: customConditions,
      hasValidPrescription,
    };
  }, [
    profileMode,
    linkedPatient,
    hasValidPrescription,
    customAge,
    customPregnant,
    customAllergies,
    customActiveMeds,
    customConditions,
    t,
  ]);

  const screeningResult = useMemo(
    () => evaluateMedicationSafetyScreening(selectedMedicine, selectedPharmacy, screeningProfile),
    [selectedMedicine, selectedPharmacy, screeningProfile]
  );

  // Helper to toggle chip in a string[]
  const toggleChip = (
    value: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setActiveScenarioLabel(null);
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const addCustomTag = (
    raw: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    clearInput: () => void
  ) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (!list.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setter([...list, trimmed]);
    }
    setActiveScenarioLabel(null);
    clearInput();
  };

  // Helper to locate a pharmacy + medicine by IDs with safe fallback
  const selectByIds = (pharmacyId: string, medicineId: string) => {
    const ph = pharmacies.find((p) => p.id === pharmacyId) ?? pharmacies[0];
    const med = ph.medicines.find((m) => m.id === medicineId) ?? ph.medicines[0];
    onSelectPharmacyAndMedicine(ph.id, med.id);
  };

  // 1-Click Safety Demo Scenarios for Judges
  const applyScenario = (scenarioId: string) => {
    if (scenarioId === 'penicillin_allergy') {
      setProfileMode('shastho_id');
      const rahima = patients.find((p) => p.id === 'SHS-K7M4-P9X2') ?? patients[0];
      if (rahima) setSelectedPatientId(rahima.id);
      selectByIds('ph-dhaka-model', 'med-dh1-moxacil');
      onChangeHasValidPrescription(true);
      setActiveScenarioLabel(
        t('Penicillin Allergy + Amoxicillin (Check #2 High Alert)', 'পেনিসিলিন অ্যালার্জি + অ্যামোক্সিসিলিন (যাচাই #২)')
      );
    } else if (scenarioId === 'pregnant_nsaid') {
      setProfileMode('shastho_id');
      const rahima = patients.find((p) => p.id === 'SHS-K7M4-P9X2') ?? patients[0];
      if (rahima) setSelectedPatientId(rahima.id);
      selectByIds('ph-savar-gk', 'med-sv-ibuprofen');
      onChangeHasValidPrescription(false);
      setActiveScenarioLabel(
        t('Pregnant Patient (28w) + Ibuprofen (Check #6 Pregnancy Avoid)', 'গর্ভবতী রোগী + আইবুপ্রোফেন (যাচাই #৬)')
      );
    } else if (scenarioId === 'expired_batch') {
      setProfileMode('shastho_id');
      const tanvir = patients.find((p) => p.id === 'SHS-D6F9-Y4B7') ?? patients[0];
      if (tanvir) setSelectedPatientId(tanvir.id);
      selectByIds('ph-dhaka-mugda', 'med-dh2-ciprocin-expired');
      onChangeHasValidPrescription(true);
      setActiveScenarioLabel(
        t('Expired Batch Block (Check #8 Distribution Blocked)', 'মেয়াদোত্তীর্ণ ব্যাচ ব্লক (যাচাই #৮)')
      );
    } else if (scenarioId === 'unverified_seller') {
      setProfileMode('shastho_id');
      const solaiman = patients.find((p) => p.id === 'SHS-R3V8-N6Q5') ?? patients[0];
      if (solaiman) setSelectedPatientId(solaiman.id);
      selectByIds('ph-dhaka-unverified-demo', 'med-unv-ibuprofen-exp');
      onChangeHasValidPrescription(false);
      setActiveScenarioLabel(
        t('Unverified Seller + Expired NSAID (Checks #5, #8 & #9 Blocked)', 'অযাচাইকৃত বিক্রেতা + মেয়াদোত্তীর্ণ ওষুধ (যাচাই #৮ ও #৯)')
      );
    } else if (scenarioId === 'child_cipro') {
      setProfileMode('custom');
      setCustomAge(8);
      setCustomPregnant(false);
      setCustomAllergies([]);
      setCustomActiveMeds([]);
      setCustomConditions([]);
      selectByIds('ph-dhaka-model', 'med-dh1-ciprocin');
      onChangeHasValidPrescription(false);
      setActiveScenarioLabel(
        t('Child Age 8 + Ciprofloxacin (Check #3 Pediatric Age Alert + Check #1 Rx)', 'শিশু বয়স ৮ + সিপ্রোফ্লক্সাসিন (যাচাই #৩ ও #১)')
      );
    } else if (scenarioId === 'dengue_nsaid') {
      setProfileMode('shastho_id');
      const solaiman = patients.find((p) => p.id === 'SHS-R3V8-N6Q5') ?? patients[0];
      if (solaiman) setSelectedPatientId(solaiman.id);
      selectByIds('ph-cumilla-sheba', 'med-cm-ibuprofen');
      onChangeHasValidPrescription(false);
      setActiveScenarioLabel(
        t('Dengue + Asthma Patient + Ibuprofen (Check #5 Contraindication)', 'ডেঙ্গু ও অ্যাজমা রোগী + আইবুপ্রোফেন (যাচাই #৫)')
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* 1-Click Safety Demo Scenarios */}
      <section className="card-surface p-4 sm:p-5 space-y-3 border-teal-200/80 bg-gradient-to-br from-teal-50/60 via-white to-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-700" />
            <h2 className="text-sm font-extrabold text-slate-900">
              {t(
                '1-Click Medication Safety Demo Scenarios',
                '১-ক্লিক ওষুধ নিরাপত্তা ডেমো পরিস্থিতি'
              )}
            </h2>
          </div>
          {activeScenarioLabel && (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 border border-teal-300 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
              {t('Active:', 'সক্রিয়:')} {activeScenarioLabel}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyScenario('penicillin_allergy')}
            className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-50 transition"
          >
            {t('Penicillin Allergy + Amoxicillin', 'পেনিসিলিন অ্যালার্জি + অ্যামোক্সিসিলিন')}
          </button>
          <button
            type="button"
            onClick={() => applyScenario('pregnant_nsaid')}
            className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-50 transition"
          >
            {t('Pregnant Patient + Ibuprofen', 'গর্ভবতী রোগী + আইবুপ্রোফেন')}
          </button>
          <button
            type="button"
            onClick={() => applyScenario('expired_batch')}
            className="rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900 hover:bg-red-100 transition"
          >
            {t('Expired Batch Block', 'মেয়াদোত্তীর্ণ ব্যাচ ব্লক')}
          </button>
          <button
            type="button"
            onClick={() => applyScenario('unverified_seller')}
            className="rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900 hover:bg-red-100 transition"
          >
            {t('Unverified Seller Warning', 'অযাচাইকৃত বিক্রেতা সতর্কতা')}
          </button>
          <button
            type="button"
            onClick={() => applyScenario('child_cipro')}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
          >
            {t('Child Age 8 + Ciprofloxacin', 'শিশু বয়স ৮ + সিপ্রোফ্লক্সাসিন')}
          </button>
          <button
            type="button"
            onClick={() => applyScenario('dengue_nsaid')}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
          >
            {t('Dengue + Asthma + NSAID', 'ডেঙ্গু + অ্যাজমা + এনএসএআইডি')}
          </button>
        </div>
      </section>

      {/* Two-Column Selector: (1) Medicine & Pharmacy, (2) Patient Medical Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Target Medicine & Pharmacy Selection */}
        <section className="lg:col-span-5 card-surface p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <Pill className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {t('1. Medicine & Pharmacy Under Review', '১. যাচাইকৃত ওষুধ ও ফার্মেসি')}
              </h3>
              <p className="text-[11px] text-slate-500">
                {t(
                  'Pre-loaded from Medicine Shop or change directly below.',
                  'মেডিসিন শপ থেকে নির্বাচিত বা নিচ থেকে পরিবর্তন করুন।'
                )}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t('Select Pharmacy / Seller', 'ফার্মেসি / বিক্রেতা নির্বাচন করুন')}
              </label>
              <select
                value={selectedPharmacy.id}
                onChange={(e) => {
                  const nextPh = pharmacies.find((p) => p.id === e.target.value) ?? pharmacies[0];
                  setActiveScenarioLabel(null);
                  onSelectPharmacyAndMedicine(nextPh.id, nextPh.medicines[0]?.id ?? '');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                {pharmacies.map((ph) => (
                  <option key={ph.id} value={ph.id}>
                    {ph.verificationStatus === 'Unverified' ? '⚠ [UNVERIFIED] ' : '✓ '}
                    {lang === 'bn' ? ph.nameBn : ph.name} ({ph.district})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t('Select Medicine & Batch', 'ওষুধ ও ব্যাচ নির্বাচন করুন')}
              </label>
              <select
                value={selectedMedicine.id}
                onChange={(e) => {
                  setActiveScenarioLabel(null);
                  onSelectPharmacyAndMedicine(selectedPharmacy.id, e.target.value);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                {selectedPharmacy.medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.expiryStatus === 'Expired'
                      ? '⛔ [EXPIRED] '
                      : m.expiryStatus === 'Expiring Soon'
                        ? '⚠ [EXPIRING SOON] '
                        : ''}
                    {m.name} — {m.genericName} (৳{m.priceBdt})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Item Snapshot */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900">{selectedMedicine.name}</span>
              <span className="font-extrabold text-teal-800">৳{selectedMedicine.priceBdt}</span>
            </div>
            <p className="text-slate-600">
              {selectedMedicine.genericName} • {selectedMedicine.category}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                  selectedPharmacy.verificationStatus === 'Unverified'
                    ? 'bg-red-100 text-red-900 border-red-300'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {selectedPharmacy.verificationStatus === 'Unverified'
                  ? t('Unverified Seller', 'অযাচাইকৃত বিক্রেতা')
                  : `${t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')} (${selectedPharmacy.verifiedLicense})`}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                  selectedMedicine.expiryStatus === 'Expired'
                    ? 'bg-red-100 text-red-900 border-red-300'
                    : selectedMedicine.expiryStatus === 'Expiring Soon'
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-teal-50 text-teal-800 border-teal-200'
                }`}
              >
                {t('Batch', 'ব্যাচ')} {selectedMedicine.batchNumber} • Exp {selectedMedicine.expiryDate}
              </span>
              <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {selectedMedicine.stockStatus}
              </span>
            </div>
          </div>

          {/* Prescription Attached Checkbox */}
          <label className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 cursor-pointer select-none hover:bg-teal-50 transition">
            <input
              type="checkbox"
              checked={hasValidPrescription}
              onChange={(e) => {
                setActiveScenarioLabel(null);
                onChangeHasValidPrescription(e.target.checked);
              }}
              className="mt-0.5 h-4 w-4 rounded border-teal-400 text-teal-700 focus:ring-teal-500"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-teal-950 flex items-center gap-1.5">
                <FileCheck2 className="h-3.5 w-3.5 text-teal-700" />
                {t('Valid Prescription Attached (Check #1)', 'বৈধ প্রেসক্রিপশন সংযুক্ত আছে (যাচাই #১)')}
              </span>
              <p className="text-[11px] text-teal-800/90">
                {t(
                  'Uncheck to test Check #1 Rx Requirement alert for prescription-only medicines.',
                  'প্রেসক্রিপশন-আবশ্যক ওষুধের জন্য যাচাই #১ সতর্কতা দেখতে টিক তুলে দিন।'
                )}
              </p>
            </div>
          </label>
        </section>

        {/* Right: Patient Medical Profile Selector */}
        <section className="lg:col-span-7 card-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                {profileMode === 'shastho_id' ? (
                  <UserCheck className="h-4 w-4" />
                ) : (
                  <UserCog className="h-4 w-4" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {t('2. Patient Medical Profile', '২. রোগীর চিকিৎসা প্রোফাইল')}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t(
                    'Screen using a linked Shastho ID record or test custom edge cases.',
                    'যুক্ত স্বাস্থ্য আইডি প্রোফাইল অথবা কাস্টম প্রোফাইল দিয়ে পরীক্ষা করুন।'
                  )}
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start">
              <button
                type="button"
                onClick={() => setProfileMode('shastho_id')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  profileMode === 'shastho_id'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('Linked Shastho ID', 'স্বাস্থ্য আইডি প্রোফাইল')}
              </button>
              <button
                type="button"
                onClick={() => setProfileMode('custom')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  profileMode === 'custom'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('Custom / Quick Profile', 'কাস্টম প্রোফাইল')}
              </button>
            </div>
          </div>

          {profileMode === 'shastho_id' && linkedPatient ? (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={linkedPatient.id}
                  onChange={(e) => {
                    setActiveScenarioLabel(null);
                    setSelectedPatientId(e.target.value);
                  }}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  {patients.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.id} — {pt.fullName} ({pt.age}y, {pt.district}
                      {pt.isPregnant ? `, Pregnant ${pt.pregnancyWeeks ?? ''}w` : ''})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPatientId(linkedPatient.id);
                    setActivePage('patient-db');
                  }}
                  className="btn-secondary py-2 px-3 text-xs shrink-0 border-teal-300 text-teal-900 hover:bg-teal-50"
                >
                  <Database className="h-3.5 w-3.5 text-teal-700" />
                  {t('View Shastho ID Record', 'স্বাস্থ্য আইডি দেখুন')}
                  <ExternalLink className="h-3 w-3 text-teal-600" />
                </button>
              </div>

              {/* Linked Patient Clinical Summary */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold rounded-md bg-teal-900 text-white px-2 py-0.5 text-[11px]">
                    {linkedPatient.id}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {linkedPatient.fullName}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                    {t('Age:', 'বয়স:')} {linkedPatient.age} {t('yrs', 'বছর')} • {linkedPatient.gender}
                  </span>
                  {linkedPatient.isPregnant && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 border border-pink-300 px-2.5 py-0.5 font-bold text-pink-900">
                      <Baby className="h-3.5 w-3.5" />
                      {t(
                        `Pregnant${linkedPatient.pregnancyWeeks ? ` (${linkedPatient.pregnancyWeeks} wks)` : ''}`,
                        `গর্ভবতী${linkedPatient.pregnancyWeeks ? ` (${linkedPatient.pregnancyWeeks} সপ্তাহ)` : ''}`
                      )}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase text-red-700">
                      {t('Known Allergies', 'জানা অ্যালার্জি')}
                    </p>
                    <p className="font-semibold text-slate-800">
                      {linkedPatient.knownAllergies || t('None reported', 'কোনো অ্যালার্জি নেই')}
                    </p>
                  </div>

                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase text-amber-700">
                      {t('Chronic Conditions', 'বিদ্যমান রোগসমূহ')}
                    </p>
                    <p className="font-semibold text-slate-800">
                      {linkedPatient.chronicConditions.length > 0
                        ? linkedPatient.chronicConditions.join(', ')
                        : t('None documented', 'নথিভুক্ত নেই')}
                    </p>
                  </div>

                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase text-teal-700">
                      {t('Active Medications', 'চলমান ওষুধ')}
                    </p>
                    <p className="font-semibold text-slate-800">
                      {linkedPatient.activeMedications.filter((m) => m.status === 'Active').length > 0
                        ? linkedPatient.activeMedications
                            .filter((m) => m.status === 'Active')
                            .map((m) => m.name)
                            .join(', ')
                        : t('None active', 'কোনোটি চলমান নয়')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Custom / Quick Profile Interactive Form */
            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {t('Patient Age (Years)', 'রোগীর বয়স (বছর)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={110}
                    value={customAge}
                    onChange={(e) => {
                      setActiveScenarioLabel(null);
                      setCustomAge(Math.max(0, Number(e.target.value) || 0));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-end">
                  <label className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 cursor-pointer select-none hover:bg-slate-100 transition">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Baby className="h-4 w-4 text-pink-600" />
                      {t('Pregnant / Antenatal', 'গর্ভবতী / প্রসবপূর্ব')}
                    </span>
                    <input
                      type="checkbox"
                      checked={customPregnant}
                      onChange={(e) => {
                        setActiveScenarioLabel(null);
                        setCustomPregnant(e.target.checked);
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                    />
                  </label>
                </div>
              </div>

              {/* Allergies Chips + Add */}
              <div className="space-y-1.5">
                <span className="block font-bold text-slate-700">
                  {t('Known Allergies (Check #2)', 'জানা অ্যালার্জি (যাচাই #২)')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGY_PRESETS.map((preset) => {
                    const active = customAllergies.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => toggleChip(preset, customAllergies, setCustomAllergies)}
                        className={`rounded-full px-2.5 py-1 font-semibold border transition ${
                          active
                            ? 'bg-red-100 text-red-900 border-red-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {preset}
                      </button>
                    );
                  })}
                  {customAllergies
                    .filter((a) => !ALLERGY_PRESETS.includes(a))
                    .map((customItem) => (
                      <span
                        key={customItem}
                        className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-900 border border-red-300 px-2.5 py-1 font-semibold"
                      >
                        {customItem}
                        <button
                          type="button"
                          onClick={() =>
                            setCustomAllergies((prev) => prev.filter((x) => x !== customItem))
                          }
                          aria-label={`Remove ${customItem}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomTag(allergyInput, customAllergies, setCustomAllergies, () =>
                          setAllergyInput('')
                        );
                      }
                    }}
                    placeholder={t('Add allergy (e.g., Cephalosporin)...', 'অ্যালার্জি যুক্ত করুন...')}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addCustomTag(allergyInput, customAllergies, setCustomAllergies, () =>
                        setAllergyInput('')
                      )
                    }
                    className="btn-secondary py-1.5 px-2.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Active Medications Chips + Add */}
              <div className="space-y-1.5">
                <span className="block font-bold text-slate-700">
                  {t('Active Medications (Check #4)', 'চলমান ওষুধসমূহ (যাচাই #৪)')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ACTIVE_MED_PRESETS.map((preset) => {
                    const active = customActiveMeds.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => toggleChip(preset, customActiveMeds, setCustomActiveMeds)}
                        className={`rounded-full px-2.5 py-1 font-semibold border transition ${
                          active
                            ? 'bg-teal-100 text-teal-900 border-teal-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {preset}
                      </button>
                    );
                  })}
                  {customActiveMeds
                    .filter((m) => !ACTIVE_MED_PRESETS.includes(m))
                    .map((customItem) => (
                      <span
                        key={customItem}
                        className="inline-flex items-center gap-1 rounded-full bg-teal-100 text-teal-900 border border-teal-300 px-2.5 py-1 font-semibold"
                      >
                        {customItem}
                        <button
                          type="button"
                          onClick={() =>
                            setCustomActiveMeds((prev) => prev.filter((x) => x !== customItem))
                          }
                          aria-label={`Remove ${customItem}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={activeMedInput}
                    onChange={(e) => setActiveMedInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomTag(activeMedInput, customActiveMeds, setCustomActiveMeds, () =>
                          setActiveMedInput('')
                        );
                      }
                    }}
                    placeholder={t('Add active medicine (e.g., Warfarin)...', 'চলমান ওষুধ যুক্ত করুন...')}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addCustomTag(activeMedInput, customActiveMeds, setCustomActiveMeds, () =>
                        setActiveMedInput('')
                      )
                    }
                    className="btn-secondary py-1.5 px-2.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Existing Conditions Chips + Add */}
              <div className="space-y-1.5">
                <span className="block font-bold text-slate-700">
                  {t('Existing Medical Conditions (Check #5)', 'বিদ্যমান শারীরিক অবস্থা (যাচাই #৫)')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CONDITION_PRESETS.map((preset) => {
                    const active = customConditions.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => toggleChip(preset, customConditions, setCustomConditions)}
                        className={`rounded-full px-2.5 py-1 font-semibold border transition ${
                          active
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {preset}
                      </button>
                    );
                  })}
                  {customConditions
                    .filter((c) => !CONDITION_PRESETS.includes(c))
                    .map((customItem) => (
                      <span
                        key={customItem}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 font-semibold"
                      >
                        {customItem}
                        <button
                          type="button"
                          onClick={() =>
                            setCustomConditions((prev) => prev.filter((x) => x !== customItem))
                          }
                          aria-label={`Remove ${customItem}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={conditionInput}
                    onChange={(e) => setConditionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomTag(conditionInput, customConditions, setCustomConditions, () =>
                          setConditionInput('')
                        );
                      }
                    }}
                    placeholder={t('Add condition (e.g., Heart Failure)...', 'বিদ্যমান রোগ যুক্ত করুন...')}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addCustomTag(conditionInput, customConditions, setCustomConditions, () =>
                        setConditionInput('')
                      )
                    }
                    className="btn-secondary py-1.5 px-2.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 9-Point Safety Checks Matrix Output */}
      <SafetyChecksMatrix
        result={screeningResult}
        pharmacy={selectedPharmacy}
        medicine={selectedMedicine}
        isReserved={reservedMedicineIds.includes(selectedMedicine.id)}
        onToggleReserve={onToggleReserve}
      />

      {/* Quick Inline Reminder */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        {screeningResult.overallStatus === 'pharmacist_review_clear' ? (
          <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
        ) : screeningResult.overallStatus === 'blocked_dispense' ? (
          <ShieldAlert className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        )}
        <p>
          <strong>{t('Remember:', 'মনে রাখবেন:')}</strong>{' '}
          {t(
            'This screening relies on a verified medication reference database and always requires licensed pharmacist or physician review before medication pickup or consumption.',
            'এই স্ক্রিনিং যাচাইকৃত ওষুধ রেফারেন্স ডেটাবেসের ওপর ভিত্তি করে তৈরি এবং ওষুধ সংগ্রহ বা সেবনের আগে সর্বদা নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের পর্যালোচনা আবশ্যক।'
          )}
        </p>
      </div>
    </div>
  );
};

export default MedicationSafetyScreener;
