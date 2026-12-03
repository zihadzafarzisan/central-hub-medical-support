import React from 'react';
import {
  AlertOctagon,
  Gauge,
  Globe2,
  Mic,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AnimatedAssistantAvatarProps, AssistantAvatarState } from '../../types/healthcare';

const STATE_CONFIG: Record<
  AssistantAvatarState,
  {
    badgeBg: string;
    ringColor: string;
    cardBorder: string;
    labelEn: string;
    labelBn: string;
  }
> = {
  idle: {
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
    ringColor: 'border-teal-300/70',
    cardBorder: 'border-teal-200/80 bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/40',
    labelEn: 'Ready to Listen',
    labelBn: 'শোনার জন্য প্রস্তুত',
  },
  listening: {
    badgeBg: 'bg-sky-100 text-sky-900 border-sky-300',
    ringColor: 'border-sky-400',
    cardBorder: 'border-sky-300 bg-gradient-to-br from-sky-50/80 via-white to-teal-50/50',
    labelEn: 'Listening to Your Voice...',
    labelBn: 'আপনার কথা শুনছি...',
  },
  speaking: {
    badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    ringColor: 'border-emerald-400',
    cardBorder: 'border-emerald-300 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50',
    labelEn: 'Speaking Response',
    labelBn: 'উত্তর বলছে...',
  },
  alert: {
    badgeBg: 'bg-red-600 text-white border-red-700',
    ringColor: 'border-red-500',
    cardBorder: 'border-red-300 bg-gradient-to-br from-red-50/85 via-white to-rose-50/50',
    labelEn: 'Urgent Safety Alert',
    labelBn: 'জরুরি নিরাপত্তা সতর্কতা',
  },
};

const WAVE_BARS = [
  { height: 'h-3', delay: '0ms' },
  { height: 'h-6', delay: '110ms' },
  { height: 'h-8', delay: '220ms' },
  { height: 'h-5', delay: '330ms' },
  { height: 'h-9', delay: '160ms' },
  { height: 'h-6', delay: '270ms' },
  { height: 'h-4', delay: '80ms' },
];

export const AnimatedAssistantAvatar: React.FC<AnimatedAssistantAvatarProps> = ({
  state,
  dialect,
  messageEn,
  messageBn,
  regionalMessage,
  isSpeaking,
  slowMode,
  onToggleSlowMode,
  onSpeak,
  onStopSpeak,
}) => {
  const { lang, t } = useApp();
  const effectiveState: AssistantAvatarState =
    state === 'alert' ? 'alert' : isSpeaking ? 'speaking' : state;
  const cfg = STATE_CONFIG[effectiveState];
  const isWaveActive = isSpeaking || effectiveState === 'listening' || effectiveState === 'speaking';

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 shadow-card transition-all duration-300 ${cfg.cardBorder}`}
      aria-live="polite"
    >
      <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
        {/* Animated SVG Companion Portrait */}
        <div className="flex flex-col items-center gap-2.5 shrink-0">
          <div className="relative flex h-36 w-36 items-center justify-center">
            {/* Outer animated halo rings for listening / speaking / alert */}
            {(effectiveState === 'listening' ||
              effectiveState === 'speaking' ||
              effectiveState === 'alert') && (
              <>
                <span
                  className={`pointer-events-none absolute inset-1 rounded-full border-2 animate-listening-ring ${cfg.ringColor}`}
                />
                <span
                  className={`pointer-events-none absolute inset-3 rounded-full border-2 animate-listening-ring ${cfg.ringColor}`}
                  style={{ animationDelay: '0.55s' }}
                />
              </>
            )}

            {/* Pure SVG Healthcare Companion ("Setu Apa / সেতু আপা") */}
            <svg
              viewBox="0 0 160 160"
              className={`relative z-10 h-32 w-32 drop-shadow-sm ${
                effectiveState === 'alert' ? '' : 'animate-avatar-breathe'
              }`}
              role="img"
              aria-label={t(
                'Setu Apa — ShasthoSetu virtual healthcare companion',
                'সেতু আপা — স্বাস্থ্যসেতু ভার্চুয়াল স্বাস্থ্য সহায়ক'
              )}
            >
              <defs>
                <linearGradient id="setuBgGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop
                    offset="0%"
                    stopColor={effectiveState === 'alert' ? '#fee2e2' : '#ccfbf1'}
                  />
                  <stop
                    offset="100%"
                    stopColor={effectiveState === 'alert' ? '#fecaca' : '#d1fae5'}
                  />
                </linearGradient>
                <linearGradient id="setuScarfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={effectiveState === 'alert' ? '#b91c1c' : '#0f766e'}
                  />
                  <stop
                    offset="100%"
                    stopColor={effectiveState === 'alert' ? '#991b1b' : '#115e59'}
                  />
                </linearGradient>
              </defs>

              {/* Circular backdrop */}
              <circle
                cx="80"
                cy="80"
                r="74"
                fill="url(#setuBgGrad)"
                stroke={effectiveState === 'alert' ? '#dc2626' : '#0d9488'}
                strokeWidth="3"
              />

              {/* Subtle decorative sound arcs when speaking/listening */}
              {isWaveActive && (
                <g
                  fill="none"
                  stroke={effectiveState === 'alert' ? '#dc2626' : '#0d9488'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.55"
                >
                  <path d="M 22 68 Q 16 80 22 92" />
                  <path d="M 138 68 Q 144 80 138 92" />
                </g>
              )}

              {/* Shoulders / Clinical White Coat */}
              <path
                d="M 32 146 C 34 118 52 106 80 106 C 108 106 126 118 128 146 Z"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="2"
              />

              {/* Headscarf / Dupatta drape */}
              <path
                d="M 42 74 C 42 42 58 26 80 26 C 102 26 118 42 118 74 C 118 96 108 112 96 120 L 64 120 C 52 112 42 96 42 74 Z"
                fill="url(#setuScarfGrad)"
              />

              {/* Inner scarf border trim */}
              <path
                d="M 48 72 C 48 48 61 34 80 34 C 99 34 112 48 112 72 C 112 90 102 104 80 106 C 58 104 48 90 48 72 Z"
                fill="#14b8a6"
                opacity="0.28"
              />

              {/* Neck */}
              <rect x="70" y="96" width="20" height="16" rx="8" fill="#e8b896" />

              {/* Face */}
              <ellipse cx="80" cy="70" rx="26" ry="30" fill="#f2c6a5" />

              {/* Warm blush cheeks */}
              <ellipse cx="64" cy="76" rx="4.5" ry="2.8" fill="#f43f5e" opacity="0.22" />
              <ellipse cx="96" cy="76" rx="4.5" ry="2.8" fill="#f43f5e" opacity="0.22" />

              {/* Eyebrows (expressive by state) */}
              {effectiveState === 'alert' ? (
                <>
                  <path
                    d="M 62 57 L 73 60"
                    stroke="#1e293b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 98 57 L 87 60"
                    stroke="#1e293b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </>
              ) : effectiveState === 'listening' ? (
                <>
                  <path
                    d="M 62 56 Q 68 52 74 56"
                    stroke="#1e293b"
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 86 56 Q 92 52 98 56"
                    stroke="#1e293b"
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M 63 58 Q 68 55 73 58"
                    stroke="#1e293b"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 87 58 Q 92 55 97 58"
                    stroke="#1e293b"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* Eyes */}
              <circle cx="68" cy="66" r="3.4" fill="#0f172a" />
              <circle cx="92" cy="66" r="3.4" fill="#0f172a" />
              <circle cx="69.2" cy="64.8" r="1.1" fill="#ffffff" />
              <circle cx="93.2" cy="64.8" r="1.1" fill="#ffffff" />

              {/* Subtle Nose */}
              <path
                d="M 80 68 Q 78.5 74 81.5 75"
                stroke="#c58f69"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />

              {/* Mouth (changes with state: idle smile, speaking open oval, listening attentive, alert concerned) */}
              {isSpeaking || effectiveState === 'speaking' ? (
                <ellipse
                  cx="80"
                  cy="84"
                  rx="7"
                  ry="4.8"
                  fill="#9f1239"
                  className="animate-pulse"
                />
              ) : effectiveState === 'alert' ? (
                <path
                  d="M 73 86 Q 80 81 87 86"
                  stroke="#9f1239"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
              ) : effectiveState === 'listening' ? (
                <path
                  d="M 74 83 Q 80 87 86 83"
                  stroke="#9f1239"
                  strokeWidth="2.2"
                  fill="none"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M 72 82 Q 80 89 88 82"
                  stroke="#9f1239"
                  strokeWidth="2.3"
                  fill="none"
                  strokeLinecap="round"
                />
              )}

              {/* Stethoscope around neck */}
              <path
                d="M 60 112 C 60 128 70 135 80 135 C 90 135 100 128 100 112"
                stroke="#334155"
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="80" cy="136" r="5" fill="#0f766e" stroke="#ffffff" strokeWidth="1.5" />

              {/* ShasthoSetu Medical Cross Emblem on coat */}
              <g transform="translate(103, 121)">
                <circle
                  cx="0"
                  cy="0"
                  r="8"
                  fill={effectiveState === 'alert' ? '#dc2626' : '#0f766e'}
                />
                <rect x="-1.6" y="-4.5" width="3.2" height="9" rx="1" fill="#ffffff" />
                <rect x="-4.5" y="-1.6" width="9" height="3.2" rx="1" fill="#ffffff" />
              </g>
            </svg>

            {/* Status corner indicator dot */}
            <div
              className={`absolute bottom-1 right-1 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-md ${
                effectiveState === 'alert'
                  ? 'bg-red-600 text-white animate-pulse'
                  : effectiveState === 'listening'
                    ? 'bg-sky-600 text-white'
                    : isSpeaking
                      ? 'bg-emerald-600 text-white'
                      : 'bg-teal-700 text-white'
              }`}
            >
              {effectiveState === 'alert' ? (
                <AlertOctagon className="h-4 w-4" />
              ) : effectiveState === 'listening' ? (
                <Mic className="h-4 w-4" />
              ) : isSpeaking ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </div>
          </div>

          {/* Companion Identity + Live Waveform */}
          <div className="text-center space-y-1">
            <p className="text-sm font-extrabold text-slate-900">
              {t('Setu Apa', 'সেতু আপা')}{' '}
              <span className="text-xs font-semibold text-teal-700">
                ({t('Voice Companion', 'ভয়েস সহায়ক')})
              </span>
            </p>

            {/* Animated Voice Waveform Bars */}
            <div
              className="flex h-8 items-end justify-center gap-1"
              aria-hidden="true"
            >
              {WAVE_BARS.map((bar, index) => (
                <span
                  key={index}
                  className={`w-1.5 rounded-full transition-all ${
                    isWaveActive
                      ? `${bar.height} animate-voice-wave ${
                          effectiveState === 'alert'
                            ? 'bg-red-500'
                            : effectiveState === 'listening'
                              ? 'bg-sky-500'
                              : 'bg-teal-600'
                        }`
                      : 'h-2 bg-slate-300'
                  }`}
                  style={isWaveActive ? { animationDelay: bar.delay } : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Speech Bubble + Dialect Context + Audio Controls */}
        <div className="flex-1 w-full space-y-3.5">
          {/* Status + Dialect Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${cfg.badgeBg}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    effectiveState === 'alert'
                      ? 'bg-white animate-pulse'
                      : isWaveActive
                        ? 'bg-current animate-pulse'
                        : 'bg-current'
                  }`}
                />
                {t(cfg.labelEn, cfg.labelBn)}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                <Globe2 className="h-3.5 w-3.5 text-teal-700" />
                {dialect.nativeLabel} • {lang === 'bn' ? dialect.regionBn : dialect.regionEn}
              </span>
            </div>
          </div>

          {/* Regional Dialect Speech Bubble */}
          <div
            className={`relative rounded-2xl border p-4 shadow-sm ${
              effectiveState === 'alert'
                ? 'bg-red-50 border-red-300 text-red-950'
                : 'bg-white border-teal-200/80 text-slate-900'
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 mb-1">
              {t(`Spoken in ${dialect.nameEn}`, `${dialect.nameBn} ভাষায় উত্তর`)}
            </p>
            <p className="text-base sm:text-lg font-bold leading-relaxed font-bn">
              “{regionalMessage}”
            </p>

            {/* Standard Bangla / English Subtitle for clarity */}
            <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-700">
                {lang === 'bn'
                  ? 'প্রমিত বাংলা সারসংক্ষেপ: '
                  : 'Standard Clinical Guidance: '}
              </span>
              {lang === 'bn' ? messageBn : messageEn}
            </div>
          </div>

          {/* Accessible Playback & Elderly Slow-Mode Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isSpeaking ? (
              <button
                type="button"
                onClick={onStopSpeak}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-red-700 transition"
              >
                <Square className="h-4 w-4 fill-current" />
                {t('Stop Voice Playback', 'ভয়েস থামান')}
              </button>
            ) : (
              <button
                type="button"
                onClick={onSpeak}
                className="btn-primary px-5 py-2.5 text-sm"
              >
                <Volume2 className="h-4 w-4" />
                {t('Listen to Setu Apa', 'সেতু আপার কথা শুনুন')}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSlowMode}
              aria-pressed={slowMode}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold transition ${
                slowMode
                  ? 'bg-amber-100 text-amber-950 border-amber-400 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Gauge className="h-4 w-4 text-amber-700" />
              {slowMode
                ? t('Slow Speed: ON (Elderly Friendly)', 'ধীর গতি: চালু (বয়স্কবান্ধব)')
                : t('Normal Speed (Tap for Slow)', 'স্বাভাবিক গতি (ধীর করতে চাপুন)')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedAssistantAvatar;
