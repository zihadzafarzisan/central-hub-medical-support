import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Ban,
  BookmarkCheck,
  CalendarClock,
  Clock,
  Info,
  MapPin,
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

const STOCK_BADGE_STYLES: Record<MedicineStockStatus, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
};

const EXPIRY_BADGE_STYLES: Record<MedicineExpiryStatus, string> = {
  Valid: 'bg-teal-50 text-teal-800 border-teal-200',
  'Expiring Soon': 'bg-amber-100 text-amber-900 border-amber-300',
  Expired: 'bg-red-100 text-red-900 border-red-300',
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
      className={`card-surface overflow-hidden transition ${
        isUnverified
          ? 'border-red-300 ring-1 ring-red-200'
          : isFreshUpdate
            ? 'ring-2 ring-teal-500/60 border-teal-400'
            : ''
      }`}
    >
      {/* Pharmacy Header */}
      <div
        className={`border-b px-5 py-4 flex flex-col md:flex-row md:items-start justify-between gap-3 ${
          isUnverified
            ? 'bg-red-50/90 border-red-200'
            : 'bg-slate-50/90 border-slate-200/80'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {lang === 'bn' ? pharmacy.nameBn : pharmacy.name}
            </h2>

            {pharmacy.is24Hours && (
              <span className="inline-flex items-center rounded-full bg-teal-100 text-teal-800 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold">
                24/7
              </span>
            )}

            {isUnverified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 text-white px-2.5 py-0.5 text-[11px] font-bold shadow-sm">
                <ShieldOff className="h-3.5 w-3.5" />
                {t('Unverified Seller — Risk Warning', 'অযাচাইকৃত বিক্রেতা — ঝুঁকি সতর্কতা')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                {t('DGDA Verified', 'ডিজিডিএ যাচাইকৃত')} •{' '}
                <span className="font-mono font-semibold">{pharmacy.verifiedLicense}</span>
                {pharmacy.verifiedDate && (
                  <span className="text-[10px] font-medium text-emerald-700/90">
                    ({pharmacy.verifiedDate})
                  </span>
                )}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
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

          {isUnverified && (
            <div className="mt-2 flex items-start gap-2 rounded-xl bg-red-100/90 border border-red-300 px-3 py-2 text-xs text-red-900">
              <ShieldAlert className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
              <p>
                <strong>{t('Check #9 Pharmacy Warning:', 'যাচাই #৯ ফার্মেসি সতর্কতা:')}</strong>{' '}
                {lang === 'bn'
                  ? pharmacy.verificationNoteBn ??
                    'এই বিক্রেতার বৈধ ডিজিডিএ লাইসেন্স নথিভুক্ত নেই। রিজার্ভেশন বন্ধ রাখা হয়েছে।'
                  : pharmacy.verificationNoteEn ??
                    'No valid DGDA retail drug license on file. Reservation is blocked to protect patient safety.'}
              </p>
            </div>
          )}
        </div>

        <span
          className={`self-start md:self-center inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border shrink-0 ${
            isUnverified
              ? 'bg-red-100 text-red-800 border-red-300'
              : isFreshUpdate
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
          const isExpired = med.expiryStatus === 'Expired';
          const isExpiringSoon = med.expiryStatus === 'Expiring Soon';
          const reserveBlocked = isOut || isExpired || isUnverified;

          let blockedLabel = '';
          if (isExpired) {
            blockedLabel = t('Blocked: Expired Batch', 'ব্লকড: মেয়াদোত্তীর্ণ');
          } else if (isUnverified) {
            blockedLabel = t('Blocked: Unverified Seller', 'ব্লকড: অযাচাইকৃত বিক্রেতা');
          } else if (isOut) {
            blockedLabel = t('Unavailable: Out of Stock', 'স্টক শেষ');
          }

          return (
            <div
              key={med.id}
              className={`p-4 sm:px-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition ${
                isExpired
                  ? 'bg-red-50/70 hover:bg-red-50'
                  : 'hover:bg-slate-50/70'
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {med.name}{' '}
                    <span className="text-xs font-semibold text-slate-500">
                      ({med.strength})
                    </span>
                  </h3>

                  {/* Stock Badge */}
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      STOCK_BADGE_STYLES[med.stockStatus]
                    }`}
                  >
                    {med.stockStatus}
                    {!isOut && ` • ${med.quantityUnits} ${t('packs', 'প্যাক')}`}
                  </span>

                  {/* Rx / OTC Badge */}
                  {med.prescriptionRequired ? (
                    <span className="rounded-md bg-slate-100 border border-slate-300 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {t('Rx Required', 'প্রেসক্রিপশন আবশ্যক')}
                    </span>
                  ) : (
                    <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-800">
                      {t('OTC Reference', 'ওটিসি')}
                    </span>
                  )}

                  {/* Batch & Expiry Date Badge */}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      EXPIRY_BADGE_STYLES[med.expiryStatus]
                    }`}
                  >
                    {isExpired ? (
                      <Ban className="h-3 w-3 text-red-700" />
                    ) : isExpiringSoon ? (
                      <AlertTriangle className="h-3 w-3 text-amber-700" />
                    ) : (
                      <CalendarClock className="h-3 w-3 text-teal-700" />
                    )}
                    {isExpired
                      ? t(
                          `EXPIRED — Distribution Blocked (${med.expiryDate})`,
                          `মেয়াদোত্তীর্ণ — বিতরণ নিষিদ্ধ (${med.expiryDate})`
                        )
                      : isExpiringSoon
                        ? t(
                            `Expiring Soon (${med.expiryDate})`,
                            `শীঘ্রই মেয়াদ শেষ (${med.expiryDate})`
                          )
                        : t(`Valid • Exp ${med.expiryDate}`, `বৈধ • মেয়াদ ${med.expiryDate}`)}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    {t('Generic:', 'জেনেরিক:')}
                  </span>{' '}
                  {med.genericName} • {med.packUnit} •{' '}
                  <span className="text-teal-700 font-medium">{med.category}</span> •{' '}
                  <span className="font-mono text-[11px] text-slate-500">
                    {t('Batch:', 'ব্যাচ:')} {med.batchNumber}
                  </span>
                </p>

                {med.genericAlternativeName && (
                  <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                    <span>
                      {t('Generic alternative (informational only):', 'জেনেরিক বিকল্প (শুধু তথ্যসূত্র):')}{' '}
                      <strong className="text-slate-700">
                        {med.genericAlternativeName} (
                        {formatBdt(med.genericAlternativePriceBdt ?? med.priceBdt)})
                      </strong>{' '}
                      —{' '}
                      <em>
                        {t(
                          'No auto-substitution; consult licensed pharmacist/physician.',
                          'স্বয়ংক্রিয় পরিবর্তন নয়; নিবন্ধিত ফার্মাসিস্ট/চিকিৎসকের পরামর্শ নিন।'
                        )}
                      </em>
                    </span>
                  </p>
                )}
              </div>

              {/* Price & Actions */}
              <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 shrink-0">
                <div className="text-left xl:text-right mr-1">
                  <p className="text-[11px] font-medium text-slate-500">
                    {t('Unit Price', 'একক মূল্য')}
                  </p>
                  <p className="text-xl font-extrabold text-teal-800">
                    {formatBdt(med.priceBdt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onScreenSafety(pharmacy, med)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold border transition ${
                      isExpired || isUnverified
                        ? 'bg-red-50 text-red-800 border-red-300 hover:bg-red-100'
                        : 'bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100'
                    }`}
                  >
                    {isExpired || isUnverified ? (
                      <ShieldAlert className="h-4 w-4 text-red-600" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-teal-700" />
                    )}
                    {t('Screen Safety (9 Checks)', 'নিরাপত্তা যাচাই (৯ দফা)')}
                  </button>

                  <button
                    type="button"
                    disabled={reserveBlocked && !isReserved}
                    onClick={() => onToggleReserve(pharmacy, med)}
                    title={reserveBlocked ? blockedLabel : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                      isReserved
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200'
                        : reserveBlocked
                          ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                          : 'bg-teal-700 text-white hover:bg-teal-800 shadow-sm'
                    }`}
                  >
                    {reserveBlocked && !isReserved ? (
                      <Ban className="h-4 w-4 text-red-500" />
                    ) : (
                      <BookmarkCheck className="h-4 w-4" />
                    )}
                    {isReserved
                      ? t('Reserved ✓', 'রিজার্ভ হয়েছে ✓')
                      : reserveBlocked
                        ? blockedLabel
                        : t('Reserve for Pharmacist Review', 'ফার্মাসিস্ট যাচাইয়ের জন্য রিজার্ভ')}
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
