import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_AMBULANCES,
  INITIAL_HOSPITALS,
  INITIAL_PATIENTS,
  INITIAL_PHARMACIES,
  evaluateStaticTriagePreview,
  translateText,
} from '../data/mockData';
import {
  Ambulance,
  AmbulanceStatus,
  Hospital,
  HospitalBedPatch,
  Language,
  MedicineStockStatus,
  NewPatientInput,
  PageId,
  PatientRecord,
  Pharmacy,
  TriageAssessmentInput,
  TriageAssessmentResult,
} from '../types/healthcare';

export interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;

  activePage: PageId;
  setActivePage: (page: PageId) => void;

  hospitals: Hospital[];
  pharmacies: Pharmacy[];
  ambulances: Ambulance[];
  patients: PatientRecord[];
  reservedMedicineIds: string[];
  confirmedHospitalIds: string[];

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

const clonePatients = (): PatientRecord[] => INITIAL_PATIENTS.map((p) => ({ ...p }));

const NEXT_STOCK_CYCLE: Record<MedicineStockStatus, MedicineStockStatus> = {
  'In Stock': 'Low Stock',
  'Low Stock': 'Out of Stock',
  'Out of Stock': 'In Stock',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');
  const [activePage, setActivePageState] = useState<PageId>('landing');

  const [hospitals, setHospitals] = useState<Hospital[]>(cloneHospitals);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(clonePharmacies);
  const [ambulances, setAmbulances] = useState<Ambulance[]>(cloneAmbulances);
  const [patients, setPatients] = useState<PatientRecord[]>(clonePatients);
  const [reservedMedicineIds, setReservedMedicineIds] = useState<string[]>([]);
  const [confirmedHospitalIds, setConfirmedHospitalIds] = useState<string[]>([]);
  const [triageAssessment, setTriageAssessment] = useState<TriageAssessmentResult | null>(null);
  const [triageDraftInput, setTriageDraftInput] = useState<Partial<TriageAssessmentInput> | null>(
    null
  );

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const t = useCallback((en: string, bn: string) => translateText(lang, en, bn), [lang]);

  const setActivePage = useCallback((page: PageId) => {
    setActivePageState(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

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

  const addPatient = useCallback((input: NewPatientInput): PatientRecord => {
    const suffix = String(4824 + Math.floor(Math.random() * 5000)).slice(0, 4);
    const newRecord: PatientRecord = {
      ...input,
      id: `SS-BD-2026-${suffix}`,
      registeredByAgentId: input.registeredByAgentId ?? 'AGT-DHK-014',
      registeredByAgentName: input.registeredByAgentName ?? 'Farhana Yasmin (Verified Agent)',
      registeredAt: 'Just now',
    };
    setPatients((prev) => [newRecord, ...prev]);
    return newRecord;
  }, []);

  const toggleReserveMedicine = useCallback((medicineId: string) => {
    setReservedMedicineIds((prev) =>
      prev.includes(medicineId) ? prev.filter((id) => id !== medicineId) : [...prev, medicineId]
    );
  }, []);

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
      hospitals,
      pharmacies,
      ambulances,
      patients,
      reservedMedicineIds,
      confirmedHospitalIds,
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
      hospitals,
      pharmacies,
      ambulances,
      patients,
      reservedMedicineIds,
      confirmedHospitalIds,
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
