import React, { useMemo, useState } from 'react';
import {
  Ambulance as AmbulanceIcon,
  BadgeCheck,
  BedDouble,
  CheckCircle2,
  MapPin,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  SlidersHorizontal,
  Stethoscope,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import HealthRiskBar from '../components/HealthRiskBar';
import { useApp } from '../context/AppContext';
import { DISTRICTS, DOCTORS } from '../data/mockData';
import {
  Ambulance,
  AmbulanceType,
  DistrictName,
  Doctor,
  Hospital,
  TriageHospitalNeed,
} from '../types/healthcare';

type EmergencyTab = 'beds' | 'ambulances';
type BedModalCategory = 'ICU' | 'CCU' | 'NICU' | 'Free / Subsidized' | 'General Vacant';

const BED_FILTERS: { id: TriageHospitalNeed; en: string; bn: string }[] = [
  { id: 'all', en: 'All', bn: 'সব' },
  { id: 'icu', en: 'ICU', bn: 'আইসিইউ' },
  { id: 'free', en: 'Free', bn: 'ফ্রি' },
  { id: 'oxygen', en: 'Oxygen', bn: 'অক্সিজেন' },
  { id: 'ccu', en: 'CCU', bn: 'সিসিইউ' },
  { id: 'nicu', en: 'NICU', bn: 'এনআইসিইউ' },
  { id: 'ventilator', en: 'Vent.', bn: 'ভেন্ট.' },
];

const AMBULANCE_TYPES: ('All' | AmbulanceType)[] = ['All', 'Basic', 'Oxygen', 'ALS', 'ICU'];
const formatBdt = (n: number) => `৳${n.toLocaleString('en-BD')}`;

const HOSPITAL_BADGE: Record<Hospital['type'], string> = {
  Government: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'NGO / Charitable': 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
  Private: 'bg-slate-100 text-slate-700 border-slate-200',
};

const AMB_BADGE: Record<AmbulanceType, string> = {
  ICU: 'bg-red-50 text-red-800 border-red-200',
  ALS: 'bg-amber-50 text-amber-800 border-amber-200',
  Oxygen: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
  Basic: 'bg-slate-100 text-slate-700 border-slate-200',
};

function matchesNeed(h: Hospital, need: TriageHospitalNeed): boolean {
  if (need === 'icu') return h.icuAvailable > 0;
  if (need === 'ccu') return h.ccuAvailable > 0;
  if (need === 'nicu') return h.nicuAvailable > 0;
  if (need === 'oxygen') return h.oxygenBedsAvailable > 0;
  if (need === 'ventilator') return h.ventilatorsAvailable > 0;
  if (need === 'free') return h.freeSubsidizedBeds > 0;
  return h.vacantBeds + h.freeSubsidizedBeds > 0;
}

export default function EmergencyHubPage() {
  const {
    lang,
    t,
    hospitals,
    ambulances,
    confirmedHospitalIds,
    requestBedConfirmation,
    setActivePage,
    triageAssessment,
  } = useApp();

  const [activeTab, setActiveTab] = useState<EmergencyTab>('beds');
  const [district, setDistrict] = useState<'All' | DistrictName>('All');
  const [bedFilter, setBedFilter] = useState<TriageHospitalNeed>('all');
  const [ambType, setAmbType] = useState<'All' | AmbulanceType>('All');
  const [modalHospital, setModalHospital] = useState<Hospital | null>(null);
  const [patientPhone, setPatientPhone] = useState('01711-004821');
  const [modalBedType, setModalBedType] = useState<BedModalCategory>('ICU');
  const [dispatchedIds, setDispatchedIds] = useState<string[]>([]);
  const [activeCall, setActiveCall] = useState<{ doctor: Doctor; mode: 'audio' | 'video' } | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  const actionableTriage =
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess' ? triageAssessment : null;

  const triageSynced = Boolean(
    actionableTriage &&
      bedFilter === actionableTriage.recommendedHospitalNeed &&
      ambType === actionableTriage.recommendedAmbulanceType &&
      (!actionableTriage.input.district || district === actionableTriage.input.district)
  );

  const applyTriage = () => {
    if (!actionableTriage) return;
    setBedFilter(actionableTriage.recommendedHospitalNeed);
    setAmbType(actionableTriage.recommendedAmbulanceType);
    setDistrict(actionableTriage.input.district ?? 'All');
  };

  const isHospitalMatch = (h: Hospital) =>
    Boolean(
      actionableTriage &&
        matchesNeed(h, actionableTriage.recommendedHospitalNeed) &&
        (!actionableTriage.input.district || h.district === actionableTriage.input.district)
    );

  const isAmbMatch = (a: Ambulance) =>
    Boolean(actionableTriage && a.status === 'Available' && a.type === actionableTriage.recommendedAmbulanceType);

  const filteredHospitals = useMemo(() => {
    const list = hospitals.filter(
      (h) => (district === 'All' || h.district === district) && (bedFilter === 'all' || matchesNeed(h, bedFilter))
    );
    return actionableTriage
      ? [...list].sort((a, b) => Number(isHospitalMatch(b)) - Number(isHospitalMatch(a)))
      : list;
  }, [hospitals, district, bedFilter, actionableTriage]);

  const filteredAmbulances = useMemo(() => {
    const list = ambulances.filter(
      (a) => (district === 'All' || a.district === district) && (ambType === 'All' || a.type === ambType)
    );
    return actionableTriage
      ? [...list].sort((a, b) => Number(isAmbMatch(b)) - Number(isAmbMatch(a)))
      : list;
  }, [ambulances, district, ambType, actionableTriage]);

  const emergencyDoctors = useMemo(() => DOCTORS.filter((d) => d.emergencyOnCall), []);

  const openModal = (h: Hospital) => {
    setModalHospital(h);
    setModalBedType(
      bedFilter === 'free'
        ? 'Free / Subsidized'
        : bedFilter === 'ccu'
          ? 'CCU'
          : bedFilter === 'nicu'
            ? 'NICU'
            : h.icuAvailable > 0
              ? 'ICU'
              : 'General Vacant'
    );
  };

  const submitBedRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalHospital) return;
    requestBedConfirmation(modalHospital.id);
    setModalHospital(null);
  };

  const renderDistrictSelect = (id: string) => (
    <div className="flex items-center gap-2 sm:w-56 shrink-0">
      <label htmlFor={id} className="text-xs font-semibold text-slate-700 shrink-0">
        {t('District', 'জেলা')}
      </label>
      <select
        id={id}
        value={district}
        onChange={(e) => setDistrict(e.target.value as 'All' | DistrictName)}
        className="medical-input py-1.5 text-sm"
      >
        <option value="All">{t('All Districts', 'সকল জেলা')}</option>
        {DISTRICTS.map((d) => (
          <option key={d.value} value={d.value}>
            {lang === 'bn' ? d.labelBn : d.labelEn}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Emergency Header */}
      <header className="medical-page-header-emergency">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
                {t('Emergency Care Hub', 'জরুরি সেবা কেন্দ্র')}
              </h1>
              <span className="badge-simulated">{t('Round 1 simulated', 'রাউন্ড ১ সিমুলেটেড')}</span>
            </div>
            <p className="text-sm text-slate-700">
              {t(
                'Check hospital beds, ambulances, or on-call doctors. Never delay care — call 999 in a life-threatening emergency.',
                'হাসপাতালের বেড, অ্যাম্বুলেন্স বা অন-কল ডাক্তার দেখুন। জীবন-সংশয়ী জরুরি অবস্থায় এখনই ৯৯৯ কল করুন।'
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a href="tel:999" className="btn-emergency px-5 py-2.5 text-sm font-bold min-h-[44px]">
              <PhoneCall className="h-4 w-4" />
              {t('Call 999', '৯৯৯ কল করুন')}
            </a>
            <a href="tel:16263" className="btn-secondary px-3 py-2.5 text-xs min-h-[44px]">
              <Phone className="h-3.5 w-3.5 text-[#0B5E6B]" />
              {t('16263', '১৬২৬৩')}
            </a>
          </div>
        </div>
      </header>

      {/* Active Triage Context (if set) */}
      {triageAssessment && (
        <HealthRiskBar
          result={triageAssessment}
          compact
          showActions={false}
          extraAction={
            actionableTriage ? (
              <button
                type="button"
                onClick={applyTriage}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white ${
                  triageSynced ? 'bg-emerald-700' : 'bg-[#0B5E6B] hover:bg-[#084C57]'
                }`}
              >
                {triageSynced ? <CheckCircle2 className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
                {triageSynced ? t('Triage Applied', 'ট্রায়াজ প্রয়োগ হয়েছে') : t('Apply Triage Filters', 'ট্রায়াজ ফিল্টার')}
              </button>
            ) : undefined
          }
        />
      )}

      {/* Clean 2-Tab Bar */}
      <div role="tablist" className="card-surface p-1.5 grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'beds', icon: BedDouble, en: 'Hospital & ICU Beds', bn: 'হাসপাতাল ও আইসিইউ বেড', count: filteredHospitals.length },
            { id: 'ambulances', icon: AmbulanceIcon, en: 'Ambulances & Emergency Doctor', bn: 'অ্যাম্বুলেন্স ও জরুরি ডাক্তার', count: filteredAmbulances.length },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors min-h-[42px] ${
                active ? 'bg-[#0B5E6B] text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{t(tab.en, tab.bn)}</span>
              <span className={`rounded px-1.5 py-0.5 text-xs tabular-nums ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HOSPITAL & ICU BEDS */}
      {activeTab === 'beds' && (
        <section className="space-y-3.5">
          <div className="card-surface p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {renderDistrictSelect('emergency-district')}
            <div className="flex flex-wrap items-center gap-1.5">
              {BED_FILTERS.map((f) => {
                const active = bedFilter === f.id;
                const rec = Boolean(actionableTriage && f.id !== 'all' && actionableTriage.recommendedHospitalNeed === f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBedFilter(f.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition-colors min-h-[34px] ${
                      active
                        ? f.id === 'free'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-[#0B5E6B] text-white border-[#0B5E6B]'
                        : rec
                          ? 'bg-amber-50 text-amber-900 border-amber-300'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {t(f.en, f.bn)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-0.5">
            <span>{t('Vacant (paid) and Free/Subsidized beds are counted separately.', 'সাধারণ খালি ও বিনামূল্যে/ভর্তুকি বেড আলাদাভাবে দেখানো হয়েছে।')}</span>
            <button type="button" onClick={() => setActivePage('provider')} className="font-semibold text-[#0B5E6B] hover:underline">
              {t('Provider Bed Updates →', 'প্রোভাইডার আপডেট →')}
            </button>
          </div>

          {filteredHospitals.length === 0 ? (
            <div className="card-surface p-6 text-center space-y-2.5">
              <p className="text-sm text-slate-700">{t('No hospitals match this filter.', 'এই ফিল্টারে কোনো হাসপাতাল পাওয়া যায়নি।')}</p>
              <button type="button" onClick={() => { setDistrict('All'); setBedFilter('all'); }} className="btn-secondary text-xs py-1.5">
                {t('Reset Filters', 'ফিল্টার রিসেট')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredHospitals.map((h) => {
                const confirmed = confirmedHospitalIds.includes(h.id);
                const fresh = h.lastUpdated.toLowerCase().includes('just now');
                const matched = isHospitalMatch(h);
                const metrics = [
                  { label: t('Vacant', 'খালি'), value: `${h.vacantBeds}`, bg: 'bg-slate-50/70', text: 'text-[#0F2942]', labelClr: 'text-slate-600' },
                  { label: t('Free', 'ফ্রি'), value: `${h.freeSubsidizedBeds}`, bg: 'bg-emerald-50/70', text: 'text-emerald-900', labelClr: 'text-emerald-800' },
                  { label: 'ICU', value: `${h.icuAvailable}/${h.icuTotal}`, bg: h.icuAvailable > 0 ? 'bg-red-50/70' : 'bg-slate-50/40', text: h.icuAvailable > 0 ? 'text-red-800' : 'text-slate-400', labelClr: h.icuAvailable > 0 ? 'text-red-800' : 'text-slate-500' },
                  { label: t('Oxygen', 'অক্সিজেন'), value: `${h.oxygenBedsAvailable}`, bg: 'bg-white', text: h.oxygenBedsAvailable > 0 ? 'text-[#0B5E6B]' : 'text-slate-400', labelClr: 'text-slate-600' },
                  { label: t('Vent.', 'ভেন্ট.'), value: `${h.ventilatorsAvailable}`, bg: 'bg-white', text: h.ventilatorsAvailable > 0 ? 'text-[#0F2942]' : 'text-slate-400', labelClr: 'text-slate-600' },
                ];

                return (
                  <article
                    key={h.id}
                    className={`card-surface p-4 flex flex-col justify-between gap-3 ${
                      fresh ? 'border-l-4 border-l-[#0B5E6B]' : matched ? 'border-l-4 border-l-amber-600' : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${HOSPITAL_BADGE[h.type]}`}>{h.type}</span>
                            {matched && (
                              <span className="rounded bg-amber-50 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                {t('Triage Match', 'ট্রায়াজ ম্যাচ')}
                              </span>
                            )}
                          </div>
                          <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942] leading-snug">
                            {lang === 'bn' ? h.nameBn : h.name}
                          </h2>
                          <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-slate-400" />
                              {h.area} • {h.distanceKm} km
                            </span>
                            {h.verified && (
                              <span className="inline-flex items-center gap-0.5 text-[#0B5E6B] font-medium">
                                <BadgeCheck className="h-3.5 w-3.5" />
                                {t('Verified', 'যাচাইকৃত')}
                              </span>
                            )}
                          </p>
                        </div>
                        <span className={`text-xs shrink-0 tabular-nums ${fresh ? 'font-semibold text-emerald-700' : 'text-slate-500'}`}>
                          {h.lastUpdated}
                        </span>
                      </div>

                      {/* Single Horizontal Strip: Vacant | Free | ICU | Oxygen | Ventilator */}
                      <div className="grid grid-cols-5 rounded-md border border-slate-200 divide-x divide-slate-200 text-center overflow-hidden tabular-nums">
                        {metrics.map((m) => (
                          <div key={m.label} className={`py-2 px-1 ${m.bg}`}>
                            <div className={`text-[11px] font-semibold ${m.labelClr}`}>{m.label}</div>
                            <div className={`text-sm sm:text-base font-bold ${m.text}`}>{m.value}</div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                        <span>CCU <strong className="text-[#0F2942]">{h.ccuAvailable}</strong> · NICU <strong className="text-[#0F2942]">{h.nicuAvailable}</strong></span>
                        <span>
                          {t('Adm.', 'ভর্তি')} <strong className="text-[#0F2942]">{formatBdt(h.estimatedAdmissionBdt)}</strong> · {t('ICU/d', 'আইসিইউ/দিন')} <strong className="text-[#0F2942]">{formatBdt(h.estimatedIcuDailyBdt)}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      {confirmed ? (
                        <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 min-h-[38px]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          {t('Bed Hold Requested (Demo)', 'বেড অনুরোধ পাঠানো হয়েছে')}
                        </div>
                      ) : (
                        <button type="button" onClick={() => openModal(h)} className="flex-1 btn-primary py-2 text-xs min-h-[38px]">
                          {t('Request Bed', 'বেড অনুরোধ করুন')}
                        </button>
                      )}
                      <a href={`tel:${h.phone}`} className="btn-secondary px-3 py-2 text-xs min-h-[38px] tabular-nums">
                        <Phone className="h-3.5 w-3.5 text-[#0B5E6B]" />
                        {h.phone}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: AMBULANCES & ON-CALL EMERGENCY DOCTOR */}
      {activeTab === 'ambulances' && (
        <div className="space-y-4">
          <div className="card-surface p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            {renderDistrictSelect('ambulance-district')}
            <div className="flex flex-wrap items-center gap-1.5">
              {AMBULANCE_TYPES.map((type) => {
                const active = ambType === type;
                const rec = Boolean(actionableTriage && type !== 'All' && actionableTriage.recommendedAmbulanceType === type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAmbType(type)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition-colors min-h-[34px] ${
                      active
                        ? 'bg-[#0B5E6B] text-white border-[#0B5E6B]'
                        : rec
                          ? 'bg-amber-50 text-amber-900 border-amber-300'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {type === 'All' ? t('All Types', 'সব ধরন') : type}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredAmbulances.length === 0 ? (
            <div className="card-surface p-6 text-center space-y-2.5">
              <p className="text-sm text-slate-600">{t('No ambulances match this filter.', 'কোনো অ্যাম্বুলেন্স পাওয়া যায়নি।')}</p>
              <button type="button" onClick={() => { setDistrict('All'); setAmbType('All'); }} className="btn-secondary text-xs py-1.5">
                {t('Show All', 'সব দেখুন')}
              </button>
            </div>
          ) : (
            <div className="card-surface divide-y divide-slate-200 overflow-hidden">
              {filteredAmbulances.map((a) => {
                const avail = a.status === 'Available';
                const dispatched = dispatchedIds.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className={`p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                      isAmbMatch(a) ? 'bg-amber-50/30 border-l-4 border-l-amber-600' : 'bg-white'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${AMB_BADGE[a.type]}`}>{a.type}</span>
                        <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${avail ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                          {avail ? t('Available', 'উপলব্ধ') : t('On Dispatch', 'ব্যস্ত')}
                        </span>
                        <h3 className="font-serif text-base font-bold text-[#0F2942]">{lang === 'bn' ? a.providerNameBn : a.providerName}</h3>
                      </div>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {a.area}, {a.district} ({a.distanceKm} km) · {[a.hasParamedic ? t('Paramedic', 'প্যারামেডিক') : null, a.hasOxygen ? t('Oxygen', 'অক্সিজেন') : null, ...a.equipment.slice(0, 2)].filter(Boolean).join(' · ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0 tabular-nums">
                      <div className="flex items-center gap-4 text-xs">
                        <span>{t('ETA', 'সময়')} <strong className="text-sm text-[#0F2942]">~{a.etaMinutes}m</strong></span>
                        <span>{t('Fare', 'ভাড়া')} <strong className="text-sm text-[#0B5E6B]">{formatBdt(a.estimatedFareBdt)}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        {dispatched ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t('Dispatched', 'অনুরোধ গৃহীত')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!avail}
                            onClick={() => avail && setDispatchedIds((prev) => [...prev, a.id])}
                            className={avail ? 'btn-emergency py-1.5 px-3 text-xs min-h-[36px]' : 'rounded-md border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400 cursor-not-allowed min-h-[36px]'}
                          >
                            {avail ? t('Dispatch (Demo)', 'ডিসপ্যাচ') : t('Busy', 'ব্যস্ত')}
                          </button>
                        )}
                        <a href={`tel:${a.phone}`} className="btn-secondary py-1.5 px-3 text-xs min-h-[36px]">
                          <Phone className="h-3.5 w-3.5 text-[#0B5E6B]" />
                          {a.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact On-Call Emergency Doctor Card */}
          <section className="card-surface p-4 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942] flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-[#0B5E6B]" />
                {t('On-Call Emergency Doctors', 'অন-কল জরুরি চিকিৎসক')}
              </h2>
              <span className="text-xs text-slate-500">{t('First-response guidance (UI preview)', 'প্রাথমিক জরুরি পরামর্শ (প্রিভিউ)')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {emergencyDoctors.map((doc) => (
                <div key={doc.id} className="rounded-md border border-slate-200 bg-slate-50/50 p-3 flex flex-col justify-between gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 font-semibold text-emerald-800">{t('On-Call', 'অন-কল')}</span>
                        <span className="font-mono text-slate-500">{doc.verifiedBmdc}</span>
                      </div>
                      <h3 className="font-serif text-sm sm:text-base font-bold text-[#0F2942] mt-1">{lang === 'bn' ? doc.nameBn : doc.name}</h3>
                      <p className="text-xs text-slate-600">{lang === 'bn' ? doc.specialtyBn : doc.specialty} · {doc.hospitalAffiliation}</p>
                    </div>
                    <strong className="text-xs text-[#0F2942] shrink-0 tabular-nums">
                      {doc.subsidizedFeeBdt === 0 ? t('FREE', 'ফ্রি') : formatBdt(doc.subsidizedFeeBdt ?? doc.consultationFeeBdt)}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setMuted(false); setCameraOff(false); setActiveCall({ doctor: doc, mode: 'audio' }); }}
                      className="flex-1 btn-secondary py-1.5 text-xs min-h-[34px]"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-[#0B5E6B]" />
                      {t('Audio', 'অডিও')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMuted(false); setCameraOff(false); setActiveCall({ doctor: doc, mode: 'video' }); }}
                      className="flex-1 btn-primary py-1.5 text-xs min-h-[34px]"
                    >
                      <Video className="h-3.5 w-3.5" />
                      {t('Video', 'ভিডিও')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Bed Confirmation Modal */}
      {modalHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg border border-slate-200 overflow-hidden">
            <div className="bg-[#0B5E6B] px-4 py-3 text-white flex items-center justify-between">
              <h3 className="font-serif text-base font-bold">{t('Request Bed Confirmation', 'বেড কনফার্মেশন অনুরোধ')}</h3>
              <button type="button" onClick={() => setModalHospital(null)} className="rounded p-1 hover:bg-white/15" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitBedRequest} className="p-4 space-y-3.5">
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3 text-xs space-y-0.5 tabular-nums">
                <p className="font-serif text-sm font-bold text-[#0F2942]">{lang === 'bn' ? modalHospital.nameBn : modalHospital.name}</p>
                <p className="text-slate-600">{modalHospital.area} · {modalHospital.phone}</p>
                <p className="text-slate-700 font-medium">Vacant: {modalHospital.vacantBeds} · Free: {modalHospital.freeSubsidizedBeds} · ICU: {modalHospital.icuAvailable}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Bed Category', 'বেডের ধরন')}</label>
                  <select value={modalBedType} onChange={(e) => setModalBedType(e.target.value as BedModalCategory)} className="medical-input py-1.5 text-sm">
                    <option value="ICU">ICU</option>
                    <option value="CCU">CCU</option>
                    <option value="NICU">NICU</option>
                    <option value="Free / Subsidized">{t('Free / Subsidized', 'বিনামূল্যে / ভর্তুকি')}</option>
                    <option value="General Vacant">{t('General Vacant', 'সাধারণ খালি')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Phone', 'ফোন')}</label>
                  <input type="text" required value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} className="medical-input py-1.5 text-sm tabular-nums" />
                </div>
              </div>
              <p className="clinical-notice-warn text-xs py-2">
                {t('Round 1 demo: saved locally only. Always call the hospital desk or 999 in a real emergency.', 'রাউন্ড ১ ডেমো: শুধু এই ডিভাইসে সংরক্ষিত। প্রকৃত জরুরি অবস্থায় সরাসরি হাসপাতাল বা ৯৯৯-এ কল করুন।')}
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalHospital(null)} className="btn-secondary py-1.5 px-3 text-xs">{t('Cancel', 'বাতিল')}</button>
                <button type="submit" className="btn-primary py-1.5 px-3 text-xs">{t('Confirm (Demo)', 'নিশ্চিত করুন')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated Audio/Video Doctor Preview Modal */}
      {activeCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-lg bg-white text-[#0F2942] shadow-lg border border-slate-200 overflow-hidden">
            <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 text-center text-xs font-semibold text-amber-900">
              {t('Round 1 preview: simulated call only', 'রাউন্ড ১ প্রিভিউ: সিমুলেটেড কল মাত্র')}
            </div>
            <div className="p-5 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0B5E6B] text-white">
                {activeCall.mode === 'video' && !cameraOff ? <Video className="h-6 w-6" /> : <Stethoscope className="h-6 w-6" />}
              </div>
              <div>
                <h3 className="font-serif text-base font-bold">{lang === 'bn' ? activeCall.doctor.nameBn : activeCall.doctor.name}</h3>
                <p className="text-xs text-slate-600">{activeCall.doctor.qualifications} · {activeCall.doctor.verifiedBmdc}</p>
              </div>
              <p className="clinical-notice-danger text-xs text-left py-2">
                {t('Not for diagnosis: first-response guidance only. For chest pain, severe bleeding, or unconsciousness, call 999 now.', 'রোগ নির্ণয়ের জন্য নয়: প্রাথমিক পরামর্শ মাত্র। বুকে ব্যথা, তীব্র রক্তপাত বা অজ্ঞান অবস্থায় এখনই ৯৯৯ কল করুন।')}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button type="button" onClick={() => setMuted((m) => !m)} className={`flex h-9 w-9 items-center justify-center rounded-md border ${muted ? 'bg-amber-100 border-amber-300' : 'bg-white border-slate-300'}`} title={muted ? 'Unmute' : 'Mute'}>
                  {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                {activeCall.mode === 'video' && (
                  <button type="button" onClick={() => setCameraOff((c) => !c)} className={`flex h-9 w-9 items-center justify-center rounded-md border ${cameraOff ? 'bg-amber-100 border-amber-300' : 'bg-white border-slate-300'}`} title="Toggle Camera">
                    {cameraOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                  </button>
                )}
                <button type="button" onClick={() => setActiveCall(null)} className="btn-emergency px-4 py-1.5 text-xs min-h-[36px]">
                  <PhoneOff className="h-3.5 w-3.5" />
                  {t('End', 'শেষ করুন')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
