import React from 'react';
import { ArrowLeft, Lock, LogIn } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AgentPortalPage from './pages/AgentPortalPage';
import DoctorPortalPage from './pages/DoctorPortalPage';
import HospitalPortalPage from './pages/HospitalPortalPage';
import PharmacyPortalPage from './pages/PharmacyPortalPage';
import PatientDatabasePage from './pages/PatientDatabasePage';
import TriagePage from './pages/TriagePage';
import VoiceAgentPage from './pages/VoiceAgentPage';
import GuidancePage from './pages/GuidancePage';
import PathwayPage from './pages/PathwayPage';
import EmergencyHubPage from './pages/EmergencyHubPage';
import MedicineDiagnosticPage from './pages/MedicineDiagnosticPage';
import ProviderUpdatePage from './pages/ProviderUpdatePage';
import SurveillancePage from './pages/SurveillancePage';
import { UserRole } from './types/healthcare';

const ROLE_LABELS: Record<Exclude<UserRole, 'patient'>, { en: string; bn: string }> = {
  doctor: { en: 'Doctor', bn: 'ডাক্তার' },
  hospital: { en: 'Hospital', bn: 'হাসপাতাল' },
  pharmacy: { en: 'Pharmacy', bn: 'ফার্মেসি' },
  agent: { en: 'Healthcare Agent', bn: 'স্বাস্থ্যকর্মী এজেন্ট' },
};

const RoleGuard: React.FC<{
  requiredRole: Exclude<UserRole, 'patient'>;
  children: React.ReactNode;
}> = ({ requiredRole, children }) => {
  const { currentUser, openLoginForRole, setActivePage, t } = useApp();

  if (currentUser?.role === requiredRole) {
    return <>{children}</>;
  }

  const roleLabel = ROLE_LABELS[requiredRole];

  return (
    <div className="max-w-lg mx-auto py-8 sm:py-12">
      <div className="card-surface p-6 sm:p-8 text-center space-y-5">
        <div className="w-11 h-11 rounded-lg bg-[#EBF5F6] text-[#0B5E6B] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942]">
            {t(
              `Sign in as ${roleLabel.en} to open this workspace`,
              `এই কর্মক্ষেত্র খুলতে ${roleLabel.bn} হিসেবে সাইন ইন করুন`
            )}
          </h1>
          <p className="text-sm text-[#526C82] leading-relaxed">
            {currentUser
              ? t(
                  `You are currently signed in as ${currentUser.displayName}. Switch accounts to access this role's isolated portal.`,
                  `আপনি বর্তমানে ${currentUser.displayNameBn} হিসেবে সাইন ইন আছেন। এই ভূমিকার আলাদা পোর্টালে যেতে অ্যাকাউন্ট পরিবর্তন করুন।`
                )
              : t(
                  'Each healthcare role has a separate workspace so patient, clinical, hospital, pharmacy, and agent data stay clearly isolated.',
                  'রোগী, ডাক্তার, হাসপাতাল, ফার্মেসি ও এজেন্টের তথ্য আলাদা রাখতে প্রতিটি ভূমিকার জন্য পৃথক পোর্টাল রয়েছে।'
                )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => openLoginForRole(requiredRole)}
            className="btn-primary w-full sm:w-auto"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>
              {t(`Sign in as ${roleLabel.en}`, `${roleLabel.bn} হিসেবে সাইন ইন করুন`)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage(currentUser ? currentUser.landingPage : 'landing')}
            className="btn-secondary w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>
              {currentUser
                ? t('Return to My Portal', 'আমার পোর্টালে ফিরুন')
                : t('Back to Patient Demo', 'রোগী ডেমোতে ফিরুন')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

const ActiveView: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'landing':
      return <LandingPage />;
    case 'login':
      return <LoginPage />;
    case 'agent':
      return (
        <RoleGuard requiredRole="agent">
          <AgentPortalPage />
        </RoleGuard>
      );
    case 'doctor-portal':
      return (
        <RoleGuard requiredRole="doctor">
          <DoctorPortalPage />
        </RoleGuard>
      );
    case 'hospital-portal':
      return (
        <RoleGuard requiredRole="hospital">
          <HospitalPortalPage />
        </RoleGuard>
      );
    case 'pharmacy-portal':
      return (
        <RoleGuard requiredRole="pharmacy">
          <PharmacyPortalPage />
        </RoleGuard>
      );
    case 'patient-db':
      return <PatientDatabasePage />;
    case 'triage':
      return <TriagePage />;
    case 'voice':
      return <VoiceAgentPage />;
    case 'guidance':
      return <GuidancePage />;
    case 'pathway':
      return <PathwayPage />;
    case 'emergency':
      return <EmergencyHubPage />;
    case 'medicines':
      return <MedicineDiagnosticPage />;
    case 'provider':
      return <ProviderUpdatePage />;
    case 'surveillance':
      return <SurveillancePage />;
    default:
      return <LandingPage />;
  }
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <Layout>
        <ActiveView />
      </Layout>
    </AppProvider>
  );
};

export default App;
