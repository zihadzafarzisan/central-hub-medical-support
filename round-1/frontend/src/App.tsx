import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import LandingPage from './pages/LandingPage';
import AgentPortalPage from './pages/AgentPortalPage';
import PatientDatabasePage from './pages/PatientDatabasePage';
import TriagePage from './pages/TriagePage';
import VoiceAgentPage from './pages/VoiceAgentPage';
import GuidancePage from './pages/GuidancePage';
import PathwayPage from './pages/PathwayPage';
import EmergencyHubPage from './pages/EmergencyHubPage';
import MedicineDiagnosticPage from './pages/MedicineDiagnosticPage';
import ProviderUpdatePage from './pages/ProviderUpdatePage';
import SurveillancePage from './pages/SurveillancePage';

const ActiveView: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'landing':
      return <LandingPage />;
    case 'agent':
      return <AgentPortalPage />;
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
