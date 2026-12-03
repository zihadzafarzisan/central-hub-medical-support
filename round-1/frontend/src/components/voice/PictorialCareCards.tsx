import React from 'react';
import { BookOpenCheck, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PictorialCareCardsProps, PictorialIconKey } from '../../types/healthcare';

const PictorialIllustration: React.FC<{ iconKey: PictorialIconKey }> = ({ iconKey }) => {
  switch (iconKey) {
    case 'ors':
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="ORS Hydration">
          <rect width="140" height="96" rx="14" fill="#ecfeff" />
          {/* ORS Packet */}
          <rect
            x="16"
            y="22"
            width="34"
            height="46"
            rx="6"
            fill="#0d9488"
            stroke="#0f766e"
            strokeWidth="2"
          />
          <rect x="21" y="30" width="24" height="14" rx="3" fill="#ffffff" />
          <text x="33" y="40" textAnchor="middle" fontSize="8" fontWeight="900" fill="#0f766e">
            ORS
          </text>
          <path d="M 27 54 L 39 54 M 33 48 L 33 60" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />

          {/* Plus sign */}
          <path d="M 60 48 L 70 48 M 65 43 L 65 53" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />

          {/* Clean Water Glass + Spoon */}
          <path
            d="M 82 26 L 116 26 L 111 74 C 111 77 108 79 105 79 L 93 79 C 90 79 87 77 87 74 Z"
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth="2.5"
          />
          <path
            d="M 85 44 L 113 44 L 110 73 C 110 75 108 76 105 76 L 93 76 C 90 76 88 75 88 73 Z"
            fill="#38bdf8"
            opacity="0.75"
          />
          {/* Stirring spoon */}
          <line x1="108" y1="16" x2="96" y2="66" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="95" cy="67" rx="5" ry="3" fill="#475569" />
          {/* Droplet */}
          <path d="M 125 32 C 125 32 131 40 131 44 A 6 6 0 1 1 119 44 C 119 40 125 32 125 32 Z" fill="#0284c7" />
        </svg>
      );

    case 'medicine_schedule':
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="Morning Noon Night Dosage">
          <rect width="140" height="96" rx="14" fill="#fffbeb" />
          {/* Morning Sun */}
          <g transform="translate(28, 34)">
            <circle cx="0" cy="0" r="10" fill="#f59e0b" />
            <g stroke="#d97706" strokeWidth="2.2" strokeLinecap="round">
              <line x1="0" y1="-16" x2="0" y2="-13" />
              <line x1="0" y1="13" x2="0" y2="16" />
              <line x1="-16" y1="0" x2="-13" y2="0" />
              <line x1="13" y1="0" x2="16" y2="0" />
            </g>
            <rect x="-9" y="24" width="18" height="9" rx="4.5" fill="#0f766e" />
          </g>

          {/* Noon Sun + Cloud */}
          <g transform="translate(70, 34)">
            <circle cx="-3" cy="-2" r="9" fill="#fb923c" />
            <path d="M -8 9 C -8 4 -2 2 3 4 C 8 2 14 5 14 10 C 14 13 11 15 8 15 L -4 15 C -7 15 -8 12 -8 9 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="-9" y="24" width="18" height="9" rx="4.5" fill="#0f766e" />
          </g>

          {/* Night Crescent Moon */}
          <g transform="translate(112, 34)">
            <path
              d="M 4 -11 A 12 12 0 1 0 4 11 A 9 9 0 1 1 4 -11 Z"
              fill="#334155"
            />
            <circle cx="8" cy="-6" r="1.8" fill="#f59e0b" />
            <rect x="-9" y="24" width="18" height="9" rx="4.5" fill="#0f766e" />
          </g>

          {/* Divider lines */}
          <line x1="49" y1="18" x2="49" y2="78" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="91" y1="18" x2="91" y2="78" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );

    case 'rest':
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="Rest and Fever Check">
          <rect width="140" height="96" rx="14" fill="#f0fdf4" />
          {/* Bed Frame */}
          <rect x="20" y="54" width="84" height="14" rx="4" fill="#0f766e" />
          <rect x="20" y="42" width="8" height="36" rx="3" fill="#115e59" />
          <rect x="96" y="54" width="8" height="24" rx="3" fill="#115e59" />
          {/* Pillow & Blanket */}
          <rect x="30" y="45" width="18" height="9" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="40" cy="41" r="7" fill="#f2c6a5" />
          <path d="M 48 45 C 66 43 88 45 96 54 L 48 54 Z" fill="#14b8a6" />
          {/* Zzz & Thermometer */}
          <text x="64" y="34" fontSize="11" fontWeight="900" fill="#0f766e">
            Z z z
          </text>
          {/* Thermometer */}
          <rect x="114" y="22" width="10" height="44" rx="5" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
          <circle cx="119" cy="64" r="7" fill="#ef4444" />
          <rect x="117" y="36" width="4" height="26" rx="2" fill="#ef4444" />
        </svg>
      );

    case 'qr_card':
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="Carry QR Health Card">
          <rect width="140" height="96" rx="14" fill="#f0fdfa" />
          {/* Printed Paper Card */}
          <rect
            x="22"
            y="16"
            width="96"
            height="64"
            rx="10"
            fill="#ffffff"
            stroke="#0f766e"
            strokeWidth="2.5"
          />
          <rect x="22" y="16" width="96" height="16" rx="8" fill="#0f766e" />
          <circle cx="34" cy="24" r="4" fill="#ffffff" />
          <rect x="42" y="22" width="42" height="4" rx="2" fill="#99f6e4" />

          {/* Bold QR Block */}
          <rect x="32" y="40" width="28" height="28" rx="3" fill="#0f172a" />
          <rect x="35" y="43" width="8" height="8" fill="#ffffff" />
          <rect x="37" y="45" width="4" height="4" fill="#0f172a" />
          <rect x="49" y="43" width="8" height="8" fill="#ffffff" />
          <rect x="51" y="45" width="4" height="4" fill="#0f172a" />
          <rect x="35" y="57" width="8" height="8" fill="#ffffff" />
          <rect x="37" y="59" width="4" height="4" fill="#0f172a" />
          <rect x="49" y="57" width="4" height="4" fill="#ffffff" />
          <rect x="54" y="61" width="4" height="4" fill="#ffffff" />

          {/* Patient lines on card */}
          <rect x="68" y="43" width="38" height="5" rx="2.5" fill="#0f766e" />
          <rect x="68" y="53" width="30" height="4" rx="2" fill="#94a3b8" />
          <rect x="68" y="62" width="24" height="4" rx="2" fill="#cbd5e1" />
        </svg>
      );

    case 'doctor_visit':
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="Consult Licensed Doctor">
          <rect width="140" height="96" rx="14" fill="#eef2ff" />
          {/* Doctor Portrait */}
          <circle cx="62" cy="34" r="14" fill="#f2c6a5" />
          <path d="M 48 32 C 48 20 76 20 76 32 C 72 25 52 25 48 32 Z" fill="#1e293b" />
          <path
            d="M 36 80 C 38 58 48 52 62 52 C 76 52 86 58 88 80 Z"
            fill="#ffffff"
            stroke="#0f766e"
            strokeWidth="2.2"
          />
          {/* Stethoscope */}
          <path
            d="M 52 54 C 52 68 72 68 72 54"
            fill="none"
            stroke="#334155"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="62" cy="68" r="4" fill="#0f766e" />

          {/* Verified Medical Shield */}
          <g transform="translate(106, 48)">
            <circle cx="0" cy="0" r="16" fill="#0f766e" />
            <rect x="-3" y="-9" width="6" height="18" rx="1.5" fill="#ffffff" />
            <rect x="-9" y="-3" width="18" height="6" rx="1.5" fill="#ffffff" />
          </g>
        </svg>
      );

    case 'emergency_999':
    default:
      return (
        <svg viewBox="0 0 140 96" className="h-24 w-full" role="img" aria-label="Call 999 Emergency">
          <rect width="140" height="96" rx="14" fill="#fef2f2" />
          {/* Flashing Siren */}
          <rect x="44" y="18" width="16" height="8" rx="4" fill="#dc2626" />
          <line x1="52" y1="10" x2="52" y2="14" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="38" y1="14" x2="41" y2="17" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="66" y1="14" x2="63" y2="17" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />

          {/* Ambulance Body */}
          <path
            d="M 18 32 C 18 28 21 26 25 26 L 68 26 L 82 42 L 88 46 C 91 47 92 50 92 53 L 92 68 L 18 68 Z"
            fill="#ffffff"
            stroke="#dc2626"
            strokeWidth="2.5"
          />
          <rect x="18" y="54" width="74" height="6" fill="#dc2626" />
          {/* Medical cross on ambulance */}
          <rect x="38" y="32" width="6" height="16" rx="1" fill="#dc2626" />
          <rect x="33" y="37" width="16" height="6" rx="1" fill="#dc2626" />
          {/* Wheels */}
          <circle cx="34" cy="70" r="8" fill="#1e293b" />
          <circle cx="34" cy="70" r="3" fill="#cbd5e1" />
          <circle cx="74" cy="70" r="8" fill="#1e293b" />
          <circle cx="74" cy="70" r="3" fill="#cbd5e1" />

          {/* Bold 999 Pill */}
          <rect x="96" y="24" width="36" height="44" rx="10" fill="#dc2626" />
          <text x="114" y="45" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
            999
          </text>
          <text x="114" y="59" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fecaca">
            SOS
          </text>
        </svg>
      );
  }
};

export const PictorialCareCards: React.FC<PictorialCareCardsProps> = ({
  instructions,
  onSpeakInstruction,
  speakingId,
}) => {
  const { lang, t } = useApp();

  return (
    <section className="card-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="h-5 w-5 text-teal-700" />
            {t(
              'Pictorial Care Guide (Visual & Audio for Non-Literate Patients)',
              'ছবিসহ স্বাস্থ্য নির্দেশিকা (পড়তে না পারলেও সহজে বোঝা ও শোনা যাবে)'
            )}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {t(
              'Tap "Listen" on any picture card to hear simple step-by-step guidance read aloud.',
              'যেকোনো ছবির নিচে "শুনুন" বাটনে চাপ দিলে সহজ বাংলায় নির্দেশনা শোনা যাবে।'
            )}
          </p>
        </div>
        <span className="badge-simulated self-start sm:self-center">
          {t('Audio-First Care Cards', 'অডিও-সহায়তাপ্রাপ্ত চিত্র কার্ড')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {instructions.map((item) => {
          const isPlaying = speakingId === item.id;
          return (
            <article
              key={item.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                item.urgent
                  ? 'border-red-300 bg-red-50/70 shadow-sm'
                  : isPlaying
                    ? 'border-teal-500 bg-teal-50/60 ring-2 ring-teal-500/40 shadow-md'
                    : 'border-slate-200 bg-white hover:border-teal-300 hover:shadow-card'
              }`}
            >
              <div className="space-y-3">
                {/* Bold SVG Pictorial Graphic */}
                <div className="overflow-hidden rounded-xl border border-slate-200/70">
                  <PictorialIllustration iconKey={item.iconKey} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`text-sm sm:text-base font-extrabold leading-snug ${
                        item.urgent ? 'text-red-900' : 'text-slate-900'
                      }`}
                    >
                      {lang === 'bn' ? item.titleBn : item.titleEn}
                    </h3>
                    {item.urgent && (
                      <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                        {t('Urgent', 'জরুরি')}
                      </span>
                    )}
                  </div>

                  <p
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      item.urgent
                        ? 'bg-red-100/90 text-red-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {lang === 'bn' ? item.visualCueBn : item.visualCueEn}
                  </p>
                </div>
              </div>

              {/* One-Tap Audio Listen Button */}
              <button
                type="button"
                onClick={() => onSpeakInstruction(item)}
                aria-pressed={isPlaying}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-extrabold transition ${
                  item.urgent
                    ? isPlaying
                      ? 'bg-red-800 text-white shadow-sm'
                      : 'bg-red-600 text-white hover:bg-red-700 shadow-sm'
                    : isPlaying
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'bg-teal-700 text-white hover:bg-teal-800 shadow-sm'
                }`}
              >
                <Volume2 className={`h-4 w-4 ${isPlaying ? 'animate-pulse' : ''}`} />
                <span>
                  {isPlaying
                    ? t('Speaking Guidance...', 'নির্দেশনা শোনানো হচ্ছে...')
                    : t('Listen to Card', 'এই কার্ডটি শুনুন')}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default PictorialCareCards;
