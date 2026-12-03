import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FlaskConical,
  GitBranch,
  Lock,
  Pill,
  Plus,
  Send,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ConsentScope,
  PatientRecord,
  PatientReferralStatus,
  PatientReferralUrgency,
} from '../../types/healthcare';

const REFERRAL_STAGES: PatientReferralStatus[] = [
  'Issued',
  'Booked',
  'Seen by Specialist',
  'Follow-up Completed',
];

const STAGE_LABEL_BN: Record<PatientReferralStatus, string> = {
  Issued: 'ইস্যুকৃত',
  Booked: 'বুক করা হয়েছে',
  'Seen by Specialist': 'বিশেষজ্ঞ দেখেছেন',
  'Follow-up Completed': 'ফলো-আপ সম্পন্ন',
};

const URGENCY_STYLES: Record<PatientReferralUrgency, string> = {
  Emergency: 'bg-red-100 border-red-300 text-red-800',
  Urgent: 'bg-amber-100 border-amber-300 text-amber-900',
  Routine: 'bg-teal-50 border-teal-200 text-teal-800',
};

type TimelineFilter = 'all' | 'visit' | 'test' | 'referral' | 'medication';

interface TimelineEvent {
  id: string;
  kind: Exclude<TimelineFilter, 'all'>;
  dateLabel: string;
  titleEn: string;
  titleBn: string;
  provider: string;
  detailEn: string;
  detailBn: string;
  badgeText?: string;
}

interface ReferralContinuityPanelProps {
  patient: PatientRecord;
  canManageReferrals: boolean;
  defaultFromProvider?: string;
  consentScope?: ConsentScope;
}

export const ReferralContinuityPanel: React.FC<ReferralContinuityPanelProps> = ({
  patient,
  canManageReferrals,
  defaultFromProvider = 'Authorized ShasthoSetu Clinic',
  consentScope = 'full_clinical',
}) => {
  const { t, hospitals, addPatientReferral, updateReferralStatus } = useApp();
  const isDiagnosticsOnly = consentScope === 'diagnostics_and_referrals';

  const [showNewForm, setShowNewForm] = useState(false);
  const [toProvider, setToProvider] = useState(
    hospitals[0]?.name ?? 'Dhaka Medical College Hospital (DMCH)'
  );
  const [department, setDepartment] = useState('Internal Medicine / Specialist OPD');
  const [urgency, setUrgency] = useState<PatientReferralUrgency>('Routine');
  const [reason, setReason] = useState('');
  const [linkedTestIds, setLinkedTestIds] = useState<string[]>(() =>
    patient.diagnosticHistory
      .filter((d) => d.daysAgo <= d.validityWindowDays)
      .map((d) => d.id)
  );
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');

  const toggleLinkedTest = (testId: string) => {
    setLinkedTestIds((prev) =>
      prev.includes(testId) ? prev.filter((id) => id !== testId) : [...prev, testId]
    );
  };

  const handleAdvanceStatus = (referralId: string, current: PatientReferralStatus) => {
    const idx = REFERRAL_STAGES.indexOf(current);
    if (idx < 0 || idx >= REFERRAL_STAGES.length - 1) return;
    updateReferralStatus(patient.id, referralId, REFERRAL_STAGES[idx + 1]);
  };

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason || !toProvider.trim() || !department.trim()) return;

    addPatientReferral(patient.id, {
      fromProvider: defaultFromProvider,
      toProvider: toProvider.trim(),
      department: department.trim(),
      reasonEn: trimmedReason,
      reasonBn: trimmedReason,
      urgency,
      linkedTestIds,
    });

    setReason('');
    setShowNewForm(false);
  };

  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    const items: TimelineEvent[] = [];

    patient.referrals.forEach((ref) => {
      items.push({
        id: `tl-ref-${ref.id}`,
        kind: 'referral',
        dateLabel: ref.createdAt,
        titleEn: `Referral to ${ref.toProvider} (${ref.department})`,
        titleBn: `${ref.toProvider} (${ref.department})-এ রেফারেল`,
        provider: `${ref.fromProvider} → ${ref.toProvider}`,
        detailEn: ref.reasonEn,
        detailBn: ref.reasonBn,
        badgeText: ref.status,
      });
    });

    if (!isDiagnosticsOnly) {
      patient.clinicalEncounters.forEach((enc) => {
        items.push({
          id: `tl-enc-${enc.id}`,
          kind: 'visit',
          dateLabel: enc.date,
          titleEn: `${enc.department} — ${enc.doctorName} (${enc.bmdcNumber})`,
          titleBn: `${enc.department} — ${enc.doctorName} (${enc.bmdcNumber})`,
          provider: enc.providerName,
          detailEn: enc.summaryEn,
          detailBn: enc.summaryBn,
          badgeText: enc.followUpDate,
        });
      });
    }

    patient.diagnosticHistory.forEach((diag) => {
      const valid = diag.daysAgo <= diag.validityWindowDays;
      items.push({
        id: `tl-diag-${diag.id}`,
        kind: 'test',
        dateLabel: diag.performedDate,
        titleEn: `${diag.testName} (${diag.testCode})`,
        titleBn: `${diag.testNameBn} (${diag.testCode})`,
        provider: diag.performedAt,
        detailEn: diag.resultSummaryEn,
        detailBn: diag.resultSummaryBn,
        badgeText: valid ? 'Valid Report' : 'Expired',
      });
    });

    if (!isDiagnosticsOnly) {
      patient.activeMedications.forEach((med, index) => {
        items.push({
          id: `tl-med-${index}-${med.name}`,
          kind: 'medication',
          dateLabel: med.startDate,
          titleEn: `${med.name}`,
          titleBn: `${med.name}`,
          provider: med.prescribedBy,
          detailEn: `${med.dosage}`,
          detailBn: `${med.dosage}`,
          badgeText: med.status,
        });
      });
    }

    return items;
  }, [patient, isDiagnosticsOnly]);

  const effectiveTimelineFilter: TimelineFilter =
    isDiagnosticsOnly && (timelineFilter === 'visit' || timelineFilter === 'medication')
      ? 'all'
      : timelineFilter;

  const filteredTimeline = useMemo(
    () =>
      effectiveTimelineFilter === 'all'
        ? timelineEvents
        : timelineEvents.filter((item) => item.kind === effectiveTimelineFilter),
    [timelineEvents, effectiveTimelineFilter]
  );

  const kindMeta = {
    visit: {
      icon: Stethoscope,
      badgeCls: 'bg-teal-50 border-teal-200 text-teal-800',
      dotCls: 'bg-teal-600',
      labelEn: 'Clinical Visit',
      labelBn: 'চিকিৎসক ভিজিট',
    },
    test: {
      icon: FlaskConical,
      badgeCls: 'bg-amber-50 border-amber-200 text-amber-900',
      dotCls: 'bg-amber-500',
      labelEn: 'Diagnostic Test',
      labelBn: 'ডায়াগনস্টিক টেস্ট',
    },
    referral: {
      icon: GitBranch,
      badgeCls: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      dotCls: 'bg-indigo-600',
      labelEn: 'Referral',
      labelBn: 'রেফারেল',
    },
    medication: {
      icon: Pill,
      badgeCls: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      dotCls: 'bg-emerald-600',
      labelEn: 'Medication',
      labelBn: 'চলমান ওষুধ',
    },
  };

  return (
    <div className="space-y-5">
      {/* SECTION 1: TRACKED REFERRAL PIPELINE */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                {t(
                  'Tracked Referral Pipeline Across Participating Providers',
                  'সংযুক্ত প্রতিষ্ঠানসমূহের মধ্যে ট্র্যাককৃত রেফারেল পাইপলাইন'
                )}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {t(
                  'Referrals travel directly on the patient’s Shastho ID with linked valid test reports — preventing lost slips and repeated workups.',
                  'বৈধ টেস্ট রিপোর্টসহ রেফারেল সরাসরি স্বাস্থ্য আইডির সাথে যুক্ত থাকে — কাগজ হারানো ও পুনরায় পরীক্ষা রোধ করে।'
                )}
              </p>
            </div>
          </div>

          {canManageReferrals && (
            <button
              type="button"
              onClick={() => setShowNewForm((prev) => !prev)}
              className="btn-primary py-2 text-xs shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              {showNewForm
                ? t('Close Form', 'ফর্ম বন্ধ করুন')
                : t('Issue New Tracked Referral', 'নতুন ট্র্যাককৃত রেফারেল দিন')}
            </button>
          )}
        </div>

        {/* Inline New Referral Form (Authorized Doctor Only) */}
        {canManageReferrals && showNewForm && (
          <form
            onSubmit={handleCreateReferral}
            className="rounded-2xl bg-teal-50/60 border border-teal-200 p-4 space-y-3"
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
              {t(
                'Create Tracked Cross-Provider Referral',
                'আন্তঃপ্রতিষ্ঠান ট্র্যাককৃত রেফারেল তৈরি করুন'
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('Destination Provider *', 'গন্তব্য হাসপাতাল / প্রতিষ্ঠান *')}
                </label>
                <select
                  value={toProvider}
                  onChange={(e) => setToProvider(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name} ({h.district})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('Specialist Department *', 'বিশেষজ্ঞ বিভাগ *')}
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Cardiology OPD"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('Referral Urgency', 'জরুরিতার স্তর')}
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as PatientReferralUrgency)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="Routine">{t('Routine', 'রুটিন')}</option>
                  <option value="Urgent">{t('Urgent', 'আর্জেন্ট')}</option>
                  <option value="Emergency">{t('Emergency', 'জরুরি')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t('Clinical Referral Summary / Reason *', 'রেফারেলের কারণ ও নির্দেশনা *')}
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t(
                  'e.g., Specialist cardiology review with attached recent ECG & Lipid Profile (avoid repeat testing).',
                  'যেমন: সংযুক্ত সাম্প্রতিক ইসিজি ও লিপিড প্রোফাইলসহ কার্ডিওলজি বিশেষজ্ঞ পরামর্শের জন্য।'
                )}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            {patient.diagnosticHistory.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-700">
                  {t(
                    'Attach Existing Prior Diagnostic Reports (Prevents Duplicate Lab Orders):',
                    'পূর্বের ডায়াগনস্টিক রিপোর্ট যুক্ত করুন (পুনরায় টেস্ট এড়াতে):'
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {patient.diagnosticHistory.map((d) => {
                    const checked = linkedTestIds.includes(d.id);
                    return (
                      <label
                        key={d.id}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition ${
                          checked
                            ? 'bg-teal-700 border-teal-800 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-teal-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLinkedTest(d.id)}
                          className="sr-only"
                        />
                        <FlaskConical className="w-3 h-3" />
                        <span>
                          {d.testCode} ({d.performedDate})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!reason.trim()}
                className="btn-primary py-2 text-xs"
              >
                <Send className="w-3.5 h-3.5" />
                {t('Issue Tracked Referral', 'ট্র্যাককৃত রেফারেল সংরক্ষণ করুন')}
              </button>
            </div>
          </form>
        )}

        {/* Active Referrals List with 4-Stage Stepper */}
        {patient.referrals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            {t(
              'No cross-provider referrals recorded yet for this Shastho ID.',
              'এই স্বাস্থ্য আইডিতে এখনো কোনো আন্তঃপ্রতিষ্ঠান রেফারেল নেই।'
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {patient.referrals.map((ref) => {
              const currentIdx = REFERRAL_STAGES.indexOf(ref.status);
              const isComplete = currentIdx === REFERRAL_STAGES.length - 1;
              const linkedTests = patient.diagnosticHistory.filter((d) =>
                ref.linkedTestIds.includes(d.id)
              );

              return (
                <div
                  key={ref.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${URGENCY_STYLES[ref.urgency]}`}
                        >
                          {ref.urgency}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900">
                          {ref.department}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ref.createdAt}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-teal-900 flex flex-wrap items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                        <span>{ref.fromProvider}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <strong className="text-slate-900">{ref.toProvider}</strong>
                      </div>
                    </div>

                    {canManageReferrals && !isComplete && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(ref.id, ref.status)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3 py-1.5 text-xs font-bold shadow-sm transition shrink-0 self-start"
                      >
                        {t(
                          `Advance → ${REFERRAL_STAGES[currentIdx + 1]}`,
                          `পরবর্তী ধাপ → ${STAGE_LABEL_BN[REFERRAL_STAGES[currentIdx + 1]]}`
                        )}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    {t(ref.reasonEn, ref.reasonBn)}
                  </p>

                  {/* 4-Stage Pipeline Stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {REFERRAL_STAGES.map((stage, idx) => {
                      const reached = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div
                          key={stage}
                          className={`rounded-xl border px-2.5 py-2 text-[11px] font-bold flex items-center gap-1.5 transition ${
                            isCurrent
                              ? 'bg-teal-700 border-teal-800 text-white shadow-sm'
                              : reached
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isCurrent
                                ? 'text-emerald-300'
                                : reached
                                  ? 'text-emerald-600'
                                  : 'text-slate-300'
                            }`}
                          />
                          <span className="truncate">{t(stage, STAGE_LABEL_BN[stage])}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Linked Diagnostic Reports Travelling With Referral */}
                  {linkedTests.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      <span className="font-bold text-slate-600">
                        {t('Linked Prior Tests:', 'সংযুক্ত পূর্বের রিপোর্ট:')}
                      </span>
                      {linkedTests.map((lt) => (
                        <span
                          key={lt.id}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-900"
                        >
                          <FlaskConical className="w-3 h-3 text-amber-700" />
                          {lt.testCode} ({lt.performedDate})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: UNIFIED CONTINUITY OF TREATMENT TIMELINE */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                {t(
                  'Unified Continuity of Treatment Timeline',
                  'সমন্বিত চিকিৎসার ধারাবাহিকতা টাইমলাইন'
                )}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {t(
                  `Longitudinal visits, labs, medications & referrals across ${patient.participatingProvidersVisited.length} participating provider(s).`,
                  `${patient.participatingProvidersVisited.length}টি সংযুক্ত প্রতিষ্ঠানের ভিজিট, ল্যাব, ওষুধ ও রেফারেলের সমন্বিত ইতিহাস।`
                )}
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 border border-slate-200 gap-0.5 self-start sm:self-auto">
            {(
              isDiagnosticsOnly
                ? ([
                    { id: 'all', en: 'All Permitted', bn: 'অনুমোদিত সব' },
                    { id: 'test', en: 'Tests', bn: 'টেস্ট' },
                    { id: 'referral', en: 'Referrals', bn: 'রেফারেল' },
                  ] as const)
                : ([
                    { id: 'all', en: 'All', bn: 'সব' },
                    { id: 'visit', en: 'Visits', bn: 'ভিজিট' },
                    { id: 'test', en: 'Tests', bn: 'টেস্ট' },
                    { id: 'referral', en: 'Referrals', bn: 'রেফারেল' },
                    { id: 'medication', en: 'Meds', bn: 'ওষুধ' },
                  ] as const)
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimelineFilter(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  effectiveTimelineFilter === opt.id
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                {t(opt.en, opt.bn)}
              </button>
            ))}
          </div>
        </div>

        {isDiagnosticsOnly && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-950">
            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong className="font-extrabold">
                {t('Scoped Timeline (Diagnostics & Referrals Only): ', 'সীমিত টাইমলাইন (শুধু টেস্ট ও রেফারেল): ')}
              </strong>
              {t(
                'Clinical visit notes and prescriptions are hidden under this consent scope. Only diagnostic tests and tracked referrals are shown.',
                'এই সম্মতি স্কোপে চিকিৎসক ভিজিট নোট ও প্রেসক্রিপশন লুকানো রয়েছে। শুধুমাত্র ডায়াগনস্টিক টেস্ট ও রেফারেল প্রদর্শিত হচ্ছে।'
              )}
            </span>
          </div>
        )}

        {/* Participating Providers Strip */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold text-slate-600 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-teal-700" />
            {t('Participating Providers Visited:', 'পরিদর্শিত সংযুক্ত প্রতিষ্ঠান:')}
          </span>
          {patient.participatingProvidersVisited.map((prov) => (
            <span
              key={prov}
              className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-0.5 font-semibold text-slate-800"
            >
              {prov}
            </span>
          ))}
        </div>

        {/* Chronological Timeline List */}
        {filteredTimeline.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            {t(
              'No continuity events recorded in this category yet.',
              'এই বিভাগে এখনো কোনো চিকিৎসা ইতিহাস সংরক্ষিত নেই।'
            )}
          </div>
        ) : (
          <ol className="relative border-l-2 border-slate-200 ml-3 space-y-4">
            {filteredTimeline.map((ev) => {
              const meta = kindMeta[ev.kind];
              const Icon = meta.icon;
              return (
                <li key={ev.id} className="ml-5 relative">
                  <span
                    className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full ring-4 ring-white ${meta.dotCls}`}
                    aria-hidden="true"
                  />
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${meta.badgeCls}`}
                        >
                          <Icon className="w-3 h-3" />
                          {t(meta.labelEn, meta.labelBn)}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900">
                          {t(ev.titleEn, ev.titleBn)}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {ev.dateLabel}
                      </span>
                    </div>

                    <div className="text-[11px] font-semibold text-teal-800">{ev.provider}</div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {t(ev.detailEn, ev.detailBn)}
                    </p>
                    {ev.badgeText && (
                      <div className="pt-0.5">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {ev.badgeText}
                        </span>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
};

export default ReferralContinuityPanel;
