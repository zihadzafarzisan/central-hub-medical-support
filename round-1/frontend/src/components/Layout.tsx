import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  HeartPulse,
  Info,
  Languages,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId, TriageUrgencyLevel, UserRole } from '../types/healthcare';

interface NavItem {
  id: PageId;
  en: string;
  bn: string;
  showTriageDot?: boolean;
}

const TRIAGE_DOT: Record<TriageUrgencyLevel, string> = {
  emergency: 'bg-red-700',
  urgent: 'bg-amber-600',
  soon: 'bg-amber-500',
  routine: 'bg-emerald-700',
  unable_to_assess: 'bg-slate-400',
};

const PATIENT_PRIMARY_NAV: NavItem[] = [
  { id: 'landing', en: 'Home', bn: 'হোম' },
  { id: 'triage', en: 'Check Symptoms', bn: 'লক্ষণ যাচাই', showTriageDot: true },
  { id: 'medicines', en: 'Medicines', bn: 'ওষুধ' },
  { id: 'patient-db', en: 'Shastho ID', bn: 'স্বাস্থ্য আইডি' },
];

const PATIENT_MORE_CARE_NAV: NavItem[] = [
  { id: 'guidance', en: 'Hospital Guide', bn: 'হাসপাতাল গাইড' },
  { id: 'pathway', en: 'Care Plan', bn: 'চিকিৎসা পরিকল্পনা' },
  { id: 'voice', en: 'Voice Assistant', bn: 'ভয়েস সহকারী' },
];

const PATIENT_MORE_PORTAL_NAV: NavItem[] = [
  { id: 'agent', en: 'Community Agent', bn: 'কমিউনিটি এজেন্ট' },
  { id: 'doctor-portal', en: 'Doctor Desk', bn: 'ডাক্তার ডেস্ক' },
  { id: 'hospital-portal', en: 'Hospital Desk', bn: 'হাসপাতাল ডেস্ক' },
  { id: 'pharmacy-portal', en: 'Pharmacy Desk', bn: 'ফার্মেসি ডেস্ক' },
  { id: 'provider', en: 'Provider Sync', bn: 'প্রোভাইডার সিঙ্ক' },
  { id: 'surveillance', en: 'Disease Surveillance', bn: 'রোগ পর্যবেক্ষণ' },
];

const PATIENT_MORE_IDS = new Set<PageId>([
  ...PATIENT_MORE_CARE_NAV.map((item) => item.id),
  ...PATIENT_MORE_PORTAL_NAV.map((item) => item.id),
]);

const STAFF_NAV_BY_ROLE: Record<Exclude<UserRole, 'patient'>, NavItem[]> = {
  agent: [
    { id: 'agent', en: 'Agent Desk', bn: 'এজেন্ট ডেস্ক' },
    { id: 'triage', en: 'Check Symptoms', bn: 'লক্ষণ যাচাই', showTriageDot: true },
    { id: 'voice', en: 'Voice', bn: 'ভয়েস' },
    { id: 'patient-db', en: 'Shastho ID', bn: 'স্বাস্থ্য আইডি' },
  ],
  doctor: [
    { id: 'doctor-portal', en: 'Doctor Desk', bn: 'ডাক্তার ডেস্ক' },
    { id: 'patient-db', en: 'Patient Records', bn: 'রোগীর রেকর্ড' },
    { id: 'medicines', en: 'Safety Check', bn: 'নিরাপত্তা যাচাই' },
  ],
  hospital: [
    { id: 'hospital-portal', en: 'Hospital Desk', bn: 'হাসপাতাল ডেস্ক' },
    { id: 'emergency', en: 'Emergency Board', bn: 'জরুরি বোর্ড' },
    { id: 'surveillance', en: 'Surveillance', bn: 'পর্যবেক্ষণ' },
  ],
  pharmacy: [
    { id: 'pharmacy-portal', en: 'Pharmacy Desk', bn: 'ফার্মেসি ডেস্ক' },
    { id: 'medicines', en: 'Safety Check', bn: 'নিরাপত্তা যাচাই' },
  ],
};

const ROLE_BADGE_LABEL: Record<UserRole, { en: string; bn: string }> = {
  patient: { en: 'Patient', bn: 'রোগী' },
  doctor: { en: 'Doctor', bn: 'ডাক্তার' },
  hospital: { en: 'Hospital', bn: 'হাসপাতাল' },
  pharmacy: { en: 'Pharmacy', bn: 'ফার্মেসি' },
  agent: { en: 'Agent', bn: 'এজেন্ট' },
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    toggleLang,
    t,
    activePage,
    setActivePage,
    openLoginForRole,
    triageAssessment,
    currentUser,
    logout,
  } = useApp();

  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const triageDot = triageAssessment ? TRIAGE_DOT[triageAssessment.urgency] : null;
  const isLoginPage = activePage === 'login';
  const isPatientOrGuest = !currentUser || currentUser.role === 'patient';
  const showEmergencyCta = isLoginPage || currentUser?.role !== 'hospital';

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

  const handleBrandClick = () => {
    if (isLoginPage || isPatientOrGuest) {
      navigate('landing');
      return;
    }
    navigate(currentUser.landingPage);
  };

  const handleSignOut = () => {
    setMoreOpen(false);
    setMobileOpen(false);
    logout();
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

  const staffNavItems =
    currentUser && currentUser.role !== 'patient' ? STAFF_NAV_BY_ROLE[currentUser.role] : [];

  const mobilePatientPrimaryItems: NavItem[] = [
    ...PATIENT_PRIMARY_NAV,
    { id: 'emergency', en: 'Emergency 999', bn: 'জরুরি ৯৯৯' },
  ];

  const mobileStaffItems: NavItem[] =
    !isPatientOrGuest && currentUser.role === 'hospital'
      ? staffNavItems
      : [...staffNavItems, { id: 'emergency', en: 'Emergency 999', bn: 'জরুরি ৯৯৯' }];

  const renderMobileNavButton = (item: NavItem) => {
    const active = activePage === item.id;
    const isEmerg = item.id === 'emergency' && isPatientOrGuest;
    const cls = active
      ? isEmerg
        ? 'bg-[#B91C1C] text-white font-semibold'
        : 'bg-[#0B5E6B] text-white font-semibold'
      : isEmerg
        ? 'text-[#B91C1C] bg-red-50/70 hover:bg-red-50 font-semibold'
        : 'text-[#0F2942] hover:bg-slate-100 font-medium';
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigate(item.id)}
        className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm text-left transition-colors ${cls}`}
      >
        <span>{t(item.en, item.bn)}</span>
        {item.showTriageDot && triageDot && (
          <span className={`inline-block w-2 h-2 rounded-full ${triageDot}`} aria-hidden="true" />
        )}
      </button>
    );
  };

  return (
    <div
      lang={lang}
      className={`min-h-screen flex flex-col overflow-x-clip bg-[#F4F7F9] text-[#0F2942] ${lang === 'bn' ? 'font-bn' : ''}`}
    >
      <header className="no-print sticky top-0 z-40 bg-white border-b border-slate-200">
        <div
          role="note"
          aria-label={t('Round 1 Static UI Prototype Notice', 'রাউন্ড ১ স্ট্যাটিক ইউআই প্রোটোটাইপ নির্দেশিকা')}
          className="bg-[#EBF5F6] border-b border-teal-200/80 text-[#0B5E6B]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Round 1 Static UI Prototype — Simulated Data', 'রাউন্ড ১ স্ট্যাটিক ইউআই প্রোটোটাইপ — সিমুলেটেড ডেটা')}</span>
            </div>
            <span className="hidden md:inline-flex items-center rounded bg-white/80 border border-teal-200 px-2 py-0.5 text-[11px] font-semibold shrink-0">
              {t('Zero Login Wall · Patient Demo', 'লগইন ছাড়াই রোগী ডেমো')}
            </span>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={handleBrandClick}
            className="flex items-center gap-2.5 text-left rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 shrink-0"
            aria-label="ShasthoSetu"
          >
            <div className="w-8 h-8 rounded-md bg-[#0B5E6B] text-white flex items-center justify-center shrink-0">
              <HeartPulse className="w-4 h-4" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-[#0F2942] whitespace-nowrap">
              {t('ShasthoSetu', 'স্বাস্থ্যসেতু')}
            </span>
          </button>

          {/* Role-Aware Desktop Nav (omitted on Login page for calm minimal header) */}
          {!isLoginPage && (
            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 min-w-0">
              {isPatientOrGuest ? (
                <>
                  {PATIENT_PRIMARY_NAV.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={navClass(activePage === item.id)}
                    >
                      <span>{t(item.en, item.bn)}</span>
                      {item.showTriageDot && triageDot && (
                        <span
                          className={`inline-block w-2 h-2 rounded-full shrink-0 ${triageDot}`}
                          title={t('Active triage status', 'সক্রিয় লক্ষণ যাচাই স্থিতি')}
                        />
                      )}
                    </button>
                  ))}

                  <div ref={moreRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setMoreOpen((open) => !open)}
                      aria-expanded={moreOpen}
                      aria-haspopup="menu"
                      className={navClass(PATIENT_MORE_IDS.has(activePage) || moreOpen)}
                    >
                      <span>{t('More', 'আরও')}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {moreOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 top-full mt-1.5 w-56 rounded-lg bg-white border border-slate-200 shadow-elevated py-1.5 z-50"
                      >
                        <div className="px-3.5 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#526C82]">
                          {t('Care & Tools', 'সেবা ও টুলস')}
                        </div>
                        {PATIENT_MORE_CARE_NAV.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => navigate(item.id)}
                            className={menuItemClass(activePage === item.id)}
                          >
                            {t(item.en, item.bn)}
                          </button>
                        ))}

                        <div className="my-1.5 border-t border-slate-100" role="separator" />

                        <div className="px-3.5 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#526C82]">
                          {t('Portals & Data', 'পোর্টাল ও ডেটা')}
                        </div>
                        {PATIENT_MORE_PORTAL_NAV.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => navigate(item.id)}
                            className={menuItemClass(activePage === item.id)}
                          >
                            {t(item.en, item.bn)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                staffNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={navClass(activePage === item.id)}
                  >
                    <span>{t(item.en, item.bn)}</span>
                    {item.showTriageDot && triageDot && (
                      <span
                        className={`inline-block w-2 h-2 rounded-full shrink-0 ${triageDot}`}
                        title={t('Active triage status', 'সক্রিয় লক্ষণ যাচাই স্থিতি')}
                      />
                    )}
                  </button>
                ))
              )}
            </nav>
          )}

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {!isLoginPage && currentUser && (
              <div className="hidden md:flex items-center gap-1.5 rounded-md border border-slate-200 bg-[#F4F7F9] px-2.5 py-1 text-xs text-[#0F2942] max-w-[180px]">
                <User className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                <span className="truncate font-semibold" title={t(currentUser.displayName, currentUser.displayNameBn)}>
                  {t(currentUser.displayName, currentUser.displayNameBn)}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0B5E6B] hover:text-[#0B5E6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 whitespace-nowrap"
              title="Switch Language (English / Bangla)"
            >
              <Languages className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
              <span>{lang === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
            </button>

            {!isLoginPage && !currentUser && (
              <button
                type="button"
                onClick={() => openLoginForRole('agent')}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0B5E6B] hover:text-[#0B5E6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0B5E6B] shrink-0" />
                <span className="hidden sm:inline">{t('Sign In', 'সাইন ইন')}</span>
              </button>
            )}

            {!isLoginPage && currentUser && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0B5E6B] hover:text-[#0B5E6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('Sign Out', 'সাইন আউট')}</span>
              </button>
            )}

            {showEmergencyCta && (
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
            )}

            {!isLoginPage && (
              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-md border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-50 transition-colors"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Role-Scoped Mobile Drawer */}
        {!isLoginPage && mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
              {currentUser && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5E6B]">
                      {t(
                        ROLE_BADGE_LABEL[currentUser.role].en,
                        ROLE_BADGE_LABEL[currentUser.role].bn
                      )}
                    </div>
                    <div className="text-sm font-semibold text-[#0F2942] truncate">
                      {t(currentUser.displayName, currentUser.displayNameBn)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="btn-secondary px-2.5 py-1.5 text-xs shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('Sign Out', 'সাইন আউট')}</span>
                  </button>
                </div>
              )}

              {isPatientOrGuest ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {mobilePatientPrimaryItems.map(renderMobileNavButton)}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                    <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526C82]">
                      {t('Care & Tools', 'সেবা ও টুলস')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {PATIENT_MORE_CARE_NAV.map(renderMobileNavButton)}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                    <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526C82]">
                      {t('Portals & Data', 'পোর্টাল ও ডেটা')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {PATIENT_MORE_PORTAL_NAV.map(renderMobileNavButton)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {mobileStaffItems.map(renderMobileNavButton)}
                </div>
              )}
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
              <a href="tel:999" className="font-semibold text-[#B91C1C] hover:underline tabular-nums">
                {t('999', '৯৯৯')}
              </a>
              {t(' or go to the nearest emergency room.', ' অথবা নিকটস্থ জরুরি বিভাগে যান।')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
