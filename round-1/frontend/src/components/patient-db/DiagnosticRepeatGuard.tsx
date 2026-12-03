import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DIAGNOSTIC_TEST_CATALOG, checkDuplicateDiagnosticTest } from '../../data/mockData';
import { PatientRecord } from '../../types/healthcare';

interface DiagnosticRepeatGuardProps {
  patient: PatientRecord;
  actorName?: string;
}

export const DiagnosticRepeatGuard: React.FC<DiagnosticRepeatGuardProps> = ({
  patient,
  actorName = 'Authorized Clinician',
}) => {
  const { t, logAccessAttempt } = useApp();

  const initialQuery = patient.diagnosticHistory[0]?.testCode ?? 'CBC';
  const [selectedQuery, setSelectedQuery] = useState<string>(initialQuery);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [loggedSavedTestId, setLoggedSavedTestId] = useState<string | null>(null);

  const activeQuery = customQuery.trim() || selectedQuery;

  const checkResult = useMemo(
    () => checkDuplicateDiagnosticTest(patient, activeQuery),
    [patient, activeQuery]
  );

  const validTests = useMemo(
    () => patient.diagnosticHistory.filter((d) => d.daysAgo <= d.validityWindowDays),
    [patient.diagnosticHistory]
  );

  const totalProtectedSavingsBdt = useMemo(
    () => validTests.reduce((sum, item) => sum + item.estimatedCostBdt, 0),
    [validTests]
  );

  const handleConfirmUseExisting = () => {
    if (!checkResult.matchedTest || !checkResult.isDuplicate) return;
    logAccessAttempt({
      patientId: patient.id,
      actorName,
      actorRole: 'authorized_doctor',
      actionEn: `Used existing valid ${checkResult.matchedTest.testName} (${checkResult.matchedTest.performedAt}) — prevented unnecessary repeat test (saved ~${checkResult.estimatedSavingsBdt} BDT).`,
      actionBn: `পূর্বের বৈধ ${checkResult.matchedTest.testNameBn} রিপোর্ট ব্যবহার করে অপ্রয়োজনীয় পুনরাবৃত্তি টেস্ট এড়ানো হয়েছে (সাশ্রয় ~${checkResult.estimatedSavingsBdt} টাকা)।`,
      outcome: 'Granted',
      scopeUsed: 'diagnostics_and_referrals',
    });
    setLoggedSavedTestId(checkResult.matchedTest.id);
  };

  return (
    <div className="card-surface p-5 space-y-4 border-t-4 border-t-amber-500">
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              {t(
                'Duplicate Diagnostic Test Prevention Guard',
                'অপ্রয়োজনীয় পুনরায় ডায়াগনস্টিক টেস্ট প্রতিরোধক'
              )}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {t(
                'Check before ordering any lab test: flags recent valid reports across participating labs to stop unnecessary repeat spending.',
                'যেকোনো ল্যাব টেস্ট অর্ডারের আগে যাচাই করুন: সংযুক্ত ল্যাবের সাম্প্রতিক বৈধ রিপোর্ট দেখিয়ে অপ্রয়োজনীয় খরচ বাঁচায়।'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-right shrink-0 self-start">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
            {t('Active Valid Reports Value', 'কার্যকর রিপোর্টের সাশ্রয় মান')}
          </div>
          <div className="text-base font-black text-amber-950 font-mono">
            ৳{totalProtectedSavingsBdt.toLocaleString()}{' '}
            <span className="text-[11px] font-sans font-semibold text-amber-800">
              ({validTests.length} {t('valid', 'বৈধ')})
            </span>
          </div>
        </div>
      </div>

      {/* Interactive "Check Before Ordering Test" Selector */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            {t('Check Before Ordering a Test (Click or Search)', 'টেস্ট অর্ডারের আগে যাচাই করুন (ক্লিক বা খুঁজুন)')}
          </span>
          <span className="text-[11px] text-slate-500">
            {t('Patient Shastho ID:', 'রোগীর স্বাস্থ্য আইডি:')}{' '}
            <strong className="font-mono text-slate-800">{patient.id}</strong>
          </span>
        </div>

        {/* Catalog Quick Buttons */}
        <div className="flex flex-wrap gap-2">
          {DIAGNOSTIC_TEST_CATALOG.map((item) => {
            const isSelected = !customQuery.trim() && selectedQuery === item.testCode;
            const hasValidMatch = patient.diagnosticHistory.some(
              (d) => d.testCode === item.testCode && d.daysAgo <= d.validityWindowDays
            );
            return (
              <button
                key={item.testCode}
                type="button"
                onClick={() => {
                  setCustomQuery('');
                  setSelectedQuery(item.testCode);
                  setLoggedSavedTestId(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isSelected
                    ? hasValidMatch
                      ? 'bg-amber-600 border-amber-700 text-white shadow-sm'
                      : 'bg-teal-700 border-teal-800 text-white shadow-sm'
                    : hasValidMatch
                      ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
                }`}
              >
                <span>{t(item.testName, item.testNameBn)}</span>
                {hasValidMatch && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-amber-200/80 text-amber-950'
                    }`}
                  >
                    {t('Recent', 'সাম্প্রতিক')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Custom Test Search Box */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={customQuery}
            onChange={(e) => {
              setCustomQuery(e.target.value);
              setLoggedSavedTestId(null);
            }}
            placeholder={t(
              'Or type test name/code (e.g., CBC, Dengue NS1, ECG, HbA1c, Creatinine)...',
              'অথবা টেস্টের নাম/কোড লিখুন (যেমন: CBC, Dengue NS1, ECG, HbA1c, Creatinine)...'
            )}
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* Check Outcome Banner */}
        {checkResult.isDuplicate && checkResult.matchedTest ? (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-amber-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      {t('Duplicate Test Alert — Valid Report Exists', 'ডুপ্লিকেট টেস্ট সতর্কতা — বৈধ রিপোর্ট আছে')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-black text-emerald-900">
                      <Wallet className="w-3 h-3" />
                      {t(
                        `Est. ৳${checkResult.estimatedSavingsBdt} BDT Saved`,
                        `আনুমানিক ৳${checkResult.estimatedSavingsBdt} টাকা সাশ্রয়`
                      )}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-amber-950 mt-1">
                    {t(checkResult.matchedTest.testName, checkResult.matchedTest.testNameBn)} (
                    {checkResult.matchedTest.testCode}) — {checkResult.matchedTest.performedDate}
                  </h4>
                  <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                    {t(checkResult.advisoryEn, checkResult.advisoryBn)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-amber-200 p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {t('Prior Lab / Center', 'পূর্ববর্তী ল্যাব / কেন্দ্র')}
                </div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {checkResult.matchedTest.performedAt}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {t('Validity Remaining', 'অবশিষ্ট মেয়াদ')}
                </div>
                <div className="font-extrabold text-emerald-700 mt-0.5">
                  {t(
                    `${checkResult.remainingValidDays} day(s) left (of ${checkResult.matchedTest.validityWindowDays}d window)`,
                    `আরও ${checkResult.remainingValidDays} দিন বৈধ (${checkResult.matchedTest.validityWindowDays} দিনের মধ্যে)`
                  )}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {t('Recorded Summary', 'সংরক্ষিত ফলাফল')}
                </div>
                <div className="font-semibold text-slate-800 mt-0.5">
                  {t(
                    checkResult.matchedTest.resultSummaryEn,
                    checkResult.matchedTest.resultSummaryBn
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-amber-900">
                {t(
                  'Clinicians may still override if acute symptoms require repeat monitoring.',
                  'তীব্র শারীরিক পরিবর্তন হলে চিকিৎসক পুনরায় টেস্টের সিদ্ধান্ত নিতে পারেন।'
                )}
              </span>
              {loggedSavedTestId === checkResult.matchedTest.id ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 border border-emerald-300 px-3 py-1.5 text-xs font-extrabold text-emerald-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  {t('Reused Report Logged in Audit Trail!', 'রিপোর্ট পুনর্ব্যবহার অডিট লগে যুক্ত হয়েছে!')}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmUseExisting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-3.5 py-2 text-xs font-bold shadow-sm transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t(
                    `Reuse Existing Report (Save ৳${checkResult.estimatedSavingsBdt})`,
                    `পূর্বের রিপোর্ট ব্যবহার করুন (৳${checkResult.estimatedSavingsBdt} সাশ্রয়)`
                  )}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-teal-50/80 border border-teal-200 p-3.5 flex items-start gap-2.5 text-xs text-teal-950">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold">
                {checkResult.matchedTest
                  ? t(
                      'Prior Report Expired — Fresh Test Appropriate if Indicated',
                      'পূর্বের রিপোর্টের মেয়াদ উত্তীর্ণ — প্রয়োজনে নতুন টেস্ট করা যাবে'
                    )
                  : t(
                      'No Recent Duplicate Found — Safe to Order if Clinically Indicated',
                      'সাম্প্রতিক ডুপ্লিকেট নেই — চিকিৎসকের পরামর্শে অর্ডার করা যাবে'
                    )}
              </div>
              <p className="text-teal-900 mt-0.5 leading-relaxed">
                {t(checkResult.advisoryEn, checkResult.advisoryBn)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Patient's Recorded Diagnostic History List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            {t(
              `Diagnostic Reports on Shastho ID (${patient.diagnosticHistory.length})`,
              `স্বাস্থ্য আইডিতে সংরক্ষিত ডায়াগনস্টিক রিপোর্ট (${patient.diagnosticHistory.length}টি)`
            )}
          </h4>
        </div>

        {patient.diagnosticHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            {t(
              'No prior diagnostic tests recorded on this Shastho ID yet.',
              'এই স্বাস্থ্য আইডিতে এখনো কোনো পূর্ববর্তী ডায়াগনস্টিক টেস্ট সংরক্ষিত নেই।'
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {patient.diagnosticHistory.map((diag) => {
              const isValid = diag.daysAgo <= diag.validityWindowDays;
              const remainingDays = Math.max(0, diag.validityWindowDays - diag.daysAgo);
              return (
                <div
                  key={diag.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    isValid
                      ? 'bg-white border-emerald-200/90 shadow-sm'
                      : 'bg-slate-50/90 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">
                          {diag.testCode}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {t(diag.testName, diag.testNameBn)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 flex items-center gap-1 mt-1">
                        <Building2 className="w-3 h-3 text-teal-700 shrink-0" />
                        <span className="truncate">{diag.performedAt}</span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 border ${
                        isValid
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-slate-200/80 border-slate-300 text-slate-700'
                      }`}
                    >
                      <CalendarClock className="w-3 h-3" />
                      {isValid
                        ? t(`Valid (${remainingDays}d left)`, `বৈধ (${remainingDays} দিন বাকি)`)
                        : t('Window Expired', 'মেয়াদ উত্তীর্ণ')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 rounded-lg px-2.5 py-2 border border-slate-100 leading-relaxed">
                    {t(diag.resultSummaryEn, diag.resultSummaryBn)}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {t('Done:', 'সম্পন্ন:')} <strong className="text-slate-700">{diag.performedDate}</strong>
                    </span>
                    <span className="font-mono font-bold text-teal-800">
                      ৳{diag.estimatedCostBdt} BDT
                    </span>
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
