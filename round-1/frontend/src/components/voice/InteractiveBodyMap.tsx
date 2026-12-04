import React from 'react';
import { AlertOctagon, PhoneCall, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BODY_PART_OPTIONS } from '../../data/mockData';
import { BodyPartId, InteractiveBodyMapProps, PainSeverity } from '../../types/healthcare';

const SEVERITY_META: Record<
  PainSeverity,
  { labelEn: string; labelBn: string; fillHex: string; strokeHex: string; pillClass: string; activeBtnClass: string }
> = {
  mild: {
    labelEn: 'Mild',
    labelBn: 'হালকা',
    fillHex: '#d97706',
    strokeHex: '#92400e',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-300',
    activeBtnClass: 'bg-amber-700 text-white border-amber-800',
  },
  moderate: {
    labelEn: 'Moderate',
    labelBn: 'মাঝারি',
    fillHex: '#ea580c',
    strokeHex: '#9a3412',
    pillClass: 'bg-orange-50 text-orange-900 border-orange-300',
    activeBtnClass: 'bg-orange-700 text-white border-orange-800',
  },
  severe: {
    labelEn: 'Severe',
    labelBn: 'তীব্র',
    fillHex: '#b91c1c',
    strokeHex: '#991b1b',
    pillClass: 'bg-red-50 text-red-900 border-red-300',
    activeBtnClass: 'bg-[#B91C1C] text-white border-red-800',
  },
};

const PAIN_BEACONS: Record<BodyPartId, { cx: number; cy: number }> = {
  head: { cx: 110, cy: 38 },
  throat: { cx: 110, cy: 76 },
  chest: { cx: 110, cy: 116 },
  lungs: { cx: 132, cy: 112 },
  abdomen: { cx: 110, cy: 162 },
  arms: { cx: 52, cy: 142 },
  legs: { cx: 88, cy: 256 },
};

export const InteractiveBodyMap: React.FC<InteractiveBodyMapProps> = ({
  selectedPains,
  activePart,
  onSelectPart,
  onSetSeverity,
  onRemovePart,
}) => {
  const { lang, t } = useApp();
  const getPain = (id: BodyPartId) => selectedPains.find((item) => item.partId === id);

  const hasSevereRedFlagZone = selectedPains.some((pain) => {
    const meta = BODY_PART_OPTIONS.find((opt) => opt.id === pain.partId);
    return meta?.isRedFlagZone && pain.severity === 'severe';
  });

  const zoneFill = (id: BodyPartId) => {
    const pain = getPain(id);
    if (pain?.severity === 'severe') return 'rgba(185, 28, 28, 0.30)';
    if (pain?.severity === 'moderate') return 'rgba(234, 88, 12, 0.28)';
    if (pain) return 'rgba(217, 119, 6, 0.26)';
    return activePart === id ? 'rgba(11, 94, 107, 0.20)' : 'rgba(203, 213, 225, 0.35)';
  };

  const zoneStroke = (id: BodyPartId) => {
    const pain = getPain(id);
    if (pain) return SEVERITY_META[pain.severity].strokeHex;
    return activePart === id ? '#0B5E6B' : '#64748b';
  };

  const zoneStrokeWidth = (id: BodyPartId) => (activePart === id || getPain(id) ? 2.5 : 1.6);

  const zoneGroupProps = (id: BodyPartId, label: string) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    'aria-pressed': Boolean(getPain(id)),
    onClick: () => onSelectPart(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectPart(id);
      }
    },
    className: 'cursor-pointer focus:outline-none',
  });

  const focusedPartId = activePart ?? selectedPains[selectedPains.length - 1]?.partId ?? null;
  const focusedMeta = focusedPartId ? BODY_PART_OPTIONS.find((o) => o.id === focusedPartId) ?? null : null;
  const focusedPain = focusedPartId ? getPain(focusedPartId) : undefined;

  return (
    <div className="space-y-3.5">
      {hasSevereRedFlagZone && (
        <div role="alert" className="clinical-notice-danger flex flex-wrap items-center justify-between gap-2 py-2.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-red-900">
            <AlertOctagon className="h-4 w-4 text-[#B91C1C] shrink-0" />
            {t('Severe chest or breathing pain needs immediate emergency care.', 'তীব্র বুকে ব্যথা বা শ্বাসকষ্টে এখনই জরুরি চিকিৎসা নিন।')}
          </span>
          <a href="tel:999" className="btn-emergency py-1.5 px-3 text-xs min-h-[34px]">
            <PhoneCall className="h-3.5 w-3.5" />
            {t('Call 999', '৯৯৯ কল')}
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
        {/* Interactive SVG Silhouette */}
        <div className="sm:col-span-5 flex flex-col items-center rounded-md bg-slate-50 border border-slate-200 p-3">
          <svg viewBox="0 0 220 340" className="w-full max-w-[200px] h-auto select-none" role="group" aria-label={t('Interactive body pain map', 'ব্যথা চিহ্নিত করার মানবদেহের ছবি')}>
            <circle cx="110" cy="170" r="100" fill="#eef3f7" opacity="0.7" />

            <g {...zoneGroupProps('head', t('Head and Eyes', 'মাথা ও চোখ'))}>
              <ellipse cx="110" cy="38" rx="22" ry="26" fill={zoneFill('head')} stroke={zoneStroke('head')} strokeWidth={zoneStrokeWidth('head')} />
              <text x="110" y="42" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Head', 'মাথা')}</text>
            </g>

            <g {...zoneGroupProps('throat', t('Throat and Neck', 'গলা ও ঘাড়'))}>
              <rect x="96" y="65" width="28" height="21" rx="8" fill={zoneFill('throat')} stroke={zoneStroke('throat')} strokeWidth={zoneStrokeWidth('throat')} />
              <text x="110" y="79" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Throat', 'গলা')}</text>
            </g>

            <g {...zoneGroupProps('arms', t('Arms and Shoulders', 'হাত ও কাঁধ'))}>
              <path d="M 70 92 C 52 94 42 108 38 134 L 30 184 C 29 192 36 197 43 195 C 49 194 52 188 54 180 L 62 138 L 70 124 Z" fill={zoneFill('arms')} stroke={zoneStroke('arms')} strokeWidth={zoneStrokeWidth('arms')} />
              <path d="M 150 92 C 168 94 178 108 182 134 L 190 184 C 191 192 184 197 177 195 C 171 194 168 188 166 180 L 158 138 L 150 124 Z" fill={zoneFill('arms')} stroke={zoneStroke('arms')} strokeWidth={zoneStrokeWidth('arms')} />
              <text x="44" y="165" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Arms', 'হাত')}</text>
            </g>

            <path d="M 72 88 L 148 88 L 144 142 L 76 142 Z" fill="#e2e8f0" opacity="0.35" pointerEvents="none" />

            <g {...zoneGroupProps('lungs', t('Lungs and Breathing', 'ফুসফুস ও শ্বাসপ্রশ্বাস'))}>
              <path d="M 74 94 C 74 90 88 90 92 98 L 92 136 C 84 139 74 134 74 124 Z" fill={zoneFill('lungs')} stroke={zoneStroke('lungs')} strokeWidth={zoneStrokeWidth('lungs')} />
              <path d="M 146 94 C 146 90 132 90 128 98 L 128 136 C 136 139 146 134 146 124 Z" fill={zoneFill('lungs')} stroke={zoneStroke('lungs')} strokeWidth={zoneStrokeWidth('lungs')} />
              <text x="137" y="120" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Lungs', 'ফুসফুস')}</text>
            </g>

            <g {...zoneGroupProps('chest', t('Chest and Heart', 'বুক ও হৃদযন্ত্র'))}>
              <rect x="93" y="93" width="34" height="46" rx="12" fill={zoneFill('chest')} stroke={zoneStroke('chest')} strokeWidth={zoneStrokeWidth('chest')} />
              <text x="110" y="119" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0F2942" pointerEvents="none">{t('Chest', 'বুক')}</text>
            </g>

            <g {...zoneGroupProps('abdomen', t('Stomach and Abdomen', 'পেট ও তলপেট'))}>
              <path d="M 77 143 L 143 143 L 141 190 C 141 198 132 204 110 204 C 88 204 79 198 79 190 Z" fill={zoneFill('abdomen')} stroke={zoneStroke('abdomen')} strokeWidth={zoneStrokeWidth('abdomen')} />
              <text x="110" y="175" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Abdomen', 'পেট')}</text>
            </g>

            <g {...zoneGroupProps('legs', t('Legs and Joints', 'পা ও হাঁটু'))}>
              <path d="M 80 205 L 106 205 L 102 318 C 102 325 95 329 88 329 C 81 329 76 325 76 318 Z" fill={zoneFill('legs')} stroke={zoneStroke('legs')} strokeWidth={zoneStrokeWidth('legs')} />
              <path d="M 114 205 L 140 205 L 144 318 C 144 325 139 329 132 329 C 125 329 118 325 118 318 Z" fill={zoneFill('legs')} stroke={zoneStroke('legs')} strokeWidth={zoneStrokeWidth('legs')} />
              <text x="130" y="268" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F2942" pointerEvents="none">{t('Legs', 'পা')}</text>
            </g>

            {selectedPains.map((pain) => {
              const coord = PAIN_BEACONS[pain.partId];
              const sev = SEVERITY_META[pain.severity];
              return (
                <g key={pain.partId} pointerEvents="none">
                  <circle cx={coord.cx} cy={coord.cy} r="11" fill={sev.fillHex} opacity="0.4" className="animate-pain-ping" />
                  <circle cx={coord.cx} cy={coord.cy} r="6" fill={sev.fillHex} stroke="#ffffff" strokeWidth="2" />
                </g>
              );
            })}
          </svg>

          <div className="flex items-center justify-center gap-3 pt-2 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-600" />{t('Mild', 'হালকা')}</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-600" />{t('Moderate', 'মাঝারি')}</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" />{t('Severe', 'তীব্র')}</span>
          </div>
        </div>

        {/* Zone Buttons + Intensity Selector */}
        <div className="sm:col-span-7 space-y-3">
          <div className="grid grid-cols-1 gap-1.5">
            {BODY_PART_OPTIONS.map((part) => {
              const pain = getPain(part.id);
              const isFocused = focusedPartId === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => onSelectPart(part.id)}
                  aria-pressed={Boolean(pain)}
                  className={`w-full text-left rounded-md border px-3 py-2 min-h-[38px] transition-colors flex items-center justify-between gap-2 ${
                    pain
                      ? pain.severity === 'severe'
                        ? 'bg-red-50 border-red-300'
                        : pain.severity === 'moderate'
                          ? 'bg-orange-50 border-orange-300'
                          : 'bg-amber-50 border-amber-300'
                      : isFocused
                        ? 'bg-[#EBF5F6]/70 border-[#0B5E6B]'
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-[#0B5E6B]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-[#0F2942]">{lang === 'bn' ? part.labelBn : part.labelEn}</span>
                    <span className="ml-2 text-[11px] text-slate-500 font-bn">{part.regionalHint}</span>
                  </div>
                  {pain && (
                    <span className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-semibold ${SEVERITY_META[pain.severity].pillClass}`}>
                      {lang === 'bn' ? SEVERITY_META[pain.severity].labelBn : SEVERITY_META[pain.severity].labelEn}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {focusedMeta && focusedPain ? (
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#0F2942]">{lang === 'bn' ? focusedMeta.labelBn : focusedMeta.labelEn}</span>
                <button type="button" onClick={() => onRemovePart(focusedMeta.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#B91C1C]">
                  <Trash2 className="h-3.5 w-3.5" />
                  {t('Clear', 'মুছুন')}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['mild', 'moderate', 'severe'] as PainSeverity[]).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => onSetSeverity(focusedMeta.id, sev)}
                    aria-pressed={focusedPain.severity === sev}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      focusedPain.severity === sev ? SEVERITY_META[sev].activeBtnClass : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {lang === 'bn' ? SEVERITY_META[sev].labelBn : SEVERITY_META[sev].labelEn}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              {t('Tap any body area to mark pain and select Mild, Moderate, or Severe.', 'ব্যথা চিহ্নিত করতে ছবির যেকোনো অংশে চাপ দিন এবং মাত্রা বাছুন।')}
            </p>
          )}
        </div>
      </div>

      {selectedPains.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200">
          {selectedPains.map((p) => {
            const opt = BODY_PART_OPTIONS.find((o) => o.id === p.partId);
            if (!opt) return null;
            return (
              <span key={p.partId} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_META[p.severity].pillClass}`}>
                <button type="button" onClick={() => onSelectPart(p.partId)} className="hover:underline">
                  {lang === 'bn' ? opt.labelBn : opt.labelEn} · {lang === 'bn' ? SEVERITY_META[p.severity].labelBn : SEVERITY_META[p.severity].labelEn}
                </button>
                <button type="button" onClick={() => onRemovePart(p.partId)} aria-label={`Remove ${opt.labelEn}`} className="hover:opacity-75">×</button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InteractiveBodyMap;
