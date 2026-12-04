import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DIAGNOSTIC_TEST_CATALOG, checkDuplicateDiagnosticTest } from '../../data/mockData';
import { PatientRecord } from '../../types/healthcare';

interface DiagnosticRepeatGuardProps {
  patient: PatientRecord;
  actorName?: string;
}

export const DiagnosticRepeatGuard: React.FC<DiagnosticRepeatGuardProps> = ({
  patient, actorName = 'Authorized Clinician',
}) => {
  const { t, logAccessAttempt } = useApp();
  const [selectedQuery, setSelectedQuery] = useState(patient.diagnosticHistory[0]?.testCode ?? 'CBC');
  const [customQuery, setCustomQuery] = useState('');
  const [loggedSavedTestId, setLoggedSavedTestId] = useState<string | null>(null);

  const checkResult = useMemo(
    () => checkDuplicateDiagnosticTest(patient, customQuery.trim() || selectedQuery),
    [patient, customQuery, selectedQuery]
  );
  const validTests = useMemo(
    () => patient.diagnosticHistory.filter((d) => d.daysAgo <= d.validityWindowDays),
    [patient.diagnosticHistory]
  );
  const protectedSavingsBdt = useMemo(
    () => validTests.reduce((sum, item) => sum + item.estimatedCostBdt, 0),
    [validTests]
  );

  const handleConfirmReuse = () => {
    if (!checkResult.matchedTest || !checkResult.isDuplicate) return;
    logAccessAttempt({
      patientId: patient.id,
      actorName,
      actorRole: 'authorized_doctor',
      actionEn: `Used existing valid ${checkResult.matchedTest.testName} (${checkResult.matchedTest.performedAt}), avoiding a repeat test (saved ~${checkResult.estimatedSavingsBdt} BDT).`,
      actionBn: `পূর্বের বৈধ ${checkResult.matchedTest.testNameBn} রিপোর্ট ব্যবহার করে অপ্রয়োজনীয় পুনরাবৃত্তি টেস্ট এড়ানো হয়েছে (সাশ্রয় ~${checkResult.estimatedSavingsBdt} টাকা)।`,
      outcome: 'Granted',
      scopeUsed: 'diagnostics_and_referrals',
    });
    setLoggedSavedTestId(checkResult.matchedTest.id);
  };

  return (
    <div className="card-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-serif text-base font-semibold text-[#0F2942]">
            {t('Check Before Ordering a Lab Test', 'টেস্ট অর্ডারের আগে ডুপ্লিকেট যাচাই করুন')}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {t('Flags valid prior reports across participating labs to stop unnecessary repeat charges.', 'সংযুক্ত ল্যাবের বৈধ রিপোর্ট দেখিয়ে অপ্রয়োজনীয় পুনরায় টেস্ট ও খরচ আটকায়।')}
          </p>
        </div>
        <span className="text-xs font-semibold text-[#0B5E6B] bg-[#EBF5F6] border border-[#0B5E6B]/20 rounded px-2.5 py-1 tabular-nums">
          {t(`${validTests.length} valid · ৳${protectedSavingsBdt.toLocaleString()} protected`, `${validTests.length}টি বৈধ · ৳${protectedSavingsBdt.toLocaleString()} সাশ্রয়যোগ্য`)}
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {DIAGNOSTIC_TEST_CATALOG.map((item) => {
            const isSelected = !customQuery.trim() && selectedQuery === item.testCode;
            const hasValid = patient.diagnosticHistory.some((d) => d.testCode === item.testCode && d.daysAgo <= d.validityWindowDays);
            return (
              <button
                key={item.testCode}
                type="button"
                onClick={() => { setCustomQuery(''); setSelectedQuery(item.testCode); setLoggedSavedTestId(null); }}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? hasValid ? 'bg-amber-800 border-amber-900 text-white' : 'bg-[#0B5E6B] border-[#084C57] text-white'
                    : hasValid ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100' : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B5E6B]/60'
                }`}
              >
                {t(item.testName, item.testNameBn)}{hasValid ? ' •' : ''}
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={customQuery}
            onChange={(e) => { setCustomQuery(e.target.value); setLoggedSavedTestId(null); }}
            placeholder={t('Search test name or code (CBC, Dengue NS1, ECG, HbA1c)...', 'টেস্টের নাম বা কোড লিখুন (CBC, Dengue NS1, ECG, HbA1c)...')}
            className="medical-input pl-9 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {checkResult.isDuplicate && checkResult.matchedTest ? (
        <div className="clinical-notice-warn space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2 text-xs sm:text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#0F2942]">
                  {t('Duplicate Warning — Valid Report Exists:', 'ডুপ্লিকেট সতর্কতা — বৈধ রিপোর্ট আছে:')}{' '}
                  {t(checkResult.matchedTest.testName, checkResult.matchedTest.testNameBn)} ({checkResult.matchedTest.testCode})
                </div>
                <p className="text-xs text-amber-950/90 mt-0.5">
                  {checkResult.matchedTest.performedAt} · {checkResult.matchedTest.performedDate} ({t(`${checkResult.remainingValidDays}d left`, `আরও ${checkResult.remainingValidDays} দিন`)}) — {t(checkResult.matchedTest.resultSummaryEn, checkResult.matchedTest.resultSummaryBn)}
                </p>
              </div>
            </div>
            <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-800 tabular-nums shrink-0">
              {t(`Save ৳${checkResult.estimatedSavingsBdt}`, `৳${checkResult.estimatedSavingsBdt} সাশ্রয়`)}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-amber-900">{t('Clinicians may override if acute symptoms require repeat testing.', 'তীব্র উপসর্গে চিকিৎসক পুনরায় টেস্ট করতে পারেন।')}</span>
            {loggedSavedTestId === checkResult.matchedTest.id ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                {t('Reuse logged in Audit Trail', 'অডিট লগে সংরক্ষিত')}
              </span>
            ) : (
              <button type="button" onClick={handleConfirmReuse} className="inline-flex items-center gap-1.5 rounded-md bg-amber-800 hover:bg-amber-900 text-white px-3 py-1.5 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t(`Reuse Existing Report (Save ৳${checkResult.estimatedSavingsBdt})`, `পূর্বের রিপোর্ট ব্যবহার করুন (৳${checkResult.estimatedSavingsBdt} সাশ্রয়)`)}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="clinical-notice flex items-start gap-2 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#0B5E6B] shrink-0 mt-0.5" />
          <span>
            <strong className="font-semibold text-[#0F2942]">
              {checkResult.matchedTest ? t('Prior report expired — ', 'পূর্বের রিপোর্টের মেয়াদ শেষ — ') : t('No recent duplicate — ', 'সাম্প্রতিক ডুপ্লিকেট নেই — ')}
            </strong>
            {t(checkResult.advisoryEn, checkResult.advisoryBn)}
          </span>
        </div>
      )}

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t(`Recent Lab Reports (${patient.diagnosticHistory.length})`, `সাম্প্রতিক ল্যাব রিপোর্ট (${patient.diagnosticHistory.length}টি)`)}
        </div>
        {patient.diagnosticHistory.length === 0 ? (
          <p className="text-xs text-slate-500 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
            {t('No prior lab reports recorded on this Shastho ID.', 'এই স্বাস্থ্য আইডিতে কোনো পূর্বের ল্যাব রিপোর্ট নেই।')}
          </p>
        ) : (
          <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
            {patient.diagnosticHistory.map((diag) => {
              const isValid = diag.daysAgo <= diag.validityWindowDays;
              const remaining = Math.max(0, diag.validityWindowDays - diag.daysAgo);
              return (
                <div key={diag.id} className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#0F2942] bg-slate-100 px-1.5 py-0.5 rounded">{diag.testCode}</span>
                      <span className="font-semibold text-[#0F2942]">{t(diag.testName, diag.testNameBn)}</span>
                      <span className="text-slate-500">· {diag.performedAt}</span>
                    </div>
                    <p className="text-slate-600">{t(diag.resultSummaryEn, diag.resultSummaryBn)}</p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span className="text-slate-500">{diag.performedDate}</span>
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${isValid ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                      {isValid ? t(`Valid (${remaining}d)`, `বৈধ (${remaining} দিন)`) : t('Expired', 'মেয়াদ উত্তীর্ণ')}
                    </span>
                    <span className="font-mono font-semibold text-[#0B5E6B]">৳{diag.estimatedCostBdt.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiagnosticRepeatGuard;
