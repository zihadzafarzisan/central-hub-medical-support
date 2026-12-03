import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BadgeCheck,
  BookmarkCheck,
  Building,
  CheckCircle2,
  Clock,
  FileScan,
  FlaskConical,
  Info,
  MapPin,
  Phone,
  Pill,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DIAGNOSTIC_CENTERS, DISTRICTS, SAMPLE_OCR_PRESCRIPTION } from '../data/mockData';
import { DistrictName, MedicineStockStatus } from '../types/healthcare';

type ActiveTab = 'medicines' | 'diagnostics';

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

const STOCK_BADGE_STYLES: Record<MedicineStockStatus, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
};

export default function MedicineDiagnosticPage() {
  const {
    lang,
    t,
    pharmacies,
    reservedMedicineIds,
    toggleReserveMedicine,
    setActivePage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveTab>('medicines');

  // Tab 1: Medicine Network state
  const [medSearch, setMedSearch] = useState('');
  const [medDistrict, setMedDistrict] = useState<'All' | DistrictName>('All');
  const [inStockOnly, setInStockOnly] = useState(false);

  // OCR Modal state
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [sampleOcrLoaded, setSampleOcrLoaded] = useState(false);

  // Tab 2: Diagnostics state
  const [diagSearch, setDiagSearch] = useState('');
  const [diagDistrict, setDiagDistrict] = useState<'All' | DistrictName>('All');
  const [selectedTestCode, setSelectedTestCode] = useState<string>('ALL');
  const [bookedTestKeys, setBookedTestKeys] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Filtered pharmacies & their matched medicines
  const filteredPharmacies = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    return pharmacies
      .filter((ph) => medDistrict === 'All' || ph.district === medDistrict)
      .map((ph) => {
        const matchedMeds = ph.medicines.filter((med) => {
          if (inStockOnly && med.stockStatus === 'Out of Stock') return false;
          if (!q) return true;
          return (
            med.name.toLowerCase().includes(q) ||
            med.genericName.toLowerCase().includes(q) ||
            med.category.toLowerCase().includes(q) ||
            (med.genericAlternativeName?.toLowerCase().includes(q) ?? false) ||
            ph.name.toLowerCase().includes(q) ||
            ph.area.toLowerCase().includes(q)
          );
        });
        return { pharmacy: ph, medicines: matchedMeds };
      })
      .filter((entry) => entry.medicines.length > 0);
  }, [pharmacies, medDistrict, medSearch, inStockOnly]);

  // Unique diagnostic tests for quick-filter chips & max price computation
  const { uniqueTestFilters, maxPriceByTestCode } = useMemo(() => {
    const testMap = new Map<string, { code: string; name: string; nameBn: string }>();
    const maxMap = new Map<string, number>();

    DIAGNOSTIC_CENTERS.forEach((center) => {
      center.tests.forEach((test) => {
        if (!testMap.has(test.testCode)) {
          testMap.set(test.testCode, {
            code: test.testCode,
            name: test.testName,
            nameBn: test.testNameBn,
          });
        }
        const currentMax = maxMap.get(test.testCode) ?? 0;
        const candidateMax = Math.max(test.priceBdt, test.marketAvgBdt);
        if (candidateMax > currentMax) {
          maxMap.set(test.testCode, candidateMax);
        }
      });
    });

    return {
      uniqueTestFilters: Array.from(testMap.values()),
      maxPriceByTestCode: maxMap,
    };
  }, []);

  // Flattened & sorted diagnostic rows (lowest price first)
  const diagnosticRows = useMemo(() => {
    const q = diagSearch.trim().toLowerCase();
    const rows: {
      key: string;
      center: (typeof DIAGNOSTIC_CENTERS)[number];
      test: (typeof DIAGNOSTIC_CENTERS)[number]['tests'][number];
      highestRefPrice: number;
      savingsBdt: number;
    }[] = [];

    DIAGNOSTIC_CENTERS.forEach((center) => {
      if (diagDistrict !== 'All' && center.district !== diagDistrict) return;
      center.tests.forEach((test) => {
        if (selectedTestCode !== 'ALL' && test.testCode !== selectedTestCode) return;
        if (
          q &&
          !test.testName.toLowerCase().includes(q) &&
          !test.testNameBn.toLowerCase().includes(q) &&
          !test.testCode.toLowerCase().includes(q) &&
          !center.name.toLowerCase().includes(q) &&
          !center.area.toLowerCase().includes(q)
        ) {
          return;
        }
        const highestRefPrice = maxPriceByTestCode.get(test.testCode) ?? test.marketAvgBdt;
        const savingsBdt = Math.max(0, highestRefPrice - test.priceBdt);
        rows.push({
          key: `${center.id}-${test.testCode}`,
          center,
          test,
          highestRefPrice,
          savingsBdt,
        });
      });
    });

    return rows.sort((a, b) => a.test.priceBdt - b.test.priceBdt);
  }, [diagDistrict, diagSearch, selectedTestCode, maxPriceByTestCode]);

  const handleBookDiagnostic = (key: string, testName: string, centerName: string) => {
    setBookedTestKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    showToast(
      t(
        `Demo slot reserved: ${testName} at ${centerName}`,
        `ডেমো স্লট বুক হয়েছে: ${testName} — ${centerName}`
      )
    );
  };

  const handleApplyOcrSearch = (medicineName: string) => {
    setMedSearch(medicineName);
    setOcrModalOpen(false);
    setActiveTab('medicines');
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-teal-900 px-4 py-3 text-sm font-semibold text-white shadow-2xl border border-teal-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 rounded p-0.5 hover:bg-white/10"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <section className="card-surface p-5 sm:p-6 bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white border-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-teal-50">
                <Pill className="h-3.5 w-3.5" />
                {t('Verified Medicine & Diagnostic Network', 'যাচাইকৃত ওষুধ ও ডায়াগনস্টিক নেটওয়ার্ক')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                {t('Live-Synced Simulated Stock', 'লাইভ-সিঙ্কড সিমুলেটেড মজুদ')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('Medicine & Diagnostic Price Finder', 'ওষুধের মজুদ ও ডায়াগনস্টিক মূল্য তুলনা')}
            </h1>
            <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed">
              {t(
                'Check nearby DGDA-licensed pharmacy stock, compare accredited diagnostic test costs across Government, Trust & Private labs, and reserve items before traveling.',
                'নিকটস্থ ডিজিডিএ-লাইসেন্সপ্রাপ্ত ফার্মেসির ওষুধের মজুদ যাচাই করুন, সরকারি-বেসরকারি ল্যাবের টেস্টের দাম তুলনা করুন এবং যাওয়ার আগেই রিজার্ভ করুন।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSampleOcrLoaded(false);
                setOcrModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-900 shadow-md hover:bg-teal-50 transition"
            >
              <FileScan className="h-4 w-4 text-teal-700" />
              {t('Prescription OCR Upload', 'প্রেসক্রিপশন ওসিআর প্রিভিউ')}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('provider')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {t('Update Stock Demo', 'স্টক আপডেট ডেমো')}
            </button>
          </div>
        </div>
      </section>

      {/* Clean 2-Tab Switcher + Reserved Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex rounded-2xl bg-slate-200/80 p-1.5 border border-slate-200"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'medicines'}
            onClick={() => setActiveTab('medicines')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'medicines'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pill className="h-4 w-4" />
            {t('Real-Time Medicine Network', 'রিয়েল-টাইম ওষুধ নেটওয়ার্ক')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diagnostics'}
            onClick={() => setActiveTab('diagnostics')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'diagnostics'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            {t('Diagnostic Test Price Comparison', 'ডায়াগনস্টিক টেস্ট মূল্য তুলনা')}
          </button>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm">
          <ShoppingBag className="h-4 w-4 text-teal-700" />
          <span>
            {t('Reserved for Pickup:', 'পিকআপের জন্য রিজার্ভ:')}{' '}
            <strong className="text-teal-800">{reservedMedicineIds.length}</strong>
          </span>
        </div>
      </div>

      {/* TAB 1: REAL-TIME MEDICINE NETWORK */}
      {activeTab === 'medicines' && (
        <div className="space-y-5">
          {/* Search & Filter Controls */}
          <div className="card-surface p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  placeholder={t(
                    'Search medicine, generic name (e.g., Napa, Paracetamol, Orsaline, Comet)...',
                    'ওষুধ বা জেনেরিক নাম খুঁজুন (যেমন: Napa, Orsaline, Seclo, Comet)...'
                  )}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                {medSearch && (
                  <button
                    type="button"
                    onClick={() => setMedSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <select
                  value={medDistrict}
                  onChange={(e) => setMedDistrict(e.target.value as 'All' | DistrictName)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="All">{t('All Districts', 'সকল জেলা')}</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 flex items-center">
                <label className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 cursor-pointer select-none hover:bg-slate-100 transition">
                  <span className="text-xs font-bold text-slate-700">
                    {t('In Stock Only', 'শুধুমাত্র স্টকে আছে')}
                  </span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                  />
                </label>
              </div>
            </div>

            {/* Clinical Guardrail Note for Generic Substitution */}
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
              <p>
                <strong>{t('Pharmacist Safety Guardrail:', 'ফার্মাসিস্ট নিরাপত্তা নির্দেশনা:')}</strong>{' '}
                {t(
                  'Always consult a licensed pharmacist or doctor before generic substitution. Prices and stock quantities are simulated for Round 1 prototype demonstration.',
                  'জেনেরিক পরিবর্তনের আগে অবশ্যই নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের পরামর্শ নিন। দাম ও মজুদের তথ্য রাউন্ড ১ প্রোটোটাইপের জন্য সিমুলেটেড।'
                )}
              </p>
            </div>
          </div>

          {/* Pharmacy Cards List */}
          {filteredPharmacies.length === 0 ? (
            <div className="card-surface p-8 text-center space-y-2">
              <p className="text-base font-semibold text-slate-700">
                {t(
                  'No matching medicines or pharmacies found for your filter.',
                  'আপনার অনুসন্ধান অনুযায়ী কোনো ওষুধ বা ফার্মেসি পাওয়া যায়নি।'
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMedSearch('');
                  setMedDistrict('All');
                  setInStockOnly(false);
                }}
                className="btn-secondary mt-2"
              >
                {t('Reset Search & Filters', 'ফিল্টার রিসেট করুন')}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPharmacies.map(({ pharmacy, medicines }) => {
                const isFreshUpdate = pharmacy.lastUpdated.toLowerCase().includes('just now');
                return (
                  <article
                    key={pharmacy.id}
                    className={`card-surface overflow-hidden ${
                      isFreshUpdate ? 'ring-2 ring-teal-500/60 border-teal-400' : ''
                    }`}
                  >
                    {/* Pharmacy Header */}
                    <div className="bg-slate-50/90 border-b border-slate-200/80 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-slate-900">
                            {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
                          </h2>
                          {pharmacy.is24Hours && (
                            <span className="inline-flex items-center rounded-full bg-teal-100 text-teal-800 px-2.5 py-0.5 text-[11px] font-bold">
                              24/7
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-mono text-slate-600">
                            <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />
                            {pharmacy.verifiedLicense}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {pharmacy.area} ({pharmacy.distanceKm} km)
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {pharmacy.openingHours}
                          </span>
                          <a
                            href={`tel:${pharmacy.phone}`}
                            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            {pharmacy.phone}
                          </a>
                        </div>
                      </div>

                      <span
                        className={`self-start md:self-center inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                          isFreshUpdate
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300 animate-pulse'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {t('Updated:', 'আপডেট:')} {pharmacy.lastUpdated}
                      </span>
                    </div>

                    {/* Medicine Rows */}
                    <div className="divide-y divide-slate-100">
                      {medicines.map((med) => {
                        const isReserved = reservedMedicineIds.includes(med.id);
                        const isOut = med.stockStatus === 'Out of Stock';
                        return (
                          <div
                            key={med.id}
                            className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition"
                          >
                            <div className="space-y-1.5 max-w-2xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-slate-900">
                                  {med.name}{' '}
                                  <span className="text-xs font-semibold text-slate-500">
                                    ({med.strength})
                                  </span>
                                </h3>
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                    STOCK_BADGE_STYLES[med.stockStatus]
                                  }`}
                                >
                                  {med.stockStatus}
                                  {!isOut && ` • ${med.quantityUnits} ${t('packs', 'প্যাক')}`}
                                </span>
                                {med.prescriptionRequired && (
                                  <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                                    Rx
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-600">
                                <span className="font-semibold text-slate-800">
                                  {t('Generic:', 'জেনেরিক:')}
                                </span>{' '}
                                {med.genericName} • {med.packUnit} •{' '}
                                <span className="text-teal-700 font-medium">{med.category}</span>
                              </p>

                              {med.genericAlternativeName && (
                                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                                  <Info className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                                  <span>
                                    {t('Lower-cost generic option:', 'কম খরচের জেনেরিক বিকল্প:')}{' '}
                                    <strong className="text-slate-700">
                                      {med.genericAlternativeName} (
                                      {formatBdt(med.genericAlternativePriceBdt ?? med.priceBdt)})
                                    </strong>{' '}
                                    —{' '}
                                    <em>
                                      {t(
                                        'Consult pharmacist/doctor before generic substitution',
                                        'জেনেরিক পরিবর্তনের আগে ফার্মাসিস্ট/ডাক্তারের পরামর্শ নিন'
                                      )}
                                    </em>
                                  </span>
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                              <div className="text-left lg:text-right">
                                <p className="text-[11px] font-medium text-slate-500">
                                  {t('Unit Price', 'একক মূল্য')}
                                </p>
                                <p className="text-xl font-extrabold text-teal-800">
                                  {formatBdt(med.priceBdt)}
                                </p>
                              </div>

                              <button
                                type="button"
                                disabled={isOut && !isReserved}
                                onClick={() => {
                                  toggleReserveMedicine(med.id);
                                  showToast(
                                    isReserved
                                      ? t(`Reservation cancelled for ${med.name}`, `${med.name} রিজার্ভেশন বাতিল হয়েছে`)
                                      : t(
                                          `Reserved ${med.name} at ${pharmacy.name} (2-hr Demo Hold)`,
                                          `${pharmacy.name}-এ ${med.name} রিজার্ভ করা হয়েছে (ডেমো)`
                                        )
                                  );
                                }}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                                  isReserved
                                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200'
                                    : isOut
                                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                      : 'bg-teal-700 text-white hover:bg-teal-800 shadow-sm'
                                }`}
                              >
                                <BookmarkCheck className="h-4 w-4" />
                                {isReserved
                                  ? t('Reserved ✓', 'রিজার্ভ করা হয়েছে ✓')
                                  : isOut
                                    ? t('Unavailable', 'স্টক নেই')
                                    : t('Reserve Medicine', 'ওষুধ রিজার্ভ করুন')}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DIAGNOSTIC TEST PRICE COMPARISON */}
      {activeTab === 'diagnostics' && (
        <div className="space-y-5">
          {/* Diagnostic Filters */}
          <div className="card-surface p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={diagSearch}
                  onChange={(e) => setDiagSearch(e.target.value)}
                  placeholder={t(
                    'Search lab test or center (e.g., Dengue NS1, CBC, ECG, Chest X-Ray, HbA1c, Lipid)...',
                    'ল্যাব টেস্ট বা সেন্টার খুঁজুন (যেমন: ডেঙ্গু NS1, CBC, ECG, এক্স-রে, HbA1c)...'
                  )}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={diagDistrict}
                  onChange={(e) => setDiagDistrict(e.target.value as 'All' | DistrictName)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="All">{t('All Districts', 'সকল জেলা')}</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Test Filter Chips */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTestCode('ALL')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                  selectedTestCode === 'ALL'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {t('All Lab Tests', 'সব টেস্ট')}
              </button>
              {uniqueTestFilters.map((tf) => {
                const active = selectedTestCode === tf.code;
                return (
                  <button
                    key={tf.code}
                    type="button"
                    onClick={() => setSelectedTestCode(tf.code)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lang === 'bn' ? tf.nameBn : tf.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Cards Sorted Lowest Price First */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              {t(
                `Comparing ${diagnosticRows.length} accredited lab options (sorted lowest to highest price)`,
                `${diagnosticRows.length}টি অনুমোদিত ল্যাব অপশন তুলনা করা হচ্ছে (কম থেকে বেশি দাম)`
              )}
            </span>
            <span className="badge-simulated">{t('Simulated BDT Tariffs', 'সিমুলেটেড মূল্য তালিকা')}</span>
          </div>

          {diagnosticRows.length === 0 ? (
            <div className="card-surface p-8 text-center space-y-2">
              <p className="text-base font-semibold text-slate-700">
                {t('No diagnostic tests found for this selection.', 'এই ফিল্টারে কোনো ডায়াগনস্টিক টেস্ট পাওয়া যায়নি।')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDiagSearch('');
                  setDiagDistrict('All');
                  setSelectedTestCode('ALL');
                }}
                className="btn-secondary mt-2"
              >
                {t('Reset Filters', 'ফিল্টার রিসেট করুন')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {diagnosticRows.map(({ key, center, test, highestRefPrice, savingsBdt }) => {
                const isBooked = bookedTestKeys.includes(key);
                const savingsPct =
                  highestRefPrice > 0 ? Math.round((savingsBdt / highestRefPrice) * 100) : 0;

                return (
                  <article
                    key={key}
                    className="card-surface-hover p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                              {test.testCode}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                                center.type === 'Government'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : center.type === 'NGO / Trust'
                                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {center.type}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900">
                            {lang === 'bn' ? test.testNameBn : test.testName}
                          </h3>
                          <p className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                            <Building className="h-4 w-4 text-teal-700 shrink-0" />
                            {lang === 'bn' ? center.nameBn : center.name}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-2xl font-extrabold text-teal-800">
                            {formatBdt(test.priceBdt)}
                          </p>
                          {savingsBdt > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-[11px] font-bold mt-1">
                              <TrendingDown className="h-3 w-3" />
                              {t(
                                `Save ${formatBdt(savingsBdt)} (${savingsPct}%)`,
                                `${formatBdt(savingsBdt)} সাশ্রয় (${savingsPct}%)`
                              )}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {t('Standard private tariff', 'সাধারণ প্রাইভেট ফি')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Accreditation, Delivery Time & Location */}
                      <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-teal-700 shrink-0" />
                          <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400">
                              {t('Accreditation', 'স্বীকৃতি')}
                            </p>
                            <p className="font-semibold text-slate-800">{center.accreditation}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-teal-700 shrink-0" />
                          <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400">
                              {t('Report Delivery', 'রিপোর্ট ডেলিভারি')}
                            </p>
                            <p className="font-semibold text-slate-800">
                              {test.reportDeliveryLabel}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {center.area} • {center.distanceKm} km
                        </span>
                        <span>{center.openingHours}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      {isBooked ? (
                        <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs font-bold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          {t('Lab Slot Booked (Demo Confirmation)', 'ল্যাব স্লট বুক হয়েছে (ডেমো)')}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleBookDiagnostic(
                              key,
                              lang === 'bn' ? test.testNameBn : test.testName,
                              lang === 'bn' ? center.nameBn : center.name
                            )
                          }
                          className="flex-1 btn-primary py-2.5 text-xs"
                        >
                          <FlaskConical className="h-4 w-4" />
                          {t('Book Test Slot (Demo)', 'টেস্ট স্লট বুক করুন (ডেমো)')}
                        </button>
                      )}
                      <a href={`tel:${center.phone}`} className="btn-secondary px-3 py-2.5 text-xs">
                        <Phone className="h-3.5 w-3.5 text-teal-700" />
                        {center.phone}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PRESCRIPTION OCR UPLOAD MODAL (Round 1 Static UI Preview) */}
      {ocrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-teal-900 px-5 py-4 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <FileScan className="h-5 w-5 text-teal-300" />
                <div>
                  <h3 className="text-base font-bold">
                    {t(
                      'Prescription OCR Upload (Round 1 UI Preview)',
                      'প্রেসক্রিপশন ওসিআর আপলোড (রাউন্ড ১ ইউআই প্রিভিউ)'
                    )}
                  </h3>
                  <p className="text-[11px] text-teal-200">
                    {t(
                      'Static prototype preview • Real PaddleOCR / Tesseract pipeline built in Round 3 (Dec 11–20)',
                      'স্ট্যাটিক প্রোটোটাইপ প্রিভিউ • পূর্ণাঙ্গ PaddleOCR / Tesseract পাইপলাইন রাউন্ড ৩-এ (১১–২০ ডিসেম্বর) নির্মিত হবে'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOcrModalOpen(false)}
                className="rounded-lg p-1 hover:bg-white/15 transition"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {t(
                    'Competition Compliance Notice: Zero AI/OCR inference runs in Round 1. Clicking "Load Sample Prescription" demonstrates the intended patient/agent UX using local mock data.',
                    'প্রতিযোগিতা নীতিমালা: রাউন্ড ১-এ কোনো লাইভ এআই/ওসিআর চলে না। নিচের বাটনে ক্লিক করে সিমুলেটেড প্রেসক্রিপশন রিডিং ইউআই প্রিভিউ দেখুন।'
                  )}
                </span>
              </div>

              {!sampleOcrLoaded ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                    <Upload className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900">
                      {t(
                        'Preview Prescription Medicine Extraction',
                        'প্রেসক্রিপশন থেকে ওষুধ শনাক্তকরণ প্রিভিউ'
                      )}
                    </p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      {t(
                        'In Round 3 (Dec 11–20), patients or Community Agents snap a photo of a handwritten/printed prescription to immediately check stock & prices across nearby pharmacies.',
                        'রাউন্ড ৩-এ (১১–২০ ডিসেম্বর) রোগী বা কমিউনিটি এজেন্ট প্রেসক্রিপশনের ছবি তুললেই নিকটস্থ ফার্মেসিতে ওষুধের মজুদ ও দাম দেখতে পারবেন।'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSampleOcrLoaded(true)}
                    className="btn-primary"
                  >
                    <FileScan className="h-4 w-4" />
                    {t('Load Sample Prescription', 'নমুনা প্রেসক্রিপশন লোড করুন')}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-teal-900">
                        {SAMPLE_OCR_PRESCRIPTION.doctorName}
                      </p>
                      <p className="text-xs text-teal-700">
                        {SAMPLE_OCR_PRESCRIPTION.patientHint} • {SAMPLE_OCR_PRESCRIPTION.date}
                      </p>
                    </div>
                    <span className="badge-simulated">
                      {t('Simulated Extraction Output', 'সিমুলেটেড আউটপুট')}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {SAMPLE_OCR_PRESCRIPTION.extractedItems.map((item) => (
                      <div
                        key={item.matchedMedicine}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-mono text-slate-500">{item.rawText}</p>
                          <p className="text-sm font-bold text-slate-900">
                            {item.matchedMedicine}{' '}
                            <span className="font-normal text-slate-600">({item.genericName})</span>
                          </p>
                          <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            {item.confidence}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyOcrSearch(item.matchedMedicine)}
                          className="btn-secondary py-2 px-3 text-xs shrink-0"
                        >
                          <Search className="h-3.5 w-3.5 text-teal-700" />
                          {t('Find Stock', 'মজুদ দেখুন')}
                        </button>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-500">
                    {t(
                      'Note: Always confirm extracted medicine names and dosages with a licensed pharmacist before dispensing.',
                      'দ্রষ্টব্য: ওষুধ সংগ্রহের আগে অবশ্যই নিবন্ধিত ফার্মাসিস্টের মাধ্যমে নাম ও মাত্রা যাচাই করুন।'
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0">
              {sampleOcrLoaded ? (
                <button
                  type="button"
                  onClick={() => setSampleOcrLoaded(false)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  {t('Reset Sample', 'রিসেট করুন')}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setOcrModalOpen(false)}
                className="btn-secondary py-2 text-xs"
              >
                {t('Close Preview', 'বন্ধ করুন')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
