import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Lock, Plus, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ConsentScope, PatientRecord, PatientReferralStatus, PatientReferralUrgency } from '../../types/healthcare';

const REFERRAL_STAGES: PatientReferralStatus[] = ['Issued', 'Booked', 'Seen by Specialist', 'Follow-up Completed'];
const STAGE_LABEL_BN: Record<PatientReferralStatus, string> = {
  Issued: 'ইস্যুকৃত',
  Booked: 'বুক করা হয়েছে',
  'Seen by Specialist': 'বিশেষজ্ঞ দেখেছেন',
  'Follow-up Completed': 'ফলো-আপ সম্পন্ন',
};
const URGENCY_STYLES: Record<PatientReferralUrgency, string> = {
  Emergency: 'bg-red-50 border-red-200 text-red-700',
  Urgent: 'bg-amber-50 border-amber-200 text-amber-800',
  Routine: 'bg-[#EBF5F6] border-[#0B5E6B]/25 text-[#0B5E6B]',
};

type TimelineFilter = 'all' | 'visit' | 'test' | 'referral' | 'medication';
interface TimelineEvent {
  id: string;
  kind: Exclude<TimelineFilter, 'all'>;
  dateLabel: string;
  title: string;
  provider: string;
  detail: string;
}

interface ReferralContinuityPanelProps {
  patient: PatientRecord;
  canManageReferrals: boolean;
  defaultFromProvider?: string;
  consentScope?: ConsentScope;
}

export const ReferralContinuityPanel: React.FC<ReferralContinuityPanelProps> = ({
  patient, canManageReferrals, defaultFromProvider = 'Authorized ShasthoSetu Clinic', consentScope = 'full_clinical',
}) => {
  const { t, hospitals, addPatientReferral, updateReferralStatus } = useApp();
  const isDiagnosticsOnly = consentScope === 'diagnostics_and_referrals';

  const [showNewForm, setShowNewForm] = useState(false);
  const [toProvider, setToProvider] = useState(hospitals[0]?.name ?? 'Dhaka Medical College Hospital (DMCH)');
  const [department, setDepartment] = useState('Internal Medicine / Specialist OPD');
  const [urgency, setUrgency] = useState<PatientReferralUrgency>('Routine');
  const [reason, setReason] = useState('');
  const [linkedTestIds, setLinkedTestIds] = useState<string[]>(() =>
    patient.diagnosticHistory.filter((d) => d.daysAgo <= d.validityWindowDays).map((d) => d.id)
  );
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');

  const toggleTest = (testId: string) =>
    setLinkedTestIds((prev) => (prev.includes(testId) ? prev.filter((id) => id !== testId) : [...prev, testId]));

  const handleAdvanceStatus = (referralId: string, current: PatientReferralStatus) => {
    const idx = REFERRAL_STAGES.indexOf(current);
    if (idx >= 0 && idx < REFERRAL_STAGES.length - 1) updateReferralStatus(patient.id, referralId, REFERRAL_STAGES[idx + 1]);
  };

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || !toProvider.trim() || !department.trim()) return;
    addPatientReferral(patient.id, {
      fromProvider: defaultFromProvider,
      toProvider: toProvider.trim(),
      department: department.trim(),
      reasonEn: reason.trim(),
      reasonBn: reason.trim(),
      urgency,
      linkedTestIds,
    });
    setReason('');
    setShowNewForm(false);
  };

  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    const items: TimelineEvent[] = [];
    patient.referrals.forEach((ref) =>
      items.push({
        id: `tl-ref-${ref.id}`, kind: 'referral', dateLabel: ref.createdAt,
        title: t(`Referral: ${ref.department}`, `রেফারেল: ${ref.department}`),
        provider: `${ref.fromProvider} → ${ref.toProvider}`, detail: t(ref.reasonEn, ref.reasonBn),
      })
    );
    if (!isDiagnosticsOnly) {
      patient.clinicalEncounters.forEach((enc) =>
        items.push({
          id: `tl-enc-${enc.id}`, kind: 'visit', dateLabel: enc.date,
          title: `${enc.department} · ${enc.doctorName}`, provider: enc.providerName, detail: t(enc.summaryEn, enc.summaryBn),
        })
      );
    }
    patient.diagnosticHistory.forEach((diag) =>
      items.push({
        id: `tl-diag-${diag.id}`, kind: 'test', dateLabel: diag.performedDate,
        title: `${t(diag.testName, diag.testNameBn)} (${diag.testCode})`,
        provider: diag.performedAt, detail: t(diag.resultSummaryEn, diag.resultSummaryBn),
      })
    );
    if (!isDiagnosticsOnly) {
      patient.activeMedications.forEach((med, idx) =>
        items.push({
          id: `tl-med-${idx}-${med.name}`, kind: 'medication', dateLabel: med.startDate,
          title: med.name, provider: med.prescribedBy, detail: med.dosage,
        })
      );
    }
    return items;
  }, [patient, isDiagnosticsOnly, t]);

  const effectiveFilter: TimelineFilter =
    isDiagnosticsOnly && (timelineFilter === 'visit' || timelineFilter === 'medication') ? 'all' : timelineFilter;

  const filteredTimeline = useMemo(
    () => (effectiveFilter === 'all' ? timelineEvents : timelineEvents.filter((item) => item.kind === effectiveFilter)),
    [timelineEvents, effectiveFilter]
  );

  const kindBadge: Record<Exclude<TimelineFilter, 'all'>, { label: string; cls: string }> = {
    visit: { label: t('Visit', 'ভিজিট'), cls: 'bg-[#EBF5F6] text-[#0B5E6B]' },
    test: { label: t('Lab', 'টেস্ট'), cls: 'bg-amber-50 text-amber-800' },
    referral: { label: t('Referral', 'রেফারেল'), cls: 'bg-slate-100 text-[#0F2942]' },
    medication: { label: t('Med', 'ওষুধ'), cls: 'bg-emerald-50 text-emerald-800' },
  };

  const filterTabs = isDiagnosticsOnly
    ? ([{ id: 'all', label: t('All Permitted', 'অনুমোদিত সব') }, { id: 'test', label: t('Tests', 'টেস্ট') }, { id: 'referral', label: t('Referrals', 'রেফারেল') }] as const)
    : ([
        { id: 'all', label: t('All', 'সব') }, { id: 'visit', label: t('Visits', 'ভিজিট') },
        { id: 'test', label: t('Tests', 'টেস্ট') }, { id: 'referral', label: t('Referrals', 'রেফারেল') },
        { id: 'medication', label: t('Meds', 'ওষুধ') },
      ] as const);

  return (
    <div className="space-y-4">
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="font-serif text-base font-semibold text-[#0F2942]">
              {t(`Tracked Referrals (${patient.referrals.length})`, `ট্র্যাককৃত রেফারেল (${patient.referrals.length}টি)`)}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {t('4-stage referral tracking linked to valid lab reports across participating clinics.', 'বৈধ রিপোর্টসহ সংযুক্ত হাসপাতালগুলোতে ৪-ধাপের রেফারেল ট্র্যাকিং।')}
            </p>
          </div>
          {canManageReferrals && (
            <button type="button" onClick={() => setShowNewForm((v) => !v)} className="btn-primary py-1.5 px-3 text-xs">
              <Plus className="w-3.5 h-3.5" />
              {showNewForm ? t('Close Form', 'বন্ধ করুন') : t('New Referral', 'নতুন রেফারেল')}
            </button>
          )}
        </div>

        {canManageReferrals && showNewForm && (
          <form onSubmit={handleCreateReferral} className="rounded-md bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={toProvider} onChange={(e) => setToProvider(e.target.value)} aria-label={t('Destination Provider', 'গন্তব্য প্রতিষ্ঠান')} className="medical-input py-2 text-xs sm:text-sm">
                {hospitals.map((h) => <option key={h.id} value={h.name}>{h.name} ({h.district})</option>)}
              </select>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder={t('Department', 'বিভাগ')} className="medical-input py-2 text-xs sm:text-sm" />
              <select value={urgency} onChange={(e) => setUrgency(e.target.value as PatientReferralUrgency)} aria-label={t('Urgency', 'জরুরিতা')} className="medical-input py-2 text-xs sm:text-sm">
                <option value="Routine">{t('Routine', 'রুটিন')}</option>
                <option value="Urgent">{t('Urgent', 'আর্জেন্ট')}</option>
                <option value="Emergency">{t('Emergency', 'জরুরি')}</option>
              </select>
            </div>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('Clinical reason & instructions...', 'রেফারেলের কারণ ও নির্দেশনা...')} className="medical-input py-2 text-xs sm:text-sm" />
            {patient.diagnosticHistory.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-600">{t('Attach tests:', 'রিপোর্ট যুক্ত করুন:')}</span>
                {patient.diagnosticHistory.map((d) => {
                  const checked = linkedTestIds.includes(d.id);
                  return (
                    <label key={d.id} className={`rounded border px-2 py-1 font-medium cursor-pointer ${checked ? 'bg-[#0B5E6B] border-[#084C57] text-white' : 'bg-white border-slate-300 text-slate-700'}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleTest(d.id)} className="sr-only" />
                      {d.testCode}
                    </label>
                  );
                })}
              </div>
            )}
            <div className="flex justify-end">
              <button type="submit" disabled={!reason.trim()} className="btn-primary py-1.5 px-3 text-xs">
                <Send className="w-3.5 h-3.5" />
                {t('Issue Referral', 'রেফারেল সংরক্ষণ করুন')}
              </button>
            </div>
          </form>
        )}

        {patient.referrals.length === 0 ? (
          <p className="text-xs text-slate-500 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
            {t('No tracked referrals yet for this Shastho ID.', 'এই স্বাস্থ্য আইডিতে কোনো রেফারেল নেই।')}
          </p>
        ) : (
          <div className="space-y-3">
            {patient.referrals.map((ref) => {
              const currentIdx = REFERRAL_STAGES.indexOf(ref.status);
              const isComplete = currentIdx === REFERRAL_STAGES.length - 1;
              const linkedTests = patient.diagnosticHistory.filter((d) => ref.linkedTestIds.includes(d.id));
              return (
                <div key={ref.id} className="rounded-md border border-slate-200 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`rounded border px-2 py-0.5 font-semibold ${URGENCY_STYLES[ref.urgency]}`}>{ref.urgency}</span>
                        <span className="text-sm font-semibold text-[#0F2942]">{ref.department}</span>
                        <span className="text-slate-500 tabular-nums">{ref.createdAt}</span>
                      </div>
                      <div className="text-xs text-slate-700 flex flex-wrap items-center gap-1.5">
                        <span>{ref.fromProvider}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        <strong className="font-semibold text-[#0F2942]">{ref.toProvider}</strong>
                      </div>
                    </div>
                    {canManageReferrals && !isComplete && (
                      <button type="button" onClick={() => handleAdvanceStatus(ref.id, ref.status)} className="btn-primary py-1.5 px-3 text-xs shrink-0">
                        {t(`Advance → ${REFERRAL_STAGES[currentIdx + 1]}`, `পরবর্তী → ${STAGE_LABEL_BN[REFERRAL_STAGES[currentIdx + 1]]}`)}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-700">{t(ref.reasonEn, ref.reasonBn)}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {REFERRAL_STAGES.map((stage, idx) => {
                      const done = idx < currentIdx || (idx === currentIdx && isComplete);
                      const active = idx === currentIdx && !isComplete;
                      return (
                        <div key={stage} className={`rounded border px-2.5 py-1.5 text-xs font-medium flex items-center gap-1.5 ${active ? 'bg-[#0B5E6B] border-[#084C57] text-white' : done ? 'bg-[#EBF5F6] border-[#0B5E6B]/30 text-[#0B5E6B]' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                          {done ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <span className="text-[11px] font-bold tabular-nums">{idx + 1}.</span>}
                          <span className="truncate">{t(stage, STAGE_LABEL_BN[stage])}</span>
                        </div>
                      );
                    })}
                  </div>
                  {linkedTests.length > 0 && (
                    <div className="text-xs text-slate-600">
                      <strong className="font-semibold">{t('Linked tests:', 'সংযুক্ত টেস্ট:')}</strong>{' '}
                      {linkedTests.map((lt) => `${lt.testCode} (${lt.performedDate})`).join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Collapsible Continuity Timeline */}
      <details open className="card-surface group">
        <summary className="px-5 py-3.5 cursor-pointer list-none flex items-center justify-between gap-3 select-none">
          <div>
            <span className="font-serif text-base font-semibold text-[#0F2942]">
              {t(`Continuity Timeline (${filteredTimeline.length})`, `চিকিৎসার ধারাবাহিকতা টাইমলাইন (${filteredTimeline.length}টি)`)}
            </span>
            <span className="ml-2 text-xs text-slate-500">
              {t(`${patient.participatingProvidersVisited.length} provider(s)`, `${patient.participatingProvidersVisited.length}টি প্রতিষ্ঠান`)}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-500 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5 pt-2 border-t border-slate-200 space-y-3">
          {isDiagnosticsOnly && (
            <div className="clinical-notice-warn py-2 text-xs flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>{t('Diagnostics & Referrals scope active: clinical visit notes and prescriptions are filtered out.', 'শুধু টেস্ট ও রেফারেল স্কোপ সক্রিয়: ভিজিট নোট ও প্রেসক্রিপশন লুকানো আছে।')}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-md bg-slate-100 p-0.5 border border-slate-200 gap-0.5">
              {filterTabs.map((opt) => (
                <button key={opt.id} type="button" onClick={() => setTimelineFilter(opt.id)} className={`rounded px-2.5 py-1 text-xs font-semibold ${effectiveFilter === opt.id ? 'bg-[#0B5E6B] text-white' : 'text-slate-600 hover:text-[#0F2942]'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 truncate max-w-full">{patient.participatingProvidersVisited.join(' · ')}</span>
          </div>
          {filteredTimeline.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">{t('No events in this category.', 'এই বিভাগে কোনো তথ্য নেই।')}</p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
              {filteredTimeline.map((ev) => {
                const badge = kindBadge[ev.kind];
                return (
                  <div key={ev.id} className="px-3.5 py-2.5 text-xs space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>{badge.label}</span>
                        <span className="font-semibold text-[#0F2942]">{ev.title}</span>
                      </div>
                      <span className="text-slate-500 tabular-nums">{ev.dateLabel}</span>
                    </div>
                    <div className="text-slate-600"><span className="font-medium text-[#0B5E6B]">{ev.provider}</span> — {ev.detail}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </details>
    </div>
  );
};

export default ReferralContinuityPanel;
