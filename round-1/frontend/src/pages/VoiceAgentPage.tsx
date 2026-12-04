import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  BookOpenCheck,
  Check,
  Copy,
  Hand,
  HeartPulse,
  Languages,
  Mic,
  MicOff,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  UserCheck,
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

  const [selectedDialectId, setSelectedDialectId] = useState<RegionalDialectId>('sylheti');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(false);
  const [selectedPains, setSelectedPains] = useState<SelectedBodyPain[]>([]);
  const [activeBodyPart, setActiveBodyPart] = useState<BodyPartId | null>(null);
  const [rightTab, setRightTab] = useState<'body-map' | 'pictorial'>('body-map');
  const [copiedNote, setCopiedNote] = useState(false);

  const listenTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  const activeDialect = useMemo(
    () => REGIONAL_DIALECTS.find((d) => d.id === selectedDialectId) ?? REGIONAL_DIALECTS[0],
    [selectedDialectId]
  );
  const activeScenario = useMemo(
    () => VOICE_SAMPLE_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );
  const dialectDefaultScenario = useMemo(
    () => VOICE_SAMPLE_SCENARIOS.find((s) => s.dialectId === selectedDialectId) ?? VOICE_SAMPLE_SCENARIOS[0],
    [selectedDialectId]
  );

  const hasRedFlagBodyPain = useMemo(
    () =>
      selectedPains.some((pain) => {
        const meta = BODY_PART_OPTIONS.find((b) => b.id === pain.partId);
        return Boolean(meta?.isRedFlagZone && pain.severity === 'severe');
      }),
    [selectedPains]
  );
  const needsUrgentEscalation = Boolean(activeScenario?.requiresEscalation || hasRedFlagBodyPain);

  const stopSpeaking = useCallback(() => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }
    setIsSpeaking(false);
    setSpeakingCardId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (listenTimerRef.current !== null) window.clearTimeout(listenTimerRef.current);
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const speakText = useCallback(
    (text: string, locale: 'bn-BD' | 'en-US', cardId?: string) => {
      stopSpeaking();
      const trimmed = text.trim();
      if (!trimmed) return;
      setIsSpeaking(true);
      setSpeakingCardId(cardId ?? null);

      const estMs = Math.min(8500, Math.max(2400, trimmed.length * (slowMode ? 65 : 48)));
      let usedNative = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        try {
          const u = new SpeechSynthesisUtterance(trimmed);
          u.lang = locale;
          u.rate = slowMode ? 0.78 : 1.0;
          u.onend = () => {
            if (speakTimerRef.current !== null) window.clearTimeout(speakTimerRef.current);
            speakTimerRef.current = null;
            setIsSpeaking(false);
            setSpeakingCardId(null);
          };
          u.onerror = () => {};
          window.speechSynthesis.speak(u);
          usedNative = true;
        } catch {
          usedNative = false;
        }
      }
      speakTimerRef.current = window.setTimeout(() => {
        setIsSpeaking(false);
        setSpeakingCardId(null);
        speakTimerRef.current = null;
      }, usedNative ? estMs + 1500 : estMs);
    },
    [slowMode, stopSpeaking]
  );

  const applyScenario = (sc: VoiceSampleScenario) => {
    stopSpeaking();
    setSelectedDialectId(sc.dialectId);
    setActiveScenarioId(sc.id);
    setTranscript(sc.regionalUtterance);
    setSelectedPains(sc.bodyParts.map((bp) => ({ ...bp })));
    setActiveBodyPart(sc.bodyParts[0]?.partId ?? null);
  };

  const handleSelectDialect = (id: RegionalDialectId) => {
    stopSpeaking();
    setSelectedDialectId(id);
    setActiveScenarioId(null);
    setTranscript('');
    setSelectedPains([]);
    setActiveBodyPart(null);
  };

  const handleTapToSpeak = () => {
    stopSpeaking();
    if (isListening) {
      if (listenTimerRef.current !== null) window.clearTimeout(listenTimerRef.current);
      listenTimerRef.current = null;
      setIsListening(false);
      return;
    }
    setIsListening(true);
    listenTimerRef.current = window.setTimeout(() => {
      setIsListening(false);
      listenTimerRef.current = null;
      applyScenario(dialectDefaultScenario);
    }, 1050);
  };

  const handleSelectBodyPart = (partId: BodyPartId) => {
    setActiveBodyPart(partId);
    setSelectedPains((prev) => (prev.some((p) => p.partId === partId) ? prev : [...prev, { partId, severity: 'moderate' }]));
  };

  const handleSetBodySeverity = (partId: BodyPartId, severity: PainSeverity) => {
    setActiveBodyPart(partId);
    setSelectedPains((prev) =>
      prev.some((p) => p.partId === partId)
        ? prev.map((p) => (p.partId === partId ? { ...p, severity } : p))
        : [...prev, { partId, severity }]
    );
  };

  const handleRemoveBodyPart = (partId: BodyPartId) => {
    setSelectedPains((prev) => prev.filter((p) => p.partId !== partId));
    setActiveBodyPart((prev) => (prev === partId ? null : prev));
  };

  const avatarState: AssistantAvatarState = isListening ? 'listening' : isSpeaking ? 'speaking' : needsUrgentEscalation ? 'alert' : 'idle';

  const assistantRegionalMessage = activeScenario
    ? activeScenario.assistantReplyRegional
    : hasRedFlagBodyPain
      ? activeDialect.id === 'english'
        ? 'Severe chest or breathing pain marked. Please call 999 or open Emergency Hub immediately.'
        : 'শরীরের ছবিতে বুকে বা শ্বাসকষ্টে তীব্র ব্যথা চিহ্নিত হয়েছে। এখনই ৯৯৯-এ কল করুন বা জরুরি সেবা হাবে যান।'
      : activeDialect.greetingRegional;

  const assistantBnMessage = activeScenario
    ? activeScenario.assistantReplyBn
    : hasRedFlagBodyPain
      ? 'বুকে বা শ্বাসপ্রশ্বাসে তীব্র ব্যথা জরুরি বিপদচিহ্ন। অবিলম্বে ৯৯৯-এ কল করুন।'
      : activeDialect.greetingStandardBn;

  const assistantEnMessage = activeScenario
    ? activeScenario.assistantReplyEn
    : hasRedFlagBodyPain
      ? 'Severe chest or breathing pain is a red-flag sign. Call 999 or open Emergency Hub now.'
      : activeDialect.greetingEn;

  const handleSpeakAssistant = () => {
    const useEn = activeDialect.speechLocale === 'en-US' || (lang === 'en' && !activeScenario);
    speakText(useEn ? assistantEnMessage : assistantRegionalMessage, useEn ? 'en-US' : 'bn-BD');
  };

  const handleSpeakPictorial = (item: PictorialInstruction) => {
    if (speakingCardId === item.id && isSpeaking) return stopSpeaking();
    const useBn = lang === 'bn' || activeDialect.speechLocale === 'bn-BD';
    speakText(useBn ? item.spokenScriptBn : item.spokenScriptEn, useBn ? 'bn-BD' : 'en-US', item.id);
  };

  const orderedPictorialCards = useMemo(() => {
    const rec = new Set(activeScenario?.recommendedPictorialIds ?? []);
    if (needsUrgentEscalation) rec.add('pic-999');
    return [...PICTORIAL_INSTRUCTIONS].sort((a, b) => (rec.has(a.id) ? 0 : 1) - (rec.has(b.id) ? 0 : 1));
  }, [activeScenario, needsUrgentEscalation]);

  const painSummaryEn = selectedPains
    .map((p) => `${BODY_PART_OPTIONS.find((b) => b.id === p.partId)?.labelEn ?? p.partId} (${p.severity})`)
    .join(', ');
  const sevBn: Record<PainSeverity, string> = { mild: 'হালকা', moderate: 'মাঝারি', severe: 'তীব্র' };
  const painSummaryBn = selectedPains
    .map((p) => `${BODY_PART_OPTIONS.find((b) => b.id === p.partId)?.labelBn ?? p.partId} (${sevBn[p.severity]})`)
    .join(', ');

  const translatedStandardBangla =
    activeScenario && transcript.trim() === activeScenario.regionalUtterance
      ? activeScenario.standardBangla
      : transcript.trim()
        ? `${transcript.trim()}${painSummaryBn ? `। ব্যথার স্থান: ${painSummaryBn}।` : ''}`
        : painSummaryBn
          ? `চিহ্নিত ব্যথার স্থান: ${painSummaryBn}।`
          : '';

  const translatedClinicalEnglish =
    activeScenario && transcript.trim() === activeScenario.regionalUtterance
      ? `${activeScenario.clinicalEnglish}${painSummaryEn ? ` Body map: ${painSummaryEn}.` : ''}`
      : transcript.trim() || painSummaryEn
        ? `${needsUrgentEscalation ? 'RED FLAG: ' : 'Voice intake: '}${painSummaryEn ? `Pain at ${painSummaryEn}. ` : ''}${transcript.trim() ? `${activeDialect.nameEn}: "${transcript.trim()}".` : ''}`.trim()
        : '';

  const handleSendToTriage = () => {
    const symptomSet = new Set<TriageSymptomId>(activeScenario?.triageSymptoms ?? []);
    selectedPains.forEach((pain) => {
      const meta = BODY_PART_OPTIONS.find((b) => b.id === pain.partId);
      if (meta) symptomSet.add(pain.severity === 'severe' && meta.severeTriageSymptomId ? meta.severeTriageSymptomId : meta.triageSymptomId);
    });
    startTriageWithDraft({
      sourceMode: 'agent',
      district: activeDialect.defaultDistrict,
      symptoms: Array.from(symptomSet),
      symptomDuration: activeScenario?.suggestedDuration ?? '1-3d',
      previousHistory: translatedClinicalEnglish || `Voice intake (${activeDialect.nameEn})`,
    });
  };

  const handleCopyDoctorNote = () => {
    const text = `ShasthoSetu Voice Handoff\nDialect: ${activeDialect.nameEn}\nStandard Bangla: ${translatedStandardBangla || 'N/A'}\nClinical English: ${translatedClinicalEnglish || 'N/A'}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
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
    <div className="space-y-4 pb-8">
      {/* Compact 1-Row Page Header */}
      <header className="medical-page-header py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#0F2942] tracking-tight">
              {t('Regional Voice Assistant', 'আঞ্চলিক ভয়েস সহায়ক')}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {t(
                'Speak in 7 regional dialects, point to pain, view picture care steps, and translate for doctors.',
                '৭টি আঞ্চলিক ভাষায় কথা বলুন, ব্যথার স্থান দেখান, ছবির নির্দেশনা বুঝুন এবং ডাক্তারের জন্য অনুবাদ তৈরি করুন।'
              )}
            </p>
          </div>
          <a href="tel:999" className="btn-emergency py-2 px-3.5 text-xs min-h-[38px] self-start sm:self-center shrink-0">
            <PhoneCall className="w-3.5 h-3.5" />
            {t('Call 999', '৯৯৯ কল')}
          </a>
        </div>
      </header>

      {/* Single Concise Non-Diagnostic Notice */}
      <div className="clinical-notice-warn flex items-start gap-2.5 py-2.5 text-xs sm:text-sm">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-snug">
          {t(
            'Round 1 simulated voice preview: Setu Apa helps patients explain symptoms to doctors and agents. It never diagnoses, prescribes, or replaces emergency care.',
            'রাউন্ড ১ সিমুলেটেড ভয়েস প্রিভিউ: সেতু আপা রোগীর কথা ডাক্তার ও এজেন্টকে বুঝতে সাহায্য করে। এটি রোগ নির্ণয় বা ওষুধ প্রেসক্রাইব করে না।'
          )}
        </p>
      </div>

      {needsUrgentEscalation && (
        <div role="alert" className="rounded-lg bg-[#B91C1C] text-white px-4 py-3 border border-red-800 flex flex-wrap items-center justify-between gap-3 shadow-card">
          <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
            <AlertOctagon className="w-5 h-5 text-red-100 shrink-0" />
            {t('Urgent danger sign detected: seek emergency care immediately.', 'জরুরি বিপদচিহ্ন শনাক্ত হয়েছে: এখনই জরুরি চিকিৎসা নিন।')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a href="tel:999" className="inline-flex items-center gap-1.5 rounded-md bg-white text-[#B91C1C] hover:bg-red-50 px-3 py-1.5 text-xs font-bold">
              <PhoneCall className="w-3.5 h-3.5" />
              {t('Call 999', '৯৯৯ কল')}
            </a>
            <button type="button" onClick={handleSendToTriage} className="inline-flex items-center gap-1.5 rounded-md bg-red-900 hover:bg-red-950 border border-red-300/40 text-white px-3 py-1.5 text-xs font-semibold">
              <HeartPulse className="w-3.5 h-3.5" />
              {t('Open Triage', 'ট্রায়াজে যান')}
            </button>
            <button type="button" onClick={() => setActivePage('emergency')} className="inline-flex items-center gap-1.5 rounded-md bg-red-900 hover:bg-red-950 border border-red-300/40 text-white px-3 py-1.5 text-xs font-semibold">
              {t('Emergency Hub', 'জরুরি হাব')}
            </button>
          </div>
        </div>
      )}

      {/* Clean 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-6 space-y-4">
          <section className="card-surface p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('Regional dialects', 'আঞ্চলিক ভাষা')}>
              {REGIONAL_DIALECTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDialect(d.id)}
                  aria-pressed={d.id === selectedDialectId}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    d.id === selectedDialectId
                      ? 'bg-[#0B5E6B] border-[#084C57] text-white'
                      : 'bg-white border-slate-200 text-[#0F2942] hover:border-[#0B5E6B] hover:bg-[#EBF5F6]/50'
                  }`}
                >
                  {d.nativeLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={handleTapToSpeak}
                aria-pressed={isListening}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 min-h-[38px] text-xs sm:text-sm font-semibold text-white transition-colors ${
                  isListening ? 'bg-[#B91C1C] hover:bg-[#991B1B]' : 'bg-[#0B5E6B] hover:bg-[#084C57]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isListening ? t('Listening...', 'শুনছি...') : t(`Speak (${activeDialect.nameEn})`, `বলুন (${activeDialect.nameBn})`)}
              </button>

              <select
                aria-label={t('Load sample phrase', 'নমুনা বাক্য বাছুন')}
                value={activeScenarioId ?? ''}
                onChange={(e) => {
                  const chosen = VOICE_SAMPLE_SCENARIOS.find((s) => s.id === e.target.value);
                  if (chosen) applyScenario(chosen);
                }}
                className="medical-input flex-1 min-w-[170px] py-2 text-xs sm:text-sm"
              >
                <option value="">{t('Or pick a sample phrase...', 'অথবা নমুনা বাক্য বাছুন...')}</option>
                {VOICE_SAMPLE_SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {REGIONAL_DIALECTS.find((x) => x.id === sc.dialectId)?.nameEn}: {t(sc.titleEn, sc.titleBn)}
                  </option>
                ))}
              </select>

              <button type="button" onClick={handleResetAll} title={t('Reset', 'রিসেট')} aria-label={t('Reset', 'রিসেট')} className="btn-secondary py-2 px-2.5 min-h-[38px]">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <textarea
              id="voice-transcript"
              rows={2}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={t('Captured speech appears here — or type what the patient said...', 'রোগীর কথা এখানে দেখা যাবে — অথবা নিজে লিখুন...')}
              className="medical-input py-2 text-sm"
            />
          </section>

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

          <section className="card-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-sm sm:text-base font-bold text-[#0F2942] flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-[#0B5E6B]" />
                {t('Doctor Translation (Standard Bangla & English)', 'ডাক্তারের জন্য অনুবাদ (প্রমিত বাংলা ও ইংরেজি)')}
              </h2>
              <button
                type="button"
                onClick={handleCopyDoctorNote}
                disabled={!transcript.trim() && selectedPains.length === 0}
                className="btn-secondary py-1 px-2.5 text-xs min-h-[30px] disabled:opacity-40"
              >
                {copiedNote ? <><Check className="w-3.5 h-3.5 text-emerald-700" />{t('Copied', 'কপি হয়েছে')}</> : <><Copy className="w-3.5 h-3.5" />{t('Copy', 'কপি')}</>}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="rounded-md bg-[#EBF5F6]/50 border border-teal-200 p-3 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B5E6B]">{t('Standard Bangla', 'প্রমিত বাংলা')}</div>
                <p className="text-[#0F2942] leading-relaxed">
                  {translatedStandardBangla || t('Speak or pick a sample to translate.', 'অনুবাদ দেখতে বলুন বা নমুনা বাছুন।')}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">{t('Clinical English', 'ক্লিনিক্যাল ইংরেজি')}</div>
                <p className="text-[#0F2942] leading-relaxed">
                  {translatedClinicalEnglish || t('English summary for doctors appears here.', 'ডাক্তারের জন্য ইংরেজি নোট এখানে দেখা যাবে।')}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: 2-Tab Visual Panel + Direct Escalation CTA */}
        <div className="lg:col-span-6 space-y-4">
          <section className="card-surface overflow-hidden">
            <div role="tablist" aria-label={t('Visual guidance tools', 'ছবিনির্ভর সহায়তা')} className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'body-map'}
                onClick={() => setRightTab('body-map')}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  rightTab === 'body-map' ? 'border-[#0B5E6B] bg-white text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                <Hand className="w-4 h-4 shrink-0" />
                <span>{t('Point Where It Hurts', 'কোথায় ব্যথা দেখান')}</span>
                {selectedPains.length > 0 && (
                  <span className="rounded-full bg-[#EBF5F6] text-[#0B5E6B] px-1.5 py-0.5 text-[11px] tabular-nums">{selectedPains.length}</span>
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'pictorial'}
                onClick={() => setRightTab('pictorial')}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  rightTab === 'pictorial' ? 'border-[#0B5E6B] bg-white text-[#0B5E6B]' : 'border-transparent text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                <BookOpenCheck className="w-4 h-4 shrink-0" />
                <span>{t('Picture Care Steps', 'ছবির নির্দেশনা')}</span>
              </button>
            </div>

            <div className="p-4">
              {rightTab === 'body-map' ? (
                <InteractiveBodyMap
                  selectedPains={selectedPains}
                  activePart={activeBodyPart}
                  onSelectPart={handleSelectBodyPart}
                  onSetSeverity={handleSetBodySeverity}
                  onRemovePart={handleRemoveBodyPart}
                />
              ) : (
                <PictorialCareCards
                  instructions={orderedPictorialCards}
                  onSpeakInstruction={handleSpeakPictorial}
                  speakingId={speakingCardId}
                />
              )}
            </div>
          </section>

          <div className="card-surface border-l-4 border-l-[#0B5E6B] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs sm:text-sm font-semibold text-[#0F2942]">{t('Next step:', 'পরবর্তী ধাপ:')}</span>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleSendToTriage} className="btn-primary py-2 px-3.5 min-h-[38px] text-xs sm:text-sm">
                <HeartPulse className="w-4 h-4" />
                {t('Send to Triage', 'ট্রায়াজে পাঠান')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setActivePage('agent')} className="btn-secondary py-2 px-3 min-h-[38px] text-xs sm:text-sm">
                <UserCheck className="w-3.5 h-3.5 text-[#0B5E6B]" />
                {t('Agent Help', 'এজেন্ট সহায়তা')}
              </button>
              <button type="button" onClick={() => setActivePage('emergency')} className="btn-emergency py-2 px-3 min-h-[38px] text-xs sm:text-sm">
                <PhoneCall className="w-3.5 h-3.5" />
                {t('Emergency 999', 'জরুরি ৯৯৯')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAgentPage;
