import React, { useMemo, useState } from 'react';
import {
  Ambulance as AmbulanceIcon,
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  ClipboardList,
  Minus,
  Phone,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Hospital,
  HospitalBedPatch,
  PatientRecord,
  PatientReferral,
  PatientReferralStatus,
} from '../types/healthcare';

type HospitalTab = 'beds' | 'referrals';
type BedField = keyof HospitalBedPatch;

const NEXT_STATUS: Record<PatientReferralStatus, PatientReferralStatus | null> = {
  Issued: 'Booked',
  Booked: 'Seen by Specialist',
  'Seen by Specialist': 'Follow-up Completed',
  'Follow-up Completed': null,
};

const STATUS_BN: Record<PatientReferralStatus, string> = {
  Issued: 'ইস্যুকৃত',
  Booked: 'বুক করা হয়েছে',
  'Seen by Specialist': 'বিশেষজ্ঞ দেখেছেন',
  'Follow-up Completed': 'ফলো-আপ সম্পন্ন',
};

const URGENCY_BN: Record<PatientReferral['urgency'], string> = {
  Emergency: 'জরুরি',
  Urgent: 'দ্রুত',
  Routine: 'নিয়মিত',
};

interface IncomingReferralRow {
  patient: Pick<PatientRecord, 'id' | 'fullName' | 'district'>;
  referral: PatientReferral;
}

const matchesHospitalProvider = (toProvider: string, hospital: Hospital): boolean => {
  const target = toProvider.trim().toLowerCase();
  const fullName = hospital.name.trim().toLowerCase();
  if (!target) return false;
  if (target === fullName || target.includes(fullName) || fullName.includes(target)) return true;
  const baseName = fullName.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (baseName.length >= 6 && target.includes(baseName)) return true;
  const shortCode = hospital.name.match(/\(([^)]+)\)/)?.[1]?.trim().toLowerCase();
  return Boolean(shortCode && shortCode.length >= 3 && target.includes(shortCode));
};

export default function HospitalPortalPage() {
  const {
    lang,
    t,
    currentUser,
    hospitals,
    patients,
    ambulances,
    confirmedHospitalIds,
    updateHospitalBeds,
    updateReferralStatus,
    toggleAmbulanceStatus,
    setActivePage,
    openLoginForRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<HospitalTab>('beds');
  const [feedback, setFeedback] = useState<string | null>(null);

  const myHospital = useMemo(
    () =>
      currentUser?.role === 'hospital'
        ? hospitals.find((h) => h.id === currentUser.linkedHospitalId)
        : undefined,
    [hospitals, currentUser]
  );

  const { incomingReferrals, isDistrictFallback } = useMemo(() => {
    if (!myHospital) return { incomingReferrals: [] as IncomingReferralRow[], isDistrictFallback: false };
    const direct: IncomingReferralRow[] = [];
    const fallback: IncomingReferralRow[] = [];
    for (const patient of patients) {
      for (const referral of patient.referrals) {
        const row: IncomingReferralRow = {
          patient: { id: patient.id, fullName: patient.fullName, district: patient.district },
          referral,
        };
        if (matchesHospitalProvider(referral.toProvider, myHospital)) direct.push(row);
        else if (patient.district === myHospital.district) fallback.push(row);
      }
    }
    return direct.length > 0
      ? { incomingReferrals: direct, isDistrictFallback: false }
      : { incomingReferrals: fallback, isDistrictFallback: fallback.length > 0 };
  }, [myHospital, patients]);

  const districtAmbulances = useMemo(
    () => (myHospital ? ambulances.filter((a) => a.district === myHospital.district) : []),
    [ambulances, myHospital]
  );

  if (!myHospital) {
    return (
      <div className="card-surface p-6 max-w-xl mx-auto text-center space-y-3">
        <Building2 className="h-8 w-8 text-[#0B5E6B] mx-auto" />
        <h1 className="font-serif text-xl font-bold text-[#0F2942]">
          {t('Hospital Staff Sign-In Required', 'হাসপাতাল স্টাফ সাইন-ইন প্রয়োজন')}
        </h1>
        <p className="text-sm text-slate-600">
          {t(
            'Sign in with a verified hospital account to manage beds, incoming referrals, and district ambulances.',
            'বেড, আগত রেফারেল ও জেলার অ্যাম্বুলেন্স পরিচালনা করতে যাচাইকৃত হাসপাতাল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
          )}
        </p>
        <button type="button" onClick={() => openLoginForRole('hospital')} className="btn-primary min-h-[40px]">
          {t('Sign In as Hospital', 'হাসপাতাল হিসেবে সাইন-ইন')}
        </button>
      </div>
    );
  }

  const hasIncomingBedRequest = confirmedHospitalIds.includes(myHospital.id);
  const isFresh = myHospital.lastUpdated.toLowerCase().includes('just now');

  const bedMetrics: {
    field: BedField;
    labelEn: string;
    labelBn: string;
    value: number;
    maxTotal?: number;
    accent?: 'critical' | 'subsidized';
  }[] = [
    { field: 'vacantBeds', labelEn: 'Vacant General Beds', labelBn: 'খালি সাধারণ বেড', value: myHospital.vacantBeds },
    { field: 'freeSubsidizedBeds', labelEn: 'Free / Subsidized Beds', labelBn: 'বিনামূল্যে / ভর্তুকি বেড', value: myHospital.freeSubsidizedBeds, accent: 'subsidized' },
    { field: 'icuAvailable', labelEn: 'ICU Available', labelBn: 'উপলব্ধ আইসিইউ', value: myHospital.icuAvailable, maxTotal: myHospital.icuTotal, accent: 'critical' },
    { field: 'ccuAvailable', labelEn: 'CCU Available', labelBn: 'উপলব্ধ সিসিইউ', value: myHospital.ccuAvailable },
    { field: 'nicuAvailable', labelEn: 'NICU Available', labelBn: 'উপলব্ধ এনআইসিইউ', value: myHospital.nicuAvailable },
    { field: 'oxygenBedsAvailable', labelEn: 'Oxygen Beds', labelBn: 'অক্সিজেন বেড', value: myHospital.oxygenBedsAvailable },
    { field: 'ventilatorsAvailable', labelEn: 'Ventilators', labelBn: 'ভেন্টিলেটর', value: myHospital.ventilatorsAvailable },
  ];

  const handleAdjustBed = (field: BedField, currentVal: number, delta: number, label: string, maxTotal?: number) => {
    const rawNext = Math.max(0, currentVal + delta);
    const nextValue = maxTotal !== undefined ? Math.min(maxTotal, rawNext) : rawNext;
    updateHospitalBeds(myHospital.id, { [field]: nextValue });
    setFeedback(
      t(
        `${label} updated to ${nextValue}. Synced with Emergency Board and Guidance Engine.`,
        `${label} এখন ${nextValue}। ইমার্জেন্সি বোর্ড ও গাইডেন্স ইঞ্জিনে আপডেট হয়েছে।`
      )
    );
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="medical-page-header flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942] tracking-tight">
              {lang === 'bn' ? myHospital.nameBn : myHospital.name}
            </h1>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">
              {myHospital.type}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span>{myHospital.area}, {myHospital.district}</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Phone className="h-3.5 w-3.5 text-[#0B5E6B]" />
              {myHospital.phone}
            </span>
            <span className={isFresh ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
              {t('Updated:', 'আপডেট:')} {myHospital.lastUpdated}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('emergency')}
          className="btn-secondary min-h-[40px] shrink-0 self-start md:self-center text-xs sm:text-sm"
        >
          {t('View Emergency Board', 'ইমার্জেন্সি বোর্ড দেখুন')}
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
          { id: 'beds' as const, en: 'Beds & ICU Capacity', bn: 'বেড ও আইসিইউ ধারণক্ষমতা', Icon: BedDouble },
          { id: 'referrals' as const, en: 'Incoming Referrals & Ambulances', bn: 'আগত রেফারেল ও অ্যাম্বুলেন্স', Icon: ClipboardList },
        ] as const).map(({ id, en, bn, Icon }) => (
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
          </button>
        ))}
      </div>

      {activeTab === 'beds' && (
        <section className="space-y-4">
          {hasIncomingBedRequest && (
            <div className="clinical-notice flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-[#0B5E6B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0F2942]">
                  {t('Active Incoming Emergency Bed Confirmation Request', 'জরুরি বেড নিশ্চিতকরণের সক্রিয় অনুরোধ এসেছে')}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {t(
                    'An emergency patient or responder requested bed confirmation for this facility. Verify vacant general and ICU counts below.',
                    'একজন জরুরি রোগী বা সহায়তাকারী এই হাসপাতালের বেড নিশ্চিতকরণের অনুরোধ করেছেন। নিচে খালি সাধারণ ও আইসিইউ বেড যাচাই করুন।'
                  )}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bedMetrics.map((metric) => {
              const label = t(metric.labelEn, metric.labelBn);
              const cardBorder =
                metric.accent === 'critical'
                  ? 'border-red-200 bg-red-50/30'
                  : metric.accent === 'subsidized'
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : 'border-slate-200 bg-white';
              const atMax = metric.maxTotal !== undefined && metric.value >= metric.maxTotal;
              return (
                <div key={metric.field} className={`rounded-lg border p-4 shadow-card flex items-center justify-between gap-3 ${cardBorder}`}>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F2942]">{label}</p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {metric.maxTotal !== undefined
                        ? t(`Capacity: ${metric.value} / ${metric.maxTotal} beds`, `ধারণক্ষমতা: ${metric.value} / ${metric.maxTotal} বেড`)
                        : t('Live availability count', 'তাৎক্ষণিক উপলব্ধ সংখ্যা')}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAdjustBed(metric.field, metric.value, -1, label, metric.maxTotal)}
                      disabled={metric.value <= 0}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={t(`Decrease ${metric.labelEn}`, `${metric.labelBn} কমান`)}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[3.25rem] text-center text-lg font-bold text-[#0F2942] tabular-nums">
                      {metric.value}
                      {metric.maxTotal !== undefined && <span className="text-xs font-normal text-slate-500">/{metric.maxTotal}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdjustBed(metric.field, metric.value, 1, label, metric.maxTotal)}
                      disabled={atMax}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={t(`Increase ${metric.labelEn}`, `${metric.labelBn} বাড়ান`)}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'referrals' && (
        <section className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-[#0F2942]">
                {t('Incoming Referrals', 'আগত রেফারেল')}
                <span className="ml-2 text-xs font-sans font-normal text-slate-500 tabular-nums">({incomingReferrals.length})</span>
              </h2>
              {isDistrictFallback && (
                <span className="text-xs text-slate-500">
                  {t(`Showing ${myHospital.district} district queue (fallback)`, `${myHospital.district} জেলার রেফারেল তালিকা (ফলব্যাক)`)}
                </span>
              )}
            </div>

            {incomingReferrals.length === 0 ? (
              <div className="card-surface p-5 text-sm text-slate-600">
                {t('No incoming referrals are currently queued for this hospital.', 'এই হাসপাতালের জন্য বর্তমানে কোনো আগত রেফারেল নেই।')}
              </div>
            ) : (
              <div className="space-y-2.5">
                {incomingReferrals.map(({ patient, referral }) => {
                  const nextStatus = NEXT_STATUS[referral.status];
                  const urgencyCls =
                    referral.urgency === 'Emergency'
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : referral.urgency === 'Urgent'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-50 text-slate-700 border-slate-200';
                  const statusCls =
                    referral.status === 'Follow-up Completed'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-[#EBF5F6] text-[#0B5E6B] border-[#0B5E6B]/25';
                  return (
                    <div key={referral.id} className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#0F2942]">{patient.fullName}</span>
                          <span className="font-mono text-xs text-slate-500">{patient.id}</span>
                          <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${urgencyCls}`}>
                            {lang === 'bn' ? URGENCY_BN[referral.urgency] : referral.urgency}
                          </span>
                          <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusCls}`}>
                            {lang === 'bn' ? STATUS_BN[referral.status] : referral.status}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700">
                          {referral.department} · <span className="text-slate-500">{t('From:', 'প্রেরক:')} {referral.fromProvider}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {t('Private clinical notes remain restricted until patient grants doctor consent.', 'রোগীর সম্মতি ছাড়া ব্যক্তিগত ক্লিনিক্যাল নোট এখানে প্রদর্শিত হয় না।')}
                        </p>
                      </div>
                      {nextStatus ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateReferralStatus(patient.id, referral.id, nextStatus);
                            setFeedback(
                              t(
                                `Referral for ${patient.fullName} advanced to "${nextStatus}".`,
                                `${patient.fullName}-এর রেফারেল "${STATUS_BN[nextStatus]}" পর্যায়ে আপডেট হয়েছে।`
                              )
                            );
                          }}
                          className="btn-primary min-h-[40px] px-3.5 py-2 text-xs shrink-0 self-start sm:self-center"
                        >
                          {t(`Mark: ${nextStatus}`, `আপডেট: ${STATUS_BN[nextStatus]}`)}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                          <CheckCircle2 className="h-4 w-4" />
                          {t('Completed', 'সম্পন্ন')}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#0F2942] inline-flex items-center gap-2">
              <AmbulanceIcon className="h-5 w-5 text-[#0B5E6B]" />
              {t(`${myHospital.district} District Ambulances`, `${myHospital.district} জেলার অ্যাম্বুলেন্স`)}
              <span className="text-xs font-sans font-normal text-slate-500 tabular-nums">({districtAmbulances.length})</span>
            </h2>

            {districtAmbulances.length === 0 ? (
              <div className="card-surface p-5 text-sm text-slate-600">
                {t('No ambulances are currently registered in this district.', 'এই জেলায় বর্তমানে কোনো অ্যাম্বুলেন্স নিবন্ধিত নেই।')}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {districtAmbulances.map((amb) => {
                  const isAvailable = amb.status === 'Available';
                  return (
                    <div key={amb.id} className="card-surface p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-sm text-[#0F2942]">
                            {lang === 'bn' ? amb.providerNameBn : amb.providerName}
                          </p>
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {amb.type}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                              isAvailable ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {isAvailable ? t('Available', 'উপলব্ধ') : t('On Dispatch', 'ডিসপ্যাচে আছে')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {t(`ETA ${amb.etaMinutes} min`, `আনুমানিক ${amb.etaMinutes} মিনিট`)} · {amb.area} · {amb.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus = isAvailable ? 'On Dispatch' : 'Available';
                          toggleAmbulanceStatus(amb.id, nextStatus);
                          setFeedback(
                            t(
                              `${amb.providerName} set to ${nextStatus}.`,
                              `${amb.providerNameBn} → ${nextStatus === 'Available' ? 'উপলব্ধ' : 'ডিসপ্যাচে আছে'}।`
                            )
                          );
                        }}
                        className={`rounded-md min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white shrink-0 transition-colors ${
                          isAvailable ? 'bg-amber-700 hover:bg-amber-800' : 'bg-emerald-700 hover:bg-emerald-800'
                        }`}
                      >
                        {isAvailable ? t('Set On Dispatch', 'ডিসপ্যাচ দিন') : t('Set Available', 'উপলব্ধ করুন')}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
