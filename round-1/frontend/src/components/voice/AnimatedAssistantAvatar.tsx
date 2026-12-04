import React from 'react';
import {
  AlertOctagon,
  Gauge,
  Mic,
  Square,
  Stethoscope,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AnimatedAssistantAvatarProps, AssistantAvatarState } from '../../types/healthcare';

const STATE_CONFIG: Record<
  AssistantAvatarState,
  {
    badgeBg: string;
    ringColor: string;
    cardAccent: string;
    labelEn: string;
    labelBn: string;
  }
> = {
  idle: {
    badgeBg: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-200',
    ringColor: 'border-[#0B5E6B]/50',
    cardAccent: 'border-slate-200 border-l-4 border-l-[#0B5E6B]',
    labelEn: 'Ready',
    labelBn: 'প্রস্তুত',
  },
  listening: {
    badgeBg: 'bg-[#EBF5F6] text-[#0B5E6B] border-teal-300',
    ringColor: 'border-[#0B5E6B]',
    cardAccent: 'border-teal-300 border-l-4 border-l-[#0B5E6B]',
    labelEn: 'Listening...',
    labelBn: 'শুনছি...',
  },
  speaking: {
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    ringColor: 'border-emerald-600',
    cardAccent: 'border-emerald-300 border-l-4 border-l-emerald-700',
    labelEn: 'Speaking',
    labelBn: 'বলছে...',
  },
  alert: {
    badgeBg: 'bg-[#B91C1C] text-white border-red-800',
    ringColor: 'border-red-600',
    cardAccent: 'border-red-300 border-l-4 border-l-[#B91C1C]',
    labelEn: 'Urgent Alert',
    labelBn: 'জরুরি সতর্কতা',
  },
};

const WAVE_BARS = [
  { height: 'h-2.5', delay: '0ms' },
  { height: 'h-5', delay: '110ms' },
  { height: 'h-7', delay: '220ms' },
  { height: 'h-4', delay: '330ms' },
  { height: 'h-7', delay: '160ms' },
  { height: 'h-5', delay: '270ms' },
  { height: 'h-3', delay: '80ms' },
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
      className={`rounded-lg border bg-white p-4 shadow-card transition-colors ${cfg.cardAccent}`}
      aria-live="polite"
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {/* Animated SVG Portrait ("Setu Apa") */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="relative flex h-28 w-28 items-center justify-center">
            {(effectiveState === 'listening' ||
              effectiveState === 'speaking' ||
              effectiveState === 'alert') && (
              <>
                <span
                  className={`pointer-events-none absolute inset-0.5 rounded-full border-2 animate-listening-ring ${cfg.ringColor}`}
                />
                <span
                  className={`pointer-events-none absolute inset-2.5 rounded-full border-2 animate-listening-ring ${cfg.ringColor}`}
                  style={{ animationDelay: '0.55s' }}
                />
              </>
            )}

            <svg
              viewBox="0 0 160 160"
              className={`relative z-10 h-24 w-24 ${
                effectiveState === 'alert' ? '' : 'animate-avatar-breathe'
              }`}
              role="img"
              aria-label={t('Setu Apa voice companion', 'সেতু আপা ভয়েস সহায়ক')}
            >
              <circle
                cx="80"
                cy="80"
                r="74"
                fill={effectiveState === 'alert' ? '#FEF2F2' : '#EBF5F6'}
                stroke={effectiveState === 'alert' ? '#B91C1C' : '#0B5E6B'}
                strokeWidth="3"
              />
              {isWaveActive && (
                <g
                  fill="none"
                  stroke={effectiveState === 'alert' ? '#B91C1C' : '#0B5E6B'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.6"
                >
                  <path d="M 22 68 Q 16 80 22 92" />
                  <path d="M 138 68 Q 144 80 138 92" />
                </g>
              )}
              <path
                d="M 32 146 C 34 118 52 106 80 106 C 108 106 126 118 128 146 Z"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="2"
              />
              <path
                d="M 42 74 C 42 42 58 26 80 26 C 102 26 118 42 118 74 C 118 96 108 112 96 120 L 64 120 C 52 112 42 96 42 74 Z"
                fill={effectiveState === 'alert' ? '#991B1B' : '#0B5E6B'}
              />
              <path
                d="M 48 72 C 48 48 61 34 80 34 C 99 34 112 48 112 72 C 112 90 102 104 80 106 C 58 104 48 90 48 72 Z"
                fill={effectiveState === 'alert' ? '#B91C1C' : '#084C57'}
                opacity="0.35"
              />
              <rect x="70" y="96" width="20" height="16" rx="8" fill="#e8b896" />
              <ellipse cx="80" cy="70" rx="26" ry="30" fill="#f2c6a5" />
              <ellipse cx="64" cy="76" rx="4.5" ry="2.8" fill="#e11d48" opacity="0.18" />
              <ellipse cx="96" cy="76" rx="4.5" ry="2.8" fill="#e11d48" opacity="0.18" />

              {effectiveState === 'alert' ? (
                <>
                  <path d="M 62 57 L 73 60" stroke="#0F2942" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M 98 57 L 87 60" stroke="#0F2942" strokeWidth="2.4" strokeLinecap="round" />
                </>
              ) : effectiveState === 'listening' ? (
                <>
                  <path d="M 62 56 Q 68 52 74 56" stroke="#0F2942" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                  <path d="M 86 56 Q 92 52 98 56" stroke="#0F2942" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path d="M 63 58 Q 68 55 73 58" stroke="#0F2942" strokeWidth="2" fill="none" strokeLinecap="round" />
                  <path d="M 87 58 Q 92 55 97 58" stroke="#0F2942" strokeWidth="2" fill="none" strokeLinecap="round" />
                </>
              )}

              <circle cx="68" cy="66" r="3.4" fill="#0F2942" />
              <circle cx="92" cy="66" r="3.4" fill="#0F2942" />
              <circle cx="69.2" cy="64.8" r="1.1" fill="#ffffff" />
              <circle cx="93.2" cy="64.8" r="1.1" fill="#ffffff" />
              <path d="M 80 68 Q 78.5 74 81.5 75" stroke="#c58f69" strokeWidth="1.6" fill="none" strokeLinecap="round" />

              {isSpeaking || effectiveState === 'speaking' ? (
                <ellipse cx="80" cy="84" rx="7" ry="4.8" fill="#9f1239" />
              ) : effectiveState === 'alert' ? (
                <path d="M 73 86 Q 80 81 87 86" stroke="#9f1239" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              ) : effectiveState === 'listening' ? (
                <path d="M 74 83 Q 80 87 86 83" stroke="#9f1239" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              ) : (
                <path d="M 72 82 Q 80 89 88 82" stroke="#9f1239" strokeWidth="2.3" fill="none" strokeLinecap="round" />
              )}

              <path
                d="M 60 112 C 60 128 70 135 80 135 C 90 135 100 128 100 112"
                stroke="#334E68"
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="80" cy="136" r="5" fill="#0B5E6B" stroke="#ffffff" strokeWidth="1.5" />

              <g transform="translate(103, 121)">
                <circle cx="0" cy="0" r="8" fill={effectiveState === 'alert' ? '#B91C1C' : '#0B5E6B'} />
                <rect x="-1.6" y="-4.5" width="3.2" height="9" rx="1" fill="#ffffff" />
                <rect x="-4.5" y="-1.6" width="9" height="3.2" rx="1" fill="#ffffff" />
              </g>
            </svg>

            <div
              className={`absolute bottom-0.5 right-0.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-sm ${
                effectiveState === 'alert'
                  ? 'bg-[#B91C1C] text-white'
                  : isSpeaking
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#0B5E6B] text-white'
              }`}
            >
              {effectiveState === 'alert' ? (
                <AlertOctagon className="h-3.5 w-3.5" />
              ) : effectiveState === 'listening' ? (
                <Mic className="h-3.5 w-3.5" />
              ) : isSpeaking ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <Stethoscope className="h-3.5 w-3.5" />
              )}
            </div>
          </div>

          <p className="font-serif text-sm font-bold text-[#0F2942]">
            {t('Setu Apa', 'সেতু আপা')}
          </p>

          <div className="flex h-6 items-end justify-center gap-1" aria-hidden="true">
            {WAVE_BARS.map((bar, index) => (
              <span
                key={index}
                className={`w-1 rounded-full transition-all ${
                  isWaveActive
                    ? `${bar.height} animate-voice-wave ${
                        effectiveState === 'alert'
                          ? 'bg-[#B91C1C]'
                          : effectiveState === 'listening'
                            ? 'bg-[#0B5E6B]'
                            : 'bg-emerald-700'
                      }`
                    : 'h-1.5 bg-slate-300'
                }`}
                style={isWaveActive ? { animationDelay: bar.delay } : undefined}
              />
            ))}
          </div>
        </div>

        {/* Speech Bubble + Playback Controls */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold ${cfg.badgeBg}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {t(cfg.labelEn, cfg.labelBn)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {dialect.nativeLabel} · {lang === 'bn' ? dialect.regionBn : dialect.regionEn}
            </span>
          </div>

          <div
            className={`rounded-md border p-3.5 space-y-2 ${
              effectiveState === 'alert'
                ? 'bg-red-50 border-red-200 text-red-950'
                : 'bg-slate-50/70 border-slate-200 text-[#0F2942]'
            }`}
          >
            <p className="text-sm sm:text-[15px] font-bold leading-relaxed font-bn">
              “{regionalMessage}”
            </p>
            <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200/80">
              {lang === 'bn' ? messageBn : messageEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSpeaking ? (
              <button
                type="button"
                onClick={onStopSpeak}
                className="btn-emergency py-2 px-3.5 min-h-[40px] text-xs sm:text-sm"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                {t('Stop', 'থামান')}
              </button>
            ) : (
              <button
                type="button"
                onClick={onSpeak}
                className="btn-primary py-2 px-4 min-h-[40px] text-xs sm:text-sm"
              >
                <Volume2 className="h-4 w-4" />
                {t('Listen', 'শুনুন')}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSlowMode}
              aria-pressed={slowMode}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
                slowMode
                  ? 'bg-amber-50 text-amber-950 border-amber-400'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Gauge className="h-3.5 w-3.5 text-amber-700" />
              {slowMode
                ? t('Slow Mode: ON', 'ধীর গতি: চালু')
                : t('Slow Mode', 'ধীর গতি')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedAssistantAvatar;
