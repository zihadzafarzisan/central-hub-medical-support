import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  FileScan,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRESCRIPTION_OCR_SAMPLES } from '../../data/mockData';
import { PrescriptionOcrSample } from '../../types/healthcare';

interface PrescriptionUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectForSearch: (searchQuery: string, medicineBrand: string, attachRx: boolean) => void;
  onSelectForSafetyScreen: (searchQuery: string, medicineBrand: string) => void;
}

const PrescriptionUploadModal: React.FC<PrescriptionUploadModalProps> = ({
  isOpen,
  onClose,
  onSelectForSearch,
  onSelectForSafetyScreen,
}) => {
  const { lang, t } = useApp();
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    PRESCRIPTION_OCR_SAMPLES[0]?.id ?? 'rx-fever-infection'
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<'image' | 'pdf' | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  if (!isOpen) return null;

  const activeSample: PrescriptionOcrSample =
    PRESCRIPTION_OCR_SAMPLES.find((s) => s.id === selectedSampleId) ?? PRESCRIPTION_OCR_SAMPLES[0];

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }

    const isImage = file.type.startsWith('image/');
    setUploadedFileName(file.name);
    setUploadedFileType(isImage ? 'image' : 'pdf');
    setUploadedPreviewUrl(isImage ? URL.createObjectURL(file) : null);
  };

  const handleClearUpload = () => {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setUploadedFileName(null);
    setUploadedFileType(null);
    setUploadedPreviewUrl(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-upload-modal-title"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-teal-900 to-emerald-900 px-5 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <FileScan className="h-5 w-5 text-teal-200" />
            </div>
            <div>
              <h3 id="rx-upload-modal-title" className="text-base font-extrabold tracking-tight">
                {t(
                  'Prescription Upload & Simulated Extraction Preview',
                  'প্রেসক্রিপশন আপলোড ও সিমুলেটেড ওষুধ শনাক্তকরণ প্রিভিউ'
                )}
              </h3>
              <p className="text-[11px] text-teal-200">
                {t(
                  'Round 1 Static UI • Local in-browser preview only (Zero network uploads, Zero AI/OCR inference)',
                  'রাউন্ড ১ স্ট্যাটিক ইউআই • শুধুমাত্র ব্রাউজারে লোকাল প্রিভিউ (কোনো সার্ভার আপলোড বা এআই/ওসিআর নয়)'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-white/15 transition"
            aria-label={t('Close modal', 'মোডাল বন্ধ করুন')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Compliance Notice */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>{t('Round 1 Prototype Notice:', 'রাউন্ড ১ প্রোটোটাইপ নোট:')}</strong>{' '}
              {t(
                'Uploaded images/PDFs stay strictly inside your browser memory (never sent to any server). Select any simulated sample prescription below to search nearby stock or run the 9-Point Medication Safety Screening with "Valid Prescription Attached" enabled.',
                'আপলোড করা ছবি/পিডিএফ শুধুমাত্র আপনার ব্রাউজারে থাকে (কোনো সার্ভারে পাঠানো হয় না)। নিচের যেকোনো সিমুলেটেড প্রেসক্রিপশন নির্বাচন করে নিকটস্থ ফার্মেসি খুঁজুন বা ৯-দফা নিরাপত্তা স্ক্রিনিং চালান।'
              )}
            </span>
          </div>

          {/* Local File Upload Zone (Browser Memory Only) */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700 shrink-0">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {t(
                      'Upload Prescription Photo or PDF (Local Browser Preview)',
                      'প্রেসক্রিপশনের ছবি বা পিডিএফ আপলোড করুন (লোকাল প্রিভিউ)'
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t(
                      'Supports JPG, PNG, WebP, or PDF — stays 100% offline in browser memory.',
                      'JPG, PNG, WebP বা PDF সমর্থিত — শতভাগ অফলাইনে ব্রাউজারে প্রিভিউ দেখায়।'
                    )}
                  </p>
                </div>
              </div>

              <label className="btn-secondary py-2 px-3.5 text-xs cursor-pointer shrink-0 border-teal-300 text-teal-900 hover:bg-teal-50">
                <Upload className="h-3.5 w-3.5 text-teal-700" />
                {t('Choose Local File', 'লোকাল ফাইল বাছুন')}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleLocalFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {uploadedFileName && (
              <div className="rounded-xl bg-white border border-teal-200 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {uploadedFileType === 'image' && uploadedPreviewUrl ? (
                    <img
                      src={uploadedPreviewUrl}
                      alt={uploadedFileName}
                      className="h-14 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{uploadedFileName}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t(
                        'Loaded locally in memory. Use a simulated Rx template below to test medicine matching & 9-point safety screening.',
                        'ব্রাউজার মেমরিতে লোড হয়েছে। ওষুধ খোঁজা ও ৯-দফা স্ক্রিনিং পরীক্ষার জন্য নিচের সিমুলেটেড টেমপ্লেট ব্যবহার করুন।'
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearUpload}
                  className="text-xs font-semibold text-slate-500 hover:text-red-600 shrink-0"
                >
                  {t('Remove', 'মুছুন')}
                </button>
              </div>
            )}
          </div>

          {/* Sample Prescription Selector Pills */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {t(
                  'Or Select a Simulated Bangladesh Prescription Sample',
                  'অথবা সিমুলেটেড বাংলাদেশি প্রেসক্রিপশন নমুনা নির্বাচন করুন'
                )}
              </p>
              <span className="badge-simulated">{t('Simulated Extraction', 'সিমুলেটেড আউটপুট')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESCRIPTION_OCR_SAMPLES.map((sample) => {
                const isActive = sample.id === activeSample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      isActive
                        ? 'bg-teal-50 border-teal-500 ring-2 ring-teal-500/20'
                        : 'bg-white border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">
                      {lang === 'bn' ? sample.titleBn : sample.titleEn}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {sample.doctorName}
                    </p>
                    <p className="text-[10px] font-semibold text-teal-700 mt-1">
                      {sample.items.length} {t('medicines listed', 'টি ওষুধ তালিকাভুক্ত')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Sample Prescription Metadata */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-sm font-bold text-teal-950 flex items-center gap-1.5">
                  <Stethoscope className="h-4 w-4 text-teal-700 shrink-0" />
                  {activeSample.doctorName}
                  <span className="rounded bg-white border border-teal-200 px-1.5 py-0.5 text-[10px] font-mono text-teal-800">
                    {activeSample.bmdcReg}
                  </span>
                </p>
                <p className="text-xs text-teal-800 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-teal-600" />
                    {activeSample.hospital}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    {activeSample.date}
                  </span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                <CheckCircle2 className="h-3 w-3" />
                {t('Valid Rx Flag Ready', 'বৈধ প্রেসক্রিপশন প্রস্তুত')}
              </span>
            </div>
            <p className="text-xs text-slate-700 bg-white/80 rounded-lg px-3 py-1.5 border border-teal-100">
              {lang === 'bn' ? activeSample.patientHintBn : activeSample.patientHintEn}
            </p>
          </div>

          {/* Extracted Medicines List */}
          <div className="space-y-2.5">
            {activeSample.items.map((item) => (
              <div
                key={`${activeSample.id}-${item.brandName}`}
                className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-teal-300 transition"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900">
                    {item.brandName}{' '}
                    <span className="font-normal text-slate-600">({item.genericName})</span>
                  </p>
                  <p className="text-xs text-slate-600">{item.dosageNote}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectForSearch(item.searchQuery, item.brandName, true)}
                    className="btn-secondary py-2 px-3 text-xs border-teal-300 text-teal-900 hover:bg-teal-50"
                  >
                    <Search className="h-3.5 w-3.5 text-teal-700" />
                    {t('Find Nearby Stock', 'নিকটস্থ মজুদ দেখুন')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectForSafetyScreen(item.searchQuery, item.brandName)}
                    className="btn-primary py-2 px-3 text-xs"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t('Screen Safety (9 Checks)', 'নিরাপত্তা যাচাই (৯ দফা)')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Clinical Verification Guardrail */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-2 text-[11px] text-slate-600">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              {t(
                'Clinical Safety Boundary: Prescription preview never authorizes dispensing, alters prescribed dosages, or substitutes brands. Always present the original signed prescription to a licensed pharmacist or physician.',
                'নিরাপত্তা সীমারেখা: প্রেসক্রিপশন প্রিভিউ কখনোই ওষুধ গ্রহণের অনুমোদন দেয় না, ডোজ পরিবর্তন করে না বা ওষুধ বদলায় না। সর্বদা মূল স্বাক্ষরিত প্রেসক্রিপশন নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসককে দেখান।'
              )}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500">
            {t(
              'Selecting an item enables "Valid Prescription Attached" in Safety Screening.',
              'যেকোনো ওষুধ নির্বাচন করলে নিরাপত্তা স্ক্রিনিং-এ "বৈধ প্রেসক্রিপশন সংযুক্ত" চালু হবে।'
            )}
          </span>
          <button type="button" onClick={onClose} className="btn-secondary py-2 text-xs">
            {t('Close', 'বন্ধ করুন')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionUploadModal;
