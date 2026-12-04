import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Pill,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MedicineItem, MedicineStockStatus } from '../types/healthcare';

type PharmacyTab = 'stock' | 'reservations';

const STOCK_STATUS_BN: Record<MedicineStockStatus, string> = {
  'In Stock': 'মজুদ আছে',
  'Low Stock': 'কম মজুদ',
  'Out of Stock': 'মজুদ শেষ',
};

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

export default function PharmacyPortalPage() {
  const {
    lang,
    t,
    currentUser,
    pharmacies,
    reservedMedicineIds,
    togglePharmacyMedicineStock,
    toggleReserveMedicine,
    setActivePage,
    openLoginForRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<PharmacyTab>('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const myPharmacy = useMemo(
    () =>
      currentUser?.role === 'pharmacy'
        ? pharmacies.find((p) => p.id === currentUser.linkedPharmacyId)
        : undefined,
    [pharmacies, currentUser]
  );

  const filteredMedicines = useMemo(() => {
    if (!myPharmacy) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return myPharmacy.medicines;
    return myPharmacy.medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.batchNumber.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [myPharmacy, searchQuery]);

  const reservedMedicines = useMemo(
    () => (myPharmacy ? myPharmacy.medicines.filter((m) => reservedMedicineIds.includes(m.id)) : []),
    [myPharmacy, reservedMedicineIds]
  );

  if (!myPharmacy) {
    return (
      <div className="card-surface p-6 max-w-xl mx-auto text-center space-y-3">
        <Pill className="h-8 w-8 text-[#0B5E6B] mx-auto" />
        <h1 className="font-serif text-xl font-bold text-[#0F2942]">
          {t('Pharmacy Staff Sign-In Required', 'ফার্মেসি স্টাফ সাইন-ইন প্রয়োজন')}
        </h1>
        <p className="text-sm text-slate-600">
          {t(
            'Sign in with a verified pharmacy account to manage your medicine inventory, pricing, and patient reservations.',
            'নিজস্ব ওষুধের মজুদ, মূল্য ও রোগীর রিজার্ভেশন পরিচালনা করতে যাচাইকৃত ফার্মেসি অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
          )}
        </p>
        <button type="button" onClick={() => openLoginForRole('pharmacy')} className="btn-primary min-h-[40px]">
          {t('Sign In as Pharmacy', 'ফার্মেসি হিসেবে সাইন-ইন')}
        </button>
      </div>
    );
  }

  const isVerified = myPharmacy.verificationStatus === 'Verified';
  const isFresh = myPharmacy.lastUpdated.toLowerCase().includes('just now');

  const renderExpiryBadge = (med: MedicineItem) => {
    if (med.expiryStatus === 'Expired') {
      return (
        <span className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-800">
          <ShieldAlert className="h-3 w-3 shrink-0" />
          {t('Expired — Blocked', 'মেয়াদোত্তীর্ণ — ব্লকড')}
        </span>
      );
    }
    if (med.expiryStatus === 'Expiring Soon') {
      return (
        <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
          {t('Expiring Soon', 'শীঘ্রই মেয়াদোত্তীর্ণ')}
        </span>
      );
    }
    return (
      <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
        {t('Valid', 'বৈধ')}
      </span>
    );
  };

  const renderStockBadge = (status: MedicineStockStatus) => {
    const cls =
      status === 'In Stock'
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : status === 'Low Stock'
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-red-50 text-red-800 border-red-200';
    return (
      <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
        {lang === 'bn' ? STOCK_STATUS_BN[status] : status}
      </span>
    );
  };

  const handlePriceChange = (med: MedicineItem, rawValue: string) => {
    setPriceDrafts((prev) => ({ ...prev, [med.id]: rawValue }));
    const parsed = Number(rawValue);
    if (Number.isFinite(parsed) && parsed > 0) {
      togglePharmacyMedicineStock(myPharmacy.id, med.id, med.stockStatus, Math.round(parsed));
    }
  };

  const handlePriceBlur = (med: MedicineItem) => {
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[med.id];
      return next;
    });
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="medical-page-header flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942] tracking-tight">
              {lang === 'bn' ? myPharmacy.nameBn : myPharmacy.name}
            </h1>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                {t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-red-700 px-2 py-0.5 text-xs font-semibold text-white">
                <ShieldAlert className="h-3.5 w-3.5" />
                {t('Unverified', 'অযাচাইকৃত')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span className="font-mono text-xs text-slate-700">{myPharmacy.verifiedLicense}</span>
            <span>{myPharmacy.area}, {myPharmacy.district}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#0B5E6B]" />
              {myPharmacy.openingHours}
            </span>
            <span className={isFresh ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
              {t('Updated:', 'আপডেট:')} {myPharmacy.lastUpdated}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('medicines')}
          className="btn-secondary min-h-[40px] shrink-0 self-start md:self-center text-xs sm:text-sm"
        >
          {t('Safety Screening', 'নিরাপত্তা যাচাই')}
          <ArrowRight className="h-4 w-4 text-[#0B5E6B]" />
        </button>
      </header>

      {feedback && (
        <div className="rounded-r-md border border-emerald-200 border-l-4 border-l-emerald-700 bg-emerald-50/80 px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-emerald-950 font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          {feedback}
        </div>
      )}

      <div className="border-b border-slate-200 flex flex-wrap gap-1 sm:gap-2" role="tablist">
        {([
          { id: 'stock' as const, en: 'Medicine Stock & Pricing', bn: 'ওষুধের মজুদ ও মূল্য', Icon: Pill, count: myPharmacy.medicines.length },
          { id: 'reservations' as const, en: 'Patient Reservations & Pharmacist Review', bn: 'রোগীর রিজার্ভেশন ও ফার্মাসিস্ট পর্যালোচনা', Icon: BookmarkCheck, count: reservedMedicines.length },
        ] as const).map(({ id, en, bn, Icon, count }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === id ? 'border-[#0B5E6B] text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Icon className="h-4 w-4" />
            {t(en, bn)}
            <span className="text-xs font-normal text-slate-400 tabular-nums">({count})</span>
          </button>
        ))}
      </div>

      {activeTab === 'stock' && (
        <section className="space-y-4">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search brand, generic name, or batch...', 'ওষুধের ব্র্যান্ড, জেনেরিক বা ব্যাচ খুঁজুন...')}
              className="medical-input pl-9 min-h-[40px]"
            />
          </div>

          <div className="card-surface overflow-hidden">
            {filteredMedicines.length === 0 ? (
              <div className="p-5 text-sm text-slate-600">
                {t('No medicines in this pharmacy match your search.', 'এই ফার্মেসিতে অনুসন্ধানের সাথে মিলে এমন কোনো ওষুধ পাওয়া যায়নি।')}
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredMedicines.map((med) => {
                  const isExpired = med.expiryStatus === 'Expired';
                  const draftValue = priceDrafts[med.id] ?? String(med.priceBdt);
                  return (
                    <div
                      key={med.id}
                      className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${isExpired ? 'bg-red-50/50' : ''}`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-base font-semibold text-[#0F2942]">{med.name}</span>
                          <span className="text-xs text-slate-500">({med.genericName})</span>
                          {renderExpiryBadge(med)}
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {med.packUnit} · {t('Batch:', 'ব্যাচ:')} <span className="font-mono">{med.batchNumber}</span> · {t('Exp:', 'মেয়াদ:')} {med.expiryDate} · {t('Qty:', 'পরিমাণ:')} {med.quantityUnits}
                        </p>
                        {isExpired && (
                          <p className="text-xs font-semibold text-red-700">
                            {t('Dispensing Blocked (Expired) — Remove from shelf immediately.', 'বিক্রয় নিষিদ্ধ (মেয়াদোত্তীর্ণ) — অবিলম্বে শেলফ থেকে সরিয়ে ফেলুন।')}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <span>{t('BDT', 'টাকা')}</span>
                          <input
                            type="number"
                            min={1}
                            step={1}
                            value={draftValue}
                            onChange={(e) => handlePriceChange(med, e.target.value)}
                            onBlur={() => handlePriceBlur(med)}
                            aria-label={t(`${med.name} price in BDT`, `${med.name} মূল্য টাকা`)}
                            className="medical-input w-24 py-1.5 px-2.5 text-sm font-semibold text-[#0F2942] tabular-nums"
                          />
                        </label>
                        {renderStockBadge(med.stockStatus)}
                        <button
                          type="button"
                          onClick={() => {
                            togglePharmacyMedicineStock(myPharmacy.id, med.id);
                            setFeedback(t(`Updated stock status for ${med.name}.`, `${med.name}-এর মজুদ অবস্থা আপডেট হয়েছে।`));
                          }}
                          className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-[#0B5E6B]" />
                          {t('Cycle Stock', 'মজুদ পরিবর্তন')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'reservations' && (
        <section className="space-y-4">
          <div className="clinical-notice-warn flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">
              {t(
                'Pharmacist Review Required: A licensed pharmacist must verify the original prescription, patient allergies, drug interactions, and batch expiry date before dispensing any reserved medicine.',
                'ফার্মাসিস্ট পর্যালোচনা আবশ্যক: রিজার্ভ করা যেকোনো ওষুধ প্রদানের আগে নিবন্ধিত ফার্মাসিস্টকে মূল প্রেসক্রিপশন, রোগীর অ্যালার্জি, ওষুধের মিথস্ক্রিয়া এবং ব্যাচের মেয়াদ যাচাই করতে হবে।'
              )}
            </p>
          </div>

          {reservedMedicines.length === 0 ? (
            <div className="card-surface p-6 text-center space-y-3">
              <BookmarkCheck className="h-7 w-7 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-[#0F2942]">
                {t('No patient reservations for this pharmacy yet', 'এই ফার্মেসিতে এখনো কোনো রোগীর রিজার্ভেশন নেই')}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                {t(
                  'When a patient reserves an in-stock verified medicine from your catalog, it appears here for pharmacist verification.',
                  'কোনো রোগী আপনার ক্যাটালগ থেকে মজুদ থাকা ওষুধ রিজার্ভ করলে ফার্মাসিস্ট যাচাইয়ের জন্য এখানে দেখা যাবে।'
                )}
              </p>
              <button type="button" onClick={() => setActivePage('medicines')} className="btn-secondary min-h-[40px] text-xs sm:text-sm">
                {t('Test Reservation in Medicines', 'ওষুধ পাতায় রিজার্ভেশন পরীক্ষা করুন')}
                <ArrowRight className="h-4 w-4 text-[#0B5E6B]" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {reservedMedicines.map((med) => (
                <div key={med.id} className="card-surface p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#0F2942]">{med.name}</span>
                      <span className="text-xs text-slate-500">({med.genericName})</span>
                      {renderExpiryBadge(med)}
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                          med.prescriptionRequired
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {med.prescriptionRequired ? t('Rx Required', 'প্রেসক্রিপশন আবশ্যক') : t('OTC', 'ওটিসি')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 tabular-nums">
                      {med.packUnit} · {formatBdt(med.priceBdt)} · {t('Batch:', 'ব্যাচ:')} <span className="font-mono">{med.batchNumber}</span> · {t('Exp:', 'মেয়াদ:')} {med.expiryDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onClick={() => setActivePage('medicines')} className="btn-primary min-h-[38px] px-3 py-1.5 text-xs">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t('Verify 9-Point Safety', '৯-দফা নিরাপত্তা যাচাই')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleReserveMedicine(med.id);
                        setFeedback(t(`Cleared reservation for ${med.name}.`, `${med.name}-এর রিজার্ভেশন বাতিল করা হয়েছে।`));
                      }}
                      className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-slate-600" />
                      {t('Clear Reservation', 'রিজার্ভেশন মুছুন')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
