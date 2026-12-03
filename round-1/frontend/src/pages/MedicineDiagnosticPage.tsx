import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Award,
  Building,
  CheckCircle2,
  Clock,
  FileScan,
  FlaskConical,
  MapPin,
  Phone,
  Pill,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  TrendingDown,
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

const QUICK_MEDICINE_CHIPS = [
  'Napa',
  'Moxacil',
  'Reumafen',
  'Ciprocin',
  'Comet',
  'Folison',
  'Bizoran',
];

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
  const screenerAnchorRef = useRef<HTMLDivElement | null>(null);

  // Component A: Nearest Medicine Shop state
  const [medSearch, setMedSearch] = useState('');
  const [medDistrict, setMedDistrict] = useState<'All' | DistrictName>('All');
  const [sortBy, setSortBy] = useState<MedicineSortOption>('best_match');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [open24Only, setOpen24Only] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Component B: Medication Safety Screening state
  const [screeningPharmacyId, setScreeningPharmacyId] = useState<string>(
    pharmacies[0]?.id ?? 'ph-dhaka-model'
  );
  const [screeningMedicineId, setScreeningMedicineId] = useState<string>(
    pharmacies[0]?.medicines[4]?.id ?? pharmacies[0]?.medicines[0]?.id ?? 'med-dh1-moxacil'
  );
  const [hasValidPrescription, setHasValidPrescription] = useState<boolean>(false);

  // Prescription Upload / OCR Preview Modal state
  const [ocrModalOpen, setOcrModalOpen] = useState(false);

  // Tab 3: Diagnostics state (preserved 100%)
  const [diagSearch, setDiagSearch] = useState('');
  const [diagDistrict, setDiagDistrict] = useState<'All' | DistrictName>('All');
  const [selectedTestCode, setSelectedTestCode] = useState<string>('ALL');
  const [bookedTestKeys, setBookedTestKeys] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4200);
  };

  // Filtered & sorted pharmacies + medicines for Component A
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
              if (rankDiff !== 0) return rankDiff;
              return b.quantityUnits - a.quantityUnits;
            }
            // Keep expired/out-of-stock visible while surfacing valid in-stock items cleanly
            const rankDiff = STOCK_RANK[a.stockStatus] - STOCK_RANK[b.stockStatus];
            if (rankDiff !== 0) return rankDiff;
            return a.priceBdt - b.priceBdt;
          });

        const minPriceBdt =
          matchedMeds.length > 0 ? Math.min(...matchedMeds.map((m) => m.priceBdt)) : Infinity;
        const inStockCount = matchedMeds.filter(
          (m) => m.stockStatus === 'In Stock' && m.expiryStatus !== 'Expired'
        ).length;
        const hasAnyAvailable = matchedMeds.some((m) => m.stockStatus !== 'Out of Stock');

        // Composite score for Best Match (lower is better): prioritizes verified, stock, distance
        const bestMatchScore =
          (ph.verificationStatus === 'Unverified' ? 12 : 0) +
          (hasAnyAvailable ? 0 : 15) +
          (inStockCount > 0 ? 0 : 4) +
          ph.distanceKm * 1.5 -
          (ph.is24Hours ? 1.0 : 0);

        return {
          pharmacy: ph,
          medicines: matchedMeds,
          minPriceBdt,
          inStockCount,
          bestMatchScore,
        };
      })
      .filter((entry) => entry.medicines.length > 0);

    return entries.sort((a, b) => {
      if (sortBy === 'nearest') {
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      if (sortBy === 'lowest_price') {
        if (a.minPriceBdt !== b.minPriceBdt) return a.minPriceBdt - b.minPriceBdt;
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      if (sortBy === 'availability') {
        if (a.inStockCount !== b.inStockCount) return b.inStockCount - a.inStockCount;
        if (a.pharmacy.is24Hours !== b.pharmacy.is24Hours) return a.pharmacy.is24Hours ? -1 : 1;
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      }
      // 'best_match'
      if (a.bestMatchScore !== b.bestMatchScore) return a.bestMatchScore - b.bestMatchScore;
      return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
    });
  }, [pharmacies, medDistrict, medSearch, inStockOnly, open24Only, verifiedOnly, sortBy]);

  // Network summary KPIs for Component A
  const shopKpis = useMemo(() => {
    let verifiedCount = 0;
    let unverifiedCount = 0;
    let expiredCount = 0;
    let totalMatchedMeds = 0;

    filteredPharmacies.forEach(({ pharmacy, medicines }) => {
      if (pharmacy.verificationStatus === 'Verified') verifiedCount += 1;
      else unverifiedCount += 1;
      totalMatchedMeds += medicines.length;
      medicines.forEach((m) => {
        if (m.expiryStatus === 'Expired') expiredCount += 1;
      });
    });

    return {
      pharmacyCount: filteredPharmacies.length,
      verifiedCount,
      unverifiedCount,
      expiredCount,
      totalMatchedMeds,
    };
  }, [filteredPharmacies]);

  // Helper to locate best matching pharmacy+medicine for a search query (used by OCR modal)
  const findFirstMatchingMedicine = (query: string): { pharmacy: Pharmacy; medicine: MedicineItem } | null => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    // Prefer DGDA-verified pharmacy with valid stock first
    const ordered = [...pharmacies].sort((a, b) => {
      if (a.verificationStatus !== b.verificationStatus) {
        return a.verificationStatus === 'Verified' ? -1 : 1;
      }
      return a.distanceKm - b.distanceKm;
    });

    for (const ph of ordered) {
      const med = ph.medicines.find(
        (m) =>
          m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q)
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
      screenerAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
            `Blocked: ${pharmacy.name} is an unverified seller without DGDA license.`,
            `ব্লকড: ${pharmacy.nameBn} অযাচাইকৃত বিক্রেতা — রিজার্ভেশন নিষিদ্ধ।`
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
        ? t(
            `Reservation cancelled for ${medicine.name}`,
            `${medicine.name}-এর রিজার্ভেশন বাতিল হয়েছে`
          )
        : t(
            `Reserved ${medicine.name} at ${pharmacy.name} for licensed pharmacist review (2-hr Demo Hold)`,
            `${pharmacy.nameBn}-এ ${medicine.name} ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ করা হয়েছে (ডেমো)`
          )
    );
  };

  const handleOcrSearch = (searchQuery: string, medicineBrand: string, attachRx: boolean) => {
    setMedSearch(searchQuery);
    if (attachRx) {
      setHasValidPrescription(true);
    }
    const matched = findFirstMatchingMedicine(searchQuery);
    if (matched) {
      setScreeningPharmacyId(matched.pharmacy.id);
      setScreeningMedicineId(matched.medicine.id);
    }
    setOcrModalOpen(false);
    setActiveTab('shop');
    showToast(
      t(
        `Loaded "${medicineBrand}" from Rx preview — showing nearby pharmacies (Rx attached for safety screening).`,
        `প্রেসক্রিপশন প্রিভিউ থেকে "${medicineBrand}" লোড হয়েছে — নিকটস্থ ফার্মেসি দেখানো হচ্ছে।`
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
        `Loaded "${medicineBrand}" into 9-Point Safety Screening with Valid Prescription attached.`,
        `"${medicineBrand}" বৈধ প্রেসক্রিপশনসহ ৯-দফা নিরাপত্তা স্ক্রিনিং-এ লোড হয়েছে।`
      )
    );
    window.setTimeout(() => {
      screenerAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  // Unique diagnostic tests for quick-filter chips & max price computation (Tab 3 preserved)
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

  return (
    <div className="space-y-6 pb-8">
      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-teal-900 px-4 py-3 text-sm font-semibold text-white shadow-2xl border border-teal-700 max-w-md">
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

      {/* Header Hero Banner */}
      <section className="card-surface p-5 sm:p-6 bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white border-0 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-teal-50">
                <Pill className="h-3.5 w-3.5" />
                {t(
                  'Feature 5 • Nearest Medicine Shop & 9-Point Medication Safety Screening',
                  'ফিচার ৫ • নিকটস্থ ফার্মেসি ও ৯-দফা ওষুধ নিরাপত্তা স্ক্রিনিং'
                )}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                {t(
                  'Round 1 Simulated Data • Live-Synced with Provider Demo',
                  'রাউন্ড ১ সিমুলেটেড ডেটা • প্রোভাইডার ডেমোর সাথে লাইভ-সিঙ্কড'
                )}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t(
                'Medicine Availability, Safety Screening & Diagnostic Price Finder',
                'ওষুধের মজুদ, নিরাপত্তা স্ক্রিনিং ও ডায়াগনস্টিক মূল্য তুলনা'
              )}
            </h1>
            <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed">
              {t(
                'Find nearby DGDA-verified pharmacies by stock, price, distance & 24/7 availability, screen medicines across 9 clinical safety checks linked to Shastho ID, and compare accredited diagnostic lab tariffs.',
                'মজুদ, দাম, দূরত্ব ও ২৪/৭ খোলা থাকার ভিত্তিতে নিকটস্থ ডিজিডিএ-যাচাইকৃত ফার্মেসি খুঁজুন, স্বাস্থ্য আইডির সাথে ৯-দফা নিরাপত্তা স্ক্রিনিং করুন এবং অনুমোদিত ডায়াগনস্টিক টেস্টের দাম তুলনা করুন।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setOcrModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-900 shadow-md hover:bg-teal-50 transition"
            >
              <FileScan className="h-4 w-4 text-teal-700" />
              {t('Upload / Preview Prescription', 'প্রেসক্রিপশন আপলোড / প্রিভিউ')}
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

        {/* Mandatory Non-Negotiable Clinical Safety Header Banner */}
        <div className="rounded-xl bg-slate-950/55 border border-amber-300/35 px-4 py-3 flex items-start gap-2.5 text-xs text-teal-50">
          <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-200">
              {t('Strict Clinical Safety Guardrail:', 'কঠোর ক্লিনিক্যাল নিরাপত্তা নির্দেশনা:')}
            </strong>{' '}
            {t(
              'Medication safety screening relies on a verified medication reference database and requires licensed pharmacist or physician review. ShasthoSetu NEVER independently authorizes medication use, recommends dosage changes, or substitutes prescribed medicines.',
              'ওষুধের নিরাপত্তা স্ক্রিনিং যাচাইকৃত ওষুধ রেফারেন্স ডেটাবেসের ওপর নির্ভর করে এবং সর্বদা নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের পর্যালোচনা আবশ্যক। স্বাস্থ্যসেতু কখনোই স্বাধীনভাবে ওষুধ গ্রহণের অনুমোদন দেয় না, ডোজ পরিবর্তনের পরামর্শ দেয় না বা নির্ধারিত ওষুধ পরিবর্তন করে না।'
            )}
          </p>
        </div>
      </section>

      {/* Clean 3-Part Switcher (Component A + Component B + Diagnostics) + Reserved Count */}
      <div
        ref={screenerAnchorRef}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div
          className="inline-flex flex-wrap rounded-2xl bg-slate-200/80 p-1.5 border border-slate-200 gap-1"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shop'}
            onClick={() => setActiveTab('shop')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              activeTab === 'shop'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pill className="h-4 w-4" />
            {t('A. Nearest Medicine Shop', 'ক. নিকটস্থ মেডিসিন শপ')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'screening'}
            onClick={() => setActiveTab('screening')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              activeTab === 'screening'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            {t('B. Eligibility & 9-Point Safety Screening', 'খ. ৯-দফা ওষুধ নিরাপত্তা স্ক্রিনিং')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diagnostics'}
            onClick={() => setActiveTab('diagnostics')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              activeTab === 'diagnostics'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            {t('Diagnostic Test Price Comparison', 'ডায়াগনস্টিক টেস্ট মূল্য তুলনা')}
          </button>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm self-start lg:self-auto">
          <ShoppingBag className="h-4 w-4 text-teal-700" />
          <span>
            {t('Reserved for Pharmacist Review:', 'ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ:')}{' '}
            <strong className="text-teal-800">{reservedMedicineIds.length}</strong>
          </span>
        </div>
      </div>

        {/* Active Shastho ID Sync Bar (when navigated from Patient Database or selected in Screener) */}
        {linkedShasthoPatient && activeTab === 'shop' && (
          <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-teal-950">
              <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
              <span>
                {t('Active Shastho ID Patient Linked:', 'যুক্ত স্বাস্থ্য আইডি রোগী:')}{' '}
                <strong>{linkedShasthoPatient.fullName}</strong>{' '}
                <span className="font-mono text-teal-800">({linkedShasthoPatient.id})</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('screening')}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition"
            >
              {t('Screen Medicines for This Patient →', 'এই রোগীর জন্য ওষুধ যাচাই করুন →')}
            </button>
          </div>
        )}

      {/* =====================================================================
          COMPONENT A: NEAREST MEDICINE SHOP (MEDICINE AVAILABILITY)
         ===================================================================== */}
      {activeTab === 'shop' && (
        <div className="space-y-5">
          {/* Search, Prescription Upload, Sort & Filters */}
          <div className="card-surface p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Manual Medicine Search */}
              <div className="lg:col-span-6 relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  placeholder={t(
                    'Search brand, generic, category, batch or area (e.g., Napa, Moxacil, Ibuprofen, Ciprocin)...',
                    'ওষুধ, জেনেরিক, ক্যাটাগরি বা এলাকা খুঁজুন (যেমন: Napa, Moxacil, Reumafen, Ciprocin)...'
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

              {/* District Selector */}
              <div className="lg:col-span-3">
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

              {/* Prescription Upload / OCR Quick Button */}
              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={() => setOcrModalOpen(true)}
                  className="w-full h-full inline-flex items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-teal-900 hover:bg-teal-100 transition"
                >
                  <FileScan className="h-4 w-4 text-teal-700" />
                  {t('Prescription Upload / OCR', 'প্রেসক্রিপশন আপলোড / ওসিআর')}
                </button>
              </div>
            </div>

            {/* Quick Search Medicine Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 mr-1">
                {t('Quick Search:', 'দ্রুত খুঁজুন:')}
              </span>
              {QUICK_MEDICINE_CHIPS.map((chip) => {
                const active = medSearch.toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setMedSearch(active ? '' : chip)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold border transition ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Sort By Bar + Filter Toggles */}
            <div className="pt-3 border-t border-slate-200/80 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              {/* Sort Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 mr-1">
                  <ArrowUpDown className="h-3.5 w-3.5 text-teal-700" />
                  {t('Sort By:', 'সাজান:')}
                </span>
                {(
                  [
                    {
                      id: 'best_match',
                      en: 'Best Match (Stock + Distance)',
                      bn: 'সেরা মিল (মজুদ + দূরত্ব)',
                    },
                    { id: 'nearest', en: 'Nearest Distance', bn: 'সবচেয়ে কাছে' },
                    { id: 'lowest_price', en: 'Lowest Price (BDT)', bn: 'সর্বনিম্ন মূল্য (৳)' },
                    {
                      id: 'availability',
                      en: 'Stock & 24/7 Availability',
                      bn: 'মজুদ ও ২৪/৭ খোলা',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
                      sortBy === opt.id
                        ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {lang === 'bn' ? opt.bn : opt.en}
                  </button>
                ))}
              </div>

              {/* Filter Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 cursor-pointer select-none hover:bg-slate-100 transition">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    {t('In Stock Only', 'শুধু স্টকে আছে')}
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 cursor-pointer select-none hover:bg-slate-100 transition">
                  <input
                    type="checkbox"
                    checked={open24Only}
                    onChange={(e) => setOpen24Only(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    {t('24/7 Open Only', 'শুধু ২৪/৭ খোলা')}
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 cursor-pointer select-none hover:bg-emerald-50 transition">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-emerald-400 text-teal-700 focus:ring-teal-500"
                  />
                  <span className="text-xs font-bold text-emerald-900">
                    {t('DGDA Verified Only', 'শুধু ডিজিডিএ যাচাইকৃত')}
                  </span>
                </label>
              </div>
            </div>

            {/* Live Network Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {t(
                    `Showing ${shopKpis.pharmacyCount} pharmacies (${shopKpis.totalMatchedMeds} medicine listings)`,
                    `${shopKpis.pharmacyCount}টি ফার্মেসি (${shopKpis.totalMatchedMeds}টি ওষুধের তালিকা)`
                  )}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  {shopKpis.verifiedCount} {t('DGDA Verified', 'যাচাইকৃত')}
                </span>
                {shopKpis.unverifiedCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-[11px] font-bold text-red-900">
                    <AlertTriangle className="h-3 w-3" />
                    {shopKpis.unverifiedCount}{' '}
                    {t('Unverified Flagged (Check #9)', 'অযাচাইকৃত সতর্কতা (যাচাই #৯)')}
                  </span>
                )}
                {shopKpis.expiredCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-[11px] font-bold text-red-900">
                    {shopKpis.expiredCount}{' '}
                    {t('Expired Batch Blocked (Check #8)', 'মেয়াদোত্তীর্ণ ব্লকড (যাচাই #৮)')}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('screening')}
                className="text-xs font-bold text-teal-700 hover:text-teal-900 hover:underline inline-flex items-center gap-1"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('Open 9-Point Safety Screening →', '৯-দফা নিরাপত্তা স্ক্রিনিং খুলুন →')}
              </button>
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
                  setOpen24Only(false);
                  setVerifiedOnly(false);
                  setSortBy('best_match');
                }}
                className="btn-secondary mt-2"
              >
                {t('Reset Search & Filters', 'ফিল্টার রিসেট করুন')}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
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

      {/* =====================================================================
          COMPONENT B: MEDICINE ELIGIBILITY & 9-POINT SAFETY SCREENING
         ===================================================================== */}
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

      {/* =====================================================================
          TAB 3: DIAGNOSTIC TEST PRICE COMPARISON (PRESERVED 100%)
         ===================================================================== */}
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
                {t(
                  'No diagnostic tests found for this selection.',
                  'এই ফিল্টারে কোনো ডায়াগনস্টিক টেস্ট পাওয়া যায়নি।'
                )}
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
                          {t(
                            'Lab Slot Booked (Demo Confirmation)',
                            'ল্যাব স্লট বুক হয়েছে (ডেমো)'
                          )}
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

      {/* PRESCRIPTION UPLOAD & OCR PREVIEW MODAL */}
      <PrescriptionUploadModal
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        onSelectForSearch={handleOcrSearch}
        onSelectForSafetyScreen={handleOcrSafetyScreen}
      />
    </div>
  );
}
