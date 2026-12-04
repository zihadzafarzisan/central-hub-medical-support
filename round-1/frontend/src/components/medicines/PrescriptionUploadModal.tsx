import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileScan,
  FileText,
  Search,
  ShieldCheck,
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
      if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);
    };
  }, [uploadedPreviewUrl]);

  if (!isOpen) return null;

  const activeSample: PrescriptionOcrSample =
    PRESCRIPTION_OCR_SAMPLES.find((s) => s.id === selectedSampleId) ?? PRESCRIPTION_OCR_SAMPLES[0];

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);

    const isImage = file.type.startsWith('image/');
    setUploadedFileName(file.name);
    setUploadedFileType(isImage ? 'image' : 'pdf');
    setUploadedPreviewUrl(isImage ? URL.createObjectURL(file) : null);
  };

  const handleClearUpload = () => {
    if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);
    setUploadedFileName(null);
    setUploadedFileType(null);
    setUploadedPreviewUrl(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-upload-modal-title"
    >
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Clean Modal Header */}
        <div className="bg-[#0B5E6B] px-5 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <FileScan className="h-5 w-5 shrink-0" />
            <div>
              <h3 id="rx-upload-modal-title" className="font-serif text-base font-semibold">
                {t('Upload Prescription', 'প্রেসক্রিপশন আপলোড')}
              </h3>
              <p className="text-xs text-teal-100">
                {t(
                  'Local browser preview only — files never leave your device',
                  'শুধু ব্রাউজার প্রিভিউ — ফাইল কখনো সার্ভারে পাঠানো হয় না'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md hover:bg-white/15"
            aria-label={t('Close', 'বন্ধ করুন')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* File Upload Preview */}
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm">
                <p className="font-semibold text-[#0F2942]">
                  {t('Choose Prescription Photo or PDF', 'প্রেসক্রিপশনের ছবি বা পিডিএফ বাছুন')}
                </p>
                <p className="text-xs text-slate-500">
                  {t('JPG, PNG, WebP, or PDF (Round 1 offline preview)', 'JPG, PNG, WebP বা PDF (রাউন্ড ১ অফলাইন প্রিভিউ)')}
                </p>
              </div>
              <label className="btn-secondary min-h-[38px] px-3 text-xs cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#0B5E6B]" />
                {t('Choose File', 'ফাইল বাছুন')}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleLocalFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {uploadedFileName && (
              <div className="rounded-md bg-white border border-slate-200 p-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {uploadedFileType === 'image' && uploadedPreviewUrl ? (
                    <img
                      src={uploadedPreviewUrl}
                      alt={uploadedFileName}
                      className="h-12 w-12 rounded object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <FileText className="h-8 w-8 text-[#0B5E6B] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F2942] flex items-center gap-1 truncate">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      {uploadedFileName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t('Preview ready. Use a sample below to test stock & safety.', 'প্রিভিউ প্রস্তুত। নিচের নমুনা থেকে ওষুধ যাচাই করুন।')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearUpload}
                  className="text-xs font-semibold text-slate-500 hover:text-red-700 shrink-0"
                >
                  {t('Remove', 'মুছুন')}
                </button>
              </div>
            )}
          </div>

          {/* 3 Sample Prescriptions */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              {t('Simulated Sample Prescriptions', 'সিমুলেটেড প্রেসক্রিপশন নমুনা')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESCRIPTION_OCR_SAMPLES.map((sample) => {
                const isActive = sample.id === activeSample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`rounded-md border p-2.5 text-left transition-colors ${
                      isActive
                        ? 'bg-[#EBF5F6] border-[#0B5E6B]'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#0F2942]">
                      {lang === 'bn' ? sample.titleBn : sample.titleEn}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {sample.items.length} {t('medicines', 'টি ওষুধ')} · {sample.date}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Sample Summary & Extracted Medicines */}
          <div className="space-y-2">
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
              <strong className="text-[#0F2942]">{activeSample.doctorName}</strong> ({activeSample.bmdcReg}) ·{' '}
              {activeSample.hospital} —{' '}
              {lang === 'bn' ? activeSample.patientHintBn : activeSample.patientHintEn}
            </p>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {activeSample.items.map((item) => (
                <div
                  key={`${activeSample.id}-${item.brandName}`}
                  className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F2942]">
                      {item.brandName}{' '}
                      <span className="text-xs font-normal text-slate-500">({item.genericName})</span>
                    </p>
                    <p className="text-xs text-slate-500">{item.dosageNote}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectForSearch(item.searchQuery, item.brandName, true)}
                      className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-xs"
                    >
                      <Search className="h-3.5 w-3.5 text-[#0B5E6B]" />
                      {t('Find Stock', 'মজুদ দেখুন')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectForSafetyScreen(item.searchQuery, item.brandName)}
                      className="btn-primary min-h-[36px] px-2.5 py-1.5 text-xs"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t('Check Safety', 'নিরাপত্তা যাচাই')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Single Guardrail Notice */}
          <div className="clinical-notice-warn flex items-start gap-2 text-xs">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              {t(
                'Preview only — never authorizes dispensing, changes dosages, or substitutes brands. Always present the original signed prescription to a licensed pharmacist or physician.',
                'শুধু প্রিভিউ — কখনো ওষুধ অনুমোদন, ডোজ পরিবর্তন বা বিকল্প নির্ধারণ করে না। সর্বদা মূল স্বাক্ষরিত প্রেসক্রিপশন নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসককে দেখান।'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionUploadModal;
