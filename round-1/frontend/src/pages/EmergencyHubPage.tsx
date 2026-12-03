import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  BadgeCheck,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Video,
  VideoOff,
  Wind,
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

type EmergencyNeedFilter = TriageHospitalNeed;

const NEED_FILTERS: {
  id: EmergencyNeedFilter;
  labelEn: string;
  labelBn: string;
}[] = [
  { id: 'all', labelEn: 'All Facilities', labelBn: 'সব সুবিধা' },
  { id: 'icu', labelEn: 'ICU', labelBn: 'আইসিইউ (ICU)' },
  { id: 'ccu', labelEn: 'CCU', labelBn: 'সিসিইউ (CCU)' },
  { id: 'nicu', labelEn: 'NICU', labelBn: 'এনআইসিইউ (NICU)' },
  { id: 'oxygen', labelEn: 'Oxygen Beds', labelBn: 'অক্সিজেন বেড' },
  { id: 'ventilator', labelEn: 'Ventilator', labelBn: 'ভেন্টিলেটর' },
  { id: 'free', labelEn: 'Free & Subsidized Beds', labelBn: 'বিনামূল্যে ও ভর্তুকিযুক্ত বেড' },
];

const AMBULANCE_TYPES: ('All' | AmbulanceType)[] = ['All', 'Basic', 'Oxygen', 'ALS', 'ICU'];

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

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

  const [selectedDistrict, setSelectedDistrict] = useState<'All' | DistrictName>('All');
  const [selectedNeed, setSelectedNeed] = useState<EmergencyNeedFilter>('all');
  const [selectedAmbType, setSelectedAmbType] = useState<'All' | AmbulanceType>('All');

  const hasActionableTriage = Boolean(
    triageAssessment && triageAssessment.urgency !== 'unable_to_assess'
  );

  const isTriageFiltersSynced = Boolean(
    hasActionableTriage &&
      triageAssessment &&
      selectedNeed === triageAssessment.recommendedHospitalNeed &&
      selectedAmbType === triageAssessment.recommendedAmbulanceType &&
      (!triageAssessment.input.district || selectedDistrict === triageAssessment.input.district)
  );

  const handleApplyTriageFilters = () => {
    if (!triageAssessment || triageAssessment.urgency === 'unable_to_assess') return;
    setSelectedNeed(triageAssessment.recommendedHospitalNeed);
    setSelectedAmbType(triageAssessment.recommendedAmbulanceType);
    setSelectedDistrict(triageAssessment.input.district ?? 'All');
  };

  const hospitalMatchesNeed = (h: Hospital, need: EmergencyNeedFilter): boolean => {
    switch (need) {
      case 'icu':
        return h.icuAvailable > 0;
      case 'ccu':
        return h.ccuAvailable > 0;
      case 'nicu':
        return h.nicuAvailable > 0;
      case 'oxygen':
        return h.oxygenBedsAvailable > 0;
      case 'ventilator':
        return h.ventilatorsAvailable > 0;
      case 'free':
        return h.freeSubsidizedBeds > 0;
      default:
        return h.vacantBeds + h.freeSubsidizedBeds > 0;
    }
  };

  const isHospitalTriageMatched = (h: Hospital): boolean => {
    if (!hasActionableTriage || !triageAssessment) return false;
    if (!hospitalMatchesNeed(h, triageAssessment.recommendedHospitalNeed)) return false;
    if (triageAssessment.input.district && h.district !== triageAssessment.input.district) {
      return false;
    }
    return true;
  };

  const isAmbulanceTriageMatched = (amb: Ambulance): boolean => {
    if (!hasActionableTriage || !triageAssessment) return false;
    return amb.status === 'Available' && amb.type === triageAssessment.recommendedAmbulanceType;
  };

  // Interactive modals & demo confirmation states
  const [confirmModalHospital, setConfirmModalHospital] = useState<Hospital | null>(null);
  const [confirmPatientPhone, setConfirmPatientPhone] = useState('01711-004821');
  const [confirmBedType, setConfirmBedType] = useState<'ICU' | 'CCU' | 'Free / Subsidized' | 'General Vacant'>('ICU');
  const [dispatchedAmbIds, setDispatchedAmbIds] = useState<string[]>([]);
  const [activeCall, setActiveCall] = useState<{ doctor: Doctor; mode: 'audio' | 'video' } | null>(null);
  const [callMuted, setCallMuted] = useState(false);
  const [callCameraOff, setCallCameraOff] = useState(false);

  const filteredHospitals = useMemo(() => {
    const list = hospitals.filter((h) => {
      if (selectedDistrict !== 'All' && h.district !== selectedDistrict) return false;
      if (selectedNeed === 'all') return true;
      return hospitalMatchesNeed(h, selectedNeed);
    });
    if (!hasActionableTriage || !triageAssessment) return list;
    return [...list].sort((a, b) => {
      const aMatch = isHospitalTriageMatched(a) ? 1 : 0;
      const bMatch = isHospitalTriageMatched(b) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [hospitals, selectedDistrict, selectedNeed, hasActionableTriage, triageAssessment]);

  const filteredAmbulances = useMemo(() => {
    const list = ambulances.filter((amb) => {
      if (selectedDistrict !== 'All' && amb.district !== selectedDistrict) return false;
      if (selectedAmbType !== 'All' && amb.type !== selectedAmbType) return false;
      return true;
    });
    if (!hasActionableTriage || !triageAssessment) return list;
    return [...list].sort((a, b) => {
      const aMatch = isAmbulanceTriageMatched(a) ? 1 : 0;
      const bMatch = isAmbulanceTriageMatched(b) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [ambulances, selectedDistrict, selectedAmbType, hasActionableTriage, triageAssessment]);

  const emergencyDoctors = useMemo(
    () => DOCTORS.filter((doc) => doc.emergencyOnCall),
    []
  );

  // Live summary metrics from filtered hospitals/ambulances
  const liveSummary = useMemo(() => {
    const icu = filteredHospitals.reduce((acc, h) => acc + h.icuAvailable, 0);
    const freeBeds = filteredHospitals.reduce((acc, h) => acc + h.freeSubsidizedBeds, 0);
    const oxygen = filteredHospitals.reduce((acc, h) => acc + h.oxygenBedsAvailable, 0);
    const availAmb = filteredAmbulances.filter((a) => a.status === 'Available').length;
    return { icu, freeBeds, oxygen, availAmb };
  }, [filteredHospitals, filteredAmbulances]);

  const handleOpenConfirmModal = (hospital: Hospital) => {
    setConfirmModalHospital(hospital);
    setConfirmBedType(
      selectedNeed === 'free'
        ? 'Free / Subsidized'
        : selectedNeed === 'ccu'
          ? 'CCU'
          : hospital.icuAvailable > 0
            ? 'ICU'
            : 'General Vacant'
    );
  };

  const handleSubmitBedConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmModalHospital) return;
    requestBedConfirmation(confirmModalHospital.id);
    setConfirmModalHospital(null);
  };

  const handleDispatchAmbulance = (amb: Ambulance) => {
    if (amb.status !== 'Available') return;
    setDispatchedAmbIds((prev) => (prev.includes(amb.id) ? prev : [...prev, amb.id]));
  };

  const hospitalTypeBadge = (type: Hospital['type']) => {
    if (type === 'Government') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (type === 'NGO / Charitable') {
      return 'bg-teal-50 text-teal-800 border-teal-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const ambulanceTypeBadge = (type: AmbulanceType) => {
    switch (type) {
      case 'ICU':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'ALS':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Oxygen':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Health Risk Bar Triage Context Banner (Cross-Module Integration) */}
      {triageAssessment && (
        <HealthRiskBar
          result={triageAssessment}
          compact
          showActions
          extraAction={
            hasActionableTriage ? (
              <button
                type="button"
                onClick={handleApplyTriageFilters}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-sm transition ${
                  isTriageFiltersSynced
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
                }`}
              >
                {isTriageFiltersSynced ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t('Triage Filters Applied', 'ট্রায়াজ ফিল্টার প্রয়োগ হয়েছে')}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {t(
                      'Apply Triage Hospital & Ambulance Filters',
                      'ট্রায়াজ হাসপাতাল ও অ্যাম্বুলেন্স ফিল্টার প্রয়োগ করুন'
                    )}
                  </>
                )}
              </button>
            ) : undefined
          }
        />
      )}

      {/* High-Visibility Crimson Emergency Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-rose-700 text-white shadow-elevated">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <ShieldAlert className="h-3.5 w-3.5" />
                {t('24/7 Emergency Response Hub', '২৪/৭ জরুরি স্বাস্থ্য সহায়তা কেন্দ্র')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 border border-amber-200/40 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                {t('Simulated Live Bed & Ambulance Feed', 'সিমুলেটেড লাইভ বেড ও অ্যাম্বুলেন্স তথ্য')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t(
                'Immediate ICU, Bed, Oxygen & Ambulance Coordination',
                'তাৎক্ষণিক আইসিইউ, বেড, অক্সিজেন ও অ্যাম্বুলেন্স সমন্বয়'
              )}
            </h1>

            <p className="text-sm sm:text-base text-red-50/95 leading-relaxed flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 mt-1 shrink-0 text-amber-200" />
              <span>
                {t(
                  'Clinical Safety Notice: Remote assistance complements—never delays—urgent in-person emergency care. For life-threatening emergencies, call 999 immediately.',
                  'চিকিৎসা নিরাপত্তা সতর্কতা: দূরবর্তী সহায়তা কখনোই সরাসরি জরুরি চিকিৎসার বিকল্প নয় বা বিলম্ব ঘটায় না। জীবন-সংশয়ী জরুরি অবস্থায় অবিলম্বে ৯৯৯-এ কল করুন।'
                )}
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 lg:w-80">
            <a
              href="tel:999"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-white px-5 py-3.5 text-base font-extrabold text-red-700 shadow-lg hover:bg-red-50 transition"
            >
              <PhoneCall className="h-5 w-5 animate-pulse" />
              <span>{t('Call National Emergency 999', 'জাতীয় জরুরি সেবা ৯৯৯ কল করুন')}</span>
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:16263"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-800/70 border border-white/25 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 transition text-center"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('Hotline 16263', 'স্বাস্থ্য বাতায়ন ১৬২৬৩')}</span>
              </a>
              <button
                type="button"
                onClick={() => setActivePage('triage')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25 transition text-center"
              >
                <Activity className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('Health Risk Triage', 'হেলথ রিস্ক ট্রায়াজ')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('guidance')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25 transition text-center"
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('Guidance Engine', 'সঠিক হাসপাতাল গাইড')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('provider')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25 transition text-center"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('Provider Demo', 'প্রোভাইডার ডেমো')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Triage / Filter Bar & Live KPI Strip */}
      <section className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t('Emergency Triage & Availability Filter', 'জরুরি ট্রায়াজ ও প্রাপ্যতা ফিল্টার')}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'Filter real-time simulated hospital capacity by district and critical care need',
                  'জেলা এবং জরুরি চিকিৎসার ধরন অনুযায়ী হাসপাতালের সক্ষমতা খুঁজুন'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="emergency-district" className="text-xs font-semibold text-slate-600">
              {t('District:', 'জেলা:')}
            </label>
            <select
              id="emergency-district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value as 'All' | DistrictName)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="All">{t('All Bangladesh Districts', 'সকল জেলা (বাংলাদেশ)')}</option>
              {DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Need Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {NEED_FILTERS.map((f) => {
            const active = selectedNeed === f.id;
            const isTriageRecommended =
              hasActionableTriage &&
              triageAssessment?.recommendedHospitalNeed === f.id &&
              f.id !== 'all';
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedNeed(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition border ${
                  active
                    ? f.id === 'free'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-teal-700 text-white border-teal-700 shadow-sm'
                    : isTriageRecommended
                      ? 'bg-orange-50 text-orange-900 border-orange-300 ring-1 ring-orange-300 hover:bg-orange-100'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {f.id === 'free' && <HeartHandshake className="h-3.5 w-3.5" />}
                {lang === 'bn' ? f.labelBn : f.labelEn}
                {isTriageRecommended && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                      active ? 'bg-white/20 text-white' : 'bg-orange-600 text-white'
                    }`}
                  >
                    {t('Triage Rec', 'ট্রায়াজ')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Filtered Summary KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl border border-red-100 bg-red-50/70 p-3">
            <p className="text-xs font-medium text-red-700">
              {t('Available ICU Beds', 'উপলব্ধ আইসিইউ বেড')}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-red-800">{liveSummary.icu}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <p className="text-xs font-medium text-emerald-800">
              {t('Free / Subsidized Beds', 'বিনামূল্যে / ভর্তুকিযুক্ত বেড')}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-emerald-900">{liveSummary.freeBeds}</p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
            <p className="text-xs font-medium text-sky-800">
              {t('Oxygen-Equipped Beds', 'অক্সিজেনযুক্ত বেড')}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-sky-900">{liveSummary.oxygen}</p>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
            <p className="text-xs font-medium text-teal-800">
              {t('Ready Ambulances', 'প্রস্তুত অ্যাম্বুলেন্স')}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-teal-900">{liveSummary.availAmb}</p>
          </div>
        </div>
      </section>

      {/* Section 1: Hospital Bed & ICU Availability */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal-700" />
              {t('Live Hospital Bed & ICU Availability', 'লাইভ হাসপাতাল বেড ও আইসিইউ প্রাপ্যতা')}
            </h2>
            <p className="text-sm text-slate-600">
              {t(
                'Clearly separates Paid Vacant Beds from Government/Charitable Free & Subsidized Beds.',
                'সাধারণ খালি বেড এবং সরকারি/দাতব্য বিনামূল্যে ও ভর্তুকিযুক্ত বেড স্পষ্টভাবে আলাদা করা হয়েছে।'
              )}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {t(
              `Showing ${filteredHospitals.length} of ${hospitals.length} facilities`,
              `${hospitals.length}টির মধ্যে ${filteredHospitals.length}টি হাসপাতাল দেখানো হচ্ছে`
            )}
          </span>
        </div>

        {filteredHospitals.length === 0 ? (
          <div className="card-surface p-8 text-center space-y-2">
            <p className="text-base font-semibold text-slate-700">
              {t('No hospitals match the selected district and need filter.', 'নির্বাচিত জেলা ও ফিল্টারে কোনো হাসপাতাল পাওয়া যায়নি।')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDistrict('All');
                setSelectedNeed('all');
              }}
              className="btn-secondary mt-2"
            >
              {t('Reset Filters', 'ফিল্টার রিসেট করুন')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredHospitals.map((hospital) => {
              const isConfirmed = confirmedHospitalIds.includes(hospital.id);
              const isFreshUpdate = hospital.lastUpdated.toLowerCase().includes('just now');
              const isTriageMatch = isHospitalTriageMatched(hospital);
              return (
                <article
                  key={hospital.id}
                  className={`card-surface-hover p-5 flex flex-col justify-between gap-4 ${
                    isFreshUpdate
                      ? 'ring-2 ring-teal-500/60 border-teal-400'
                      : isTriageMatch
                        ? 'ring-2 ring-orange-400/75 border-orange-300'
                        : ''
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${hospitalTypeBadge(
                              hospital.type
                            )}`}
                          >
                            {hospital.type}
                          </span>
                          {isTriageMatch && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 border border-orange-300 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-900">
                              <Sparkles className="h-3 w-3 text-orange-600" />
                              {t('Triage Matched', 'ট্রায়াজ ম্যাচ')}
                            </span>
                          )}
                          {hospital.verified && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              {t('Verified Desk', 'যাচাইকৃত ডেস্ক')}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          {lang === 'bn' ? hospital.nameBn : hospital.name}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>
                            {hospital.area} • {hospital.distanceKm} km
                          </span>
                        </p>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                          isFreshUpdate
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300 animate-pulse'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {hospital.lastUpdated}
                      </span>
                    </div>

                    {/* Prominent Distinction: Vacant General Beds vs Free / Subsidized Beds */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            {t('Vacant Beds (Paid)', 'খালি বেড (সাধারণ)')}
                          </p>
                          <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                            {hospital.vacantBeds}
                          </p>
                        </div>
                        <BedDouble className="h-5 w-5 text-slate-400" />
                      </div>

                      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                            {t('Free / Subsidized', 'বিনামূল্যে / ভর্তুকি')}
                          </p>
                          <p className="text-xl font-extrabold text-emerald-900 mt-0.5">
                            {hospital.freeSubsidizedBeds}
                          </p>
                        </div>
                        <HeartHandshake className="h-5 w-5 text-emerald-600" />
                      </div>
                    </div>

                    {/* Critical Care Counters: ICU, CCU, NICU, Oxygen, Ventilator */}
                    <div className="grid grid-cols-5 gap-2 text-center">
                      <div
                        className={`rounded-lg border p-2 ${
                          hospital.icuAvailable > 0
                            ? 'border-red-200 bg-red-50/70'
                            : 'border-slate-200 bg-slate-50 opacity-60'
                        }`}
                      >
                        <p className="text-[10px] font-bold uppercase text-red-700">ICU</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {hospital.icuAvailable}
                          <span className="text-[10px] font-medium text-slate-500">
                            /{hospital.icuTotal}
                          </span>
                        </p>
                      </div>

                      <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-2">
                        <p className="text-[10px] font-bold uppercase text-rose-700">CCU</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {hospital.ccuAvailable}
                        </p>
                      </div>

                      <div className="rounded-lg border border-purple-200 bg-purple-50/50 p-2">
                        <p className="text-[10px] font-bold uppercase text-purple-700">NICU</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {hospital.nicuAvailable}
                        </p>
                      </div>

                      <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-2">
                        <p className="text-[10px] font-bold uppercase text-sky-700">
                          {t('O₂ Bed', 'অক্সিজেন')}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {hospital.oxygenBedsAvailable}
                        </p>
                      </div>

                      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-2">
                        <p className="text-[10px] font-bold uppercase text-amber-800">
                          {t('Vent.', 'ভেন্ট.')}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {hospital.ventilatorsAvailable}
                        </p>
                      </div>
                    </div>

                    {/* Cost & Specialties */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          {t('Est. Admission:', 'আনুমানিক ভর্তি:')}{' '}
                          <strong className="text-slate-900">
                            {formatBdt(hospital.estimatedAdmissionBdt)}
                          </strong>
                        </span>
                        <span>
                          {t('ICU/day:', 'আইসিইউ/দিন:')}{' '}
                          <strong className="text-slate-900">
                            {formatBdt(hospital.estimatedIcuDailyBdt)}
                          </strong>
                        </span>
                      </div>
                      <a
                        href={`tel:${hospital.phone}`}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {hospital.phone}
                      </a>
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    {isConfirmed ? (
                      <div className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-sm font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        {t(
                          'Bed Confirmation Requested (Demo Hold)',
                          'বেড কনফার্মেশন অনুরোধ পাঠানো হয়েছে (ডেমো)'
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenConfirmModal(hospital)}
                        className="flex-1 btn-primary"
                      >
                        <HeartPulse className="h-4 w-4" />
                        {t('Request Bed Confirmation', 'বেড কনফার্মেশন অনুরোধ করুন')}
                      </button>
                    )}
                    <a
                      href={`tel:${hospital.phone}`}
                      className="btn-secondary px-3.5"
                      title={t('Call Hospital Emergency Desk', 'হাসপাতাল জরুরি ডেস্কে কল করুন')}
                    >
                      <PhoneCall className="h-4 w-4 text-teal-700" />
                      <span className="hidden sm:inline">{t('Call Desk', 'কল করুন')}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Categorized Ambulance Finder */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <AmbulanceIcon className="h-5 w-5 text-red-600" />
              {t('Categorized Ambulance Finder', 'শ্রেণিবদ্ধ অ্যাম্বুলেন্স ফাইন্ডার')}
            </h2>
            <p className="text-sm text-slate-600">
              {t(
                'Filter by support tier (Basic, Oxygen, ALS, ICU) with live dispatcher availability & fare estimates.',
                'সাপোর্ট স্তর (বেসিক, অক্সিজেন, এএলএস, আইসিইউ), লাইভ প্রাপ্যতা ও ভাড়ার আনুমানিক হিসাব দেখুন।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AMBULANCE_TYPES.map((type) => {
              const active = selectedAmbType === type;
              const isTriageRecAmb =
                hasActionableTriage &&
                type !== 'All' &&
                triageAssessment?.recommendedAmbulanceType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedAmbType(type)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                    active
                      ? 'bg-red-600 text-white border-red-600 shadow-sm'
                      : isTriageRecAmb
                        ? 'bg-orange-50 text-orange-900 border-orange-300 ring-1 ring-orange-300 hover:bg-orange-100'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {type === 'All' ? t('All Types', 'সব ধরন') : type}
                  {isTriageRecAmb && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        active ? 'bg-white/20 text-white' : 'bg-orange-600 text-white'
                      }`}
                    >
                      {t('Triage Rec', 'ট্রায়াজ')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {filteredAmbulances.length === 0 ? (
          <div className="card-surface p-6 text-center space-y-2">
            <p className="text-sm text-slate-600">
              {t(
                'No ambulances match this district/tier filter.',
                'এই জেলা ও ধরনে কোনো অ্যাম্বুলেন্স পাওয়া যায়নি।'
              )}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {selectedDistrict !== 'All' && selectedAmbType !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedDistrict('All')}
                  className="btn-primary text-xs py-2"
                >
                  {t(
                    `Show ${selectedAmbType} Ambulances Nationwide`,
                    `সারাদেশের ${selectedAmbType} অ্যাম্বুলেন্স দেখুন`
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedDistrict('All');
                  setSelectedAmbType('All');
                }}
                className="btn-secondary text-xs py-2"
              >
                {t('Show All Ambulances', 'সব অ্যাম্বুলেন্স দেখুন')}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAmbulances.map((amb) => {
              const isAvailable = amb.status === 'Available';
              const isDispatchedDemo = dispatchedAmbIds.includes(amb.id);
              const isFreshUpdate = amb.lastUpdated.toLowerCase().includes('just now');
              const isTriageMatch = isAmbulanceTriageMatched(amb);
              return (
                <div
                  key={amb.id}
                  className={`card-surface-hover p-4 flex flex-col justify-between gap-3.5 ${
                    isFreshUpdate
                      ? 'ring-2 ring-teal-500/60 border-teal-400'
                      : isTriageMatch
                        ? 'ring-2 ring-orange-400/75 border-orange-300'
                        : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${ambulanceTypeBadge(
                            amb.type
                          )}`}
                        >
                          {amb.type} {t('Ambulance', 'অ্যাম্বুলেন্স')}
                        </span>
                        {isTriageMatch && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 border border-orange-300 px-2 py-0.5 text-[10px] font-extrabold text-orange-900">
                            <Sparkles className="h-3 w-3 text-orange-600" />
                            {t('Triage Matched', 'ট্রায়াজ ম্যাচ')}
                          </span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                          }`}
                        />
                        {isAvailable ? t('Available', 'উপলব্ধ') : t('On Dispatch', 'ডিসপ্যাচে আছে')}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {lang === 'bn' ? amb.providerNameBn : amb.providerName}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {amb.area} ({amb.district}) • {amb.distanceKm} km
                      </p>
                    </div>

                    {/* ETA & Fare */}
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                      <div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {t('Estimated ETA', 'সম্ভাব্য পৌঁছানোর সময়')}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900">
                          ~{amb.etaMinutes} {t('mins', 'মিনিট')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {t('Est. Base Fare', 'আনুমানিক ভাড়া')}
                        </p>
                        <p className="text-sm font-extrabold text-teal-800">
                          {formatBdt(amb.estimatedFareBdt)}
                        </p>
                      </div>
                    </div>

                    {/* Personnel & Equipment Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {amb.hasParamedic && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                          <Stethoscope className="h-3 w-3" />
                          {t('Paramedic Onboard', 'প্যারামেডিক সহ')}
                        </span>
                      )}
                      {amb.hasOxygen && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                          <Wind className="h-3 w-3" />
                          {t('Oxygen Ready', 'অক্সিজেন প্রস্তুত')}
                        </span>
                      )}
                      {amb.equipment.map((eq) => (
                        <span
                          key={eq}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>

                    <div className="text-xs text-slate-600 flex items-center justify-between pt-1">
                      <span className="truncate">{amb.driverOrDispatcher}</span>
                      <span className="text-[11px] text-slate-400 shrink-0 ml-2">
                        {amb.lastUpdated}
                      </span>
                    </div>
                  </div>

                  {/* Dispatch Action */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    {isDispatchedDemo ? (
                      <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        {t('Dispatch Requested (Demo)', 'ডিসপ্যাচ অনুরোধ গৃহীত (ডেমো)')}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleDispatchAmbulance(amb)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          isAvailable
                            ? 'bg-red-600 text-white hover:bg-red-700 shadow-sm'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <AmbulanceIcon className="h-4 w-4" />
                        {isAvailable
                          ? t('Request Dispatch (Demo)', 'ডিসপ্যাচ অনুরোধ (ডেমো)')
                          : t('Currently On Dispatch', 'বর্তমানে ব্যস্ত')}
                      </button>
                    )}

                    <a
                      href={`tel:${amb.phone}`}
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      <Phone className="h-3.5 w-3.5 text-teal-700" />
                      {amb.phone}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Emergency Doctor Connect (On-Call Clinicians) */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-teal-700" />
                {t('Emergency Doctor Connect', 'জরুরি ডাক্তার সংযোগ')}
              </h2>
              <span className="badge-simulated">
                {t('Round 1 Audio/Video UI Preview', 'রাউন্ড ১ অডিও/ভিডিও ইউআই প্রিভিউ')}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5">
              {t(
                'Connect with verified BMDC on-call clinicians for urgent stabilization guidance while ambulance/hospital arrival is in progress.',
                'অ্যাম্বুলেন্স বা হাসপাতালে পৌঁছানোর আগে জরুরি পরামর্শের জন্য যাচাইকৃত অন-কল চিকিৎসকদের সাথে সংযুক্ত হন।'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {emergencyDoctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 hover:border-teal-300 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                      {t('On-Call Now', 'অন-কল প্রস্তুত')}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{doc.verifiedBmdc}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {lang === 'bn' ? doc.nameBn : doc.name}
                  </h3>
                  <p className="text-xs font-medium text-teal-800">
                    {doc.qualifications} • {lang === 'bn' ? doc.specialtyBn : doc.specialty}
                  </p>
                  <p className="text-xs text-slate-500">
                    {doc.hospitalAffiliation} ({doc.district})
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[11px] text-slate-500">{t('Triage Fee', 'পরামর্শ ফি')}</p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {doc.subsidizedFeeBdt === 0
                      ? t('FREE (Subsidized)', 'বিনামূল্যে')
                      : `${formatBdt(doc.subsidizedFeeBdt ?? doc.consultationFeeBdt)}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setCallMuted(false);
                    setCallCameraOff(false);
                    setActiveCall({ doctor: doc, mode: 'audio' });
                  }}
                  className="flex-1 btn-secondary py-2 text-xs"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-teal-700" />
                  {t('Audio Call Preview', 'অডিও কল প্রিভিউ')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCallMuted(false);
                    setCallCameraOff(false);
                    setActiveCall({ doctor: doc, mode: 'video' });
                  }}
                  className="flex-1 btn-primary py-2 text-xs"
                >
                  <Video className="h-3.5 w-3.5" />
                  {t('Video Call Preview', 'ভিডিও কল প্রিভিউ')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bed Confirmation Modal */}
      {confirmModalHospital && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-teal-800 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BedDouble className="h-5 w-5" />
                <h3 className="text-base font-bold">
                  {t('Request Bed Availability Confirmation', 'বেড প্রাপ্যতা কনফার্মেশন অনুরোধ')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModalHospital(null)}
                className="rounded-lg p-1 hover:bg-white/15 transition"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBedConfirmation} className="p-5 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <p className="text-sm font-bold text-slate-900">
                  {lang === 'bn' ? confirmModalHospital.nameBn : confirmModalHospital.name}
                </p>
                <p className="text-xs text-slate-600">
                  {confirmModalHospital.area} • {t('Emergency Desk:', 'জরুরি ডেস্ক:')}{' '}
                  <strong>{confirmModalHospital.phone}</strong>
                </p>
                <div className="flex flex-wrap gap-2 pt-1.5 text-xs">
                  <span className="rounded-md bg-red-100 text-red-800 px-2 py-0.5 font-semibold">
                    ICU: {confirmModalHospital.icuAvailable}
                  </span>
                  <span className="rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5 font-semibold">
                    {t('Free/Subsidized:', 'বিনামূল্যে/ভর্তুকি:')} {confirmModalHospital.freeSubsidizedBeds}
                  </span>
                  <span className="rounded-md bg-slate-200 text-slate-800 px-2 py-0.5 font-semibold">
                    {t('General Vacant:', 'সাধারণ খালি:')} {confirmModalHospital.vacantBeds}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('Requested Bed Category', 'প্রয়োজনীয় বেডের ধরন')}
                  </label>
                  <select
                    value={confirmBedType}
                    onChange={(e) =>
                      setConfirmBedType(
                        e.target.value as 'ICU' | 'CCU' | 'Free / Subsidized' | 'General Vacant'
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-teal-600 focus:outline-none"
                  >
                    <option value="ICU">ICU Bed</option>
                    <option value="CCU">Cardiac CCU Bed</option>
                    <option value="Free / Subsidized">Free / Subsidized Ward Bed</option>
                    <option value="General Vacant">General Vacant Bed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('Patient / Guardian / Community Agent Phone', 'রোগী / অভিভাবক / এজেন্টের ফোন')}
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmPatientPhone}
                    onChange={(e) => setConfirmPatientPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                {t(
                  'Round 1 Static Demo: Submitting records a local confirmation request in browser state. Always verify directly with the hospital desk or call 999 during emergencies.',
                  'রাউন্ড ১ স্ট্যাটিক ডেমো: এটি শুধুমাত্র ব্রাউজারে কনফার্মেশন প্রিভিউ সংরক্ষণ করে। প্রকৃত জরুরি অবস্থায় সরাসরি হাসপাতাল ডেস্ক বা ৯৯৯-এ যোগাযোগ করুন।'
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModalHospital(null)}
                  className="btn-secondary"
                >
                  {t('Cancel', 'বাতিল')}
                </button>
                <button type="submit" className="btn-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  {t('Confirm Bed Hold Request (Demo)', 'বেড অনুরোধ নিশ্চিত করুন (ডেমো)')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated Emergency Audio/Video Call Modal */}
      {activeCall && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700 overflow-hidden">
            <div className="bg-amber-500/20 border-b border-amber-400/30 px-4 py-2 text-center text-xs font-semibold text-amber-200">
              {t(
                'Round 1 Static UI Preview — Simulated Tele-Consultation (No Live Media Stream)',
                'রাউন্ড ১ স্ট্যাটিক ইউআই প্রিভিউ — সিমুলেটেড টেলি-পরামর্শ (কোনো লাইভ কল নয়)'
              )}
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-emerald-700 ring-4 ring-teal-500/30 shadow-lg">
                {activeCall.mode === 'video' && !callCameraOff ? (
                  <Video className="h-10 w-10 text-white" />
                ) : (
                  <Stethoscope className="h-10 w-10 text-white" />
                )}
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {activeCall.mode === 'video'
                    ? t('Simulated HD Video Preview Ready', 'সিমুলেটেড ভিডিও প্রিভিউ প্রস্তুত')
                    : t('Simulated Voice Triage Preview Ready', 'সিমুলেটেড অডিও প্রিভিউ প্রস্তুত')}
                </span>
                <h3 className="text-lg font-bold">
                  {lang === 'bn' ? activeCall.doctor.nameBn : activeCall.doctor.name}
                </h3>
                <p className="text-xs text-slate-300">
                  {activeCall.doctor.qualifications} • {activeCall.doctor.verifiedBmdc}
                </p>
                <p className="text-xs text-slate-400">{activeCall.doctor.hospitalAffiliation}</p>
              </div>

              <div className="rounded-xl bg-red-950/60 border border-red-700/50 p-3 text-xs text-red-200 text-left">
                {t(
                  'Non-Diagnostic Safeguard: On-call clinicians provide stabilization guidance and facility coordination. For chest pain, severe bleeding, or unconsciousness, dial 999 immediately.',
                  'চিকিৎসা সতর্কতা: অন-কল চিকিৎসক জরুরি দিকনির্দেশনা ও হাসপাতাল সমন্বয়ে সহায়তা করেন। তীব্র বুকে ব্যথা বা অজ্ঞান অবস্থায় অবিলম্বে ৯৯৯ কল করুন।'
                )}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCallMuted((m) => !m)}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                    callMuted
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800 text-white border-slate-600 hover:bg-slate-700'
                  }`}
                  title={callMuted ? 'Unmute' : 'Mute'}
                >
                  {callMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>

                {activeCall.mode === 'video' && (
                  <button
                    type="button"
                    onClick={() => setCallCameraOff((c) => !c)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                      callCameraOff
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-white border-slate-600 hover:bg-slate-700'
                    }`}
                    title={callCameraOff ? 'Enable Camera' : 'Disable Camera'}
                  >
                    {callCameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveCall(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 transition"
                >
                  <PhoneOff className="h-4 w-4" />
                  {t('End Preview', 'প্রিভিউ বন্ধ করুন')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
