import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Ban,
  BookmarkCheck,
  CalendarClock,
  Phone,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MedicineExpiryStatus,
  MedicineItem,
  MedicineStockStatus,
  Pharmacy,
} from '../../types/healthcare';

interface NearestPharmacyCardProps {
  pharmacy: Pharmacy;
  medicines: MedicineItem[];
  reservedMedicineIds: string[];
  onScreenSafety: (pharmacy: Pharmacy, medicine: MedicineItem) => void;
  onToggleReserve: (pharmacy: Pharmacy, medicine: MedicineItem) => void;
}

const formatBdt = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

const STOCK_STYLES: Record<MedicineStockStatus, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
};

const EXPIRY_STYLES: Record<MedicineExpiryStatus, string> = {
  Valid: 'bg-slate-50 text-slate-700 border-slate-200',
  'Expiring Soon': 'bg-amber-50 text-amber-800 border-amber-300',
  Expired: 'bg-red-50 text-red-800 border-red-300',
};

const NearestPharmacyCard: React.FC<NearestPharmacyCardProps> = ({
  pharmacy,
  medicines,
  reservedMedicineIds,
  onScreenSafety,
  onToggleReserve,
}) => {
  const { lang, t } = useApp();
  const isUnverified = pharmacy.verificationStatus === 'Unverified';
  const isFreshUpdate = pharmacy.lastUpdated.toLowerCase().includes('just now');

  return (
    <article
      className={`card-surface overflow-hidden ${
        isUnverified
          ? 'border-red-300 border-l-4 border-l-red-700'
          : isFreshUpdate
            ? 'border-[#0B5E6B] ring-1 ring-[#0B5E6B]/15'
            : ''
      }`}
    >
      {/* Compact Pharmacy Header */}
      <div
        className={`border-b px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
          isUnverified ? 'bg-red-50/70 border-red-200' : 'bg-slate-50/70 border-slate-200'
        }`}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F2942]">
              {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
            </h2>
            {isUnverified ? (
              <span className="inline-flex items-center gap-1 rounded bg-red-700 text-white px-2 py-0.5 text-[11px] font-semibold">
                <ShieldOff className="h-3 w-3" />
                {t('Unverified Seller', 'অযাচাইকৃত বিক্রেতা')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <BadgeCheck className="h-3 w-3 text-emerald-700" />
                {t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')} ·{' '}
                <span className="font-mono font-normal">{pharmacy.verifiedLicense}</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums">
            <span>
              {pharmacy.area} ({pharmacy.distanceKm} km)
            </span>
            <span>·</span>
            <span className={pharmacy.is24Hours ? 'font-semibold text-[#0B5E6B]' : ''}>
              {pharmacy.is24Hours ? t('Open 24/7', '২৪/৭ খোলা') : pharmacy.openingHours}
            </span>
            <span>·</span>
            <a
              href={`tel:${pharmacy.phone}`}
              className="inline-flex items-center gap-1 font-semibold text-[#0B5E6B] hover:underline"
            >
              <Phone className="h-3 w-3" />
              {pharmacy.phone}
            </a>
          </p>
        </div>

        <span
          className={`text-xs shrink-0 ${
            isFreshUpdate ? 'font-semibold text-emerald-800' : 'text-slate-500'
          }`}
        >
          {t('Updated:', 'আপডেট:')} {pharmacy.lastUpdated}
        </span>
      </div>

      {isUnverified && (
        <div className="bg-red-50/90 border-b border-red-200 px-4 py-2 flex items-center gap-2 text-xs text-red-900">
          <ShieldAlert className="h-4 w-4 text-red-700 shrink-0" />
          <span>
            <strong>{t('Check #9 Warning:', 'যাচাই #৯ সতর্কতা:')}</strong>{' '}
            {lang === 'bn'
              ? pharmacy.verificationNoteBn ??
                'বৈধ ডিজিডিএ লাইসেন্স নথিভুক্ত নেই। রোগীর নিরাপত্তায় রিজার্ভেশন বন্ধ।'
              : pharmacy.verificationNoteEn ??
                'No valid DGDA retail license on file. Reservation is blocked for patient safety.'}
          </span>
        </div>
      )}

      {/* Medicine Rows (Max 2 Badges per Item: Stock + Expiry) */}
      <div className="divide-y divide-slate-200/80">
        {medicines.map((med) => {
          const isReserved = reservedMedicineIds.includes(med.id);
          const isOut = med.stockStatus === 'Out of Stock';
          const isExpired = med.expiryStatus === 'Expired';
          const isExpiringSoon = med.expiryStatus === 'Expiring Soon';
          const reserveBlocked = isOut || isExpired || isUnverified;

          const blockedLabel = isExpired
            ? t('Expired — Blocked', 'মেয়াদোত্তীর্ণ — ব্লকড')
            : isUnverified
              ? t('Unverified — Blocked', 'অযাচাইকৃত — ব্লকড')
              : isOut
                ? t('Out of Stock', 'স্টক শেষ')
                : '';

          return (
            <div
              key={med.id}
              className={`px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                isExpired ? 'bg-red-50/50 border-l-2 border-l-red-700' : 'hover:bg-slate-50/50'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-[#0F2942]">
                    {med.name}{' '}
                    <span className="text-xs font-normal text-slate-500">({med.strength})</span>
                  </h3>

                  {/* Badge 1: Stock */}
                  <span
                    className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${STOCK_STYLES[med.stockStatus]}`}
                  >
                    {med.stockStatus}
                    {!isOut && ` · ${med.quantityUnits}`}
                  </span>

                  {/* Badge 2: Expiry */}
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${EXPIRY_STYLES[med.expiryStatus]}`}
                  >
                    {isExpired ? (
                      <Ban className="h-3 w-3 text-red-700" />
                    ) : isExpiringSoon ? (
                      <AlertTriangle className="h-3 w-3 text-amber-700" />
                    ) : (
                      <CalendarClock className="h-3 w-3 text-slate-500" />
                    )}
                    {isExpired
                      ? t(`Expired (${med.expiryDate})`, `মেয়াদোত্তীর্ণ (${med.expiryDate})`)
                      : isExpiringSoon
                        ? t(`Expiring ${med.expiryDate}`, `শীঘ্রই শেষ ${med.expiryDate}`)
                        : `Exp ${med.expiryDate}`}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  {med.genericName} · {med.packUnit} ·{' '}
                  <span className="font-medium text-slate-700">
                    {med.prescriptionRequired ? t('Rx Required', 'প্রেসক্রিপশন আবশ্যক') : t('OTC', 'ওটিসি')}
                  </span>{' '}
                  · <span className="font-mono text-[11px] text-slate-500">{med.batchNumber}</span>
                </p>

                {med.genericAlternativeName && (
                  <p className="text-xs text-slate-600">
                    {t('Generic option:', 'জেনেরিক বিকল্প:')}{' '}
                    <span className="font-semibold text-[#0F2942] tabular-nums">
                      {med.genericAlternativeName} ({formatBdt(med.genericAlternativePriceBdt ?? med.priceBdt)})
                    </span>{' '}
                    <span className="text-slate-500">
                      — {t('informational only; confirm with pharmacist/physician before switching.', 'শুধু তথ্যসূত্র; পরিবর্তনের আগে ফার্মাসিস্ট বা চিকিৎসকের পরামর্শ নিন।')}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 shrink-0">
                <span className="text-base sm:text-lg font-bold text-[#0F2942] tabular-nums mr-1">
                  {formatBdt(med.priceBdt)}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onScreenSafety(pharmacy, med)}
                    className={`inline-flex items-center gap-1.5 rounded-md min-h-[38px] px-3 py-1.5 text-xs font-semibold border transition-colors ${
                      isExpired || isUnverified
                        ? 'bg-red-50 text-red-800 border-red-300 hover:bg-red-100'
                        : 'bg-white text-[#0B5E6B] border-[#0B5E6B]/40 hover:bg-[#EBF5F6]'
                    }`}
                  >
                    {isExpired || isUnverified ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-red-700" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0B5E6B]" />
                    )}
                    {t('Check Safety', 'নিরাপত্তা যাচাই')}
                  </button>

                  <button
                    type="button"
                    disabled={reserveBlocked && !isReserved}
                    onClick={() => onToggleReserve(pharmacy, med)}
                    title={reserveBlocked ? blockedLabel : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-md min-h-[38px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isReserved
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                        : reserveBlocked
                          ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                          : 'bg-[#0B5E6B] text-white hover:bg-[#084C57]'
                    }`}
                  >
                    {reserveBlocked && !isReserved ? (
                      <Ban className="h-3.5 w-3.5 text-red-700" />
                    ) : (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    )}
                    {isReserved
                      ? t('Reserved ✓', 'রিজার্ভ ✓')
                      : reserveBlocked
                        ? blockedLabel
                        : t('Reserve', 'রিজার্ভ')}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};

export default NearestPharmacyCard;
