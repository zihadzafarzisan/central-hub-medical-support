import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  LogIn,
  Pill,
  Stethoscope,
  User,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNTS } from '../data/mockData';
import { DemoAccount, UserRole } from '../types/healthcare';

interface RoleTabConfig {
  role: UserRole;
  labelEn: string;
  labelBn: string;
  idLabelEn: string;
  idLabelBn: string;
  placeholder: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TABS: RoleTabConfig[] = [
  {
    role: 'patient',
    labelEn: 'Patient',
    labelBn: 'রোগী',
    idLabelEn: 'Shastho ID',
    idLabelBn: 'স্বাস্থ্য আইডি',
    placeholder: 'SHS-K7M4-P9X2',
    icon: User,
  },
  {
    role: 'doctor',
    labelEn: 'Doctor',
    labelBn: 'ডাক্তার',
    idLabelEn: 'Doctor Email',
    idLabelBn: 'ডাক্তার ইমেইল',
    placeholder: 'dr.mahmudul@shasthosetu.demo',
    icon: Stethoscope,
  },
  {
    role: 'hospital',
    labelEn: 'Hospital',
    labelBn: 'হাসপাতাল',
    idLabelEn: 'Hospital Login ID',
    idLabelBn: 'হাসপাতাল লগইন আইডি',
    placeholder: 'dmch@hospital.demo',
    icon: Building2,
  },
  {
    role: 'pharmacy',
    labelEn: 'Pharmacy',
    labelBn: 'ফার্মেসি',
    idLabelEn: 'Pharmacy Login ID',
    idLabelBn: 'ফার্মেসি লগইন আইডি',
    placeholder: 'lazz@pharmacy.demo',
    icon: Pill,
  },
  {
    role: 'agent',
    labelEn: 'Agent',
    labelBn: 'এজেন্ট',
    idLabelEn: 'Agent ID',
    idLabelBn: 'এজেন্ট আইডি',
    placeholder: 'agt.dhk.014',
    icon: UserCheck,
  },
];

const LoginPage: React.FC = () => {
  const { t, loginPreferredRole, loginWithCredentials, setActivePage } = useApp();

  const [selectedRole, setSelectedRole] = useState<UserRole>(loginPreferredRole);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<{ en: string; bn: string } | null>(null);

  useEffect(() => {
    setSelectedRole(loginPreferredRole);
    setLoginId('');
    setPassword('');
    setErrorMsg(null);
  }, [loginPreferredRole]);

  const activeConfig = ROLE_TABS.find((item) => item.role === selectedRole) ?? ROLE_TABS[0];
  const roleAccounts = DEMO_ACCOUNTS.filter((acc) => acc.role === selectedRole);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setLoginId('');
    setPassword('');
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = loginWithCredentials(selectedRole, loginId, password);
    if (!result.ok) {
      setErrorMsg({ en: result.errorEn, bn: result.errorBn });
      return;
    }
    setErrorMsg(null);
  };

  const handleDemoFillAndSignIn = (account: DemoAccount) => {
    setSelectedRole(account.role);
    setLoginId(account.loginId);
    setPassword(account.password);
    setErrorMsg(null);
    loginWithCredentials(account.role, account.loginId, account.password);
  };

  return (
    <div className="max-w-lg mx-auto py-4 sm:py-8 space-y-5">
      <div className="card-surface p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="space-y-1.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2942]">
            {t('Sign in to ShasthoSetu', 'স্বাস্থ্যসেতুতে সাইন ইন করুন')}
          </h1>
          <p className="text-sm text-[#526C82]">
            {t(
              'Choose your role to open your dedicated portal workspace.',
              'আপনার নির্ধারিত পোর্টাল খুলতে ভূমিকা নির্বাচন করুন।'
            )}
          </p>
        </div>

        {/* 5-Role Tab Strip */}
        <div
          role="tablist"
          aria-label={t('Select account role', 'অ্যাকাউন্টের ভূমিকা নির্বাচন করুন')}
          className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 rounded-lg bg-[#F4F7F9] p-1 border border-slate-200"
        >
          {ROLE_TABS.map(({ role, labelEn, labelBn, icon: Icon }) => {
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectRole(role)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-md px-2 py-2 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 ${
                  active
                    ? 'bg-white text-[#0B5E6B] shadow-card border border-slate-200/80'
                    : 'text-[#526C82] hover:text-[#0F2942] hover:bg-white/60 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t(labelEn, labelBn)}</span>
              </button>
            );
          })}
        </div>

        {/* Sign-In Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-id" className="block text-sm font-semibold text-[#0F2942]">
              {t(activeConfig.idLabelEn, activeConfig.idLabelBn)}
            </label>
            <input
              id="login-id"
              type="text"
              autoComplete="username"
              value={loginId}
              onChange={(e) => {
                setLoginId(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={activeConfig.placeholder}
              className="medical-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#0F2942]">
              {t('Password', 'পাসওয়ার্ড')}
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={t('Enter demo password', 'ডেমো পাসওয়ার্ড লিখুন')}
                className="medical-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#526C82] hover:text-[#0F2942] rounded focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30"
                aria-label={
                  showPassword
                    ? t('Hide password', 'পাসওয়ার্ড লুকান')
                    : t('Show password', 'পাসওয়ার্ড দেখুন')
                }
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="clinical-notice-danger flex items-start gap-2.5 py-2.5">
              <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm leading-snug">{t(errorMsg.en, errorMsg.bn)}</p>
            </div>
          )}

          <button type="submit" className="btn-primary w-full">
            <LogIn className="w-4 h-4 shrink-0" />
            <span>
              {t(
                `Sign In as ${activeConfig.labelEn}`,
                `${activeConfig.labelBn} হিসেবে সাইন ইন করুন`
              )}
            </span>
          </button>
        </form>

        {/* Demo Accounts Box for Selected Role */}
        <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526C82]">
              {t(
                `Demo Accounts for ${activeConfig.labelEn}`,
                `${activeConfig.labelBn}-এর জন্য ডেমো অ্যাকাউন্ট`
              )}
            </h2>
            <span className="text-[11px] font-medium text-[#526C82]">
              {t('Local demo only', 'লোকাল ডেমো')}
            </span>
          </div>

          <div className="space-y-2.5">
            {roleAccounts.map((acc) => (
              <div
                key={acc.id}
                className="rounded-md border border-slate-200 bg-white p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-semibold text-[#0F2942] truncate">
                    {t(acc.displayName, acc.displayNameBn)}
                  </div>
                  <div className="text-xs text-[#526C82] leading-snug">
                    {t(acc.subtitleEn, acc.subtitleBn)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5 text-xs text-[#334E68] font-mono">
                    <span>
                      <span className="font-sans text-[#526C82]">{t('ID:', 'আইডি:')} </span>
                      {acc.loginId}
                    </span>
                    <span>
                      <span className="font-sans text-[#526C82]">{t('Pass:', 'পাস:')} </span>
                      {acc.password}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDemoFillAndSignIn(acc)}
                  className="btn-secondary px-3 py-1.5 text-xs shrink-0 self-start sm:self-center border-[#0B5E6B]/30 text-[#0B5E6B] hover:bg-[#EBF5F6] hover:border-[#0B5E6B]"
                >
                  {t('Fill & Sign In', 'পূরণ ও সাইন ইন')}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Link Back to Patient Demo */}
        <div className="pt-1 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => setActivePage('landing')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B5E6B] hover:text-[#084C57] hover:underline focus:outline-none focus:ring-2 focus:ring-[#0B5E6B]/30 rounded px-2 py-1"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'Continue to Patient Demo without signing in',
                'সাইন ইন ছাড়াই রোগী ডেমো দেখুন'
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
