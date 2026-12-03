import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Minus,
  Pill,
  Plus,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DISTRICTS } from '../data/mockData';
import { DistrictName, Hospital, MedicineStockStatus } from '../types/healthcare';

type ProviderRoleTab = 'hospital' | 'pharmacy' | 'ambulance';

const STOCK_STATUSES: MedicineStockStatus[] = ['In Stock', 'Low Stock', 'Out of Stock'];

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

interface BedStepperProps {
  label: string;
  value: number;
  maxHint?: string;
  accentClass: string;
  onDecrement: () => void;
  onIncrement: () => void;
}

const BedStepper: React.FC<BedStepperProps> = ({
  label,
  value,
  maxHint,
  accentClass,
  onDecrement,
  onIncrement,
}) => (
  <div className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${accentClass}`}>
    <div className="flex items-center justify-between gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wide">{label}</span>
      {maxHint && <span className="text-[10px] opacity-75">{maxHint}</span>}
    </div>
    <div className="flex items-center justify-between gap-1.5">
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= 0}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-xs"
        aria-label={`Decrease ${label}`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="text-lg font-extrabold text-slate-900 tabular-nums">{value}</span>
      <button
        type="button"
        onClick={onIncrement}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition shadow-xs"
        aria-label={`Increase ${label}`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);

export default function ProviderUpdatePage() {
  const {
    lang,
    t,
    hospitals,
    pharmacies,
    ambulances,
    updateHospitalBeds,
    togglePharmacyMedicineStock,
    toggleAmbulanceStatus,
    resetDemoData,
    setActivePage,
  } = useApp();

  const [roleTab, setRoleTab] = useState<ProviderRoleTab>('hospital');
  const [districtFilter, setDistrictFilter] = useState<'All' | DistrictName>('All');
  const [lastActionBanner, setLastActionBanner] = useState<string | null>(null);

  const announceChange = (message: string) => {
    setLastActionBanner(message);
  };

  const filteredHospitals = useMemo(
    () =>
      districtFilter === 'All'
        ? hospitals
        : hospitals.filter((h) => h.district === districtFilter),
    [hospitals, districtFilter]
  );

  const filteredPharmacies = useMemo(
    () =>
      districtFilter === 'All'
        ? pharmacies
        : pharmacies.filter((p) => p.district === districtFilter),
    [pharmacies, districtFilter]
  );

  const filteredAmbulances = useMemo(
    () =>
      districtFilter === 'All'
        ? ambulances
        : ambulances.filter((a) => a.district === districtFilter),
    [ambulances, districtFilter]
  );

  const handleBedDelta = (
    hospital: Hospital,
    field:
      | 'icuAvailable'
      | 'ccuAvailable'
      | 'nicuAvailable'
      | 'vacantBeds'
      | 'freeSubsidizedBeds'
      | 'oxygenBedsAvailable'
      | 'ventilatorsAvailable',
    delta: number,
    label: string
  ) => {
    const nextValue = Math.max(0, hospital[field] + delta);
    updateHospitalBeds(hospital.id, { [field]: nextValue });
    announceChange(
      t(
        `Updated ${hospital.name}: ${label} is now ${nextValue} — synced live to Emergency Hub.`,
        `${hospital.nameBn} আপডেট হয়েছে: ${label} এখন ${nextValue} — ইমার্জেন্সি হাবে তাৎক্ষণিক সিঙ্ক হয়েছে।`
      )
    );
  };

  const handleResetDemo = () => {
    resetDemoData();
    announceChange(
      t(
        'All simulated hospitals, pharmacies, ambulances, and reservations have been reset to baseline demo values.',
        'সকল সিমুলেটেড হাসপাতাল, ফার্মেসি, অ্যাম্বুলেন্স এবং রিজার্ভেশন প্রাথমিক ডেমো অবস্থায় রিসেট করা হয়েছে।'
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Demo Explainer Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-900 to-emerald-900 text-white p-5 sm:p-6 shadow-elevated">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-3 py-1 text-xs font-bold text-emerald-100">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {t('Interactive Provider Sync Demo', 'ইন্টারেক্টিভ প্রোভাইডার সিঙ্ক ডেমো')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                <Sparkles className="h-3 w-3" />
                {t('100% Client-Side React State (No Backend)', '১০০% ক্লায়েন্ট-সাইড স্টেট (কোনো ব্যাকএন্ড নয়)')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('Provider Quick-Update Console', 'প্রোভাইডার কুইক-আপডেট কনসোল')}
            </h1>

            <p className="text-sm sm:text-base text-teal-100/95 leading-relaxed">
              {t(
                'Simulate how hospitals, pharmacies, and ambulance dispatchers update availability in under 5 seconds—changes reflect IMMEDIATELY on Emergency Hub & Medicine Finder.',
                'হাসপাতাল, ফার্মেসি এবং অ্যাম্বুলেন্স ডিসপ্যাচাররা কীভাবে ৫ সেকেন্ডের মধ্যে প্রাপ্যতা আপডেট করেন তা পরীক্ষা করুন—পরিবর্তনগুলো ইমার্জেন্সি হাব ও মেডিসিন ফাইন্ডারে তাৎক্ষণিকভাবে দেখা যাবে।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/25 transition"
            >
              <RotateCcw className="h-4 w-4" />
              {t('Reset Simulated Demo Data', 'ডেমো ডেটা রিসেট করুন')}
            </button>
          </div>
        </div>
      </section>

      {/* Live Sync Feedback Strip */}
      {lastActionBanner && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{lastActionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setActivePage(roleTab === 'pharmacy' ? 'medicines' : 'emergency')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 transition shrink-0 self-start sm:self-center"
          >
            {roleTab === 'pharmacy'
              ? t('Verify on Medicine Finder', 'মেডিসিন ফাইন্ডারে দেখুন')
              : t('Verify on Emergency Hub', 'ইমার্জেন্সি হাবে দেখুন')}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Role Switcher + District Filter + Quick Jump */}
      <div className="card-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'hospital'}
            onClick={() => setRoleTab('hospital')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border transition ${
              roleTab === 'hospital'
                ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Building2 className="h-4 w-4" />
            {t('Hospital Staff Panel', 'হাসপাতাল স্টাফ প্যানেল')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'pharmacy'}
            onClick={() => setRoleTab('pharmacy')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border transition ${
              roleTab === 'pharmacy'
                ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Pill className="h-4 w-4" />
            {t('Pharmacy Staff Panel', 'ফার্মেসি স্টাফ প্যানেল')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'ambulance'}
            onClick={() => setRoleTab('ambulance')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border transition ${
              roleTab === 'ambulance'
                ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AmbulanceIcon className="h-4 w-4" />
            {t('Ambulance Dispatcher Panel', 'অ্যাম্বুলেন্স ডিসপ্যাচার প্যানেল')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value as 'All' | DistrictName)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">{t('All Districts', 'সকল জেলা')}</option>
            {DISTRICTS.map((d) => (
              <option key={d.value} value={d.value}>
                {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
              </option>
            ))}
          </select>

          {roleTab === 'pharmacy' ? (
            <button
              type="button"
              onClick={() => setActivePage('medicines')}
              className="btn-primary py-2 text-xs"
            >
              {t('Jump to Medicine Finder to Verify', 'মেডিসিন ফাইন্ডারে যাচাই করুন')}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActivePage('emergency')}
              className="btn-emergency py-2 text-xs"
            >
              {t('Jump to Emergency Hub to Verify', 'ইমার্জেন্সি হাবে যাচাই করুন')}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* PANEL 1: HOSPITAL STAFF PANEL */}
      {roleTab === 'hospital' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">
              {t(
                'Use + / - controls to simulate bed admissions or discharges. Timestamps immediately update to "Just now (Provider Demo)".',
                'বেড ভর্তি বা ছাড়পত্র সিমুলেট করতে + / - ব্যবহার করুন। টাইমস্ট্যাম্প তাৎক্ষণিকভাবে আপডেট হবে।'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredHospitals.map((hospital) => {
              const isFresh = hospital.lastUpdated.toLowerCase().includes('just now');
              return (
                <div
                  key={hospital.id}
                  className={`card-surface p-5 space-y-4 ${
                    isFresh ? 'ring-2 ring-teal-500/60 border-teal-400' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          {lang === 'bn' ? hospital.nameBn : hospital.name}
                        </h2>
                        <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {hospital.type} • {hospital.district}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{hospital.area}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border ${
                          isFresh
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {hospital.lastUpdated}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActivePage('emergency')}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        {t('Verify Live', 'লাইভ দেখুন')}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Steppers for ICU, CCU, NICU, General Vacant, Free/Subsidized */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    <BedStepper
                      label="ICU"
                      value={hospital.icuAvailable}
                      maxHint={`/ ${hospital.icuTotal}`}
                      accentClass="border-red-200 bg-red-50/70 text-red-800"
                      onDecrement={() => handleBedDelta(hospital, 'icuAvailable', -1, 'ICU')}
                      onIncrement={() => handleBedDelta(hospital, 'icuAvailable', 1, 'ICU')}
                    />
                    <BedStepper
                      label="CCU"
                      value={hospital.ccuAvailable}
                      accentClass="border-rose-200 bg-rose-50/60 text-rose-800"
                      onDecrement={() => handleBedDelta(hospital, 'ccuAvailable', -1, 'CCU')}
                      onIncrement={() => handleBedDelta(hospital, 'ccuAvailable', 1, 'CCU')}
                    />
                    <BedStepper
                      label="NICU"
                      value={hospital.nicuAvailable}
                      accentClass="border-purple-200 bg-purple-50/60 text-purple-800"
                      onDecrement={() => handleBedDelta(hospital, 'nicuAvailable', -1, 'NICU')}
                      onIncrement={() => handleBedDelta(hospital, 'nicuAvailable', 1, 'NICU')}
                    />
                    <BedStepper
                      label={t('General Vacant', 'সাধারণ খালি')}
                      value={hospital.vacantBeds}
                      accentClass="border-slate-200 bg-slate-50 text-slate-700"
                      onDecrement={() =>
                        handleBedDelta(hospital, 'vacantBeds', -1, 'General Vacant Beds')
                      }
                      onIncrement={() =>
                        handleBedDelta(hospital, 'vacantBeds', 1, 'General Vacant Beds')
                      }
                    />
                    <BedStepper
                      label={t('Free / Subsidized', 'বিনামূল্যে / ভর্তুকি')}
                      value={hospital.freeSubsidizedBeds}
                      accentClass="border-emerald-300 bg-emerald-50 text-emerald-900"
                      onDecrement={() =>
                        handleBedDelta(
                          hospital,
                          'freeSubsidizedBeds',
                          -1,
                          'Free / Subsidized Beds'
                        )
                      }
                      onIncrement={() =>
                        handleBedDelta(
                          hospital,
                          'freeSubsidizedBeds',
                          1,
                          'Free / Subsidized Beds'
                        )
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PANEL 2: PHARMACY STAFF PANEL */}
      {roleTab === 'pharmacy' && (
        <section className="space-y-4">
          {filteredPharmacies.map((pharmacy) => {
            const isFresh = pharmacy.lastUpdated.toLowerCase().includes('just now');
            const isVerified = pharmacy.verificationStatus === 'Verified';
            return (
              <div
                key={pharmacy.id}
                className={`card-surface overflow-hidden ${
                  isFresh
                    ? 'ring-2 ring-teal-500/60 border-teal-400'
                    : !isVerified
                      ? 'border-red-300'
                      : ''
                }`}
              >
                <div
                  className={`border-b px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    isVerified
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-red-50/80 border-red-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
                      </h2>
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                          {t('Verified', 'যাচাইকৃত')}
                          {pharmacy.verifiedDate ? ` • ${pharmacy.verifiedDate}` : ''}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2.5 py-0.5 text-[11px] font-bold text-red-800">
                          <ShieldAlert className="h-3.5 w-3.5 text-red-700" />
                          {t('Unverified', 'অযাচাইকৃত')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {pharmacy.area} ({pharmacy.district}) • {pharmacy.verifiedLicense}
                    </p>
                    {!isVerified && (pharmacy.verificationNoteEn || pharmacy.verificationNoteBn) && (
                      <p className="text-[11px] font-semibold text-red-800">
                        {t(
                          pharmacy.verificationNoteEn ??
                            'Unverified pharmacy — reservations blocked on Medicine Finder.',
                          pharmacy.verificationNoteBn ??
                            'অযাচাইকৃত ফার্মেসি — মেডিসিন ফাইন্ডারে রিজার্ভেশন ব্লক করা হয়েছে।'
                        )}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border ${
                        isFresh
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {pharmacy.lastUpdated}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActivePage('medicines')}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      {t('Verify on Finder', 'ফাইন্ডারে দেখুন')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {pharmacy.medicines.map((med) => {
                    const isExpired = med.expiryStatus === 'Expired';
                    const isExpiringSoon = med.expiryStatus === 'Expiring Soon';
                    return (
                      <div
                        key={med.id}
                        className={`p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                          isExpired ? 'bg-red-50/40' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {med.name}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                ({med.genericName})
                              </span>
                            </p>
                            {isExpired ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-[11px] font-extrabold text-red-800">
                                <AlertTriangle className="h-3 w-3" />
                                {t(
                                  `Expired (${med.expiryDate}) — Blocked`,
                                  `মেয়াদোত্তীর্ণ (${med.expiryDate}) — ব্লক`
                                )}
                              </span>
                            ) : isExpiringSoon ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                <CalendarClock className="h-3 w-3" />
                                {t(
                                  `Expiring Soon (${med.expiryDate})`,
                                  `শীঘ্রই মেয়াদোত্তীর্ণ (${med.expiryDate})`
                                )}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                <CalendarClock className="h-3 w-3" />
                                {t(`Valid • Exp ${med.expiryDate}`, `বৈধ • মেয়াদ ${med.expiryDate}`)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {med.packUnit} • {t('Est. qty:', 'মজুদ:')} {med.quantityUnits} •{' '}
                            {t('Batch:', 'ব্যাচ:')} <span className="font-mono">{med.batchNumber}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {/* 3-Way Stock Status Switcher */}
                          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                            {STOCK_STATUSES.map((status) => {
                              const active = med.stockStatus === status;
                              const activeStyle =
                                status === 'In Stock'
                                  ? 'bg-emerald-600 text-white shadow-sm'
                                  : status === 'Low Stock'
                                    ? 'bg-amber-500 text-white shadow-sm'
                                    : 'bg-red-600 text-white shadow-sm';
                              return (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => {
                                    togglePharmacyMedicineStock(pharmacy.id, med.id, status);
                                    announceChange(
                                      t(
                                        `Set ${med.name} at ${pharmacy.name} to "${status}" — synced to Medicine Finder.`,
                                        `${pharmacy.nameBn}-এ ${med.name} এখন "${status}" — মেডিসিন ফাইন্ডারে সিঙ্ক হয়েছে।`
                                      )
                                    );
                                  }}
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    active ? activeStyle : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {status}
                                </button>
                              );
                            })}
                          </div>

                          {/* Price Adjuster */}
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-1">
                            <span className="text-[11px] font-semibold text-slate-500 pl-1">BDT</span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextPrice = Math.max(5, med.priceBdt - 5);
                                togglePharmacyMedicineStock(
                                  pharmacy.id,
                                  med.id,
                                  med.stockStatus,
                                  nextPrice
                                );
                                announceChange(
                                  t(
                                    `Adjusted ${med.name} price at ${pharmacy.name} to ${formatBdt(nextPrice)}.`,
                                    `${pharmacy.nameBn}-এ ${med.name}-এর দাম ${formatBdt(nextPrice)} করা হয়েছে।`
                                  )
                                );
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              aria-label="Decrease price by 5 BDT"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[3.5rem] text-center text-sm font-extrabold text-teal-800 tabular-nums">
                              {formatBdt(med.priceBdt)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextPrice = med.priceBdt + 5;
                                togglePharmacyMedicineStock(
                                  pharmacy.id,
                                  med.id,
                                  med.stockStatus,
                                  nextPrice
                                );
                                announceChange(
                                  t(
                                    `Adjusted ${med.name} price at ${pharmacy.name} to ${formatBdt(nextPrice)}.`,
                                    `${pharmacy.nameBn}-এ ${med.name}-এর দাম ${formatBdt(nextPrice)} করা হয়েছে।`
                                  )
                                );
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              aria-label="Increase price by 5 BDT"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* PANEL 3: AMBULANCE DISPATCHER PANEL */}
      {roleTab === 'ambulance' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAmbulances.map((amb) => {
            const isAvailable = amb.status === 'Available';
            const isFresh = amb.lastUpdated.toLowerCase().includes('just now');
            return (
              <div
                key={amb.id}
                className={`card-surface p-5 flex flex-col justify-between gap-4 ${
                  isFresh ? 'ring-2 ring-teal-500/60 border-teal-400' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-900 text-white px-2.5 py-0.5 text-xs font-extrabold">
                        {amb.type}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {amb.district} • {amb.area}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">
                      {lang === 'bn' ? amb.providerNameBn : amb.providerName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {amb.driverOrDispatcher} • {amb.phone}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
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
                    {amb.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {amb.lastUpdated}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = isAvailable ? 'On Dispatch' : 'Available';
                        toggleAmbulanceStatus(amb.id, nextStatus);
                        announceChange(
                          t(
                            `${amb.providerName} status changed to "${nextStatus}" — synced live to Emergency Hub.`,
                            `${amb.providerNameBn}-এর স্ট্যাটাস "${nextStatus}" করা হয়েছে — ইমার্জেন্সি হাবে সিঙ্ক হয়েছে।`
                          )
                        );
                      }}
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
                        isAvailable
                          ? 'bg-amber-600 text-white hover:bg-amber-700'
                          : 'bg-emerald-700 text-white hover:bg-emerald-800'
                      }`}
                    >
                      {isAvailable
                        ? t('Mark as On Dispatch', 'ডিসপ্যাচে পাঠান')
                        : t('Mark as Available', 'উপলব্ধ হিসেবে চিহ্নিত করুন')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Trust & Governance Footer Note */}
      <div className="card-surface p-4 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
          <p>
            {t(
              'Round 3 (Dec 11–20) Architecture Plan: Verified hospital nurses, DGDA pharmacists, and dispatchers authenticate via lightweight OTP/USSD/web micro-forms to keep live capacity accurate even on 2G/3G networks.',
              'রাউন্ড ৩ (১১–২০ ডিসেম্বর) পরিকল্পনা: যাচাইকৃত হাসপাতাল স্টাফ, ডিজিডিএ ফার্মাসিস্ট ও ডিসপ্যাচাররা হালকা ওয়েব/এসএমএস ফর্মের মাধ্যমে ২জি/৩জি নেটওয়ার্কেও তাৎক্ষণিক তথ্য হালনাগাদ করতে পারবেন।'
            )}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-teal-800 font-semibold shrink-0">
          <HeartHandshake className="h-4 w-4" />
          {t('SDG 3.8 Access Equity', 'এসডিজি ৩.৮ স্বাস্থ্য সমতা')}
        </span>
      </div>
    </div>
  );
}
