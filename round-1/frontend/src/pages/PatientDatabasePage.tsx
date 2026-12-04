import React, { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { ReferralSlipModal } from '../components/core/HealthPassportCard';
import AccessConsentSimulator from '../components/patient-db/AccessConsentSimulator';
import DualRegistrationHub from '../components/patient-db/DualRegistrationHub';
import { useApp } from '../context/AppContext';
import { PatientRecord, RecordAccessRole, UserRole } from '../types/healthcare';

const getInitialRecordRole = (userRole?: UserRole): RecordAccessRole => {
  if (userRole === 'doctor') return 'authorized_doctor';
  if (userRole === 'agent') return 'healthcare_agent';
  if (userRole === 'patient') return 'patient_self';
  return 'authorized_doctor';
};

const PatientDatabasePage: React.FC = () => {
  const {
    t,
    currentUser,
    patients,
    selectedPatientId,
    setSelectedPatientId,
    setActivePage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'lookup' | 'register'>('lookup');
  const [activeRole, setActiveRole] = useState<RecordAccessRole>(() =>
    getInitialRecordRole(currentUser?.role)
  );
  const [slipModalPatient, setSlipModalPatient] = useState<PatientRecord | null>(null);

  useEffect(() => {
    setActiveRole(getInitialRecordRole(currentUser?.role));
    if (currentUser?.role === 'patient' && currentUser.linkedPatientId) {
      setSelectedPatientId(currentUser.linkedPatientId);
    }
  }, [currentUser?.id, currentUser?.role, currentUser?.linkedPatientId, setSelectedPatientId]);

  const activePatient: PatientRecord | undefined = useMemo(() => {
    if (selectedPatientId) {
      const found = patients.find((p) => p.id === selectedPatientId);
      if (found) return found;
    }
    return patients[0];
  }, [patients, selectedPatientId]);

  const handleInspectNewPatient = (pt: PatientRecord) => {
    setSelectedPatientId(pt.id);
    setActiveRole('authorized_doctor');
    setActiveTab('lookup');
  };

  const handleScreenMedicines = () => {
    if (activePatient) {
      setSelectedPatientId(activePatient.id);
    }
    setActivePage('medicines');
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Compact 1-Row Page Header */}
      <header className="no-print medical-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942] tracking-tight">
              {t('Shastho ID & Patient Records', 'স্বাস্থ্য আইডি ও রোগীর রেকর্ড')}
            </h1>
            <span className="badge-simulated">
              {t('Round 1 Simulated · Client-Side Only', 'রাউন্ড ১ সিমুলেটেড · ক্লায়েন্ট-সাইড')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {t(
              'Random NID-independent Shastho ID (SHS-XXXX-XXXX) prevents repeat registration and duplicate labs; medical records stay locked until explicit patient consent.',
              'র‍্যান্ডম ও এনআইডি-স্বাধীন স্বাস্থ্য আইডি (SHS-XXXX-XXXX) পুনরায় নিবন্ধন ও অপ্রয়োজনীয় টেস্ট রোধ করে; রোগীর স্পষ্ট সম্মতি ছাড়া চিকিৎসা তথ্য লক থাকে।'
            )}
          </p>
        </div>

        {/* Clean 2-Tab Switcher */}
        <div
          role="tablist"
          aria-label={t('Patient Registry Views', 'রোগী নিবন্ধন ট্যাব')}
          className="inline-flex rounded-md bg-slate-100 p-1 border border-slate-200 self-start sm:self-center shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lookup'}
            onClick={() => setActiveTab('lookup')}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'lookup'
                ? 'bg-[#0B5E6B] text-white'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            {t('Look Up & Records', 'খুঁজুন ও রেকর্ড')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            onClick={() => setActiveTab('register')}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'register'
                ? 'bg-[#0B5E6B] text-white'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {t('Register New Shastho ID', 'নতুন স্বাস্থ্য আইডি নিবন্ধন')}
          </button>
        </div>
      </header>

      {/* Tab 1: Look Up & Records */}
      {activeTab === 'lookup' && activePatient && (
        <AccessConsentSimulator
          patient={activePatient}
          activeRole={activeRole}
          onChangeRole={setActiveRole}
          onSelectPatient={(id) => setSelectedPatientId(id)}
          onOpenSlip={(pt) => setSlipModalPatient(pt)}
          onScreenMedicines={handleScreenMedicines}
        />
      )}

      {/* Tab 2: Register New Shastho ID */}
      {activeTab === 'register' && (
        <div className="no-print">
          <DualRegistrationHub
            onPatientCreated={(pt) => setSelectedPatientId(pt.id)}
            onInspectPatient={handleInspectNewPatient}
            onOpenSlip={(pt) => setSlipModalPatient(pt)}
          />
        </div>
      )}

      <ReferralSlipModal
        patient={slipModalPatient}
        onClose={() => setSlipModalPatient(null)}
      />
    </div>
  );
};

export default PatientDatabasePage;
