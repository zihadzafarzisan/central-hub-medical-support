import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Check,
  Copy,
  FileText,
  Globe,
  HeartPulse,
  Languages,
  Mic,
  MicOff,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserCheck,
  Volume2,
} from 'lucide-react';
import AnimatedAssistantAvatar from '../components/voice/AnimatedAssistantAvatar';
import InteractiveBodyMap from '../components/voice/InteractiveBodyMap';
import PictorialCareCards from '../components/voice/PictorialCareCards';
import { useApp } from '../context/AppContext';
import {
  BODY_PART_OPTIONS,
  PICTORIAL_INSTRUCTIONS,
  REGIONAL_DIALECTS,
  VOICE_SAMPLE_SCENARIOS,
} from '../data/mockData';
import {
  AssistantAvatarState,
  BodyPartId,
  PainSeverity,
  PictorialInstruction,
  RegionalDialectId,
  SelectedBodyPain,
  TriageSymptomId,
  VoiceSampleScenario,
} from '../types/healthcare';

const VoiceAgentPage: React.FC = () => {
  const { t, lang, setActivePage, startTriageWithDraft } = useApp();

  const [selectedDialectId, setSelectedDialectId] =
    useState<RegionalDialectId>('sylheti');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState<boolean>(false);
  const [selectedPains, setSelectedPains] = useState<SelectedBodyPain[]>([]);
  const [activeBodyPart, setActiveBodyPart] = useState<BodyPartId | null>(null);
  const [copiedNote, setCopiedNote] = useState<boolean>(false);

  const listenTimerRef = useRef<number | null>(null);
  const speakFallbackTimerRef = useRef<number | null>(null);

  const activeDialect = useMemo(
    () =>
      REGIONAL_DIALECTS.find((d) => d.id === selectedDialectId) ??
      REGIONAL_DIALECTS[0],
    [selectedDialectId]
  );

  const activeScenario: VoiceSampleScenario | null = useMemo(
    () => VOICE_SAMPLE_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  const dialectDefaultScenario = useMemo(
    () =>
      VOICE_SAMPLE_SCENARIOS.find((s) => s.dialectId === selectedDialectId) ??
      VOICE_SAMPLE_SCENARIOS[0],
    [selectedDialectId]
  );

  // Determine whether red-flag clinical escalation is needed
  const hasRedFlagBodyPain = useMemo(
    () =>
      selectedPains.some((pain) => {
        const meta = BODY_PART_OPTIONS.find((b) => b.id === pain.partId);
        return Boolean(meta?.isRedFlagZone && pain.severity === 'severe');
      }),
    [selectedPains]
  );

  const needsUrgentEscalation = Boolean(
    activeScenario?.requiresEscalation || hasRedFlagBodyPain
  );

  // Stop any ongoing speech or timers cleanly
  const stopSpeaking = useCallback(() => {
    if (speakFallbackTimerRef.current !== null) {
      window.clearTimeout(speakFallbackTimerRef.current);
      speakFallbackTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancel edge cases
      }
    }
    setIsSpeaking(false);
    setSpeakingCardId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (listenTimerRef.current !== null) {
        window.clearTimeout(listenTimerRef.current);
      }
      stopSpeaking();
    };
  }, [stopSpeaking]);

  // Native browser speechSynthesis with graceful timed animated fallback (ZERO external API)
  const speakText = useCallback(
    (text: string, locale: 'bn-BD' | 'en-US', cardId?: string) => {
      stopSpeaking();
      const trimmed = text.trim();
      if (!trimmed) return;

      setIsSpeaking(true);
      setSpeakingCardId(cardId ?? null);

      const estimatedMs = Math.min(
        8500,
        Math.max(2400, trimmed.length * (slowMode ? 65 : 48))
      );

      let usedNativeSpeech = false;
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        try {
          const utterance = new SpeechSynthesisUtterance(trimmed);
          utterance.lang = locale;
          utterance.rate = slowMode ? 0.78 : 1.0;
          utterance.onend = () => {
            if (speakFallbackTimerRef.current !== null) {
              window.clearTimeout(speakFallbackTimerRef.current);
              speakFallbackTimerRef.current = null;
            }
            setIsSpeaking(false);
            setSpeakingCardId(null);
          };
          utterance.onerror = () => {
            // Keep smooth visual fallback running briefly, then clear cleanly
          };
          window.speechSynthesis.speak(utterance);
          usedNativeSpeech = true;
        } catch {
          usedNativeSpeech = false;
        }
      }

      // Safety fallback timer so speaking animation always completes even in headless browsers
      speakFallbackTimerRef.current = window.setTimeout(
        () => {
          setIsSpeaking(false);
          setSpeakingCardId(null);
          speakFallbackTimerRef.current = null;
        },
        usedNativeSpeech ? estimatedMs + 1500 : estimatedMs
      );
    },
    [slowMode, stopSpeaking]
  );

  // Switch regional dialect
  const handleSelectDialect = (dialectId: RegionalDialectId) => {
    stopSpeaking();
    setSelectedDialectId(dialectId);
    setActiveScenarioId(null);
    setTranscript('');
    setSelectedPains([]);
    setActiveBodyPart(null);
  };

  // Load a realistic regional voice scenario
  const applyScenario = (scenario: VoiceSampleScenario) => {
    stopSpeaking();
    setSelectedDialectId(scenario.dialectId);
    setActiveScenarioId(scenario.id);
    setTranscript(scenario.regionalUtterance);
    setSelectedPains(scenario.bodyParts.map((bp) => ({ ...bp })));
    setActiveBodyPart(scenario.bodyParts[0]?.partId ?? null);
  };

  // Accessible Tap-to-Speak simulated Speech-to-Text capture
  const handleTapToSpeak = () => {
    stopSpeaking();
    if (isListening) {
      if (listenTimerRef.current !== null) {
        window.clearTimeout(listenTimerRef.current);
        listenTimerRef.current = null;
      }
      setIsListening(false);
      return;
    }

    setIsListening(true);
    listenTimerRef.current = window.setTimeout(() => {
      setIsListening(false);
      listenTimerRef.current = null;
      applyScenario(dialectDefaultScenario);
    }, 1150);
  };

  // Body map handlers
  const handleSelectBodyPart = (partId: BodyPartId) => {
    setActiveBodyPart(partId);
    setSelectedPains((prev) => {
      if (prev.some((p) => p.partId === partId)) return prev;
      return [...prev, { partId, severity: 'moderate' }];
    });
  };

  const handleSetBodySeverity = (partId: BodyPartId, severity: PainSeverity) => {
    setActiveBodyPart(partId);
    setSelectedPains((prev) => {
      const exists = prev.some((p) => p.partId === partId);
      if (!exists) return [...prev, { partId, severity }];
      return prev.map((p) => (p.partId === partId ? { ...p, severity } : p));
    });
  };

  const handleRemoveBodyPart = (partId: BodyPartId) => {
    setSelectedPains((prev) => prev.filter((p) => p.partId !== partId));
    setActiveBodyPart((prev) => (prev === partId ? null : prev));
  };

  // Compute avatar state & messages
  const avatarState: AssistantAvatarState = isListening
    ? 'listening'
    : isSpeaking
      ? 'speaking'
      : needsUrgentEscalation
        ? 'alert'
        : 'idle';

  const assistantRegionalMessage = activeScenario
    ? activeScenario.assistantReplyRegional
    : hasRedFlagBodyPain
      ? activeDialect.id === 'english'
        ? 'Severe chest or breathing pain detected on the body map. Please call 999 or open Emergency Hub immediately.'
        : 'শরীরের ছবিতে বুকে বা শ্বাসকষ্টে তীব্র ব্যথা চিহ্নিত হয়েছে। দয়া করে দেরি না করে এখনই ৯৯৯-এ কল করুন বা জরুরি সেবা হাবে যান।'
      : activeDialect.greetingRegional;

  const assistantBnMessage = activeScenario
    ? activeScenario.assistantReplyBn
    : hasRedFlagBodyPain
      ? 'বুকে বা শ্বাসপ্রশ্বাসে তীব্র ব্যথা জরুরি বিপদচিহ্ন। অনুগ্রহ করে অবিলম্বে ৯৯৯-এ কল করুন অথবা জরুরি হাসপাতালে যান।'
      : activeDialect.greetingStandardBn;

  const assistantEnMessage = activeScenario
    ? activeScenario.assistantReplyEn
    : hasRedFlagBodyPain
      ? 'Severe chest or breathing discomfort marked on the body map is a red-flag sign. Please call 999 or open the Emergency Hub immediately.'
      : activeDialect.greetingEn;

  const handleSpeakAssistant = () => {
    const textToSpeak =
      activeDialect.speechLocale === 'en-US'
        ? assistantEnMessage
        : lang === 'en' && !activeScenario
          ? assistantEnMessage
          : assistantRegionalMessage;
    const locale =
      activeDialect.speechLocale === 'en-US' || (lang === 'en' && !activeScenario)
        ? 'en-US'
        : 'bn-BD';
    speakText(textToSpeak, locale);
  };

  const handleSpeakPictorial = (instruction: PictorialInstruction) => {
    if (speakingCardId === instruction.id && isSpeaking) {
      stopSpeaking();
      return;
    }
    const script =
      lang === 'bn' || activeDialect.speechLocale === 'bn-BD'
        ? instruction.spokenScriptBn
        : instruction.spokenScriptEn;
    const locale =
      lang === 'bn' || activeDialect.speechLocale === 'bn-BD' ? 'bn-BD' : 'en-US';
    speakText(script, locale, instruction.id);
  };

  // Order pictorial cards so scenario-recommended cards appear first
  const orderedPictorialCards = useMemo(() => {
    const recIds = new Set(activeScenario?.recommendedPictorialIds ?? []);
    if (needsUrgentEscalation) recIds.add('pic-999');
    return [...PICTORIAL_INSTRUCTIONS].sort((a, b) => {
      const aRec = recIds.has(a.id) ? 0 : 1;
      const bRec = recIds.has(b.id) ? 0 : 1;
      return aRec - bRec;
    });
  }, [activeScenario, needsUrgentEscalation]);

  // Derived Doctor Translation Summary (Original Dialect -> Standard Bangla + Clinical English)
  const bodyPainSummaryEn = useMemo(() => {
    if (selectedPains.length === 0) return '';
    return selectedPains
      .map((p) => {
        const meta = BODY_PART_OPTIONS.find((b) => b.id === p.partId);
        return `${meta?.labelEn ?? p.partId} (${p.severity})`;
      })
      .join(', ');
  }, [selectedPains]);

  const bodyPainSummaryBn = useMemo(() => {
    if (selectedPains.length === 0) return '';
    const sevBn: Record<PainSeverity, string> = {
      mild: 'হালকা',
      moderate: 'মাঝারি',
      severe: 'তীব্র',
    };
    return selectedPains
      .map((p) => {
        const meta = BODY_PART_OPTIONS.find((b) => b.id === p.partId);
        return `${meta?.labelBn ?? p.partId} (${sevBn[p.severity]})`;
      })
      .join(', ');
  }, [selectedPains]);

  const translatedStandardBangla = useMemo(() => {
    if (activeScenario && transcript.trim() === activeScenario.regionalUtterance) {
      return activeScenario.standardBangla;
    }
    if (transcript.trim().length > 0) {
      return `${transcript.trim()}${
        bodyPainSummaryBn ? ` — চিহ্নিত ব্যথার স্থান: ${bodyPainSummaryBn}।` : ''
      }`;
    }
    if (bodyPainSummaryBn) {
      return `রোগী শরীরের ছবিতে ব্যথার স্থান চিহ্নিত করেছেন: ${bodyPainSummaryBn}।`;
    }
    return '';
  }, [activeScenario, transcript, bodyPainSummaryBn]);

  const translatedClinicalEnglish = useMemo(() => {
    if (activeScenario && transcript.trim() === activeScenario.regionalUtterance) {
      const painSuffix = bodyPainSummaryEn
        ? ` Body map areas marked: ${bodyPainSummaryEn}.`
        : '';
      return `${activeScenario.clinicalEnglish}${painSuffix}`;
    }
    if (transcript.trim().length > 0 || bodyPainSummaryEn) {
      const prefix = needsUrgentEscalation ? 'RED FLAG ALERT: ' : 'Voice intake note: ';
      const painPart = bodyPainSummaryEn
        ? `Patient indicated pain at: ${bodyPainSummaryEn}. `
        : '';
      const rawPart = transcript.trim()
        ? `Recorded ${activeDialect.nameEn} statement: "${transcript.trim()}".`
        : '';
      return `${prefix}${painPart}${rawPart}`.trim();
    }
    return '';
  }, [
    activeScenario,
    transcript,
    bodyPainSummaryEn,
    needsUrgentEscalation,
    activeDialect.nameEn,
  ]);

  // Build Triage draft & navigate to Health Risk Bar Triage
  const handleSendToTriage = () => {
    const symptomSet = new Set<TriageSymptomId>(
      activeScenario?.triageSymptoms ?? []
    );

    selectedPains.forEach((pain) => {
      const meta = BODY_PART_OPTIONS.find((b) => b.id === pain.partId);
      if (!meta) return;
      if (pain.severity === 'severe' && meta.severeTriageSymptomId) {
        symptomSet.add(meta.severeTriageSymptomId);
      } else {
        symptomSet.add(meta.triageSymptomId);
      }
    });

    const clinicalNote =
      translatedClinicalEnglish ||
      `Voice assistant intake (${activeDialect.nameEn}, ${activeDialect.regionEn})`;

    startTriageWithDraft({
      sourceMode: 'agent',
      district: activeDialect.defaultDistrict,
      symptoms: Array.from(symptomSet),
      symptomDuration: activeScenario?.suggestedDuration ?? '1-3d',
      previousHistory: clinicalNote,
    });
  };

  const handleCopyDoctorNote = () => {
    const combined = `ShasthoSetu Voice-to-Doctor Clinical Handoff\nDialect: ${activeDialect.nameEn} (${activeDialect.regionEn})\nOriginal: ${transcript || 'Body map selection only'}\nStandard Bangla: ${translatedStandardBangla || 'N/A'}\nClinical English: ${translatedClinicalEnglish || 'N/A'}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(combined).catch(() => {});
    }
    setCopiedNote(true);
    window.setTimeout(() => setCopiedNote(false), 2000);
  };

  const handleResetAll = () => {
    stopSpeaking();
    setActiveScenarioId(null);
    setTranscript('');
    setSelectedPains([]);
    setActiveBodyPart(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-bold text-violet-800">
              <Mic className="w-3.5 h-3.5" />
              {t(
                'Feature 2 • Regional Voice AI Agent & Visual Responses',
                'ফিচার ২ • আঞ্চলিক ভয়েস এআই এজেন্ট ও ছবির নির্দেশনা'
              )}
            </span>
            <span className="badge-simulated">
              {t(
                'Round 1 Static Voice UI Preview — Real Regional ASR/TTS Built in Round 3 (Dec 11–20)',
                'রাউন্ড ১ স্ট্যাটিক ভয়েস প্রিভিউ — প্রকৃত আঞ্চলিক এএসআর/টিটিএস রাউন্ড ৩-এ (১১–২০ ডিসেম্বর)'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {t(
              'Regional Voice Healthcare Companion — "Setu Apa"',
              'আঞ্চলিক ভয়েস স্বাস্থ্য সহায়ক — "সেতু আপা"'
            )}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            {t(
              'Speak naturally in 7 Bangladesh regional dialects, point to pain on an interactive body illustration, follow pictorial cards without needing to read, and auto-translate symptoms into Standard Bangla and clinical English for doctors.',
              'বাংলাদেশের ৭টি আঞ্চলিক ভাষায় কথা বলুন, শরীরের ছবিতে ব্যথার স্থান দেখান, না পড়েই ছবির নির্দেশনা বুঝুন এবং ডাক্তারের জন্য প্রমিত বাংলা ও ইংরেজিতে তাৎক্ষণিক অনুবাদ তৈরি করুন।'
            )}
          </p>
        </div>

        <a href="tel:999" className="btn-emergency self-start lg:self-auto text-xs sm:text-sm shrink-0">
          <PhoneCall className="w-4 h-4" />
          {t('Urgent Emergency? Call 999', 'জরুরি অবস্থা? ৯৯৯ কল করুন')}
        </a>
      </div>

      {/* Non-Diagnostic Guardrail */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong className="font-extrabold">
            {t('Facilitator & Communication Guardrail: ', 'সমন্বয় ও যোগাযোগ নির্দেশিকা: ')}
          </strong>
          {t(
            'Setu Apa helps elderly, rural, and non-literate patients communicate symptoms clearly to licensed doctors and Community Agents. It NEVER diagnoses conditions, prescribes drugs, or outputs arbitrary numeric risk scores.',
            'সেতু আপা প্রবীণ, গ্রামীণ ও নিরক্ষর রোগীদের উপসর্গ সহজে ডাক্তার ও কমিউনিটি এজেন্টদের কাছে পৌঁছে দিতে সাহায্য করে। এটি কখনোই রোগ নির্ণয়, ওষুধ প্রেসক্রাইব বা সংখ্যাগত ঝুঁকি স্কোর প্রদান করে না।'
          )}
        </p>
      </div>

      {/* RED-FLAG HUMAN ESCALATION ALERT BANNER (when urgent symptoms or severe chest/lung pain active) */}
      {needsUrgentEscalation && (
        <div
          role="alert"
          className="rounded-2xl bg-red-600 text-white p-4 sm:p-5 shadow-md border-2 border-red-700 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-6 h-6 text-red-100 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-black tracking-tight">
                {t(
                  'RED-FLAG SYMPTOM DETECTED — Immediate Human / Emergency Escalation Advised!',
                  'জরুরি বিপদচিহ্ন শনাক্ত — অবিলম্বে জরুরি চিকিৎসা ও মানব-সহায়তা নিন!'
                )}
              </div>
              <p className="text-xs sm:text-sm text-red-50 leading-relaxed">
                {t(
                  'Severe chest pain or breathing difficulty requires immediate emergency clinical care. Do not rely on voice guidance alone — call 999 or launch Health Risk Bar Triage / Emergency Hub now.',
                  'তীব্র বুকে ব্যথা বা শ্বাসকষ্টে অবিলম্বে জরুরি চিকিৎসা প্রয়োজন। শুধুমাত্র ভয়েস সহায়কের ওপর নির্ভর করবেন না — এখনই ৯৯৯ কল করুন বা জরুরি সেবা হাবে যান।'
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="tel:999"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-red-700 hover:bg-red-50 px-4 py-2.5 text-xs sm:text-sm font-black shadow-sm transition"
            >
              <PhoneCall className="w-4 h-4" />
              {t('Call 999', '৯৯৯ কল')}
            </a>
            <button
              type="button"
              onClick={handleSendToTriage}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-900/75 hover:bg-red-900 border border-red-300/40 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
            >
              <HeartPulse className="w-4 h-4" />
              {t('Escalate to Health Risk Triage', 'হেলথ রিস্ক ট্রায়াজে পাঠান')}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('emergency')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-900/75 hover:bg-red-900 border border-red-300/40 text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition"
            >
              {t('Emergency ICU & Ambulance', 'আইসিইউ ও অ্যাম্বুলেন্স')}
            </button>
          </div>
        </div>
      )}

      {/* 1. AREA-BASED REGIONAL LANGUAGE / DIALECT SELECTOR */}
      <section className="card-surface p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700">
              {t(
                '1. Select Area & Regional Dialect (7 Bangladesh Regions)',
                '১. এলাকা ও আঞ্চলিক ভাষা নির্বাচন করুন (বাংলাদেশের ৭ অঞ্চল)'
              )}
            </h2>
          </div>
          <span className="text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
            {t(
              `Active: ${activeDialect.nameEn} • ${activeDialect.regionEn}`,
              `সক্রিয়: ${activeDialect.nameBn} • ${activeDialect.regionBn}`
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
          {REGIONAL_DIALECTS.map((dialect) => {
            const active = dialect.id === selectedDialectId;
            return (
              <button
                key={dialect.id}
                type="button"
                onClick={() => handleSelectDialect(dialect.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition flex flex-col justify-between gap-1 ${
                  active
                    ? 'bg-teal-700 border-teal-800 text-white shadow-sm ring-2 ring-teal-500/30'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40'
                }`}
              >
                <div className="text-xs font-extrabold leading-tight">
                  {dialect.nativeLabel}
                </div>
                <div
                  className={`text-[10px] leading-tight ${
                    active ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  {t(dialect.regionEn, dialect.regionBn)}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. MAIN WORKSPACE: LEFT = ANIMATED AVATAR + VOICE CAPTURE | RIGHT = INTERACTIVE BODY MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (6 cols): Setu Apa Animated Avatar + Tap-to-Speak Speech Capture */}
        <div className="lg:col-span-6 space-y-5">
          <AnimatedAssistantAvatar
            state={avatarState}
            dialect={activeDialect}
            messageEn={assistantEnMessage}
            messageBn={assistantBnMessage}
            regionalMessage={assistantRegionalMessage}
            isSpeaking={isSpeaking && speakingCardId === null}
            slowMode={slowMode}
            onToggleSlowMode={() => setSlowMode((s) => !s)}
            onSpeak={handleSpeakAssistant}
            onStopSpeak={stopSpeaking}
          />

          {/* Speech-to-Text Capture Card (Round 1 Static Voice UI Preview) */}
          <section className="card-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-teal-700" />
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {t(
                    '2. Speak Symptoms (Speech-to-Text Preview)',
                    '২. মুখে উপসর্গ বলুন (স্পিচ-টু-টেক্সট প্রিভিউ)'
                  )}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('Reset', 'রিসেট')}
              </button>
            </div>

            {/* Large Accessible Tap-to-Speak Button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-gradient-to-r from-teal-50 via-white to-emerald-50/70 border border-teal-200/80 p-4">
              <button
                type="button"
                onClick={handleTapToSpeak}
                aria-pressed={isListening}
                className={`relative w-16 h-16 rounded-full flex items-center justify-center shrink-0 text-white shadow-lg transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isListening
                    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500 animate-listening-ring'
                    : 'bg-teal-700 hover:bg-teal-800 focus:ring-teal-500'
                }`}
                aria-label={
                  isListening
                    ? t('Stop simulated listening', 'শোনা বন্ধ করুন')
                    : t('Tap to speak symptoms', 'কথা বলতে মাইক্রোফোনে চাপ দিন')
                }
              >
                {isListening ? (
                  <MicOff className="w-7 h-7" />
                ) : (
                  <Mic className="w-7 h-7" />
                )}
              </button>

              <div className="flex-1 text-center sm:text-left space-y-1">
                <div className="text-sm font-extrabold text-slate-900">
                  {isListening
                    ? t(
                        `Listening in ${activeDialect.nameEn}... (Simulated Capture)`,
                        `${activeDialect.nameBn} ভাষায় শুনছি... (সিমুলেটেড)`
                      )
                    : t(
                        `Tap Microphone to Speak in ${activeDialect.nameEn}`,
                        `${activeDialect.nameBn} ভাষায় বলতে মাইক্রোফোনে চাপ দিন`
                      )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {t(
                    'Simulated Round 1 Speech-to-Text loads an authentic regional sample and maps symptoms automatically. You can also pick any sample below or type directly.',
                    'রাউন্ড ১ সিমুলেটেড স্পিচ-টু-টেক্সট আঞ্চলিক নমুনা লোড করে ও উপসর্গ চিহ্নিত করে। নিচের যেকোনো নমুনা বেছে নিন বা নিজে লিখুন।'
                  )}
                </p>
              </div>
            </div>

            {/* One-Click Realistic Regional Voice Samples */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                {t('One-Click Regional Voice Samples', 'এক-ক্লিক আঞ্চলিক ভয়েস নমুনা')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VOICE_SAMPLE_SCENARIOS.map((sc) => {
                  const dialectMeta = REGIONAL_DIALECTS.find(
                    (d) => d.id === sc.dialectId
                  );
                  const isCurrent = activeScenarioId === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => applyScenario(sc)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                        isCurrent
                          ? sc.requiresEscalation
                            ? 'bg-red-600 border-red-700 text-white shadow-sm'
                            : 'bg-teal-700 border-teal-800 text-white shadow-sm'
                          : sc.requiresEscalation
                            ? 'bg-red-50/70 border-red-200 text-red-800 hover:bg-red-100'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400 hover:bg-teal-50/40'
                      }`}
                    >
                      <span>{dialectMeta?.nameEn}:</span>
                      <span>{t(sc.titleEn, sc.titleBn)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editable Transcript Box */}
            <div>
              <label
                htmlFor="voice-transcript"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {t(
                  'Captured Regional Transcript (Editable)',
                  'সংগৃহীত আঞ্চলিক কথোপকথন (সম্পাদনাযোগ্য)'
                )}
              </label>
              <textarea
                id="voice-transcript"
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={t(
                  'Tap the microphone above, choose a regional sample, or type what the patient said...',
                  'ওপরের মাইক্রোফোনে চাপ দিন, একটি আঞ্চলিক নমুনা বেছে নিন অথবা রোগীর কথা লিখুন...'
                )}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (6 cols): Interactive Human Body Pain Map */}
        <div className="lg:col-span-6">
          <InteractiveBodyMap
            selectedPains={selectedPains}
            activePart={activeBodyPart}
            onSelectPart={handleSelectBodyPart}
            onSetSeverity={handleSetBodySeverity}
            onRemovePart={handleRemoveBodyPart}
          />
        </div>
      </div>

      {/* 3. AUTOMATIC TRANSLATION FOR DOCTORS (ORIGINAL DIALECT -> STANDARD BANGLA & CLINICAL ENGLISH) */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {t(
                  '3. Automatic Translation into Standard Bangla & English for Doctors',
                  '৩. চিকিৎসকের জন্য প্রমিত বাংলা ও ইংরেজিতে স্বয়ংক্রিয় অনুবাদ'
                )}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'Bridges rural dialects to clear clinical handoff notes for doctors (Round 1 static simulation preview).',
                  'আঞ্চলিক ভাষাকে চিকিৎসকদের জন্য স্পষ্ট ক্লিনিক্যাল নোটে রূপান্তর করে (রাউন্ড ১ স্ট্যাটিক প্রিভিউ)।'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyDoctorNote}
            disabled={!transcript.trim() && selectedPains.length === 0}
            className="btn-secondary py-2 text-xs disabled:opacity-40"
          >
            {copiedNote ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                {t('Doctor Note Copied', 'ডাক্তার নোট কপি হয়েছে')}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {t('Copy Doctor Handoff Note', 'ডাক্তার নোট কপি করুন')}
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Original Regional Dialect */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                {t('Original Regional Dialect', 'মূল আঞ্চলিক ভাষা')}
              </span>
              <span className="rounded-full bg-violet-100 text-violet-800 px-2 py-0.5 text-[10px] font-bold">
                {activeDialect.nameEn}
              </span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed min-h-[60px]">
              {transcript.trim() ||
                t(
                  'Tap the microphone or pick a regional sample above to capture a dialect statement.',
                  'আঞ্চলিক বক্তব্য দেখতে ওপরের মাইক্রোফোন বা যেকোনো নমুনায় ক্লিক করুন।'
                )}
            </p>
          </div>

          {/* Standard Bangla */}
          <div className="rounded-2xl bg-teal-50/60 border border-teal-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                {t('Standard Bangla (প্রমিত বাংলা)', 'প্রমিত বাংলা অনুবাদ')}
              </span>
              <span className="rounded-full bg-teal-100 text-teal-800 px-2 py-0.5 text-[10px] font-bold">
                BN
              </span>
            </div>
            <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
              {translatedStandardBangla ||
                t(
                  'Standardized Bangla clinical summary appears here automatically.',
                  'প্রমিত বাংলায় ক্লিনিক্যাল সারাংশ স্বয়ংক্রিয়ভাবে এখানে দেখা যাবে।'
                )}
            </p>
          </div>

          {/* Structured Clinical English */}
          <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                {t('Structured Clinical English', 'চিকিৎসকের জন্য ইংরেজি সারাংশ')}
              </span>
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                EN MD
              </span>
            </div>
            <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
              {translatedClinicalEnglish ||
                t(
                  'Structured English summary with body-map pain locations appears here for doctors.',
                  'ডাক্তারদের জন্য ইংরেজি ক্লিনিক্যাল নোট ও ব্যথার স্থান এখানে দেখা যাবে।'
                )}
            </p>
          </div>
        </div>
      </section>

      {/* 4. PICTORIAL HEALTHCARE INSTRUCTIONS FOR PATIENTS WHO CANNOT READ */}
      <PictorialCareCards
        instructions={orderedPictorialCards}
        onSpeakInstruction={handleSpeakPictorial}
        speakingId={speakingCardId}
      />

      {/* 5. HUMAN AGENT & DOCTOR ESCALATION + TRIAGE HANDOFF PANEL */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-5 sm:p-6 shadow-elevated border border-teal-800/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <Stethoscope className="w-3.5 h-3.5" />
              {t(
                '4. Human Escalation & Next-Step Care Coordination',
                '৪. মানব-সহায়তা ও পরবর্তী চিকিৎসা সমন্বয়'
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight">
              {t(
                'Ready to Escalate to Health Risk Triage, a Community Agent, or Emergency Care?',
                'হেলথ রিস্ক ট্রায়াজ, কমিউনিটি এজেন্ট বা জরুরি সেবায় সংযুক্ত হবেন?'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
              {t(
                'Send the captured regional symptoms, pain map, and district directly into the 5-tier Health Risk Bar Triage, connect with a human Community Agent, or jump straight to Emergency ICU & Ambulance dispatch.',
                'সংগৃহীত উপসর্গ, ব্যথার ম্যাপ ও জেলা সরাসরি ৫-স্তরের হেলথ রিস্ক ট্রায়াজে পাঠান, মানব কমিউনিটি এজেন্টের সাথে যুক্ত হোন অথবা জরুরি আইসিইউ ও অ্যাম্বুলেন্স হাবে যান।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSendToTriage}
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-teal-50 text-teal-900 px-4 py-3 text-xs sm:text-sm font-extrabold shadow-md transition"
            >
              <HeartPulse className="w-4 h-4 text-rose-600" />
              {t('Send to Health Risk Bar Triage', 'হেলথ রিস্ক ট্রায়াজে পাঠান')}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActivePage('agent')}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-400/40 text-white px-4 py-3 text-xs sm:text-sm font-bold transition"
            >
              <UserCheck className="w-4 h-4 text-emerald-300" />
              {t('Connect to Community Agent', 'কমিউনিটি এজেন্টের সাথে যুক্ত হোন')}
            </button>

            <button
              type="button"
              onClick={() => setActivePage('emergency')}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-3 text-xs sm:text-sm font-bold shadow-sm transition"
            >
              <PhoneCall className="w-4 h-4" />
              {t('Urgent Doctor / Emergency (999)', 'জরুরি ডাক্তার / ৯৯৯')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VoiceAgentPage;
