import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Hand,
  HeartPulse,
  PhoneCall,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BODY_PART_OPTIONS } from '../../data/mockData';
import {
  BodyPartId,
  InteractiveBodyMapProps,
  PainSeverity,
} from '../../types/healthcare';

const SEVERITY_META: Record<
  PainSeverity,
  {
    labelEn: string;
    labelBn: string;
    fillHex: string;
    strokeHex: string;
    pillClass: string;
    activeBtnClass: string;
  }
> = {
  mild: {
    labelEn: 'Mild',
    labelBn: 'হালকা',
    fillHex: '#f59e0b',
    strokeHex: '#b45309',
    pillClass: 'bg-amber-100 text-amber-900 border-amber-300',
    activeBtnClass: 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm',
  },
  moderate: {
    labelEn: 'Moderate',
    labelBn: 'মাঝারি',
    fillHex: '#ea580c',
    strokeHex: '#9a3412',
    pillClass: 'bg-orange-100 text-orange-900 border-orange-300',
    activeBtnClass: 'bg-orange-600 text-white border-orange-700 shadow-sm',
  },
  severe: {
    labelEn: 'Severe',
    labelBn: 'তীব্র',
    fillHex: '#dc2626',
    strokeHex: '#991b1b',
    pillClass: 'bg-red-100 text-red-900 border-red-300',
    activeBtnClass: 'bg-red-600 text-white border-red-700 shadow-sm',
  },
};

const PAIN_BEACON_COORDS: Record<BodyPartId, { cx: number; cy: number }> = {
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

  const getPain = (partId: BodyPartId) =>
    selectedPains.find((item) => item.partId === partId);

  const hasSevereRedFlagZone = selectedPains.some((pain) => {
    const meta = BODY_PART_OPTIONS.find((opt) => opt.id === pain.partId);
    return meta?.isRedFlagZone && pain.severity === 'severe';
  });

  const handleSvgKeyDown = (e: React.KeyboardEvent, partId: BodyPartId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectPart(partId);
    }
  };

  const getZoneFill = (partId: BodyPartId) => {
    const pain = getPain(partId);
    if (pain) {
      if (pain.severity === 'severe') return 'rgba(220, 38, 38, 0.34)';
      if (pain.severity === 'moderate') return 'rgba(234, 88, 12, 0.30)';
      return 'rgba(245, 158, 11, 0.28)';
    }
    if (activePart === partId) return 'rgba(13, 148, 136, 0.22)';
    return 'rgba(203, 213, 225, 0.35)';
  };

  const getZoneStroke = (partId: BodyPartId) => {
    const pain = getPain(partId);
    if (pain) return SEVERITY_META[pain.severity].strokeHex;
    if (activePart === partId) return '#0f766e';
    return '#64748b';
  };

  const focusedPartId: BodyPartId | null =
    activePart ?? (selectedPains.length > 0 ? selectedPains[selectedPains.length - 1].partId : null);
  const focusedMeta = focusedPartId
    ? BODY_PART_OPTIONS.find((opt) => opt.id === focusedPartId) ?? null
    : null;
  const focusedPain = focusedPartId ? getPain(focusedPartId) : undefined;

  return (
    <div className="card-surface p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Hand className="h-5 w-5 text-teal-700" />
            {t('Tap Where It Hurts — Interactive Body Map', 'কোথায় ব্যথা দেখান — ইন্টারেক্টিভ বডি ম্যাপ')}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {t(
              'Touch any body area on the diagram or tap a button beside it to mark discomfort and set Mild / Moderate / Severe intensity.',
              'ছবির যেকোনো অংশে অথবা পাশের বাটনে চাপ দিয়ে ব্যথার জায়গা ও তীব্রতা (হালকা / মাঝারি / তীব্র) চিহ্নিত করুন।'
            )}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
          <HeartPulse className="h-3.5 w-3.5" />
          {t(
            `${selectedPains.length} area${selectedPains.length === 1 ? '' : 's'} marked`,
            `${selectedPains.length}টি অংশ চিহ্নিত`
          )}
        </span>
      </div>

      {/* Severe Chest / Lungs Red-Flag Warning */}
      {hasSevereRedFlagZone && (
        <div
          role="alert"
          className="rounded-xl border-2 border-red-400 bg-red-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertOctagon className="h-5 w-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-red-900">
                {t(
                  'Red-Flag Zone Alert: Severe Chest or Breathing Discomfort Selected',
                  'জরুরি বিপদচিহ্ন: বুকে বা শ্বাসপ্রশ্বাসে তীব্র কষ্ট চিহ্নিত হয়েছে'
                )}
              </p>
              <p className="text-xs text-red-800">
                {t(
                  'Severe chest pain or severe breathing trouble requires immediate emergency medical attention. Do not delay—call 999 or escalate right away.',
                  'তীব্র বুকে ব্যথা বা শ্বাসকষ্টে অবিলম্বে জরুরি চিকিৎসা প্রয়োজন। দেরি না করে এখনই ৯৯৯-এ কল করুন।'
                )}
              </p>
            </div>
          </div>
          <a
            href="tel:999"
            className="btn-emergency py-2 px-3.5 text-xs shrink-0 self-start sm:self-center"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {t('Call 999 Now', 'এখনই ৯৯৯ কল করুন')}
          </a>
        </div>
      )}

      {/* Main Split: SVG Silhouette + Accessible Zone Selector List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Human Body SVG */}
        <div className="lg:col-span-5 flex flex-col items-center rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3">
          <svg
            viewBox="0 0 220 340"
            className="w-full max-w-[235px] h-auto select-none"
            role="group"
            aria-label={t(
              'Interactive front human body pain map',
              'ব্যথা চিহ্নিত করার মানবদেহের ছবি'
            )}
          >
            {/* Subtle clinical guide grid */}
            <circle cx="110" cy="170" r="100" fill="#f1f5f9" opacity="0.65" />

            {/* HEAD & EYES */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Head and Eyes', 'মাথা ও চোখ')}
              aria-pressed={Boolean(getPain('head'))}
              onClick={() => onSelectPart('head')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'head')}
              className="cursor-pointer focus:outline-none"
            >
              <ellipse
                cx="110"
                cy="38"
                rx="22"
                ry="26"
                fill={getZoneFill('head')}
                stroke={getZoneStroke('head')}
                strokeWidth={activePart === 'head' || getPain('head') ? 2.5 : 1.6}
              />
              <text
                x="110"
                y="42"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Head', 'মাথা')}
              </text>
            </g>

            {/* THROAT & NECK */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Throat and Neck', 'গলা ও ঘাড়')}
              aria-pressed={Boolean(getPain('throat'))}
              onClick={() => onSelectPart('throat')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'throat')}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x="96"
                y="65"
                width="28"
                height="21"
                rx="8"
                fill={getZoneFill('throat')}
                stroke={getZoneStroke('throat')}
                strokeWidth={activePart === 'throat' || getPain('throat') ? 2.5 : 1.6}
              />
              <text
                x="110"
                y="79"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Throat', 'গলা')}
              </text>
            </g>

            {/* ARMS & SHOULDERS (Left & Right) */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Arms and Shoulders', 'হাত ও কাঁধ')}
              aria-pressed={Boolean(getPain('arms'))}
              onClick={() => onSelectPart('arms')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'arms')}
              className="cursor-pointer focus:outline-none"
            >
              {/* Left Arm */}
              <path
                d="M 70 92 C 52 94 42 108 38 134 L 30 184 C 29 192 36 197 43 195 C 49 194 52 188 54 180 L 62 138 L 70 124 Z"
                fill={getZoneFill('arms')}
                stroke={getZoneStroke('arms')}
                strokeWidth={activePart === 'arms' || getPain('arms') ? 2.5 : 1.6}
              />
              {/* Right Arm */}
              <path
                d="M 150 92 C 168 94 178 108 182 134 L 190 184 C 191 192 184 197 177 195 C 171 194 168 188 166 180 L 158 138 L 150 124 Z"
                fill={getZoneFill('arms')}
                stroke={getZoneStroke('arms')}
                strokeWidth={activePart === 'arms' || getPain('arms') ? 2.5 : 1.6}
              />
              <text
                x="44"
                y="165"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Arms', 'হাত')}
              </text>
            </g>

            {/* UPPER TORSO BASE */}
            <path
              d="M 72 88 L 148 88 L 144 142 L 76 142 Z"
              fill="#e2e8f0"
              opacity="0.35"
              pointerEvents="none"
            />

            {/* LUNGS & BREATHING (Bilateral lobes flanking center chest) */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Lungs and Breathing', 'ফুসফুস ও শ্বাসপ্রশ্বাস')}
              aria-pressed={Boolean(getPain('lungs'))}
              onClick={() => onSelectPart('lungs')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'lungs')}
              className="cursor-pointer focus:outline-none"
            >
              <path
                d="M 74 94 C 74 90 88 90 92 98 L 92 136 C 84 139 74 134 74 124 Z"
                fill={getZoneFill('lungs')}
                stroke={getZoneStroke('lungs')}
                strokeWidth={activePart === 'lungs' || getPain('lungs') ? 2.5 : 1.6}
              />
              <path
                d="M 146 94 C 146 90 132 90 128 98 L 128 136 C 136 139 146 134 146 124 Z"
                fill={getZoneFill('lungs')}
                stroke={getZoneStroke('lungs')}
                strokeWidth={activePart === 'lungs' || getPain('lungs') ? 2.5 : 1.6}
              />
              <text
                x="137"
                y="120"
                textAnchor="middle"
                fontSize="6.8"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Lungs', 'ফুসফুস')}
              </text>
            </g>

            {/* CHEST & HEART (Center Cardiac Zone) */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Chest and Heart', 'বুক ও হৃদযন্ত্র')}
              aria-pressed={Boolean(getPain('chest'))}
              onClick={() => onSelectPart('chest')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'chest')}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x="93"
                y="93"
                width="34"
                height="46"
                rx="12"
                fill={getZoneFill('chest')}
                stroke={getZoneStroke('chest')}
                strokeWidth={activePart === 'chest' || getPain('chest') ? 2.6 : 1.7}
              />
              <text
                x="110"
                y="119"
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Chest', 'বুক')}
              </text>
            </g>

            {/* STOMACH & ABDOMEN */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Stomach and Abdomen', 'পেট ও তলপেট')}
              aria-pressed={Boolean(getPain('abdomen'))}
              onClick={() => onSelectPart('abdomen')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'abdomen')}
              className="cursor-pointer focus:outline-none"
            >
              <path
                d="M 77 143 L 143 143 L 141 190 C 141 198 132 204 110 204 C 88 204 79 198 79 190 Z"
                fill={getZoneFill('abdomen')}
                stroke={getZoneStroke('abdomen')}
                strokeWidth={activePart === 'abdomen' || getPain('abdomen') ? 2.5 : 1.6}
              />
              <text
                x="110"
                y="175"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Abdomen', 'পেট')}
              </text>
            </g>

            {/* LEGS & JOINTS (Left & Right) */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t('Legs and Joints', 'পা ও হাঁটু')}
              aria-pressed={Boolean(getPain('legs'))}
              onClick={() => onSelectPart('legs')}
              onKeyDown={(e) => handleSvgKeyDown(e, 'legs')}
              className="cursor-pointer focus:outline-none"
            >
              {/* Left Leg */}
              <path
                d="M 80 205 L 106 205 L 102 318 C 102 325 95 329 88 329 C 81 329 76 325 76 318 Z"
                fill={getZoneFill('legs')}
                stroke={getZoneStroke('legs')}
                strokeWidth={activePart === 'legs' || getPain('legs') ? 2.5 : 1.6}
              />
              {/* Right Leg */}
              <path
                d="M 114 205 L 140 205 L 144 318 C 144 325 139 329 132 329 C 125 329 118 325 118 318 Z"
                fill={getZoneFill('legs')}
                stroke={getZoneStroke('legs')}
                strokeWidth={activePart === 'legs' || getPain('legs') ? 2.5 : 1.6}
              />
              <text
                x="130"
                y="268"
                textAnchor="middle"
                fontSize="8"
                fontWeight="700"
                fill="#1e293b"
                pointerEvents="none"
              >
                {t('Legs', 'পা')}
              </text>
            </g>

            {/* PULSING PAIN BEACONS FOR SELECTED ZONES */}
            {selectedPains.map((pain) => {
              const coord = PAIN_BEACON_COORDS[pain.partId];
              const sev = SEVERITY_META[pain.severity];
              return (
                <g key={pain.partId} pointerEvents="none">
                  <circle
                    cx={coord.cx}
                    cy={coord.cy}
                    r="11"
                    fill={sev.fillHex}
                    opacity="0.4"
                    className="animate-pain-ping"
                  />
                  <circle
                    cx={coord.cx}
                    cy={coord.cy}
                    r="6"
                    fill={sev.fillHex}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>

          {/* Compact Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              {t('Mild', 'হালকা')}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
              {t('Moderate', 'মাঝারি')}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
              {t('Severe', 'তীব্র')}
            </span>
          </div>
        </div>

        {/* Right: Accessible Body Part Buttons + Intensity Selector */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="grid grid-cols-1 gap-2">
            {BODY_PART_OPTIONS.map((part) => {
              const pain = getPain(part.id);
              const isFocused = focusedPartId === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => onSelectPart(part.id)}
                  aria-pressed={Boolean(pain)}
                  className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition flex items-center justify-between gap-2.5 ${
                    pain
                      ? pain.severity === 'severe'
                        ? 'bg-red-50 border-red-300 ring-1 ring-red-300'
                        : pain.severity === 'moderate'
                          ? 'bg-orange-50 border-orange-300'
                          : 'bg-amber-50 border-amber-300'
                      : isFocused
                        ? 'bg-teal-50 border-teal-400'
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-teal-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {lang === 'bn' ? part.labelBn : part.labelEn}
                      </span>
                      {part.isRedFlagZone && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-red-700 shrink-0">
                          {t('Priority', 'অগ্রাধিকার')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-bn leading-snug mt-0.5">
                      {part.regionalHint}
                    </p>
                  </div>

                  {pain ? (
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                        SEVERITY_META[pain.severity].pillClass
                      }`}
                    >
                      {lang === 'bn'
                        ? SEVERITY_META[pain.severity].labelBn
                        : SEVERITY_META[pain.severity].labelEn}
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] font-semibold text-teal-700">
                      + {t('Tap', 'চাপুন')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Focused Part Intensity Control Card */}
          {focusedMeta && focusedPain ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700">
                    {t('Adjust Pain Intensity', 'ব্যথার তীব্রতা নির্বাচন করুন')}
                  </p>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {lang === 'bn' ? focusedMeta.labelBn : focusedMeta.labelEn}{' '}
                    <span className="text-xs font-medium text-slate-500">
                      ({lang === 'bn' ? focusedMeta.clinicalAreaBn : focusedMeta.clinicalAreaEn})
                    </span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onRemovePart(focusedMeta.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t('Clear', 'মুছুন')}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['mild', 'moderate', 'severe'] as PainSeverity[]).map((sev) => {
                  const isCurrent = focusedPain.severity === sev;
                  const meta = SEVERITY_META[sev];
                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => onSetSeverity(focusedMeta.id, sev)}
                      aria-pressed={isCurrent}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-extrabold transition ${
                        isCurrent
                          ? meta.activeBtnClass
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {lang === 'bn' ? meta.labelBn : meta.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs text-slate-600 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
              <span>
                {t(
                  'Tap any zone on the human body illustration (or any button above) to mark pain and select Mild, Moderate, or Severe intensity.',
                  'ব্যথা চিহ্নিত করতে মানবদেহের ছবিতে অথবা উপরের যেকোনো অংশে চাপ দিন এবং হালকা, মাঝারি বা তীব্র মাত্রা বেছে নিন।'
                )}
              </span>
            </div>
          )}

          {/* Selected Summary Pills */}
          {selectedPains.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-500 mr-1">
                {t('Marked:', 'চিহ্নিত:')}
              </span>
              {selectedPains.map((p) => {
                const opt = BODY_PART_OPTIONS.find((o) => o.id === p.partId);
                if (!opt) return null;
                return (
                  <span
                    key={p.partId}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${
                      SEVERITY_META[p.severity].pillClass
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPart(p.partId)}
                      className="hover:underline"
                    >
                      {lang === 'bn' ? opt.labelBn : opt.labelEn} •{' '}
                      {lang === 'bn'
                        ? SEVERITY_META[p.severity].labelBn
                        : SEVERITY_META[p.severity].labelEn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemovePart(p.partId)}
                      aria-label={`Remove ${opt.labelEn}`}
                      className="hover:opacity-75"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveBodyMap;
