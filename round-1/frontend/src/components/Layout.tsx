import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ChevronDown, HeartPulse, Languages, Menu, PhoneCall, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId, TriageUrgencyLevel } from '../types/healthcare';

interface NavItem {
  id: PageId;
  en: string;
  bn: string;
}

const TRIAGE_DOT: Record<TriageUrgencyLevel, string> = {
  emergency: 'bg-red-700',
  urgent: 'bg-amber-600',
  soon: 'bg-amber-500',
  routine: 'bg-emerald-700',
  unable_to_assess: 'bg-slate-400',
};

const MORE_PATIENT: NavItem[] = [
  { id: 'guidance', en: 'Hospital Guide', bn: 'হাসপাতাল গাইড' },
  { id: 'pathway', en: 'Care Plan', bn: 'চিকিৎসা পরিকল্পনা' },
  { id: 'voice', en: 'Voice Assistant', bn: 'ভয়েস সহকারী' },
];

const MORE_STAFF: NavItem[] = [
  { id: 'agent', en: 'Community Agent', bn: 'কমিউনিটি এজেন্ট' },
  { id: 'provider', en: 'Provider Sync', bn: 'প্রোভাইডার সিঙ্ক' },
  { id: 'surveillance', en: 'Disease Surveillance', bn: 'রোগ পর্যবেক্ষণ' },
];

const MORE_IDS = new Set<PageId>([...MORE_PATIENT, ...MORE_STAFF].map((i) => i.id));

const MOBILE_PATIENTS: NavItem[] = [
  { id: 'landing', en: 'Home', bn: 'হোম' },
  { id: 'triage', en: 'Check Symptoms', bn: 'লক্ষণ যাচাই' },
  { id: 'guidance', en: 'Hospital Guide', bn: 'হাসপাতাল গাইড' },
  { id: 'medicines', en: 'Medicines', bn: 'ওষুধ ও ল্যাব' },
  { id: 'patient-db', en: 'Shastho ID', bn: 'স্বাস্থ্য আইডি' },
  { id: 'pathway', en: 'Care Plan', bn: 'চিকিৎসা পরিকল্পনা' },
  { id: 'voice', en: 'Voice Assistant', bn: 'ভয়েস সহকারী' },
  { id: 'emergency', en: 'Emergency 999', bn: 'জরুরি ৯৯৯' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, t, activePage, setActivePage, triageAssessment } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const triageDot = triageAssessment ? TRIAGE_DOT[triageAssessment.urgency] : null;

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navigate = (id: PageId) => {
    setActivePage(id);
    setMoreOpen(false);
    setMobileOpen(false);
  };

  const navClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm transition-colors whitespace-nowrap ${
      active
        ? 'bg-[#EBF5F6] text-[#0B5E6B] font-semibold'
        : 'text-[#334E68] hover:text-[#0F2942] hover:bg-slate-100 font-medium'
    }`;

  const menuItemClass = (active: boolean) =>
    `w-full px-3.5 py-2 text-left text-sm transition-colors ${
      active ? 'bg-[#EBF5F6] text-[#0B5E6B] font-semibold' : 'text-[#0F2942] hover:bg-slate-50 font-medium'
    }`;

  return (
    <div lang={lang} className={`min-h-screen flex flex-col overflow-x-clip bg-[#F4F7F9] text-[#0F2942] ${lang === 'bn' ? 'font-bn' : ''}`}>
      {/* Single 64px Sticky Header */}
      <header className="no-print sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 text-left rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 shrink-0"
            aria-label="ShasthoSetu Home"
          >
            <div className="w-8 h-8 rounded-md bg-[#0B5E6B] text-white flex items-center justify-center shrink-0">
              <HeartPulse className="w-4 h-4" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-[#0F2942] whitespace-nowrap">
              {t('ShasthoSetu', 'স্বাস্থ্যসেতু')}
            </span>
          </button>

          {/* Desktop 5-Item Nav */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            <button type="button" onClick={() => navigate('landing')} className={navClass(activePage === 'landing')}>
              {t('Home', 'হোম')}
            </button>
            <button type="button" onClick={() => navigate('triage')} className={navClass(activePage === 'triage')}>
              <span>{t('Check Symptoms', 'লক্ষণ যাচাই')}</span>
              {triageDot && <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${triageDot}`} title={t('Active triage status', 'সক্রিয় লক্ষণ যাচাই স্থিতি')} />}
            </button>
            <button type="button" onClick={() => navigate('medicines')} className={navClass(activePage === 'medicines')}>
              {t('Medicines', 'ওষুধ')}
            </button>
            <button type="button" onClick={() => navigate('patient-db')} className={navClass(activePage === 'patient-db')}>
              {t('Shastho ID', 'স্বাস্থ্য আইডি')}
            </button>

            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((open) => !open)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={navClass(MORE_IDS.has(activePage) || moreOpen)}
              >
                <span>{t('More', 'আরও')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreOpen && (
                <div role="menu" className="absolute right-0 top-full mt-1.5 w-56 rounded-lg bg-white border border-slate-200 shadow-elevated py-1.5 z-50">
                  {MORE_PATIENT.map((item) => (
                    <button key={item.id} type="button" role="menuitem" onClick={() => navigate(item.id)} className={menuItemClass(activePage === item.id)}>
                      {t(item.en, item.bn)}
                    </button>
                  ))}
                  <div className="my-1.5 border-t border-slate-100" />
                  {MORE_STAFF.map((item) => (
                    <button key={item.id} type="button" role="menuitem" onClick={() => navigate(item.id)} className={menuItemClass(activePage === item.id)}>
                      {t(item.en, item.bn)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0B5E6B] hover:text-[#0B5E6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 whitespace-nowrap"
              title="Switch Language (English / Bangla)"
            >
              <Languages className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
              <span>{lang === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('emergency')}
              className={`inline-flex items-center gap-1.5 rounded-md bg-[#B91C1C] hover:bg-[#991B1B] px-3 py-1.5 text-xs sm:text-sm font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#B91C1C] focus:ring-offset-1 whitespace-nowrap ${
                activePage === 'emergency' ? 'ring-2 ring-[#B91C1C]/35 ring-offset-1' : ''
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t('Emergency 999', 'জরুরি ৯৯৯')}</span>
              <span className="sm:hidden">999</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-md border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-50 transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 2-Group Mobile Drawer (All 11 Views) */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
              {[
                { label: t('Patients', 'রোগী ও পরিবার'), items: MOBILE_PATIENTS },
                { label: t('Agents & Staff', 'এজেন্ট ও কর্মী'), items: MORE_STAFF },
              ].map((group, idx) => (
                <div key={group.label} className={idx > 0 ? 'space-y-1 pt-3 border-t border-slate-100' : 'space-y-1'}>
                  <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-[#526C82]">{group.label}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {group.items.map((item) => {
                      const active = activePage === item.id;
                      const isEmerg = item.id === 'emergency';
                      const cls = active
                        ? isEmerg ? 'bg-[#B91C1C] text-white font-semibold' : 'bg-[#0B5E6B] text-white font-semibold'
                        : isEmerg ? 'text-[#B91C1C] bg-red-50/70 hover:bg-red-50 font-semibold' : 'text-[#0F2942] hover:bg-slate-100 font-medium';
                      return (
                        <button key={item.id} type="button" onClick={() => navigate(item.id)} className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm text-left transition-colors ${cls}`}>
                          <span>{t(item.en, item.bn)}</span>
                          {item.id === 'triage' && triageDot && <span className={`inline-block w-2 h-2 rounded-full ${triageDot}`} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">{children}</main>

      {/* Compact Footer */}
      <footer className="no-print mt-auto bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="clinical-notice-warn flex items-start gap-2.5 py-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-950 leading-snug">
              <strong className="font-semibold">{t('Medical Disclaimer: ', 'চিকিৎসা নির্দেশিকা: ')}</strong>
              {t(
                'ShasthoSetu and its community agents assist with care navigation only — this platform does not diagnose, prescribe, or replace licensed doctors. In emergencies, call ',
                'স্বাস্থ্যসেতু ও এর কমিউনিটি এজেন্টরা শুধু সেবা সমন্বয়ে সহায়তা করে — এটি রোগ নির্ণয়, প্রেসক্রিপশন বা চিকিৎসকের বিকল্প নয়। জরুরি অবস্থায় কল করুন '
              )}
              <a href="tel:999" className="font-semibold text-[#B91C1C] hover:underline tabular-nums">{t('999', '৯৯৯')}</a>
              {t(' or go to the nearest emergency room.', ' অথবা নিকটস্থ জরুরি বিভাগে যান।')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
