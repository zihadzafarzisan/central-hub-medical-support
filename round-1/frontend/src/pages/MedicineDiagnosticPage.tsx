import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileScan,
  FlaskConical,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import MedicationSafetyScreener from '../components/medicines/MedicationSafetyScreener';
import NearestPharmacyCard from '../components/medicines/NearestPharmacyCard';
import PrescriptionUploadModal from '../components/medicines/PrescriptionUploadModal';
import { useApp } from '../context/AppContext';
import { DIAGNOSTIC_CENTERS, DISTRICTS } from '../data/mockData';
import {
  DistrictName,
  MedicineItem,
  MedicineSortOption,
  Pharmacy,
} from '../types/healthcare';

type ActiveTab = 'shop' | 'screening' | 'diagnostics';

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

const STOCK_RANK: Record<MedicineItem['stockStatus'], number> = {
  'In Stock': 0,
  'Low Stock': 1,
  'Out of Stock': 2,
};

export default function MedicineDiagnosticPage() {
  const {
    lang,
    t,
    pharmacies,
    patients,
    selectedPatientId,
    reservedMedicineIds,
    toggleReserveMedicine,
    setActivePage,
  } = useApp();

  const linkedShasthoPatient = useMemo(
    () => (selectedPatientId ? patients.find((p) => p.id === selectedPatientId) ?? null : null),
    [patients, selectedPatientId]
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('shop');
  const tabAnchorRef = useRef<HTMLDivElement | null>(null);

  // Tab 1: Nearest Pharmacies filters
  const [medSearch, setMedSearch] = useState('');
  const [medDistrict, setMedDistrict] = useState<'All' | DistrictName>('All');
  const [sortBy, setSortBy] = useState<MedicineSortOption>('best_match');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [open24Only, setOpen24Only] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Tab 2: Safety Screening state
  const [screeningPharmacyId, setScreeningPharmacyId] = useState<string>(
    pharmacies[0]?.id ?? 'ph-dhaka-model'
  );
  const [screeningMedicineId, setScreeningMedicineId] = useState<string>(
    pharmacies[0]?.medicines[4]?.id ?? pharmacies[0]?.medicines[0]?.id ?? 'med-dh1-moxacil'
  );
  const [hasValidPrescription, setHasValidPrescription] = useState<boolean>(false);

  // Prescription Upload modal
  const [ocrModalOpen, setOcrModalOpen] = useState(false);

  // Tab 3: Lab Tests state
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

  const filteredPharmacies = useMemo(() => {
    const q = medSearch.trim().toLowerCase();

    const entries = pharmacies
      .filter((ph) => {
        if (medDistrict !== 'All' && ph.district !== medDistrict) return false;
        if (open24Only && !ph.is24Hours) return false;
        if (verifiedOnly && ph.verificationStatus !== 'Verified') return false;
        return true;
      })
      .map((ph) => {
        const matchedMeds = ph.medicines
          .filter((med) => {
            if (inStockOnly && med.stockStatus === 'Out of Stock') return false;
            if (!q) return true;
            return (
              med.name.toLowerCase().includes(q) ||
              med.genericName.toLowerCase().includes(q) ||
              med.category.toLowerCase().includes(q) ||
              med.batchNumber.toLowerCase().includes(q) ||
              (med.genericAlternativeName?.toLowerCase().includes(q) ?? false) ||
              ph.name.toLowerCase().includes(q) ||
              ph.nameBn.toLowerCase().includes(q) ||
              ph.area.toLowerCase().includes(q)
            );
          })
          .sort((a, b) => {
            if (sortBy === 'lowest_price') return a.priceBdt - b.priceBdt;
            if (sortBy === 'availability') {
              const rankDiff = STOCK_RANK[a.stockStatus] - STOCK_RANK[b.stockStatus];
              return rankDiff !== 0 ? rankDiff : b.quantityUnits - a.quantityUnits;
            }
            const rankDiff = STOCK_RANK[a.stockStatus] - STOCK_RANK[b.stockStatus];
            return rankDiff !== 0 ? rankDiff : a.priceBdt - b.priceBdt;
          });

        const minPriceBdt =
          matchedMeds.length > 0 ? Math.min(...matchedMeds.map((m) => m.priceBdt)) : Infinity;
        const inStockCount = matchedMeds.filter(
          (m) => m.stockStatus === 'In Stock' && m.expiryStatus !== 'Expired'
        ).length;
        const hasAnyAvailable = matchedMeds.some((m) => m.stockStatus !== 'Out of Stock');

        const bestMatchScore =
          (ph.verificationStatus === 'Unverified' ? 12 : 0) +
          (hasAnyAvailable ? 0 : 15) +
          (inStockCount > 0 ? 0 : 4) +
          ph.distanceKm * 1.5 -
          (ph.is24Hours ? 1.0 : 0);

        return { pharmacy: ph, medicines: matchedMeds, minPriceBdt, inStockCount, bestMatchScore };
      })
      .filter((entry) => entry.medicines.length > 0);

    return entries.sort((a, b) => {
      if (sortBy === 'nearest') return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      if (sortBy === 'lowest_price') {
        return a.minPriceBdt !== b.minPriceBdt
          ? a.minPriceBdt - b.minPriceBdt
          : a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      if (sortBy === 'availability') {
        if (a.inStockCount !== b.inStockCount) return b.inStockCount - a.inStockCount;
        if (a.pharmacy.is24Hours !== b.pharmacy.is24Hours) return a.pharmacy.is24Hours ? -1 : 1;
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      return a.bestMatchScore !== b.bestMatchScore
        ? a.bestMatchScore - b.bestMatchScore
        : a.pharmacy.distanceKm - b.pharmacy.distanceKm;
    });
  }, [pharmacies, medDistrict, medSearch, inStockOnly, open24Only, verifiedOnly, sortBy]);

  const totalMatchedMeds = useMemo(
    () => filteredPharmacies.reduce((sum, entry) => sum + entry.medicines.length, 0),
    [filteredPharmacies]
  );

  const findFirstMatchingMedicine = (
    query: string
  ): { pharmacy: Pharmacy; medicine: MedicineItem } | null => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const ordered = [...pharmacies].sort((a, b) => {
      if (a.verificationStatus !== b.verificationStatus) {
        return a.verificationStatus === 'Verified' ? -1 : 1;
      }
      return a.distanceKm - b.distanceKm;
    });
    for (const ph of ordered) {
      const med = ph.medicines.find(
        (m) => m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q)
      );
      if (med) return { pharmacy: ph, medicine: med };
    }
    return null;
  };

  const handleOpenSafetyScreening = (pharmacy: Pharmacy, medicine: MedicineItem) => {
    setScreeningPharmacyId(pharmacy.id);
    setScreeningMedicineId(medicine.id);
    setActiveTab('screening');
    window.setTimeout(() => {
      tabAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleToggleReserve = (pharmacy: Pharmacy, medicine: MedicineItem) => {
    const isReserved = reservedMedicineIds.includes(medicine.id);
    if (!isReserved) {
      if (medicine.expiryStatus === 'Expired') {
        showToast(
          t(
            `Blocked: ${medicine.name} batch ${medicine.batchNumber} is expired.`,
            `ব্লকড: ${medicine.name} (ব্যাচ ${medicine.batchNumber}) মেয়াদোত্তীর্ণ।`
          )
        );
        return;
      }
      if (pharmacy.verificationStatus === 'Unverified') {
        showToast(
          t(
            `Blocked: ${pharmacy.name} lacks a verified DGDA license.`,
            `ব্লকড: ${pharmacy.nameBn} অযাচাইকৃত বিক্রেতা, রিজার্ভেশন বন্ধ।`
          )
        );
        return;
      }
      if (medicine.stockStatus === 'Out of Stock') {
        showToast(
          t(
            `Unavailable: ${medicine.name} is currently out of stock.`,
            `স্টক নেই: ${medicine.name} বর্তমানে মজুদ নেই।`
          )
        );
        return;
      }
    }

    toggleReserveMedicine(medicine.id);
    showToast(
      isReserved
        ? t(`Reservation cancelled for ${medicine.name}`, `${medicine.name}-এর রিজার্ভেশন বাতিল হয়েছে`)
        : t(
            `Reserved ${medicine.name} at ${pharmacy.name} for pharmacist review (demo)`,
            `${pharmacy.nameBn}-এ ${medicine.name} ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ হয়েছে (ডেমো)`
          )
    );
  };

  const handleOcrSearch = (searchQuery: string, medicineBrand: string, attachRx: boolean) => {
    setMedSearch(searchQuery);
    if (attachRx) setHasValidPrescription(true);
    const matched = findFirstMatchingMedicine(searchQuery);
    if (matched) {
      setScreeningPharmacyId(matched.pharmacy.id);
      setScreeningMedicineId(matched.medicine.id);
    }
    setOcrModalOpen(false);
    setActiveTab('shop');
    showToast(
      t(
        `Showing nearby stock for "${medicineBrand}" with Rx attached.`,
        `"${medicineBrand}"-এর নিকটস্থ ফার্মেসি দেখানো হচ্ছে।`
      )
    );
  };

  const handleOcrSafetyScreen = (searchQuery: string, medicineBrand: string) => {
    setHasValidPrescription(true);
    const matched = findFirstMatchingMedicine(searchQuery);
    if (matched) {
      setScreeningPharmacyId(matched.pharmacy.id);
      setScreeningMedicineId(matched.medicine.id);
    }
    setOcrModalOpen(false);
    setActiveTab('screening');
    showToast(
      t(
        `Loaded "${medicineBrand}" into 9-point safety check.`,
        `"${medicineBrand}" ৯-দফা নিরাপত্তা যাচাইয়ে লোড হয়েছে।`
      )
    );
    window.setTimeout(() => {
      tabAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  // Tab 3: Lab Tests data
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
        const candidateMax = Math.max(test.priceBdt, test.marketAvgBdt);
        if (candidateMax > (maxMap.get(test.testCode) ?? 0)) {
          maxMap.set(test.testCode, candidateMax);
        }
      });
    });

    return { uniqueTestFilters: Array.from(testMap.values()), maxPriceByTestCode: maxMap };
  }, []);

  const diagnosticRows = useMemo(() => {
    const q = diagSearch.trim().toLowerCase();
    const rows: {
      key: string;
      center: (typeof DIAGNOSTIC_CENTERS)[number];
      test: (typeof DIAGNOSTIC_CENTERS)[number]['tests'][number];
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
        rows.push({
          key: `${center.id}-${test.testCode}`,
          center,
          test,
          savingsBdt: Math.max(0, highestRefPrice - test.priceBdt),
        });
      });
    });

    return rows.sort((a, b) => a.test.priceBdt - b.test.priceBdt);
  }, [diagDistrict, diagSearch, selectedTestCode, maxPriceByTestCode]);

  const handleBookDiagnostic = (key: string, testName: string, centerName: string) => {
    setBookedTestKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    showToast(
      t(`Demo slot booked: ${testName} at ${centerName}`, `ডেমো স্লট বুক হয়েছে: ${testName} (${centerName})`)
    );
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-md bg-[#0F2942] px-4 py-3 text-sm font-medium text-white shadow-lg border border-slate-700 max-w-md">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 rounded p-1 hover:bg-white/10"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Compact 1-Row Page Header */}
      <header className="medical-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              {t('Medicines & Lab Tests', 'ওষুধ ও ল্যাব টেস্ট')}
            </h1>
            <span className="badge-simulated">{t('Simulated Data', 'সিমুলেটেড ডেটা')}</span>
          </div>
          <p className="text-sm text-slate-600">
            {t(
              'Find DGDA-verified pharmacies, run 9-point safety checks, and compare lab test fees.',
              'ডিজিডিএ-যাচাইকৃত ফার্মেসি খুঁজুন, ৯-দফা ওষুধ নিরাপত্তা যাচাই করুন এবং ল্যাব টেস্টের মূল্য তুলনা করুন।'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOcrModalOpen(true)}
          className="btn-primary min-h-[40px] shrink-0 self-start sm:self-center"
        >
          <FileScan className="h-4 w-4" />
          {t('Upload Prescription', 'প্রেসক্রিপশন আপলোড')}
        </button>
      </header>

      {/* Clean 3-Tab Navigation Bar */}
      <div
        ref={tabAnchorRef}
        className="border-b border-slate-200 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap -mb-px gap-1 sm:gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shop'}
            onClick={() => setActiveTab('shop')}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'shop'
                ? 'border-[#0B5E6B] text-[#0B5E6B]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Pill className="h-4 w-4" />
            {t('Nearest Pharmacies', 'নিকটস্থ ফার্মেসি')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'screening'}
            onClick={() => setActiveTab('screening')}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'screening'
                ? 'border-[#0B5E6B] text-[#0B5E6B]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            {t('Safety Check (9 Points)', 'নিরাপত্তা যাচাই (৯ দফা)')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diagnostics'}
            onClick={() => setActiveTab('diagnostics')}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'diagnostics'
                ? 'border-[#0B5E6B] text-[#0B5E6B]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            {t('Lab Tests', 'ল্যাব টেস্ট')}
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 pb-2 tabular-nums">
          <ShoppingBag className="h-3.5 w-3.5 text-[#0B5E6B]" />
          {t('Reserved:', 'রিজার্ভ:')} <strong className="text-[#0F2942]">{reservedMedicineIds.length}</strong>
        </span>
      </div>

      {/* TAB 1: NEAREST PHARMACIES */}
      {activeTab === 'shop' && (
        <div className="space-y-4">
          <div className="card-surface p-4 space-y-3">
            {/* Search Bar */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder={t(
                  'Search medicine, generic, batch, or pharmacy (e.g., Napa, Moxacil, Reumafen, Ciprocin)...',
                  'ওষুধ, জেনেরিক, ব্যাচ বা ফার্মেসি খুঁজুন (যেমন: Napa, Moxacil, Reumafen, Ciprocin)...'
                )}
                className="medical-input pl-10 pr-9"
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

            {/* Compact Inline Filter Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={medDistrict}
                onChange={(e) => setMedDistrict(e.target.value as 'All' | DistrictName)}
                className="medical-input w-auto py-1.5 text-xs sm:text-sm font-medium"
                aria-label={t('District', 'জেলা')}
              >
                <option value="All">{t('All Districts', 'সকল জেলা')}</option>
                {DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as MedicineSortOption)}
                className="medical-input w-auto py-1.5 text-xs sm:text-sm font-medium"
                aria-label={t('Sort by', 'সাজান')}
              >
                <option value="best_match">{t('Sort: Best Match', 'সাজান: সেরা মিল')}</option>
                <option value="nearest">{t('Sort: Nearest', 'সাজান: সবচেয়ে কাছে')}</option>
                <option value="lowest_price">{t('Sort: Lowest Price', 'সাজান: সর্বনিম্ন মূল্য')}</option>
                <option value="availability">{t('Sort: Availability', 'সাজান: মজুদ ও ২৪/৭')}</option>
              </select>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700 pl-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-400 text-[#0B5E6B] focus:ring-[#0B5E6B]"
                  />
                  {t('In Stock', 'স্টকে আছে')}
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={open24Only}
                    onChange={(e) => setOpen24Only(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-400 text-[#0B5E6B] focus:ring-[#0B5E6B]"
                  />
                  24/7
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-emerald-900">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-emerald-500 text-[#0B5E6B] focus:ring-[#0B5E6B]"
                  />
                  {t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')}
                </label>
              </div>
            </div>
          </div>

          {/* Quiet Meta Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-0.5 tabular-nums">
            <span>
              {t(
                `${filteredPharmacies.length} pharmacies · ${totalMatchedMeds} medicines`,
                `${filteredPharmacies.length}টি ফার্মেসি · ${totalMatchedMeds}টি ওষুধ`
              )}
            </span>
            {linkedShasthoPatient ? (
              <button
                type="button"
                onClick={() => setActiveTab('screening')}
                className="font-semibold text-[#0B5E6B] hover:underline"
              >
                {t('Patient:', 'রোগী:')} {linkedShasthoPatient.fullName} ({linkedShasthoPatient.id}) ·{' '}
                {t('Run Safety Check →', 'নিরাপত্তা যাচাই →')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActivePage('provider')}
                className="font-medium text-[#0B5E6B] hover:underline"
              >
                {t('Synced with Provider Console →', 'প্রোভাইডার কনসোল থেকে সিঙ্ক →')}
              </button>
            )}
          </div>

          {filteredPharmacies.length === 0 ? (
            <div className="card-surface p-6 text-center space-y-2.5">
              <p className="text-sm font-semibold text-[#0F2942]">
                {t('No matching medicines found.', 'কোনো ওষুধ বা ফার্মেসি পাওয়া যায়নি।')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMedSearch('');
                  setMedDistrict('All');
                  setInStockOnly(false);
                  setOpen24Only(false);
                  setVerifiedOnly(false);
                  setSortBy('best_match');
                }}
                className="btn-secondary min-h-[38px] text-xs"
              >
                {t('Reset Filters', 'ফিল্টার রিসেট করুন')}
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredPharmacies.map(({ pharmacy, medicines }) => (
                <NearestPharmacyCard
                  key={pharmacy.id}
                  pharmacy={pharmacy}
                  medicines={medicines}
                  reservedMedicineIds={reservedMedicineIds}
                  onScreenSafety={handleOpenSafetyScreening}
                  onToggleReserve={handleToggleReserve}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAFETY CHECK (9 POINTS) */}
      {activeTab === 'screening' && (
        <MedicationSafetyScreener
          selectedPharmacyId={screeningPharmacyId}
          selectedMedicineId={screeningMedicineId}
          onSelectPharmacyAndMedicine={(phId, medId) => {
            setScreeningPharmacyId(phId);
            setScreeningMedicineId(medId);
          }}
          hasValidPrescription={hasValidPrescription}
          onChangeHasValidPrescription={setHasValidPrescription}
          reservedMedicineIds={reservedMedicineIds}
          onToggleReserve={handleToggleReserve}
        />
      )}

      {/* TAB 3: LAB TESTS */}
      {activeTab === 'diagnostics' && (
        <div className="space-y-4">
          {/* 1-Row Filter Bar */}
          <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6 relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={diagSearch}
                onChange={(e) => setDiagSearch(e.target.value)}
                placeholder={t(
                  'Search lab test or center (e.g., Dengue NS1, CBC, ECG, HbA1c)...',
                  'ল্যাব টেস্ট বা সেন্টার খুঁজুন (যেমন: ডেঙ্গু NS1, CBC, ECG, HbA1c)...'
                )}
                className="medical-input pl-10 pr-4 py-2 text-xs sm:text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={diagDistrict}
                onChange={(e) => setDiagDistrict(e.target.value as 'All' | DistrictName)}
                className="medical-input py-2 text-xs sm:text-sm font-medium"
                aria-label={t('District', 'জেলা')}
              >
                <option value="All">{t('All Districts', 'সকল জেলা')}</option>
                {DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {lang === 'bn' ? `${d.labelBn} (${d.labelEn})` : d.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedTestCode}
                onChange={(e) => setSelectedTestCode(e.target.value)}
                className="medical-input py-2 text-xs sm:text-sm font-medium"
                aria-label={t('Test Type', 'টেস্টের ধরন')}
              >
                <option value="ALL">{t('All Lab Tests', 'সব ল্যাব টেস্ট')}</option>
                {uniqueTestFilters.map((tf) => (
                  <option key={tf.code} value={tf.code}>
                    {lang === 'bn' ? tf.nameBn : tf.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {diagnosticRows.length === 0 ? (
            <div className="card-surface p-6 text-center space-y-2.5">
              <p className="text-sm font-semibold text-[#0F2942]">
                {t('No diagnostic tests found for this selection.', 'কোনো ডায়াগনস্টিক টেস্ট পাওয়া যায়নি।')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDiagSearch('');
                  setDiagDistrict('All');
                  setSelectedTestCode('ALL');
                }}
                className="btn-secondary min-h-[38px] text-xs"
              >
                {t('Reset Filters', 'ফিল্টার রিসেট করুন')}
              </button>
            </div>
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                <span>
                  {t(
                    `${diagnosticRows.length} accredited options (lowest price first)`,
                    `${diagnosticRows.length}টি অনুমোদিত ল্যাব (সর্বনিম্ন মূল্য আগে)`
                  )}
                </span>
                <span>{t('Simulated BDT fees', 'সিমুলেটেড ফি')}</span>
              </div>

              {/* Responsive Price Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 pl-4 pr-3">{t('Test', 'টেস্ট')}</th>
                      <th className="py-2.5 px-3 hidden md:table-cell">{t('Diagnostic Center', 'ডায়াগনস্টিক সেন্টার')}</th>
                      <th className="py-2.5 px-3 hidden lg:table-cell">{t('Report', 'রিপোর্ট')}</th>
                      <th className="py-2.5 px-3 text-right">{t('Fee', 'ফি')}</th>
                      <th className="py-2.5 pl-3 pr-4 text-right">{t('Action', 'অ্যাকশন')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-xs sm:text-[13px]">
                    {diagnosticRows.map(({ key, center, test, savingsBdt }) => {
                      const isBooked = bookedTestKeys.includes(key);
                      return (
                        <tr key={key} className="hover:bg-slate-50/60">
                          <td className="py-3 pl-4 pr-3">
                            <p className="font-semibold text-[#0F2942]">
                              {lang === 'bn' ? test.testNameBn : test.testName}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500">{test.testCode}</p>
                            <p className="md:hidden text-xs text-slate-600 mt-0.5">
                              {lang === 'bn' ? center.nameBn : center.name} · {center.area} ({center.distanceKm} km) · {test.reportDeliveryLabel}
                            </p>
                          </td>
                          <td className="py-3 px-3 hidden md:table-cell">
                            <p className="font-medium text-[#0F2942]">
                              {lang === 'bn' ? center.nameBn : center.name}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {center.type} · {center.accreditation} · {center.area} ({center.distanceKm} km)
                            </p>
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap hidden lg:table-cell">
                            {test.reportDeliveryLabel}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums">
                            <p className="font-bold text-[#0F2942] text-sm">{formatBdt(test.priceBdt)}</p>
                            {savingsBdt > 0 && (
                              <span className="text-[11px] font-semibold text-emerald-700">
                                {t(`Save ${formatBdt(savingsBdt)}`, `${formatBdt(savingsBdt)} সাশ্রয়`)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <a
                                href={`tel:${center.phone}`}
                                className="hidden sm:inline-flex text-slate-500 hover:text-[#0B5E6B]"
                                title={center.phone}
                              >
                                <Phone className="h-3.5 w-3.5" />
                              </a>
                              {isBooked ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {t('Booked', 'বুক')}
                                </span>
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
                                  className="btn-primary min-h-[34px] px-3 py-1.5 text-xs"
                                >
                                  {t('Book', 'বুক')}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <PrescriptionUploadModal
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        onSelectForSearch={handleOcrSearch}
        onSelectForSafetyScreen={handleOcrSafetyScreen}
      />
    </div>
  );
}
