import React, { useMemo, useState } from 'react';
import { Baby, ExternalLink, Plus, X } from 'lucide-react';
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

interface TagPickerProps {
  label: string;
  presets: string[];
  selected: string[];
  activeClass: string;
  placeholder: string;
  onToggle: (val: string) => void;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}

const TagPicker: React.FC<TagPickerProps> = ({
  label,
  presets,
  selected,
  activeClass,
  placeholder,
  onToggle,
  onAdd,
  onRemove,
}) => {
  const [draft, setDraft] = useState('');
  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft('');
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const isSelected = selected.includes(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onToggle(preset)}
              className={`rounded-full px-2.5 py-0.5 text-xs border transition-colors ${
                isSelected
                  ? `${activeClass} font-semibold`
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {isSelected ? '✓ ' : '+ '}
              {preset}
            </button>
          );
        })}
        {selected
          .filter((item) => !presets.includes(item))
          .map((item) => (
            <span
              key={item}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs border font-semibold ${activeClass}`}
            >
              {item}
              <button type="button" onClick={() => onRemove(item)} aria-label={`Remove ${item}`}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
      </div>
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            }
          }}
          placeholder={placeholder}
          className="medical-input flex-1 py-1.5 text-xs"
        />
        <button type="button" onClick={commit} className="btn-secondary min-h-[34px] px-2.5 py-1 text-xs">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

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
  const [selectedExample, setSelectedExample] = useState('');

  // Custom Profile state
  const [customAge, setCustomAge] = useState<number>(32);
  const [customPregnant, setCustomPregnant] = useState<boolean>(false);
  const [customAllergies, setCustomAllergies] = useState<string[]>(['Penicillin']);
  const [customActiveMeds, setCustomActiveMeds] = useState<string[]>(['Aspirin 75mg']);
  const [customConditions, setCustomConditions] = useState<string[]>(['Hypertension']);

  const selectedPharmacy: Pharmacy = useMemo(
    () => pharmacies.find((p) => p.id === selectedPharmacyId) ?? pharmacies[0],
    [pharmacies, selectedPharmacyId]
  );

  const selectedMedicine: MedicineItem = useMemo(
    () =>
      selectedPharmacy.medicines.find((m) => m.id === selectedMedicineId) ??
      selectedPharmacy.medicines[0],
    [selectedPharmacy, selectedMedicineId]
  );

  const linkedPatient = useMemo(() => {
    if (selectedPatientId) {
      const match = patients.find((p) => p.id === selectedPatientId);
      if (match) return match;
    }
    return patients[0];
  }, [patients, selectedPatientId]);

  const screeningProfile: PatientScreeningProfile = useMemo(() => {
    if (profileMode === 'shastho_id' && linkedPatient) {
      return buildScreeningProfileFromPatient(linkedPatient, hasValidPrescription);
    }
    return {
      source: 'custom',
      displayName: t('Custom Profile', 'কাস্টম প্রোফাইল'),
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

  const toggleItem = (
    value: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setSelectedExample('');
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const addItem = (
    value: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setSelectedExample('');
    if (!list.some((i) => i.toLowerCase() === value.toLowerCase())) {
      setter([...list, value]);
    }
  };

  const selectByIds = (pharmacyId: string, medicineId: string) => {
    const ph = pharmacies.find((p) => p.id === pharmacyId) ?? pharmacies[0];
    const med = ph.medicines.find((m) => m.id === medicineId) ?? ph.medicines[0];
    onSelectPharmacyAndMedicine(ph.id, med.id);
  };

  const applyScenario = (scenarioId: string) => {
    setSelectedExample(scenarioId);
    if (!scenarioId) return;

    if (scenarioId === 'penicillin_allergy') {
      setProfileMode('shastho_id');
      const rahima = patients.find((p) => p.id === 'SHS-K7M4-P9X2') ?? patients[0];
      if (rahima) setSelectedPatientId(rahima.id);
      selectByIds('ph-dhaka-model', 'med-dh1-moxacil');
      onChangeHasValidPrescription(true);
    } else if (scenarioId === 'pregnant_nsaid') {
      setProfileMode('shastho_id');
      const rahima = patients.find((p) => p.id === 'SHS-K7M4-P9X2') ?? patients[0];
      if (rahima) setSelectedPatientId(rahima.id);
      selectByIds('ph-savar-gk', 'med-sv-ibuprofen');
      onChangeHasValidPrescription(false);
    } else if (scenarioId === 'expired_batch') {
      setProfileMode('shastho_id');
      const tanvir = patients.find((p) => p.id === 'SHS-D6F9-Y4B7') ?? patients[0];
      if (tanvir) setSelectedPatientId(tanvir.id);
      selectByIds('ph-dhaka-mugda', 'med-dh2-ciprocin-expired');
      onChangeHasValidPrescription(true);
    } else if (scenarioId === 'unverified_seller') {
      setProfileMode('shastho_id');
      const solaiman = patients.find((p) => p.id === 'SHS-R3V8-N6Q5') ?? patients[0];
      if (solaiman) setSelectedPatientId(solaiman.id);
      selectByIds('ph-dhaka-unverified-demo', 'med-unv-ibuprofen-exp');
      onChangeHasValidPrescription(false);
    } else if (scenarioId === 'child_cipro') {
      setProfileMode('custom');
      setCustomAge(8);
      setCustomPregnant(false);
      setCustomAllergies([]);
      setCustomActiveMeds([]);
      setCustomConditions([]);
      selectByIds('ph-dhaka-model', 'med-dh1-ciprocin');
      onChangeHasValidPrescription(false);
    } else if (scenarioId === 'dengue_nsaid') {
      setProfileMode('shastho_id');
      const solaiman = patients.find((p) => p.id === 'SHS-R3V8-N6Q5') ?? patients[0];
      if (solaiman) setSelectedPatientId(solaiman.id);
      selectByIds('ph-cumilla-sheba', 'med-cm-ibuprofen');
      onChangeHasValidPrescription(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact 1-Line Example Dropdown */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
        <label htmlFor="safety-example-select" className="font-semibold text-slate-700 shrink-0">
          {t('Try an example:', 'উদাহরণ দেখুন:')}
        </label>
        <select
          id="safety-example-select"
          value={selectedExample}
          onChange={(e) => applyScenario(e.target.value)}
          className="medical-input w-full sm:w-auto sm:min-w-[320px] py-1.5 text-xs sm:text-sm font-medium"
        >
          <option value="">
            {t('Select a clinical safety example...', 'একটি নিরাপত্তা উদাহরণ বেছে নিন...')}
          </option>
          <option value="penicillin_allergy">
            {t('Penicillin Allergy + Amoxicillin (Check #2)', 'পেনিসিলিন অ্যালার্জি + অ্যামোক্সিসিলিন (যাচাই #২)')}
          </option>
          <option value="pregnant_nsaid">
            {t('Pregnant Patient (28w) + Ibuprofen (Check #6)', 'গর্ভবতী রোগী + আইবুপ্রোফেন (যাচাই #৬)')}
          </option>
          <option value="expired_batch">
            {t('Expired Batch Block (Check #8)', 'মেয়াদোত্তীর্ণ ব্যাচ ব্লক (যাচাই #৮)')}
          </option>
          <option value="unverified_seller">
            {t('Unverified Seller + Expired NSAID (Checks #8 & #9)', 'অযাচাইকৃত বিক্রেতা + মেয়াদোত্তীর্ণ ওষুধ (যাচাই #৮ ও #৯)')}
          </option>
          <option value="child_cipro">
            {t('Child Age 8 + Ciprofloxacin (Checks #1 & #3)', 'শিশু বয়স ৮ + সিপ্রোফ্লক্সাসিন (যাচাই #১ ও #৩)')}
          </option>
          <option value="dengue_nsaid">
            {t('Dengue + Asthma + Ibuprofen (Check #5)', 'ডেঙ্গু ও অ্যাজমা + আইবুপ্রোফেন (যাচাই #৫)')}
          </option>
        </select>
      </div>

      {/* Unified Compact Selector Card: Medicine/Pharmacy + Patient Profile */}
      <section className="card-surface p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Medicine & Pharmacy Picker */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-serif text-base font-bold text-[#0F2942]">
            {t('Medicine & Pharmacy', 'ওষুধ ও ফার্মেসি')}
          </h3>

          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t('Pharmacy / Seller', 'ফার্মেসি / বিক্রেতা')}
              </label>
              <select
                value={selectedPharmacy.id}
                onChange={(e) => {
                  const nextPh = pharmacies.find((p) => p.id === e.target.value) ?? pharmacies[0];
                  setSelectedExample('');
                  onSelectPharmacyAndMedicine(nextPh.id, nextPh.medicines[0]?.id ?? '');
                }}
                className="medical-input py-2 text-xs sm:text-sm font-medium"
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t('Medicine & Batch', 'ওষুধ ও ব্যাচ')}
              </label>
              <select
                value={selectedMedicine.id}
                onChange={(e) => {
                  setSelectedExample('');
                  onSelectPharmacyAndMedicine(selectedPharmacy.id, e.target.value);
                }}
                className="medical-input py-2 text-xs sm:text-sm font-medium"
              >
                {selectedPharmacy.medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.expiryStatus === 'Expired'
                      ? '⛔ [EXPIRED] '
                      : m.expiryStatus === 'Expiring Soon'
                        ? '⚠ [EXPIRING] '
                        : ''}
                    {m.name} ({m.genericName}, ৳{m.priceBdt})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2 tabular-nums">
            <strong className="text-[#0F2942]">{selectedMedicine.name}</strong> · ৳{selectedMedicine.priceBdt} ·{' '}
            {selectedMedicine.stockStatus} · {t('Batch', 'ব্যাচ')} {selectedMedicine.batchNumber} · Exp{' '}
            {selectedMedicine.expiryDate}
          </p>

          <label className="flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#0F2942] cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={hasValidPrescription}
              onChange={(e) => {
                setSelectedExample('');
                onChangeHasValidPrescription(e.target.checked);
              }}
              className="h-4 w-4 rounded border-slate-400 text-[#0B5E6B] focus:ring-[#0B5E6B]"
            />
            {t('Valid physician prescription attached (Check #1)', 'বৈধ চিকিৎসকের প্রেসক্রিপশন সংযুক্ত আছে (যাচাই #১)')}
          </label>
        </div>

        {/* Right: Patient Medical Profile */}
        <div className="lg:col-span-7 lg:border-l lg:border-slate-200 lg:pl-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-base font-bold text-[#0F2942]">
              {t('Patient Profile', 'রোগীর প্রোফাইল')}
            </h3>
            <div className="inline-flex rounded-md border border-slate-300 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setProfileMode('shastho_id')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  profileMode === 'shastho_id'
                    ? 'bg-[#0B5E6B] text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('Shastho ID', 'স্বাস্থ্য আইডি')}
              </button>
              <button
                type="button"
                onClick={() => setProfileMode('custom')}
                className={`px-3 py-1.5 text-xs font-semibold border-l border-slate-300 transition-colors ${
                  profileMode === 'custom'
                    ? 'bg-[#0B5E6B] text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('Custom Profile', 'কাস্টম প্রোফাইল')}
              </button>
            </div>
          </div>

          {profileMode === 'shastho_id' && linkedPatient ? (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={linkedPatient.id}
                  onChange={(e) => {
                    setSelectedExample('');
                    setSelectedPatientId(e.target.value);
                  }}
                  className="medical-input flex-1 py-2 text-xs sm:text-sm font-medium"
                >
                  {patients.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.id}: {pt.fullName} ({pt.age}y, {pt.district}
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
                  className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs shrink-0"
                >
                  {t('View Record', 'রেকর্ড দেখুন')}
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                </button>
              </div>

              {/* Compact Clinical Profile Summary */}
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3 text-xs space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-[#0B5E6B]">{linkedPatient.id}</span>
                  <span className="font-semibold text-[#0F2942]">{linkedPatient.fullName}</span>
                  <span className="text-slate-600 tabular-nums">
                    ({linkedPatient.age} {t('yrs', 'বছর')} · {linkedPatient.gender})
                  </span>
                  {linkedPatient.isPregnant && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-300 px-2 py-0.5 font-semibold text-amber-900">
                      <Baby className="h-3 w-3 text-amber-700" />
                      {t(
                        `Pregnant${linkedPatient.pregnancyWeeks ? ` (${linkedPatient.pregnancyWeeks}w)` : ''}`,
                        `গর্ভবতী${linkedPatient.pregnancyWeeks ? ` (${linkedPatient.pregnancyWeeks} সপ্তাহ)` : ''}`
                      )}
                    </span>
                  )}
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-200/80">
                  <div>
                    <dt className="text-[11px] font-semibold text-red-700">
                      {t('Allergies', 'অ্যালার্জি')}
                    </dt>
                    <dd className="text-[#0F2942] font-medium">
                      {linkedPatient.knownAllergies || t('None', 'নেই')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-amber-800">
                      {t('Conditions', 'বিদ্যমান রোগ')}
                    </dt>
                    <dd className="text-[#0F2942] font-medium">
                      {linkedPatient.chronicConditions.length > 0
                        ? linkedPatient.chronicConditions.join(', ')
                        : t('None', 'নেই')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-[#0B5E6B]">
                      {t('Active Meds', 'চলমান ওষুধ')}
                    </dt>
                    <dd className="text-[#0F2942] font-medium">
                      {linkedPatient.activeMedications.filter((m) => m.status === 'Active').length > 0
                        ? linkedPatient.activeMedications
                            .filter((m) => m.status === 'Active')
                            .map((m) => m.name)
                            .join(', ')
                        : t('None', 'নেই')}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  {t('Age:', 'বয়স:')}
                  <input
                    type="number"
                    min={0}
                    max={110}
                    value={customAge}
                    onChange={(e) => {
                      setSelectedExample('');
                      setCustomAge(Math.max(0, Number(e.target.value) || 0));
                    }}
                    className="medical-input w-20 py-1.5 text-xs font-semibold tabular-nums"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F2942] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={customPregnant}
                    onChange={(e) => {
                      setSelectedExample('');
                      setCustomPregnant(e.target.checked);
                    }}
                    className="h-4 w-4 rounded border-slate-400 text-[#0B5E6B] focus:ring-[#0B5E6B]"
                  />
                  <Baby className="h-3.5 w-3.5 text-amber-700" />
                  {t('Pregnant / Antenatal', 'গর্ভবতী')}
                </label>
              </div>

              <TagPicker
                label={t('Allergies (Check #2)', 'অ্যালার্জি (যাচাই #২)')}
                presets={ALLERGY_PRESETS}
                selected={customAllergies}
                activeClass="bg-red-50 text-red-800 border-red-300"
                placeholder={t('Add allergy...', 'অ্যালার্জি যোগ করুন...')}
                onToggle={(v) => toggleItem(v, customAllergies, setCustomAllergies)}
                onAdd={(v) => addItem(v, customAllergies, setCustomAllergies)}
                onRemove={(v) => setCustomAllergies((p) => p.filter((x) => x !== v))}
              />
              <TagPicker
                label={t('Active Medications (Check #4)', 'চলমান ওষুধ (যাচাই #৪)')}
                presets={ACTIVE_MED_PRESETS}
                selected={customActiveMeds}
                activeClass="bg-[#EBF5F6] text-[#0B5E6B] border-[#0B5E6B]/40"
                placeholder={t('Add active medicine...', 'চলমান ওষুধ যোগ করুন...')}
                onToggle={(v) => toggleItem(v, customActiveMeds, setCustomActiveMeds)}
                onAdd={(v) => addItem(v, customActiveMeds, setCustomActiveMeds)}
                onRemove={(v) => setCustomActiveMeds((p) => p.filter((x) => x !== v))}
              />
              <TagPicker
                label={t('Conditions (Check #5)', 'বিদ্যমান রোগ (যাচাই #৫)')}
                presets={CONDITION_PRESETS}
                selected={customConditions}
                activeClass="bg-amber-50 text-amber-900 border-amber-300"
                placeholder={t('Add condition...', 'রোগ যোগ করুন...')}
                onToggle={(v) => toggleItem(v, customConditions, setCustomConditions)}
                onAdd={(v) => addItem(v, customConditions, setCustomConditions)}
                onRemove={(v) => setCustomConditions((p) => p.filter((x) => x !== v))}
              />
            </div>
          )}
        </div>
      </section>

      {/* Overall Status + 9-Row Matrix + Single Guardrail */}
      <SafetyChecksMatrix
        result={screeningResult}
        pharmacy={selectedPharmacy}
        medicine={selectedMedicine}
        isReserved={reservedMedicineIds.includes(selectedMedicine.id)}
        onToggleReserve={onToggleReserve}
      />
    </div>
  );
};

export default MedicationSafetyScreener;
