export type Language = 'en' | 'bn';

export type PageId =
  | 'landing'
  | 'login'
  | 'agent'
  | 'doctor-portal'
  | 'hospital-portal'
  | 'pharmacy-portal'
  | 'patient-db'
  | 'triage'
  | 'voice'
  | 'guidance'
  | 'pathway'
  | 'emergency'
  | 'medicines'
  | 'provider'
  | 'surveillance';

export type UserRole = 'patient' | 'doctor' | 'hospital' | 'pharmacy' | 'agent';

export interface DemoAccount {
  id: string;
  role: UserRole;
  loginId: string;
  password: string;
  displayName: string;
  displayNameBn: string;
  subtitleEn: string;
  subtitleBn: string;
  credentialCode: string;
  landingPage: PageId;
  district: DistrictName;
  linkedPatientId?: string;
  linkedDoctorId?: string;
  linkedHospitalId?: string;
  linkedPharmacyId?: string;
  linkedAgentId?: string;
}

export type DoctorAppointmentStatus = 'Scheduled' | 'In Consultation' | 'Completed';

export interface DoctorAppointment {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  timeSlot: string;
  visitType: 'In-Person' | 'Telemedicine';
  reasonEn: string;
  reasonBn: string;
  status: DoctorAppointmentStatus;
}

export type DistrictName =
  | 'Dhaka'
  | 'Savar'
  | 'Cumilla'
  | 'Sylhet'
  | 'Rangpur'
  | 'Rajshahi'
  | 'Chattogram';

export type IncomeTier = 'ultra-low' | 'low' | 'lower-middle' | 'standard';

export type CareNeedCategory =
  | 'fever-dengue'
  | 'maternal-prenatal'
  | 'cardiac-checkup'
  | 'diabetes-followup'
  | 'general-medicine';

export type AmbulanceType = 'Basic' | 'Oxygen' | 'ALS' | 'ICU';
export type AmbulanceStatus = 'Available' | 'On Dispatch';

export type MedicineStockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type PharmacyVerificationStatus = 'Verified' | 'Unverified';

export type MedicineExpiryStatus = 'Valid' | 'Expiring Soon' | 'Expired';

export type RiskLevel = 'Low' | 'Moderate' | 'Elevated' | 'Alert';

export interface Hospital {
  id: string;
  name: string;
  nameBn: string;
  type: 'Government' | 'Private' | 'NGO / Charitable';
  district: DistrictName;
  area: string;
  address: string;
  phone: string;
  emergencyDeptOpen: boolean;
  distanceKm: number;
  /** Paid / standard vacant general beds */
  vacantBeds: number;
  /** Beds explicitly available free of charge or under government/charitable subsidy */
  freeSubsidizedBeds: number;
  icuAvailable: number;
  icuTotal: number;
  ccuAvailable: number;
  nicuAvailable: number;
  oxygenBedsAvailable: number;
  ventilatorsAvailable: number;
  estimatedAdmissionBdt: number;
  estimatedIcuDailyBdt: number;
  lastUpdated: string;
  verified: boolean;
  specialties: string[];
}

export type HospitalBedPatch = Partial<
  Pick<
    Hospital,
    | 'vacantBeds'
    | 'freeSubsidizedBeds'
    | 'icuAvailable'
    | 'ccuAvailable'
    | 'nicuAvailable'
    | 'oxygenBedsAvailable'
    | 'ventilatorsAvailable'
  >
>;

export interface Ambulance {
  id: string;
  providerName: string;
  providerNameBn: string;
  driverOrDispatcher: string;
  phone: string;
  district: DistrictName;
  area: string;
  type: AmbulanceType;
  status: AmbulanceStatus;
  distanceKm: number;
  etaMinutes: number;
  estimatedFareBdt: number;
  equipment: string[];
  hasParamedic: boolean;
  hasOxygen: boolean;
  lastUpdated: string;
}

export interface Doctor {
  id: string;
  name: string;
  nameBn: string;
  qualifications: string;
  specialty: string;
  specialtyBn: string;
  categoryTags: CareNeedCategory[];
  hospitalAffiliation: string;
  chamberLocation: string;
  district: DistrictName;
  distanceKm: number;
  consultationFeeBdt: number;
  subsidizedFeeBdt?: number;
  nextSlots: string[];
  telemedicineAvailable: boolean;
  emergencyOnCall?: boolean;
  phone: string;
  languages: string[];
  verifiedBmdc: string;
}

export interface MedicineItem {
  id: string;
  name: string;
  genericName: string;
  strength: string;
  packUnit: string;
  category: string;
  priceBdt: number;
  genericAlternativeName?: string;
  genericAlternativePriceBdt?: number;
  stockStatus: MedicineStockStatus;
  quantityUnits: number;
  prescriptionRequired: boolean;
  batchNumber: string;
  expiryDate: string;
  expiryStatus: MedicineExpiryStatus;
}

export interface Pharmacy {
  id: string;
  name: string;
  nameBn: string;
  district: DistrictName;
  area: string;
  address: string;
  phone: string;
  openingHours: string;
  is24Hours: boolean;
  distanceKm: number;
  lastUpdated: string;
  verifiedLicense: string;
  verificationStatus: PharmacyVerificationStatus;
  verifiedDate?: string;
  verificationNoteEn?: string;
  verificationNoteBn?: string;
  medicines: MedicineItem[];
}

export interface DiagnosticTestPrice {
  testCode: string;
  testName: string;
  testNameBn: string;
  category: CareNeedCategory;
  priceBdt: number;
  marketAvgBdt: number;
  reportDeliveryHours: number;
  reportDeliveryLabel: string;
  availableToday: boolean;
}

export interface DiagnosticCenter {
  id: string;
  name: string;
  nameBn: string;
  type: 'Government' | 'Private' | 'NGO / Trust';
  district: DistrictName;
  area: string;
  phone: string;
  distanceKm: number;
  accreditation: string;
  openingHours: string;
  tests: DiagnosticTestPrice[];
}

export interface SubsidyProgram {
  id: string;
  name: string;
  nameBn: string;
  provider: string;
  providerType: 'Government' | 'NGO' | 'Hospital Welfare' | 'Charitable';
  districtsCovered: DistrictName[];
  coverageSummary: string;
  coverageSummaryBn: string;
  estimatedBenefitBdt: number;
  maxIncomeTier: IncomeTier;
  applicableCategories: CareNeedCategory[];
  eligibilityNotes: string;
  contactPhone: string;
}

export type RegistrationChannel = 'self' | 'agent';

export interface PatientMedication {
  name: string;
  dosage: string;
  prescribedBy: string;
  startDate: string;
  status: 'Active' | 'Completed';
}

export interface ClinicalEncounter {
  id: string;
  date: string;
  providerName: string;
  doctorName: string;
  bmdcNumber: string;
  department: string;
  summaryEn: string;
  summaryBn: string;
  followUpDate?: string;
}

export interface PatientDiagnosticRecord {
  id: string;
  testCode: string;
  testName: string;
  testNameBn: string;
  performedAt: string;
  performedDate: string;
  daysAgo: number;
  validityWindowDays: number;
  resultSummaryEn: string;
  resultSummaryBn: string;
  estimatedCostBdt: number;
}

export type PatientReferralUrgency = 'Emergency' | 'Urgent' | 'Routine';

export type PatientReferralStatus =
  | 'Issued'
  | 'Booked'
  | 'Seen by Specialist'
  | 'Follow-up Completed';

export interface PatientReferral {
  id: string;
  createdAt: string;
  fromProvider: string;
  toProvider: string;
  department: string;
  reasonEn: string;
  reasonBn: string;
  urgency: PatientReferralUrgency;
  status: PatientReferralStatus;
  linkedTestIds: string[];
}

export interface PatientRecord {
  /** Randomly generated, NID-independent Shastho ID (format: SHS-XXXX-XXXX) */
  id: string;
  fullName: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  district: DistrictName;
  upazilaOrArea: string;
  phoneOrGuardian: string;
  emergencyContact: string;
  bloodGroup: string;
  knownAllergies: string;
  isPregnant?: boolean;
  pregnancyWeeks?: number;
  chiefConcern: string;
  needCategory: CareNeedCategory;
  incomeTier: IncomeTier;
  informedConsentGiven: boolean;
  registeredByAgentId: string;
  registeredByAgentName: string;
  registeredAt: string;
  referralSummary?: string;
  hasSmartphone: boolean;
  /** Feature 4 — Centralized Patient Database & Continuity of Care */
  registrationChannel: RegistrationChannel;
  registeredFacilityOrPoint: string;
  /** Explicit privacy guarantee: Shastho ID is generated randomly and never embeds/derives NID */
  nidIndependenceVerified: true;
  participatingProvidersVisited: string[];
  chronicConditions: string[];
  activeMedications: PatientMedication[];
  clinicalEncounters: ClinicalEncounter[];
  diagnosticHistory: PatientDiagnosticRecord[];
  referrals: PatientReferral[];
}

export type NewPatientInput = Omit<
  PatientRecord,
  | 'id'
  | 'registeredAt'
  | 'registeredByAgentId'
  | 'registeredByAgentName'
  | 'registrationChannel'
  | 'registeredFacilityOrPoint'
  | 'nidIndependenceVerified'
  | 'participatingProvidersVisited'
  | 'chronicConditions'
  | 'activeMedications'
  | 'clinicalEncounters'
  | 'diagnosticHistory'
  | 'referrals'
> & {
  registeredByAgentId?: string;
  registeredByAgentName?: string;
  registrationChannel?: RegistrationChannel;
  registeredFacilityOrPoint?: string;
  participatingProvidersVisited?: string[];
  chronicConditions?: string[];
  activeMedications?: PatientMedication[];
  clinicalEncounters?: ClinicalEncounter[];
  diagnosticHistory?: PatientDiagnosticRecord[];
  referrals?: PatientReferral[];
};

export interface SurveillanceDistrict {
  id: string;
  district: DistrictName;
  districtBn: string;
  division: string;
  divisionBn: string;
  riskLevel: RiskLevel;
  activeCluster: string;
  activeClusterBn: string;
  weeklyReports: number;
  weekOverWeekChangePct: number;
  dengueSuspected: number;
  dengueConfirmed: number;
  diarrhealCases: number;
  respiratoryCases: number;
  reportingAgents: number;
  recommendedAction: string;
  recommendedActionBn: string;
  projectedBedDemand: string;
  projectedBedDemandBn: string;
  projectedSupplyNeed: string;
  projectedSupplyNeedBn: string;
}

export interface SurveillanceTrendPoint {
  week: string;
  weekBn: string;
  dengueSuspected: number;
  dengueConfirmed: number;
  acuteDiarrheal: number;
  respiratory: number;
  baselineThreshold: number;
}

/* ============================================================================
   Feature 1 — Health Risk Bar: Intelligent Patient Triage (Round 1 Static UI)
   Clinically structured urgency categories ONLY — never an arbitrary % score.
   ============================================================================ */

export type TriageUrgencyLevel =
  | 'emergency'
  | 'urgent'
  | 'soon'
  | 'routine'
  | 'unable_to_assess';

export type TriageHospitalNeed =
  | 'all'
  | 'icu'
  | 'ccu'
  | 'nicu'
  | 'oxygen'
  | 'ventilator'
  | 'free';

export type TriageSymptomId =
  | 'chest_pain'
  | 'severe_breathing'
  | 'unconscious_seizure'
  | 'severe_bleeding'
  | 'pregnancy_danger'
  | 'stroke_signs'
  | 'high_fever_dengue'
  | 'moderate_breathing'
  | 'persistent_vomiting'
  | 'chest_tightness_palpitations'
  | 'mild_fever_cold'
  | 'blood_sugar_check'
  | 'antenatal_routine'
  | 'headache_bodyache';

export interface TriageSymptomOption {
  id: TriageSymptomId;
  labelEn: string;
  labelBn: string;
  group: 'red_flag' | 'warning' | 'general';
  categoryHint: CareNeedCategory;
  hospitalNeedHint?: TriageHospitalNeed;
  ambulanceHint?: AmbulanceType;
}

export type TriageDuration = '<6h' | '6-24h' | '1-3d' | '4-7d' | '>1w' | 'unknown';

export type TriageCondition =
  | 'diabetes'
  | 'hypertension'
  | 'asthma_copd'
  | 'heart_disease'
  | 'pregnancy'
  | 'immunocompromised'
  | 'none';

export type TriageSourceMode = 'self' | 'agent';

export interface TriageVitals {
  tempF?: number;
  spo2?: number;
  systolicBp?: number;
  pulseBpm?: number;
  vitalsUnavailable: boolean;
}

export interface TriageAssessmentInput {
  sourceMode: TriageSourceMode;
  patientName?: string;
  district?: DistrictName;
  age?: number;
  symptoms: TriageSymptomId[];
  symptomDuration: TriageDuration;
  existingConditions: TriageCondition[];
  previousHistory?: string;
  vitals: TriageVitals;
}

export interface TriageAssessmentResult {
  urgency: TriageUrgencyLevel;
  labelEn: string;
  labelBn: string;
  timeframeEn: string;
  timeframeBn: string;
  protocolRationaleEn: string;
  protocolRationaleBn: string;
  recommendedActionEn: string;
  recommendedActionBn: string;
  triggersEn: string[];
  triggersBn: string[];
  recommendedCareNeed: CareNeedCategory;
  recommendedHospitalNeed: TriageHospitalNeed;
  recommendedAmbulanceType: AmbulanceType;
  recommendedSpecialtyEn: string;
  recommendedSpecialtyBn: string;
  assessedAt: string;
  input: TriageAssessmentInput;
}

export interface TriagePreset {
  id: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  expectedUrgency: TriageUrgencyLevel;
  input: TriageAssessmentInput;
}

/* ============================================================================
   Feature 2 — Regional Voice AI Agent with Animated Visual Responses
   100% Static Round 1 UI Prototype (ZERO backend / external AI / ASR APIs)
   ============================================================================ */

export type RegionalDialectId =
  | 'bn-standard'
  | 'sylheti'
  | 'chittagonian'
  | 'rangpuri'
  | 'noakhailla'
  | 'barishali'
  | 'english';

export type BodyPartId =
  | 'head'
  | 'throat'
  | 'chest'
  | 'lungs'
  | 'abdomen'
  | 'arms'
  | 'legs';

export type PainSeverity = 'mild' | 'moderate' | 'severe';

export type AssistantAvatarState = 'idle' | 'listening' | 'speaking' | 'alert';

export type PictorialIconKey =
  | 'ors'
  | 'medicine_schedule'
  | 'rest'
  | 'qr_card'
  | 'emergency_999'
  | 'doctor_visit';

export interface SelectedBodyPain {
  partId: BodyPartId;
  severity: PainSeverity;
}

export interface RegionalDialectOption {
  id: RegionalDialectId;
  nameEn: string;
  nameBn: string;
  nativeLabel: string;
  regionEn: string;
  regionBn: string;
  defaultDistrict: DistrictName;
  greetingRegional: string;
  greetingStandardBn: string;
  greetingEn: string;
  speechLocale: 'bn-BD' | 'en-US';
}

export interface VoiceSampleScenario {
  id: string;
  dialectId: RegionalDialectId;
  titleEn: string;
  titleBn: string;
  regionalUtterance: string;
  standardBangla: string;
  clinicalEnglish: string;
  assistantReplyRegional: string;
  assistantReplyEn: string;
  assistantReplyBn: string;
  bodyParts: SelectedBodyPain[];
  triageSymptoms: TriageSymptomId[];
  suggestedDuration: TriageDuration;
  requiresEscalation: boolean;
  recommendedPictorialIds: string[];
}

export interface BodyPartOption {
  id: BodyPartId;
  labelEn: string;
  labelBn: string;
  regionalHint: string;
  clinicalAreaEn: string;
  clinicalAreaBn: string;
  triageSymptomId: TriageSymptomId;
  severeTriageSymptomId?: TriageSymptomId;
  isRedFlagZone: boolean;
}

export interface PictorialInstruction {
  id: string;
  iconKey: PictorialIconKey;
  titleEn: string;
  titleBn: string;
  spokenScriptEn: string;
  spokenScriptBn: string;
  visualCueEn: string;
  visualCueBn: string;
  urgent?: boolean;
}

export interface AnimatedAssistantAvatarProps {
  state: AssistantAvatarState;
  dialect: RegionalDialectOption;
  messageEn: string;
  messageBn: string;
  regionalMessage: string;
  isSpeaking: boolean;
  slowMode: boolean;
  onToggleSlowMode: () => void;
  onSpeak: () => void;
  onStopSpeak: () => void;
}

export interface InteractiveBodyMapProps {
  selectedPains: SelectedBodyPain[];
  activePart: BodyPartId | null;
  onSelectPart: (partId: BodyPartId) => void;
  onSetSeverity: (partId: BodyPartId, severity: PainSeverity) => void;
  onRemovePart: (partId: BodyPartId) => void;
}

export interface PictorialCareCardsProps {
  instructions: PictorialInstruction[];
  onSpeakInstruction: (instruction: PictorialInstruction) => void;
  speakingId: string | null;
}

/* ============================================================================
   Feature 3 — Preliminary Healthcare Guidance Engine (Round 1 Static UI)
   Illustrative routing categories & 6-factor explainable institution matching
   (NO arbitrary % score, NO diagnostic claim, NO backend/AI code).
   ============================================================================ */

export type GuidanceConcernId =
  | 'severe_chest_pain'
  | 'stroke_warning'
  | 'bone_joint'
  | 'skin_problems'
  | 'pregnancy_routine'
  | 'diabetes_management'
  | 'eye_problems'
  | 'dental_problems'
  | 'mental_health'
  | 'severe_accident_trauma'
  | 'general_non_urgent'
  | 'childhood_illness';

export type GuidanceUrgencyTier = 'emergency' | 'urgent' | 'scheduled';

export type GuidanceReasonFactor =
  | 'specialty'
  | 'facilities'
  | 'location'
  | 'cost'
  | 'availability'
  | 'urgency';

export interface GuidanceRoutingCategory {
  id: GuidanceConcernId;
  concernEn: string;
  concernBn: string;
  destinationEn: string;
  destinationBn: string;
  specialtyEn: string;
  specialtyBn: string;
  requiredFacilitiesEn: string[];
  requiredFacilitiesBn: string[];
  urgencyTier: GuidanceUrgencyTier;
  mappedCareNeed: CareNeedCategory;
  mappedHospitalNeed: TriageHospitalNeed;
  avoidRandomVisitNoteEn: string;
  avoidRandomVisitNoteBn: string;
}

export interface GuidanceInstitution {
  id: string;
  name: string;
  nameBn: string;
  institutionType:
    | 'Specialized National Institute'
    | 'Government Medical College'
    | 'Upazila / Primary Care'
    | 'NGO / Charitable'
    | 'Private Specialized';
  district: DistrictName;
  area: string;
  phone: string;
  distanceKm: number;
  supportedConcerns: GuidanceConcernId[];
  departmentsEn: string[];
  departmentsBn: string[];
  facilitiesEn: string[];
  facilitiesBn: string[];
  estimatedVisitCostBdt: number;
  hasFreeOrSubsidizedCare: boolean;
  costSummaryEn: string;
  costSummaryBn: string;
  availabilitySummaryEn: string;
  availabilitySummaryBn: string;
  emergency24x7: boolean;
  /** Optional link to Hospital.id in AppContext.hospitals for live Provider Update sync */
  linkedHospitalId?: string;
}

export interface GuidanceReasonItem {
  factor: GuidanceReasonFactor;
  labelEn: string;
  labelBn: string;
  detailEn: string;
  detailBn: string;
  matched: boolean;
}

export interface GuidanceRecommendation {
  institution: GuidanceInstitution;
  liveVacantBeds?: number;
  liveFreeBeds?: number;
  liveIcuBeds?: number;
  liveLastUpdated?: string;
  reasons: GuidanceReasonItem[];
  withinBudget: boolean;
  matchTierLabelEn: string;
  matchTierLabelBn: string;
}

export interface GuidanceEvaluationInput {
  concernId: GuidanceConcernId;
  district: DistrictName | 'All';
  maxBudgetBdt: number;
  triageAssessment?: TriageAssessmentResult | null;
  liveHospitals: Hospital[];
}

export interface RoutingReferenceTableProps {
  categories: GuidanceRoutingCategory[];
  activeConcernId: GuidanceConcernId;
  onSelectConcern: (id: GuidanceConcernId) => void;
}

/* ============================================================================
   Feature 4 — Centralized Patient Database with Unique Patient ID (Shastho ID)
   100% Static Round 1 UI Model: Random NID-Independent ID + Strict Consent Gate
   ============================================================================ */

export type RecordAccessRole =
  | 'unauthenticated_id_only'
  | 'patient_self'
  | 'authorized_doctor'
  | 'healthcare_agent';

export type ConsentScope =
  | 'full_clinical'
  | 'diagnostics_and_referrals'
  | 'agent_navigation_only';

export type ConsentGranteeRole = 'doctor' | 'agent' | 'facility';

export type ConsentStatus = 'Active' | 'Pending' | 'Revoked' | 'Expired';

export interface ConsentGrant {
  id: string;
  patientId: string;
  granteeName: string;
  granteeRole: ConsentGranteeRole;
  granteeCredential: string;
  facilityName: string;
  scope: ConsentScope;
  status: ConsentStatus;
  grantedAt: string;
  expiresAt: string;
  /** Simulated 6-digit one-time patient approval token (client-side demo only) */
  consentTokenCode: string;
}

export interface NewConsentRequestInput {
  patientId: string;
  granteeName: string;
  granteeRole: ConsentGranteeRole;
  granteeCredential: string;
  facilityName: string;
  scope: ConsentScope;
  expiresAt?: string;
  autoApprove?: boolean;
}

export type AccessAuditOutcome =
  | 'Granted'
  | 'Denied — Consent Required'
  | 'Revoked'
  | 'Scoped View';

export interface AccessAuditEntry {
  id: string;
  patientId: string;
  timestamp: string;
  actorName: string;
  actorRole: RecordAccessRole;
  actionEn: string;
  actionBn: string;
  outcome: AccessAuditOutcome;
  scopeUsed?: ConsentScope;
}

export interface DuplicateDiagnosticCheckResult {
  isDuplicate: boolean;
  matchedTest: PatientDiagnosticRecord | null;
  remainingValidDays: number;
  estimatedSavingsBdt: number;
  advisoryEn: string;
  advisoryBn: string;
}

export interface DiagnosticCatalogOption {
  testCode: string;
  testName: string;
  testNameBn: string;
  standardCostBdt: number;
  defaultValidityDays: number;
}

export type NewReferralInput = Omit<PatientReferral, 'id' | 'createdAt' | 'status'> & {
  status?: PatientReferralStatus;
};

export type NewClinicalFollowUpInput = Omit<ClinicalEncounter, 'id' | 'date'> & {
  date?: string;
};

/* ============================================================================
   Feature 5 — Nearest Medicine Shop & Medication Safety Screening (Round 1)
   100% Static Verified Reference DB + Deterministic Client-Side Screening
   GUARDRAIL: Never independently authorizes medication use, dosage changes,
   or prescription substitution; always requires physician/pharmacist review.
   ============================================================================ */

export type MedicineSortOption = 'best_match' | 'nearest' | 'lowest_price' | 'availability';

export type SafetyCheckId =
  | 'prescription_requirement'
  | 'known_allergies'
  | 'age_restrictions'
  | 'drug_interactions'
  | 'existing_conditions'
  | 'pregnancy_considerations'
  | 'generic_alternatives'
  | 'expiry_date'
  | 'pharmacy_verification';

export type SafetyCheckStatus =
  | 'no_flag'
  | 'info'
  | 'review_required'
  | 'high_alert'
  | 'blocked';

export interface SafetyCheckResult {
  id: SafetyCheckId;
  titleEn: string;
  titleBn: string;
  purposeEn: string;
  purposeBn: string;
  status: SafetyCheckStatus;
  summaryEn: string;
  summaryBn: string;
  detailEn: string;
  detailBn: string;
}

export interface MedicationSafetyReference {
  genericKey: string;
  displayName: string;
  drugClassEn: string;
  drugClassBn: string;
  allergenTags: string[];
  minAgeYears?: number;
  geriatricCautionAge?: number;
  ageNoteEn: string;
  ageNoteBn: string;
  interactingMedKeywords: {
    keyword: string;
    severity: 'moderate' | 'high';
    noteEn: string;
    noteBn: string;
  }[];
  contraindicatedConditions: {
    keyword: string;
    severity: 'caution' | 'contraindicated';
    noteEn: string;
    noteBn: string;
  }[];
  pregnancyCategory:
    | 'compatible_with_review'
    | 'caution_physician_review'
    | 'avoid_in_pregnancy';
  pregnancyNoteEn: string;
  pregnancyNoteBn: string;
  referenceSource: string;
}

export interface PatientScreeningProfile {
  source: 'shastho_id' | 'custom';
  patientId?: string;
  displayName: string;
  age: number;
  isPregnant: boolean;
  knownAllergies: string[];
  activeMedications: string[];
  existingConditions: string[];
  hasValidPrescription: boolean;
}

export interface MedicationSafetyScreeningResult {
  medicineName: string;
  genericName: string;
  pharmacyName: string;
  overallStatus:
    | 'pharmacist_review_clear'
    | 'review_required'
    | 'high_alert_review'
    | 'blocked_dispense';
  overallHeadlineEn: string;
  overallHeadlineBn: string;
  overallGuidanceEn: string;
  overallGuidanceBn: string;
  canReserveForPharmacistPickup: boolean;
  flaggedCount: number;
  blockedReasonsEn: string[];
  blockedReasonsBn: string[];
  checks: SafetyCheckResult[];
  referenceSource: string;
  disclaimerEn: string;
  disclaimerBn: string;
}

export interface PrescriptionOcrSample {
  id: string;
  titleEn: string;
  titleBn: string;
  doctorName: string;
  bmdcReg: string;
  hospital: string;
  date: string;
  patientHintEn: string;
  patientHintBn: string;
  items: {
    brandName: string;
    genericName: string;
    dosageNote: string;
    searchQuery: string;
  }[];
}





