import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_ACCOUNTS,
  INITIAL_ACCESS_AUDIT_LOG,
  INITIAL_AMBULANCES,
  INITIAL_CONSENT_GRANTS,
  INITIAL_DOCTOR_APPOINTMENTS,
  INITIAL_HOSPITALS,
  INITIAL_PATIENTS,
  INITIAL_PHARMACIES,
  evaluateStaticTriagePreview,
  generateConsentOtp,
  generateShasthoId,
  hasActiveConsent,
  translateText,
} from '../data/mockData';
import {
  AccessAuditEntry,
  Ambulance,
  AmbulanceStatus,
  ClinicalEncounter,
  ConsentGrant,
  DemoAccount,
  DoctorAppointment,
  DoctorAppointmentStatus,
  Hospital,
  HospitalBedPatch,
  Language,
  MedicineStockStatus,
  NewClinicalFollowUpInput,
  NewConsentRequestInput,
  NewPatientInput,
  NewReferralInput,
  PageId,
  PatientRecord,
  PatientReferral,
  PatientReferralStatus,
  Pharmacy,
  TriageAssessmentInput,
  TriageAssessmentResult,
  UserRole,
} from '../types/healthcare';

export interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;

  activePage: PageId;
  setActivePage: (page: PageId) => void;

  /** Role-based demo authentication & isolated workspace state */
  currentUser: DemoAccount | null;
  loginPreferredRole: UserRole;
  openLoginForRole: (role: UserRole) => void;
  loginWithCredentials: (
    role: UserRole,
    loginId: string,
    password: string
  ) => { ok: true; user: DemoAccount } | { ok: false; errorEn: string; errorBn: string };
  logout: () => void;
  doctorAppointments: DoctorAppointment[];
  updateAppointmentStatus: (appointmentId: string, status: DoctorAppointmentStatus) => void;

  hospitals: Hospital[];
  pharmacies: Pharmacy[];
  ambulances: Ambulance[];
  patients: PatientRecord[];
  reservedMedicineIds: string[];
  confirmedHospitalIds: string[];

  /** Feature 4 — Centralized Patient Database & Strict Consent State */
  consentGrants: ConsentGrant[];
  accessAuditLog: AccessAuditEntry[];
  selectedPatientId: string | null;
  setSelectedPatientId: (id: string | null) => void;
  requestPatientConsent: (input: NewConsentRequestInput) => ConsentGrant;
  approveConsentGrant: (grantId: string) => void;
  revokeConsentGrant: (grantId: string) => void;
  logAccessAttempt: (entry: Omit<AccessAuditEntry, 'id' | 'timestamp'>) => AccessAuditEntry;
  addPatientReferral: (patientId: string, input: NewReferralInput) => PatientReferral | null;
  updateReferralStatus: (
    patientId: string,
    referralId: string,
    status: PatientReferralStatus
  ) => void;
  addClinicalFollowUp: (
    patientId: string,
    input: NewClinicalFollowUpInput
  ) => ClinicalEncounter | null;

  triageAssessment: TriageAssessmentResult | null;
  triageDraftInput: Partial<TriageAssessmentInput> | null;
  runTriageAssessment: (input: TriageAssessmentInput) => TriageAssessmentResult;
  clearTriageAssessment: () => void;
  startTriageWithDraft: (draft: Partial<TriageAssessmentInput>) => void;
  clearTriageDraft: () => void;

  updateHospitalBeds: (hospitalId: string, patch: HospitalBedPatch) => void;
  togglePharmacyMedicineStock: (
    pharmacyId: string,
    medicineId: string,
    nextStatus?: MedicineStockStatus,
    nextPriceBdt?: number
  ) => void;
  toggleAmbulanceStatus: (ambulanceId: string, nextStatus?: AmbulanceStatus) => void;
  addPatient: (input: NewPatientInput) => PatientRecord;
  toggleReserveMedicine: (medicineId: string) => void;
  requestBedConfirmation: (hospitalId: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const cloneHospitals = (): Hospital[] =>
  INITIAL_HOSPITALS.map((h) => ({ ...h, specialties: [...h.specialties] }));

const clonePharmacies = (): Pharmacy[] =>
  INITIAL_PHARMACIES.map((p) => ({
    ...p,
    medicines: p.medicines.map((m) => ({ ...m })),
  }));

const cloneAmbulances = (): Ambulance[] =>
  INITIAL_AMBULANCES.map((a) => ({ ...a, equipment: [...a.equipment] }));

const clonePatients = (): PatientRecord[] =>
  INITIAL_PATIENTS.map((p) => ({
    ...p,
    participatingProvidersVisited: [...p.participatingProvidersVisited],
    chronicConditions: [...p.chronicConditions],
    activeMedications: p.activeMedications.map((m) => ({ ...m })),
    clinicalEncounters: p.clinicalEncounters.map((e) => ({ ...e })),
    diagnosticHistory: p.diagnosticHistory.map((d) => ({ ...d })),
    referrals: p.referrals.map((r) => ({ ...r, linkedTestIds: [...r.linkedTestIds] })),
  }));

const cloneConsentGrants = (): ConsentGrant[] => INITIAL_CONSENT_GRANTS.map((g) => ({ ...g }));

const cloneAccessAuditLog = (): AccessAuditEntry[] =>
  INITIAL_ACCESS_AUDIT_LOG.map((entry) => ({ ...entry }));

const cloneDoctorAppointments = (): DoctorAppointment[] =>
  INITIAL_DOCTOR_APPOINTMENTS.map((apt) => ({ ...apt }));

const NEXT_STOCK_CYCLE: Record<MedicineStockStatus, MedicineStockStatus> = {
  'In Stock': 'Low Stock',
  'Low Stock': 'Out of Stock',
  'Out of Stock': 'In Stock',
};

const PAGE_TO_PATH: Record<PageId, string> = {
  landing: '/',
  login: '/login',
  agent: '/agent',
  'doctor-portal': '/doctor',
  'hospital-portal': '/hospital',
  'pharmacy-portal': '/pharmacy',
  'patient-db': '/patient-db',
  triage: '/triage',
  voice: '/voice',
  guidance: '/guidance',
  pathway: '/pathway',
  emergency: '/emergency',
  medicines: '/medicines',
  provider: '/provider',
  surveillance: '/surveillance',
};

const PATH_TO_PAGE: Record<string, PageId> = {
  '/': 'landing',
  '/login': 'login',
  '/agent': 'agent',
  '/doctor': 'doctor-portal',
  '/doctor-portal': 'doctor-portal',
  '/hospital': 'hospital-portal',
  '/hospital-portal': 'hospital-portal',
  '/pharmacy': 'pharmacy-portal',
  '/pharmacy-portal': 'pharmacy-portal',
  '/patient-db': 'patient-db',
  '/triage': 'triage',
  '/voice': 'voice',
  '/guidance': 'guidance',
  '/pathway': 'pathway',
  '/emergency': 'emergency',
  '/medicines': 'medicines',
  '/provider': 'provider',
  '/surveillance': 'surveillance',
};

const resolvePageFromLocation = (): PageId => {
  if (typeof window === 'undefined') return 'landing';
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (PATH_TO_PAGE[rawPath]) return PATH_TO_PAGE[rawPath];
  const rawHash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  if (rawHash && PATH_TO_PAGE[rawHash.startsWith('/') ? rawHash : `/${rawHash}`]) {
    return PATH_TO_PAGE[rawHash.startsWith('/') ? rawHash : `/${rawHash}`];
  }
  return 'landing';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');
  const [activePage, setActivePageState] = useState<PageId>(resolvePageFromLocation);

  const [currentUser, setCurrentUser] = useState<DemoAccount | null>(null);
  const [loginPreferredRole, setLoginPreferredRole] = useState<UserRole>('patient');
  const [doctorAppointments, setDoctorAppointments] = useState<DoctorAppointment[]>(
    cloneDoctorAppointments
  );

  const [hospitals, setHospitals] = useState<Hospital[]>(cloneHospitals);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(clonePharmacies);
  const [ambulances, setAmbulances] = useState<Ambulance[]>(cloneAmbulances);
  const [patients, setPatients] = useState<PatientRecord[]>(clonePatients);
  const [consentGrants, setConsentGrants] = useState<ConsentGrant[]>(cloneConsentGrants);
  const [accessAuditLog, setAccessAuditLog] = useState<AccessAuditEntry[]>(cloneAccessAuditLog);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [reservedMedicineIds, setReservedMedicineIds] = useState<string[]>([]);
  const [confirmedHospitalIds, setConfirmedHospitalIds] = useState<string[]>([]);
  const [triageAssessment, setTriageAssessment] = useState<TriageAssessmentResult | null>(null);
  const [triageDraftInput, setTriageDraftInput] = useState<Partial<TriageAssessmentInput> | null>(
    null
  );

  const sequenceCounterRef = useRef<number>(100);
  const nextLocalId = useCallback((prefix: string) => {
    sequenceCounterRef.current += 1;
    return `${prefix}-${Date.now().toString(36)}-${sequenceCounterRef.current}`;
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const t = useCallback((en: string, bn: string) => translateText(lang, en, bn), [lang]);

  const setActivePage = useCallback((page: PageId) => {
    setActivePageState(page);
    if (typeof window !== 'undefined') {
      const targetPath = PAGE_TO_PATH[page] ?? '/';
      if (window.location.pathname !== targetPath) {
        try {
          window.history.pushState({ page }, '', targetPath);
        } catch {
          // Ignore pushState restrictions on file:// origins
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setActivePageState(resolvePageFromLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openLoginForRole = useCallback(
    (role: UserRole) => {
      setLoginPreferredRole(role);
      setActivePage('login');
    },
    [setActivePage]
  );

  const loginWithCredentials = useCallback(
    (
      role: UserRole,
      loginId: string,
      password: string
    ): { ok: true; user: DemoAccount } | { ok: false; errorEn: string; errorBn: string } => {
      const normalizedId = loginId.trim().toLowerCase();
      if (!normalizedId || !password) {
        return {
          ok: false,
          errorEn: 'Please enter both Login ID and password.',
          errorBn: 'অনুগ্রহ করে লগইন আইডি এবং পাসওয়ার্ড উভয়ই লিখুন।',
        };
      }

      const matched = DEMO_ACCOUNTS.find(
        (account) =>
          account.role === role &&
          account.loginId.toLowerCase() === normalizedId &&
          account.password === password
      );

      if (!matched) {
        return {
          ok: false,
          errorEn:
            'Invalid demo credentials for this role. Please check the Login ID and password or select a demo account below.',
          errorBn:
            'এই ভূমিকার জন্য ডেমো লগইন তথ্য সঠিক নয়। অনুগ্রহ করে লগইন আইডি ও পাসওয়ার্ড যাচাই করুন বা নিচের ডেমো অ্যাকাউন্ট ব্যবহার করুন।',
        };
      }

      setCurrentUser(matched);
      setLoginPreferredRole(matched.role);
      if (matched.linkedPatientId) {
        setSelectedPatientId(matched.linkedPatientId);
      }
      setActivePage(matched.landingPage);
      return { ok: true, user: matched };
    },
    [setActivePage]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActivePage('login');
  }, [setActivePage]);

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, status: DoctorAppointmentStatus) => {
      setDoctorAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
      );
    },
    []
  );

  const updateHospitalBeds = useCallback((hospitalId: string, patch: HospitalBedPatch) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== hospitalId) return h;
        const clamp = (val: number | undefined, fallback: number) =>
          val === undefined ? fallback : Math.max(0, Math.round(val));
        return {
          ...h,
          vacantBeds: clamp(patch.vacantBeds, h.vacantBeds),
          freeSubsidizedBeds: clamp(patch.freeSubsidizedBeds, h.freeSubsidizedBeds),
          icuAvailable: clamp(patch.icuAvailable, h.icuAvailable),
          ccuAvailable: clamp(patch.ccuAvailable, h.ccuAvailable),
          nicuAvailable: clamp(patch.nicuAvailable, h.nicuAvailable),
          oxygenBedsAvailable: clamp(patch.oxygenBedsAvailable, h.oxygenBedsAvailable),
          ventilatorsAvailable: clamp(patch.ventilatorsAvailable, h.ventilatorsAvailable),
          lastUpdated: 'Just now (Provider Demo)',
        };
      })
    );
  }, []);

  const togglePharmacyMedicineStock = useCallback(
    (
      pharmacyId: string,
      medicineId: string,
      nextStatus?: MedicineStockStatus,
      nextPriceBdt?: number
    ) => {
      setPharmacies((prev) =>
        prev.map((ph) => {
          if (ph.id !== pharmacyId) return ph;
          return {
            ...ph,
            lastUpdated: 'Just now (Provider Demo)',
            medicines: ph.medicines.map((med) => {
              if (med.id !== medicineId) return med;
              const status = nextStatus ?? NEXT_STOCK_CYCLE[med.stockStatus];
              const quantityUnits =
                status === 'Out of Stock'
                  ? 0
                  : status === 'Low Stock'
                    ? Math.min(Math.max(med.quantityUnits, 5), 9)
                    : Math.max(med.quantityUnits, 45);
              return {
                ...med,
                stockStatus: status,
                quantityUnits,
                priceBdt:
                  nextPriceBdt !== undefined && !Number.isNaN(nextPriceBdt) && nextPriceBdt > 0
                    ? Math.round(nextPriceBdt)
                    : med.priceBdt,
              };
            }),
          };
        })
      );
    },
    []
  );

  const toggleAmbulanceStatus = useCallback(
    (ambulanceId: string, nextStatus?: AmbulanceStatus) => {
      setAmbulances((prev) =>
        prev.map((amb) => {
          if (amb.id !== ambulanceId) return amb;
          const status: AmbulanceStatus =
            nextStatus ?? (amb.status === 'Available' ? 'On Dispatch' : 'Available');
          return {
            ...amb,
            status,
            lastUpdated: 'Just now (Provider Demo)',
          };
        })
      );
    },
    []
  );

  const logAccessAttempt = useCallback(
    (entry: Omit<AccessAuditEntry, 'id' | 'timestamp'>): AccessAuditEntry => {
      const fullEntry: AccessAuditEntry = {
        ...entry,
        id: nextLocalId('aud'),
        timestamp: 'Just now',
      };
      setAccessAuditLog((prev) => [fullEntry, ...prev]);
      return fullEntry;
    },
    [nextLocalId]
  );

  const addPatient = useCallback(
    (input: NewPatientInput): PatientRecord => {
      const channel = input.registrationChannel ?? 'agent';
      const shasthoId = generateShasthoId(patients.map((p) => p.id));
      const signedInAgent = currentUser?.role === 'agent' ? currentUser : null;
      const defaultAgentId =
        channel === 'self' ? 'SELF-PORTAL' : signedInAgent?.linkedAgentId ?? 'AGT-DHK-014';
      const defaultAgentName =
        channel === 'self'
          ? 'Self-Registered via ShasthoSetu Portal'
          : signedInAgent?.displayName ?? 'Farhana Yasmin (Verified Agent)';
      const defaultFacility =
        channel === 'self'
          ? 'ShasthoSetu Patient Self-Registration Portal'
          : `${input.district} Community Health Kiosk`;
      const registeredFacilityOrPoint = input.registeredFacilityOrPoint ?? defaultFacility;

      const newRecord: PatientRecord = {
        ...input,
        id: shasthoId,
        registeredByAgentId: input.registeredByAgentId ?? defaultAgentId,
        registeredByAgentName: input.registeredByAgentName ?? defaultAgentName,
        registeredAt: 'Just now',
        registrationChannel: channel,
        registeredFacilityOrPoint,
        nidIndependenceVerified: true,
        participatingProvidersVisited:
          input.participatingProvidersVisited && input.participatingProvidersVisited.length > 0
            ? [...input.participatingProvidersVisited]
            : [registeredFacilityOrPoint],
        chronicConditions: input.chronicConditions ? [...input.chronicConditions] : [],
        activeMedications: input.activeMedications
          ? input.activeMedications.map((m) => ({ ...m }))
          : [],
        clinicalEncounters: input.clinicalEncounters
          ? input.clinicalEncounters.map((e) => ({ ...e }))
          : [],
        diagnosticHistory: input.diagnosticHistory
          ? input.diagnosticHistory.map((d) => ({ ...d }))
          : [],
        referrals: input.referrals
          ? input.referrals.map((r) => ({ ...r, linkedTestIds: [...r.linkedTestIds] }))
          : [],
      };

      setPatients((prev) => [newRecord, ...prev]);

      if (channel === 'agent' && newRecord.informedConsentGiven) {
        const agentGrant: ConsentGrant = {
          id: nextLocalId('cg'),
          patientId: shasthoId,
          granteeName: newRecord.registeredByAgentName,
          granteeRole: 'agent',
          granteeCredential: newRecord.registeredByAgentId,
          facilityName: registeredFacilityOrPoint,
          scope: 'agent_navigation_only',
          status: 'Active',
          grantedAt: 'Just now (Registration Intake)',
          expiresAt: 'Valid 7 days (Navigation Only)',
          consentTokenCode: generateConsentOtp(),
        };
        setConsentGrants((prev) => [agentGrant, ...prev]);
      }

      logAccessAttempt({
        patientId: shasthoId,
        actorName:
          channel === 'self'
            ? `${newRecord.fullName} (Self-Registration)`
            : `${newRecord.registeredByAgentName} (${newRecord.registeredByAgentId})`,
        actorRole: channel === 'self' ? 'patient_self' : 'healthcare_agent',
        actionEn:
          channel === 'self'
            ? 'Issued random NID-independent Shastho ID via Patient Self-Registration Portal (clinical access locked by default).'
            : 'Issued random NID-independent Shastho ID via Community Agent intake (navigation scope only; clinical records locked).',
        actionBn:
          channel === 'self'
            ? 'স্ব-নিবন্ধন পোর্টালের মাধ্যমে এনআইডি-স্বাধীন র‍্যান্ডম স্বাস্থ্য আইডি তৈরি হয়েছে (চিকিৎসা তথ্য ডিফল্টভাবে লক থাকে)।'
            : 'কমিউনিটি এজেন্টের মাধ্যমে এনআইডি-স্বাধীন র‍্যান্ডম স্বাস্থ্য আইডি তৈরি হয়েছে (শুধু নেভিগেশন অনুমতি; ক্লিনিক্যাল তথ্য লক)।',
        outcome: channel === 'self' ? 'Granted' : 'Scoped View',
        scopeUsed: channel === 'self' ? 'full_clinical' : 'agent_navigation_only',
      });

      return newRecord;
    },
    [patients, currentUser, nextLocalId, logAccessAttempt]
  );

  const requestPatientConsent = useCallback(
    (input: NewConsentRequestInput): ConsentGrant => {
      const otpCode = generateConsentOtp();
      const isApproved = Boolean(input.autoApprove);
      const newGrant: ConsentGrant = {
        id: nextLocalId('cg'),
        patientId: input.patientId,
        granteeName: input.granteeName,
        granteeRole: input.granteeRole,
        granteeCredential: input.granteeCredential,
        facilityName: input.facilityName,
        scope: input.scope,
        status: isApproved ? 'Active' : 'Pending',
        grantedAt: isApproved ? 'Just now (Patient OTP Confirmed)' : 'Requested just now (Pending OTP)',
        expiresAt: input.expiresAt ?? 'Valid 72 hours (Demo)',
        consentTokenCode: otpCode,
      };
      setConsentGrants((prev) => [newGrant, ...prev]);

      logAccessAttempt({
        patientId: input.patientId,
        actorName: `${input.granteeName} (${input.granteeCredential})`,
        actorRole: input.granteeRole === 'agent' ? 'healthcare_agent' : 'authorized_doctor',
        actionEn: isApproved
          ? `Patient granted ${input.scope.replace(/_/g, ' ')} consent (OTP #${otpCode}).`
          : `Requested ${input.scope.replace(/_/g, ' ')} consent (OTP #${otpCode} awaiting patient approval; records remain locked).`,
        actionBn: isApproved
          ? `রোগী সরাসরি সম্মতি অনুমোদন করেছেন (ওটিপি #${otpCode})।`
          : `সম্মতির অনুরোধ পাঠানো হয়েছে (ওটিপি #${otpCode}: অনুমোদনের আগ পর্যন্ত তথ্য লক থাকবে)।`,
        outcome: isApproved ? 'Granted' : 'Denied — Consent Required',
        scopeUsed: isApproved ? input.scope : undefined,
      });

      return newGrant;
    },
    [nextLocalId, logAccessAttempt]
  );

  const approveConsentGrant = useCallback(
    (grantId: string) => {
      const target = consentGrants.find((g) => g.id === grantId);
      if (!target) return;

      setConsentGrants((prev) =>
        prev.map((g) =>
          g.id === grantId
            ? {
                ...g,
                status: 'Active',
                grantedAt: 'Just now (Patient OTP Approved)',
              }
            : g
        )
      );

      logAccessAttempt({
        patientId: target.patientId,
        actorName: `Patient Self-Portal (OTP #${target.consentTokenCode})`,
        actorRole: 'patient_self',
        actionEn: `Approved ${target.scope.replace(/_/g, ' ')} consent for ${target.granteeName} (${target.facilityName}).`,
        actionBn: `${target.granteeName} (${target.facilityName})-এর জন্য সম্মতি অনুমোদন করা হয়েছে।`,
        outcome: 'Granted',
        scopeUsed: target.scope,
      });
    },
    [consentGrants, logAccessAttempt]
  );

  const revokeConsentGrant = useCallback(
    (grantId: string) => {
      const target = consentGrants.find((g) => g.id === grantId);
      if (!target) return;

      setConsentGrants((prev) =>
        prev.map((g) =>
          g.id === grantId
            ? {
                ...g,
                status: 'Revoked',
                expiresAt: 'Revoked by patient',
              }
            : g
        )
      );

      logAccessAttempt({
        patientId: target.patientId,
        actorName: 'Patient Self-Portal (Consent Owner)',
        actorRole: 'patient_self',
        actionEn: `Revoked access consent for ${target.granteeName} (${target.granteeCredential}).`,
        actionBn: `${target.granteeName} (${target.granteeCredential})-এর অ্যাক্সেস সম্মতি বাতিল করা হয়েছে।`,
        outcome: 'Revoked',
        scopeUsed: target.scope,
      });
    },
    [consentGrants, logAccessAttempt]
  );

  const addPatientReferral = useCallback(
    (patientId: string, input: NewReferralInput): PatientReferral | null => {
      const targetPatient = patients.find((p) => p.id === patientId);
      if (!targetPatient) return null;

      const newReferral: PatientReferral = {
        ...input,
        id: nextLocalId('ref'),
        createdAt: 'Just now',
        status: input.status ?? 'Issued',
        linkedTestIds: [...input.linkedTestIds],
      };

      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          const providers = p.participatingProvidersVisited.includes(input.toProvider)
            ? p.participatingProvidersVisited
            : [...p.participatingProvidersVisited, input.toProvider];
          return {
            ...p,
            participatingProvidersVisited: providers,
            referralSummary: `${input.toProvider}: ${input.department} (${newReferral.status})`,
            referrals: [newReferral, ...p.referrals],
          };
        })
      );

      logAccessAttempt({
        patientId,
        actorName: input.fromProvider,
        actorRole: 'authorized_doctor',
        actionEn: `Issued tracked referral to ${input.toProvider} (${input.department}) with ${input.linkedTestIds.length} linked prior test(s).`,
        actionBn: `${input.toProvider} (${input.department})-এ ট্র্যাককৃত রেফারেল তৈরি করা হয়েছে (${input.linkedTestIds.length}টি পূর্বের রিপোর্ট যুক্ত)।`,
        outcome: 'Granted',
        scopeUsed: 'diagnostics_and_referrals',
      });

      return newReferral;
    },
    [patients, nextLocalId, logAccessAttempt]
  );

  const updateReferralStatus = useCallback(
    (patientId: string, referralId: string, status: PatientReferralStatus) => {
      const targetPatient = patients.find((p) => p.id === patientId);
      const targetRef = targetPatient?.referrals.find((r) => r.id === referralId);
      if (!targetPatient || !targetRef) return;

      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          return {
            ...p,
            referralSummary: `${targetRef.toProvider}: ${targetRef.department} (${status})`,
            referrals: p.referrals.map((r) => (r.id === referralId ? { ...r, status } : r)),
          };
        })
      );

      logAccessAttempt({
        patientId,
        actorName: targetRef.toProvider,
        actorRole: 'authorized_doctor',
        actionEn: `Updated referral (${targetRef.department}) status to "${status}".`,
        actionBn: `রেফারেল (${targetRef.department}) স্ট্যাটাস "${status}" হিসেবে হালনাগাদ করা হয়েছে।`,
        outcome: 'Granted',
        scopeUsed: 'diagnostics_and_referrals',
      });
    },
    [patients, logAccessAttempt]
  );

  const addClinicalFollowUp = useCallback(
    (patientId: string, input: NewClinicalFollowUpInput): ClinicalEncounter | null => {
      const activeDoctorConsent = hasActiveConsent(consentGrants, patientId, 'doctor', [
        'full_clinical',
        'diagnostics_and_referrals',
      ]);

      if (!activeDoctorConsent) {
        logAccessAttempt({
          patientId,
          actorName: `${input.doctorName} (${input.bmdcNumber})`,
          actorRole: 'authorized_doctor',
          actionEn: 'Blocked attempt to add clinical follow-up note without active patient consent.',
          actionBn: 'রোগীর সক্রিয় সম্মতি ছাড়া ক্লিনিক্যাল ফলো-আপ নোট যুক্ত করার চেষ্টা আটকানো হয়েছে।',
          outcome: 'Denied — Consent Required',
        });
        return null;
      }

      const newEncounter: ClinicalEncounter = {
        ...input,
        id: nextLocalId('enc'),
        date: input.date ?? 'Just now',
      };

      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          const providers = p.participatingProvidersVisited.includes(input.providerName)
            ? p.participatingProvidersVisited
            : [...p.participatingProvidersVisited, input.providerName];
          return {
            ...p,
            participatingProvidersVisited: providers,
            clinicalEncounters: [newEncounter, ...p.clinicalEncounters],
          };
        })
      );

      logAccessAttempt({
        patientId,
        actorName: `${input.doctorName} (${input.bmdcNumber})`,
        actorRole: 'authorized_doctor',
        actionEn: `Recorded clinical follow-up note at ${input.providerName} (${input.department}).`,
        actionBn: `${input.providerName} (${input.department})-এ ক্লিনিক্যাল ফলো-আপ নোট সংরক্ষণ করা হয়েছে।`,
        outcome: 'Granted',
        scopeUsed: activeDoctorConsent.scope,
      });

      return newEncounter;
    },
    [consentGrants, nextLocalId, logAccessAttempt]
  );

  const toggleReserveMedicine = useCallback(
    (medicineId: string) => {
      setReservedMedicineIds((prev) => {
        if (prev.includes(medicineId)) {
          return prev.filter((id) => id !== medicineId);
        }
        // Feature 5 guardrail: block reservation of expired, out-of-stock, or unverified-seller items
        for (const ph of pharmacies) {
          const med = ph.medicines.find((m) => m.id === medicineId);
          if (med) {
            if (
              ph.verificationStatus === 'Unverified' ||
              med.expiryStatus === 'Expired' ||
              med.stockStatus === 'Out of Stock'
            ) {
              return prev;
            }
            break;
          }
        }
        return [...prev, medicineId];
      });
    },
    [pharmacies]
  );

  const requestBedConfirmation = useCallback((hospitalId: string) => {
    setConfirmedHospitalIds((prev) =>
      prev.includes(hospitalId) ? prev : [...prev, hospitalId]
    );
  }, []);

  const runTriageAssessment = useCallback(
    (input: TriageAssessmentInput): TriageAssessmentResult => {
      const result = evaluateStaticTriagePreview(input);
      setTriageAssessment(result);
      return result;
    },
    []
  );

  const clearTriageAssessment = useCallback(() => {
    setTriageAssessment(null);
  }, []);

  const startTriageWithDraft = useCallback(
    (draft: Partial<TriageAssessmentInput>) => {
      setTriageDraftInput(draft);
      setActivePage('triage');
    },
    [setActivePage]
  );

  const clearTriageDraft = useCallback(() => {
    setTriageDraftInput(null);
  }, []);

  const resetDemoData = useCallback(() => {
    setHospitals(cloneHospitals());
    setPharmacies(clonePharmacies());
    setAmbulances(cloneAmbulances());
    setPatients(clonePatients());
    setConsentGrants(cloneConsentGrants());
    setAccessAuditLog(cloneAccessAuditLog());
    setDoctorAppointments(cloneDoctorAppointments());
    setSelectedPatientId(null);
    setReservedMedicineIds([]);
    setConfirmedHospitalIds([]);
    setTriageAssessment(null);
    setTriageDraftInput(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t,
      activePage,
      setActivePage,
      currentUser,
      loginPreferredRole,
      openLoginForRole,
      loginWithCredentials,
      logout,
      doctorAppointments,
      updateAppointmentStatus,
      hospitals,
      pharmacies,
      ambulances,
      patients,
      reservedMedicineIds,
      confirmedHospitalIds,
      consentGrants,
      accessAuditLog,
      selectedPatientId,
      setSelectedPatientId,
      requestPatientConsent,
      approveConsentGrant,
      revokeConsentGrant,
      logAccessAttempt,
      addPatientReferral,
      updateReferralStatus,
      addClinicalFollowUp,
      triageAssessment,
      triageDraftInput,
      runTriageAssessment,
      clearTriageAssessment,
      startTriageWithDraft,
      clearTriageDraft,
      updateHospitalBeds,
      togglePharmacyMedicineStock,
      toggleAmbulanceStatus,
      addPatient,
      toggleReserveMedicine,
      requestBedConfirmation,
      resetDemoData,
    }),
    [
      lang,
      toggleLang,
      t,
      activePage,
      setActivePage,
      currentUser,
      loginPreferredRole,
      openLoginForRole,
      loginWithCredentials,
      logout,
      doctorAppointments,
      updateAppointmentStatus,
      hospitals,
      pharmacies,
      ambulances,
      patients,
      reservedMedicineIds,
      confirmedHospitalIds,
      consentGrants,
      accessAuditLog,
      selectedPatientId,
      requestPatientConsent,
      approveConsentGrant,
      revokeConsentGrant,
      logAccessAttempt,
      addPatientReferral,
      updateReferralStatus,
      addClinicalFollowUp,
      triageAssessment,
      triageDraftInput,
      runTriageAssessment,
      clearTriageAssessment,
      startTriageWithDraft,
      clearTriageDraft,
      updateHospitalBeds,
      togglePharmacyMedicineStock,
      toggleAmbulanceStatus,
      addPatient,
      toggleReserveMedicine,
      requestBedConfirmation,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
