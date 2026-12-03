import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  Compass,
  Fingerprint,
  HeartPulse,
  Home,
  Languages,
  Menu,
  Mic,
  PhoneCall,
  Pill,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types/healthcare';

interface NavItem {
  id: PageId;
  labelEn: string;
  labelBn: string;
  compactEn: string;
  compactBn: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'landing',
    labelEn: 'Home',
    labelBn: 'হোম',
    compactEn: 'Home',
    compactBn: 'হোম',
    icon: Home,
  },
  {
    id: 'agent',
    labelEn: 'Agent Portal',
    labelBn: 'এজেন্ট পোর্টাল',
    compactEn: 'Agent',
    compactBn: 'এজেন্ট',
    icon: UserCheck,
  },
  {
    id: 'patient-db',
    labelEn: 'Shastho ID Registry',
    labelBn: 'স্বাস্থ্য আইডি ডাটাবেজ',
    compactEn: 'Shastho ID',
    compactBn: 'স্বাস্থ্য আইডি',
    icon: Fingerprint,
  },
  {
    id: 'triage',
    labelEn: 'Health Risk Triage',
    labelBn: 'হেলথ রিস্ক ট্রায়াজ',
    compactEn: 'Triage',
    compactBn: 'ট্রায়াজ',
    icon: Stethoscope,
  },
  {
    id: 'voice',
    labelEn: 'Regional Voice AI',
    labelBn: 'আঞ্চলিক ভয়েস এআই',
    compactEn: 'Voice AI',
    compactBn: 'ভয়েস',
    icon: Mic,
  },
  {
    id: 'guidance',
    labelEn: 'Healthcare Guidance Engine',
    labelBn: 'স্বাস্থ্যসেবা গাইডেন্স ইঞ্জিন',
    compactEn: 'Guide',
    compactBn: 'গাইড',
    icon: Building2,
  },
  {
    id: 'pathway',
    labelEn: 'Care Pathway',
    labelBn: 'সাশ্রয়ী পথ',
    compactEn: 'Pathway',
    compactBn: 'সেবা পথ',
    icon: Compass,
  },
  {
    id: 'emergency',
    labelEn: 'Emergency Hub',
    labelBn: 'জরুরি সেবা',
    compactEn: 'Emergency',
    compactBn: 'জরুরি',
    icon: ShieldAlert,
  },
  {
    id: 'medicines',
    labelEn: 'Medicines & Labs',
    labelBn: 'ওষুধ ও টেস্ট',
    compactEn: 'Medicines',
    compactBn: 'ওষুধ',
    icon: Pill,
  },
  {
    id: 'provider',
    labelEn: 'Provider Sync',
    labelBn: 'প্রোভাইডার আপডেট',
    compactEn: 'Provider',
    compactBn: 'প্রোভাইডার',
    icon: RefreshCw,
  },
  {
    id: 'surveillance',
    labelEn: 'Surveillance',
    labelBn: 'রোগ পর্যবেক্ষণ',
    compactEn: 'Surveillance',
    compactBn: 'পর্যবেক্ষণ',
    icon: Activity,
  },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, t, activePage, setActivePage, triageAssessment } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const triageDotColor =
    triageAssessment?.urgency === 'emergency'
      ? 'bg-red-500'
      : triageAssessment?.urgency === 'urgent'
        ? 'bg-orange-500'
        : triageAssessment?.urgency === 'soon'
          ? 'bg-amber-400'
          : triageAssessment?.urgency === 'routine'
            ? 'bg-teal-400'
            : triageAssessment?.urgency === 'unable_to_assess'
              ? 'bg-slate-400'
              : null;

  const handleNav = (id: PageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  return (
    <div
      lang={lang}
      className={`min-h-screen flex flex-col overflow-x-clip bg-slate-50 text-slate-900 ${
        lang === 'bn' ? 'font-bn' : ''
      }`}
    >
      {/* Persistent Round 1 Compliance & Simulated Data Banner */}
      <div className="no-print bg-slate-900 text-slate-100 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 shrink-0" />
            <span className="font-medium tracking-tight">
              {t(
                'Round 1 Static UI Prototype — Simulated Bangladesh Data (No Backend/AI Code)',
                'রাউন্ড ১ স্ট্যাটিক ইউআই প্রোটোটাইপ — সিমুলেটেড বাংলাদেশ ডেটা (কোনো ব্যাকএন্ড/এআই কোড নেই)'
              )}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              {t('Aethermind 2026 • SDG 3.8 & 3.d', 'আথারমাইন্ড ২০২৬ • এসডিজি ৩.৮ ও ৩.ডি')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 xl:px-3 2xl:px-6">
          <div className="flex items-center justify-between h-16 gap-1.5">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="flex items-center gap-1.5 text-left group focus:outline-none shrink-0"
              aria-label="ShasthoSetu Home"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white flex items-center justify-center shadow-sm group-hover:shadow-md transition shrink-0">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                  {t('ShasthoSetu', 'স্বাস্থ্যসেতু')}
                </div>
                <div className="text-[11px] font-medium text-teal-700 hidden 2xl:block whitespace-nowrap">
                  {t('Healthcare Within Everyone’s Reach', 'সবার নাগালে স্বাস্থ্যসেবা')}
                </div>
              </div>
            </button>

            {/* Desktop Nav (11 items — compact spacing for zero overflow at 1280px & 1440px EN/BN) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden xl:flex items-center gap-0.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70 min-w-0"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                const isEmergencyItem = item.id === 'emergency';
                const showTriageDot = item.id === 'triage' && triageDotColor;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    title={t(item.labelEn, item.labelBn)}
                    className={`inline-flex items-center gap-1 px-1.5 2xl:px-2 py-1.5 rounded-lg text-[11px] 2xl:text-xs font-semibold transition-all whitespace-nowrap ${
                      isActive
                        ? isEmergencyItem
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'bg-teal-700 text-white shadow-sm'
                        : isEmergencyItem
                          ? 'text-red-700 hover:bg-red-50'
                          : 'text-slate-700 hover:bg-white hover:text-teal-800'
                    }`}
                  >
                    <Icon className="w-3 h-3 2xl:w-3.5 2xl:h-3.5 shrink-0" />
                    <span>{t(item.compactEn, item.compactBn)}</span>
                    {showTriageDot && (
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${triageDotColor}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Utility Actions: Language Toggle + Emergency 999 + Mobile Drawer Trigger */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-[11px] font-bold text-slate-800 hover:border-teal-500 hover:text-teal-800 transition shadow-sm whitespace-nowrap"
                title="Switch Language (English / Bangla)"
              >
                <Languages className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>{lang === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('emergency')}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 animate-pulse shrink-0" />
                <span className="hidden sm:inline">{t('Emergency / 999', 'জরুরি / ৯৯৯')}</span>
                <span className="sm:hidden">999</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="xl:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                aria-label="Toggle Menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Tablet / Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                const isEmergencyItem = item.id === 'emergency';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition ${
                      isActive
                        ? isEmergencyItem
                          ? 'bg-red-600 text-white'
                          : 'bg-teal-700 text-white'
                        : isEmergencyItem
                          ? 'bg-red-50 text-red-700 hover:bg-red-100'
                          : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{t(item.labelEn, item.labelBn)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer with Clinical Guardrail & UN SDG Badges */}
      <footer className="no-print mt-auto bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
          <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3.5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong className="font-semibold">
                {t('Clinical & Ethics Guardrail: ', 'চিকিৎসা ও নৈতিক সুরক্ষা নির্দেশিকা: ')}
              </strong>
              {t(
                'ShasthoSetu and its Community Healthcare Agents facilitate healthcare navigation, transparent cost comparison, and service coordination only. This platform does NOT diagnose medical conditions, prescribe medicines, or replace licensed doctors. In life-threatening emergencies, call 999 or proceed immediately to the nearest emergency department.',
                'স্বাস্থ্যসেতু এবং এর কমিউনিটি হেলথকেয়ার এজেন্টরা শুধুমাত্র স্বাস্থ্যসেবা সমন্বয়, খরচ তুলনা এবং তথ্য সংযোগে সহায়তা করে। এই প্ল্যাটফর্ম কোনো রোগ নির্ণয় করে না, ওষুধ প্রেসক্রাইব করে না এবং নিবন্ধিত চিকিৎসকের বিকল্প নয়। প্রাণঘাতী জরুরি অবস্থায় ৯৯৯-এ কল করুন অথবা নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।'
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900">
                {t('ShasthoSetu', 'স্বাস্থ্যসেতু')}
              </span>
              <span>•</span>
              <span>
                {t(
                  'No smartphone required. No community left behind.',
                  'স্মার্টফোন বাধ্যতামূলক নয়। কোনো জনগোষ্ঠী পিছিয়ে থাকবে না।'
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-800">
                SDG 3.8 • {t('Universal Health Coverage', 'সর্বজনীন স্বাস্থ্য সুরক্ষা')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 font-semibold text-teal-800">
                SDG 3.d • {t('Early Warning & Risk Reduction', 'রোগ পূর্বাভাস ও ঝুঁকি হ্রাস')}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
