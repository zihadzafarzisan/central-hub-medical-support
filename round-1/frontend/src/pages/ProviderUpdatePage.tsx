import React, { useMemo, useState } from 'react';
import {
  Ambulance as AmbulanceIcon,
  ArrowRight,
  Building2,
  CheckCircle2,
  Minus,
  Pill,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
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
  tintClass?: string;
  onDecrement: () => void;
  onIncrement: () => void;
}

const BedStepper: React.FC<BedStepperProps> = ({
  label,
  value,
  maxHint,
  tintClass = 'border-slate-200 bg-slate-50/70 text-slate-700',
  onDecrement,
  onIncrement,
}) => (
  <div className={`rounded-md border px-2.5 py-2 flex flex-col gap-1.5 ${tintClass}`}>
    <div className="flex items-center justify-between text-[11px] font-semibold">
      <span className="truncate">{label}</span>
      {maxHint && <span className="opacity-70 tabular-nums">{maxHint}</span>}
    </div>
    <div className="flex items-center justify-between gap-1.5">
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= 0}
        className="flex h-8 w-8 items-center justify-center rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label={`Decrease ${label}`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="text-base font-bold text-[#0F2942] tabular-nums">{value}</span>
      <button
        type="button"
        onClick={onIncrement}
        className="flex h-8 w-8 items-center justify-center rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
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

  const filteredHospitals = useMemo(
    () => (districtFilter === 'All' ? hospitals : hospitals.filter((h) => h.district === districtFilter)),
    [hospitals, districtFilter]
  );

  const filteredPharmacies = useMemo(
    () => (districtFilter === 'All' ? pharmacies : pharmacies.filter((p) => p.district === districtFilter)),
    [pharmacies, districtFilter]
  );

  const filteredAmbulances = useMemo(
    () => (districtFilter === 'All' ? ambulances : ambulances.filter((a) => a.district === districtFilter)),
    [ambulances, districtFilter]
  );

  const handleBedDelta = (
    hospital: Hospital,
    field: 'icuAvailable' | 'ccuAvailable' | 'nicuAvailable' | 'vacantBeds' | 'freeSubsidizedBeds',
    delta: number,
    label: string
  ) => {
    const nextValue = Math.max(0, hospital[field] + delta);
    updateHospitalBeds(hospital.id, { [field]: nextValue });
    setLastActionBanner(
      t(
        `${hospital.name}: ${label} set to ${nextValue}. Synced with Emergency Hub.`,
        `${hospital.nameBn}: ${label} এখন ${nextValue}। ইমার্জেন্সি হাবে আপডেট হয়েছে।`
      )
    );
  };

  const handleResetDemo = () => {
    resetDemoData();
    setLastActionBanner(
      t('Reset all simulated beds, pharmacy stock, and ambulances.', 'সকল সিমুলেটেড ডেটা রিসেট করা হয়েছে।')
    );
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Compact 1-Row Header */}
      <header className="medical-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              {t('Provider Quick-Update', 'প্রোভাইডার কুইক-আপডেট')}
            </h1>
            <span className="badge-simulated">{t('Simulated Sync', 'সিমুলেটেড সিঙ্ক')}</span>
          </div>
          <p className="text-sm text-slate-600">
            {t(
              'Update hospital beds, pharmacy stock, and ambulances. Changes reflect live across Emergency Hub and Medicines.',
              'হাসপাতালের বেড, ফার্মেসির মজুদ ও অ্যাম্বুলেন্স অবস্থা আপডেট করুন; পরিবর্তন তাৎক্ষণিক ইমার্জেন্সি হাব ও ওষুধে দেখা যাবে।'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="btn-secondary min-h-[40px] shrink-0 self-start sm:self-center text-xs sm:text-sm"
        >
          <RotateCcw className="h-4 w-4 text-slate-600" />
          {t('Reset Demo Data', 'ডেমো ডেটা রিসেট')}
        </button>
      </header>

      {/* Live Feedback Bar */}
      {lastActionBanner && (
        <div className="rounded-r-md border border-emerald-200 border-l-4 border-l-emerald-700 bg-emerald-50/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-emerald-950">
            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
            {lastActionBanner}
          </span>
          <button
            type="button"
            onClick={() => setActivePage(roleTab === 'pharmacy' ? 'medicines' : 'emergency')}
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline shrink-0"
          >
            {roleTab === 'pharmacy'
              ? t('View on Medicines', 'ওষুধ পাতায় দেখুন')
              : t('View on Emergency Hub', 'ইমার্জেন্সি হাবে দেখুন')}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 3-Tab Bar + District Filter + Verify Link */}
      <div className="border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
        <div className="flex flex-wrap -mb-px gap-1 sm:gap-2" role="tablist">
          {(
            [
              { id: 'hospital', en: 'Hospitals', bn: 'হাসপাতাল', Icon: Building2, count: filteredHospitals.length },
              { id: 'pharmacy', en: 'Pharmacies', bn: 'ফার্মেসি', Icon: Pill, count: filteredPharmacies.length },
              { id: 'ambulance', en: 'Ambulances', bn: 'অ্যাম্বুলেন্স', Icon: AmbulanceIcon, count: filteredAmbulances.length },
            ] as const
          ).map(({ id, en, bn, Icon, count }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={roleTab === id}
              onClick={() => setRoleTab(id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                roleTab === id
                  ? 'border-[#0B5E6B] text-[#0B5E6B]'
                  : 'border-transparent text-slate-600 hover:text-[#0F2942]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {lang === 'bn' ? bn : en}
              <span className="text-xs font-normal text-slate-400 tabular-nums">({count})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pb-2">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value as 'All' | DistrictName)}
            className="medical-input w-auto py-1.5 text-xs sm:text-sm font-medium"
            aria-label={t('Filter district', 'জেলা ফিল্টার')}
          >
            <option value="All">{t('All Districts', 'সকল জেলা')}</option>
            {DISTRICTS.map((d) => (
              <option key={d.value} value={d.value}>
                {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setActivePage(roleTab === 'pharmacy' ? 'medicines' : 'emergency')}
            className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
          >
            {roleTab === 'pharmacy'
              ? t('Open Medicines', 'ওষুধ দেখুন')
              : t('Open Emergency Hub', 'ইমার্জেন্সি হাব')}
            <ArrowRight className="h-3.5 w-3.5 text-[#0B5E6B]" />
          </button>
        </div>
      </div>

      {/* TAB 1: HOSPITALS */}
      {roleTab === 'hospital' && (
        <section className="space-y-3">
          {filteredHospitals.map((hospital) => {
            const isFresh = hospital.lastUpdated.toLowerCase().includes('just now');
            return (
              <div
                key={hospital.id}
                className={`card-surface p-4 space-y-3 ${
                  isFresh ? 'border-[#0B5E6B] ring-1 ring-[#0B5E6B]/15' : ''
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-base font-bold text-[#0F2942] inline mr-2">
                      {lang === 'bn' ? hospital.nameBn : hospital.name}
                    </h2>
                    <span className="text-xs text-slate-500">
                      {hospital.type} · {hospital.area}, {hospital.district}
                    </span>
                  </div>
                  <span
                    className={`text-xs ${
                      isFresh ? 'font-semibold text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {hospital.lastUpdated}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {(
                    [
                      { field: 'icuAvailable', label: 'ICU', maxHint: `/ ${hospital.icuTotal}`, tint: 'border-red-200 bg-red-50/40 text-red-900' },
                      { field: 'ccuAvailable', label: 'CCU' },
                      { field: 'nicuAvailable', label: 'NICU' },
                      { field: 'vacantBeds', label: t('General', 'সাধারণ') },
                      { field: 'freeSubsidizedBeds', label: t('Free / Subsidized', 'বিনামূল্যে / ভর্তুকি'), tint: 'border-emerald-200 bg-emerald-50/40 text-emerald-900' },
                    ] as const
                  ).map((item) => (
                    <BedStepper
                      key={item.field}
                      label={item.label}
                      value={hospital[item.field]}
                      maxHint={'maxHint' in item ? item.maxHint : undefined}
                      tintClass={'tint' in item ? item.tint : undefined}
                      onDecrement={() => handleBedDelta(hospital, item.field, -1, item.label)}
                      onIncrement={() => handleBedDelta(hospital, item.field, 1, item.label)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 2: PHARMACIES */}
      {roleTab === 'pharmacy' && (
        <section className="space-y-3.5">
          {filteredPharmacies.map((pharmacy) => {
            const isFresh = pharmacy.lastUpdated.toLowerCase().includes('just now');
            const isVerified = pharmacy.verificationStatus === 'Verified';
            return (
              <div
                key={pharmacy.id}
                className={`card-surface overflow-hidden ${
                  !isVerified
                    ? 'border-red-300 border-l-4 border-l-red-700'
                    : isFresh
                      ? 'border-[#0B5E6B] ring-1 ring-[#0B5E6B]/15'
                      : ''
                }`}
              >
                <div
                  className={`border-b px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                    isVerified ? 'bg-slate-50/80 border-slate-200' : 'bg-red-50/70 border-red-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-base font-bold text-[#0F2942]">
                      {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
                    </h2>
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        <ShieldCheck className="h-3 w-3 text-emerald-700" />
                        {t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-red-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                        <ShieldAlert className="h-3 w-3" />
                        {t('Unverified — Blocked', 'অযাচাইকৃত — ব্লকড')}
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      {pharmacy.area} · <span className="font-mono">{pharmacy.verifiedLicense}</span>
                    </span>
                  </div>
                  <span
                    className={`text-xs ${
                      isFresh ? 'font-semibold text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {pharmacy.lastUpdated}
                  </span>
                </div>

                <div className="divide-y divide-slate-200/80">
                  {pharmacy.medicines.map((med) => {
                    const isExpired = med.expiryStatus === 'Expired';
                    const isExpiringSoon = med.expiryStatus === 'Expiring Soon';
                    return (
                      <div
                        key={med.id}
                        className={`px-4 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${
                          isExpired ? 'bg-red-50/45' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#0F2942]">
                              {med.name}{' '}
                              <span className="text-xs font-normal text-slate-500">({med.genericName})</span>
                            </span>
                            <span
                              className={`text-[11px] font-semibold tabular-nums ${
                                isExpired
                                  ? 'text-red-700'
                                  : isExpiringSoon
                                    ? 'text-amber-700'
                                    : 'text-slate-500'
                              }`}
                            >
                              {isExpired
                                ? t(`Expired (${med.expiryDate}) · Blocked`, `মেয়াদোত্তীর্ণ (${med.expiryDate}) · ব্লক`)
                                : `Exp ${med.expiryDate}`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {med.packUnit} · {t('Qty:', 'মজুদ:')} {med.quantityUnits} ·{' '}
                            <span className="font-mono">{med.batchNumber}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          {/* Stock Status Toggle */}
                          <div className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5">
                            {STOCK_STATUSES.map((status) => {
                              const active = med.stockStatus === status;
                              const activeStyle =
                                status === 'In Stock'
                                  ? 'bg-emerald-700 text-white'
                                  : status === 'Low Stock'
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-red-700 text-white';
                              return (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => {
                                    togglePharmacyMedicineStock(pharmacy.id, med.id, status);
                                    setLastActionBanner(
                                      t(
                                        `${med.name} at ${pharmacy.name} → ${status}.`,
                                        `${pharmacy.nameBn}-এ ${med.name} → ${status}।`
                                      )
                                    );
                                  }}
                                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                                    active ? activeStyle : 'text-slate-600 hover:text-[#0F2942]'
                                  }`}
                                >
                                  {status}
                                </button>
                              );
                            })}
                          </div>

                          {/* Price Stepper */}
                          <div className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                const nextPrice = Math.max(5, med.priceBdt - 5);
                                togglePharmacyMedicineStock(pharmacy.id, med.id, med.stockStatus, nextPrice);
                                setLastActionBanner(
                                  t(
                                    `${med.name} price set to ${formatBdt(nextPrice)}.`,
                                    `${med.name}-এর দাম ${formatBdt(nextPrice)} করা হয়েছে।`
                                  )
                                );
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-100 text-slate-700"
                              aria-label="Decrease price by 5 BDT"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[3.25rem] text-center text-xs font-bold text-[#0F2942] tabular-nums">
                              {formatBdt(med.priceBdt)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextPrice = med.priceBdt + 5;
                                togglePharmacyMedicineStock(pharmacy.id, med.id, med.stockStatus, nextPrice);
                                setLastActionBanner(
                                  t(
                                    `${med.name} price set to ${formatBdt(nextPrice)}.`,
                                    `${med.name}-এর দাম ${formatBdt(nextPrice)} করা হয়েছে।`
                                  )
                                );
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-100 text-slate-700"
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

      {/* TAB 3: AMBULANCES */}
      {roleTab === 'ambulance' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredAmbulances.map((amb) => {
            const isAvailable = amb.status === 'Available';
            const isFresh = amb.lastUpdated.toLowerCase().includes('just now');
            return (
              <div
                key={amb.id}
                className={`card-surface p-4 flex items-center justify-between gap-3 ${
                  isFresh ? 'border-[#0B5E6B] ring-1 ring-[#0B5E6B]/15' : ''
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-sm sm:text-base font-bold text-[#0F2942]">
                      {lang === 'bn' ? amb.providerNameBn : amb.providerName}
                    </h2>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        isAvailable
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {amb.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {amb.type} · {amb.area}, {amb.district} · {amb.phone}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {amb.driverOrDispatcher} · {amb.lastUpdated}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextStatus = isAvailable ? 'On Dispatch' : 'Available';
                    toggleAmbulanceStatus(amb.id, nextStatus);
                    setLastActionBanner(
                      t(
                        `${amb.providerName} → ${nextStatus}.`,
                        `${amb.providerNameBn} → ${nextStatus}।`
                      )
                    );
                  }}
                  className={`rounded-md min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white shrink-0 transition-colors ${
                    isAvailable ? 'bg-amber-700 hover:bg-amber-800' : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {isAvailable ? t('Set Dispatch', 'ডিসপ্যাচ') : t('Set Available', 'উপলব্ধ')}
                </button>
              </div>
            );
          })}
        </section>
      )}

      {/* Concise Footer Line */}
      <p className="text-xs text-slate-500 text-center">
        {t(
          'Round 1 simulated provider sync (browser state only) · SDG 3.8 Universal Health Coverage',
          'রাউন্ড ১ সিমুলেটেড প্রোভাইডার সিঙ্ক (ব্রাউজার ডেটা) · এসডিজি ৩.৮ সর্বজনীন স্বাস্থ্যসেবা'
        )}
      </p>
    </div>
  );
}
