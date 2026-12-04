import {
  AccessAuditEntry,
  Ambulance,
  AmbulanceType,
  BodyPartOption,
  CareNeedCategory,
  ConsentGrant,
  ConsentGranteeRole,
  ConsentScope,
  DemoAccount,
  DiagnosticCatalogOption,
  DiagnosticCenter,
  DistrictName,
  Doctor,
  DoctorAppointment,
  DuplicateDiagnosticCheckResult,
  GuidanceConcernId,
  GuidanceEvaluationInput,
  GuidanceInstitution,
  GuidanceReasonItem,
  GuidanceRecommendation,
  GuidanceRoutingCategory,
  Hospital,
  IncomeTier,
  Language,
  MedicationSafetyReference,
  MedicationSafetyScreeningResult,
  MedicineItem,
  PatientDiagnosticRecord,
  PatientRecord,
  PatientScreeningProfile,
  Pharmacy,
  PictorialInstruction,
  PrescriptionOcrSample,
  RegionalDialectOption,
  SafetyCheckResult,
  SubsidyProgram,
  SurveillanceDistrict,
  SurveillanceTrendPoint,
  TriageAssessmentInput,
  TriageAssessmentResult,
  TriageCondition,
  TriageDuration,
  TriageHospitalNeed,
  TriagePreset,
  TriageSymptomOption,
  TriageUrgencyLevel,
  VoiceSampleScenario,
} from '../types/healthcare';

export const translateText = (lang: Language, en: string, bn: string): string =>
  lang === 'bn' ? bn : en;

export const DISTRICTS: { value: DistrictName; labelEn: string; labelBn: string }[] = [
  { value: 'Dhaka', labelEn: 'Dhaka', labelBn: 'ঢাকা' },
  { value: 'Savar', labelEn: 'Savar', labelBn: 'সাভার' },
  { value: 'Cumilla', labelEn: 'Cumilla', labelBn: 'কুমিল্লা' },
  { value: 'Sylhet', labelEn: 'Sylhet', labelBn: 'সিলেট' },
  { value: 'Rangpur', labelEn: 'Rangpur', labelBn: 'রংপুর' },
  { value: 'Rajshahi', labelEn: 'Rajshahi', labelBn: 'রাজশাহী' },
  { value: 'Chattogram', labelEn: 'Chattogram', labelBn: 'চট্টগ্রাম' },
];

export const CARE_NEED_OPTIONS: {
  value: CareNeedCategory;
  labelEn: string;
  labelBn: string;
  recommendedTests: string[];
  recommendedMedicines: string[];
  standardUncoordinatedCostBdt: number;
}[] = [
  {
    value: 'fever-dengue',
    labelEn: 'High Fever & Dengue Screening',
    labelBn: 'উচ্চ জ্বর ও ডেঙ্গু পরীক্ষা',
    recommendedTests: ['Dengue NS1 Antigen', 'CBC with ESR'],
    recommendedMedicines: ['Napa Extend', 'Orsaline-N'],
    standardUncoordinatedCostBdt: 3450,
  },
  {
    value: 'maternal-prenatal',
    labelEn: 'Maternal & Prenatal Checkup',
    labelBn: 'মাতৃত্বকালীন ও প্রসবপূর্ব পরীক্ষা',
    recommendedTests: ['Obstetric Ultrasound', 'CBC with ESR'],
    recommendedMedicines: ['Folison (Iron + Folic Acid)', 'Calbo-D'],
    standardUncoordinatedCostBdt: 3800,
  },
  {
    value: 'cardiac-checkup',
    labelEn: 'Chest Discomfort & Cardiac Checkup',
    labelBn: 'বুক ধড়ফড় ও হৃদরোগ পরীক্ষা',
    recommendedTests: ['12-Lead ECG', 'Lipid Profile'],
    recommendedMedicines: ['Bizoran 5/20', 'Atova 10mg'],
    standardUncoordinatedCostBdt: 4600,
  },
  {
    value: 'diabetes-followup',
    labelEn: 'Diabetes & Blood Sugar Follow-up',
    labelBn: 'ডায়াবেটিস ও রক্তের শর্করা ফলো-আপ',
    recommendedTests: ['HbA1c', 'Fasting Blood Glucose'],
    recommendedMedicines: ['Comet 500mg', 'Seclo 20mg'],
    standardUncoordinatedCostBdt: 2950,
  },
  {
    value: 'general-medicine',
    labelEn: 'General Medicine & Respiratory Checkup',
    labelBn: 'সাধারণ মেডিসিন ও শ্বাসকষ্ট পরীক্ষা',
    recommendedTests: ['Chest X-Ray (PA View)', 'CBC with ESR'],
    recommendedMedicines: ['Monas 10', 'Seclo 20mg'],
    standardUncoordinatedCostBdt: 2700,
  },
];

export const INCOME_TIER_OPTIONS: {
  value: IncomeTier;
  labelEn: string;
  labelBn: string;
  monthlyBdtRange: string;
}[] = [
  {
    value: 'ultra-low',
    labelEn: 'Ultra-Low Income (< 10,000 BDT/mo)',
    labelBn: 'অতি-নিম্ন আয় (< ১০,০০০ টাকা/মাস)',
    monthlyBdtRange: '< 10,000 BDT',
  },
  {
    value: 'low',
    labelEn: 'Low Income (10,000 – 20,000 BDT/mo)',
    labelBn: 'নিম্ন আয় (১০,০০০ – ২০,০০০ টাকা/মাস)',
    monthlyBdtRange: '10,000 – 20,000 BDT',
  },
  {
    value: 'lower-middle',
    labelEn: 'Lower-Middle (20,000 – 40,000 BDT/mo)',
    labelBn: 'নিম্ন-মধ্যবিত্ত (২০,০০০ – ৪০,০০০ টাকা/মাস)',
    monthlyBdtRange: '20,000 – 40,000 BDT',
  },
  {
    value: 'standard',
    labelEn: 'Standard (> 40,000 BDT/mo)',
    labelBn: 'সাধারণ (> ৪০,০০০ টাকা/মাস)',
    monthlyBdtRange: '> 40,000 BDT',
  },
];

export const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-dmch',
    name: 'Dhaka Medical College Hospital (DMCH)',
    nameBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক)',
    type: 'Government',
    district: 'Dhaka',
    area: 'Bakshibazar, Dhaka',
    address: 'Secretariat Rd, Dhaka 1000',
    phone: '01700-901001',
    emergencyDeptOpen: true,
    distanceKm: 3.2,
    vacantBeds: 14,
    freeSubsidizedBeds: 28,
    icuAvailable: 2,
    icuTotal: 32,
    ccuAvailable: 3,
    nicuAvailable: 2,
    oxygenBedsAvailable: 19,
    ventilatorsAvailable: 2,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '4 mins ago',
    verified: true,
    specialties: ['Emergency Trauma', 'ICU/CCU', 'Dengue Ward', 'Internal Medicine', 'Maternal Care'],
  },
  {
    id: 'hosp-mugda',
    name: 'Mugda Medical College & Hospital',
    nameBn: 'মুগদা মেডিকেল কলেজ ও হাসপাতাল',
    type: 'Government',
    district: 'Dhaka',
    area: 'Mugda, Dhaka',
    address: 'Hazi Kadam Ali Rd, Mugda, Dhaka 1214',
    phone: '01700-901002',
    emergencyDeptOpen: true,
    distanceKm: 4.8,
    vacantBeds: 21,
    freeSubsidizedBeds: 18,
    icuAvailable: 3,
    icuTotal: 16,
    ccuAvailable: 2,
    nicuAvailable: 1,
    oxygenBedsAvailable: 16,
    ventilatorsAvailable: 3,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 600,
    lastUpdated: '7 mins ago',
    verified: true,
    specialties: ['Dedicated Dengue Unit', 'ICU', 'General Medicine', 'Pediatrics'],
  },
  {
    id: 'hosp-crescent',
    name: 'Dhaka Metro Specialized Hospital',
    nameBn: 'ঢাকা মেট্রো স্পেশালাইজড হাসপাতাল',
    type: 'Private',
    district: 'Dhaka',
    area: 'Dhanmondi, Dhaka',
    address: 'Satmasjid Rd, Dhanmondi, Dhaka 1209',
    phone: '01700-901003',
    emergencyDeptOpen: true,
    distanceKm: 2.4,
    vacantBeds: 18,
    freeSubsidizedBeds: 2,
    icuAvailable: 5,
    icuTotal: 20,
    ccuAvailable: 4,
    nicuAvailable: 3,
    oxygenBedsAvailable: 14,
    ventilatorsAvailable: 4,
    estimatedAdmissionBdt: 3500,
    estimatedIcuDailyBdt: 16500,
    lastUpdated: '2 mins ago',
    verified: true,
    specialties: ['24/7 Cardiac CCU', 'ICU/Ventilator', 'NICU', 'Neurology'],
  },
  {
    id: 'hosp-gonoshasthaya',
    name: 'Gonoshasthaya Samaj Vittik Medical Hospital',
    nameBn: 'গণস্বাস্থ্য সমাজ ভিত্তিক মেডিকেল হাসপাতাল',
    type: 'NGO / Charitable',
    district: 'Savar',
    area: 'Nayarhat, Savar',
    address: 'Mirzanagar, Ashulia, Savar, Dhaka',
    phone: '01700-901004',
    emergencyDeptOpen: true,
    distanceKm: 2.1,
    vacantBeds: 16,
    freeSubsidizedBeds: 22,
    icuAvailable: 3,
    icuTotal: 12,
    ccuAvailable: 2,
    nicuAvailable: 2,
    oxygenBedsAvailable: 15,
    ventilatorsAvailable: 2,
    estimatedAdmissionBdt: 300,
    estimatedIcuDailyBdt: 3500,
    lastUpdated: '6 mins ago',
    verified: true,
    specialties: ['Subsidized ICU', 'Dialysis', 'Maternal Care', 'Community Emergency'],
  },
  {
    id: 'hosp-enam',
    name: 'Savar Enam Medical Center (Demo)',
    nameBn: 'সাভার এনাম মেডিকেল সেন্টার (ডেমো)',
    type: 'Private',
    district: 'Savar',
    area: 'Savar Bazar',
    address: '9/3 Parboti Nagar, Thana Stand, Savar',
    phone: '01700-901005',
    emergencyDeptOpen: true,
    distanceKm: 3.5,
    vacantBeds: 24,
    freeSubsidizedBeds: 4,
    icuAvailable: 4,
    icuTotal: 18,
    ccuAvailable: 3,
    nicuAvailable: 2,
    oxygenBedsAvailable: 18,
    ventilatorsAvailable: 3,
    estimatedAdmissionBdt: 2200,
    estimatedIcuDailyBdt: 12000,
    lastUpdated: '9 mins ago',
    verified: true,
    specialties: ['ICU/NICU', 'Trauma & Orthopedics', 'Cardiology'],
  },
  {
    id: 'hosp-cumilla',
    name: 'Cumilla Medical College Hospital',
    nameBn: 'কুমিল্লা মেডিকেল কলেজ হাসপাতাল',
    type: 'Government',
    district: 'Cumilla',
    area: 'Kuchaitoli, Cumilla',
    address: 'Medical College Rd, Kuchaitoli, Cumilla',
    phone: '01700-901006',
    emergencyDeptOpen: true,
    distanceKm: 2.8,
    vacantBeds: 12,
    freeSubsidizedBeds: 20,
    icuAvailable: 1,
    icuTotal: 10,
    ccuAvailable: 2,
    nicuAvailable: 1,
    oxygenBedsAvailable: 13,
    ventilatorsAvailable: 1,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '5 mins ago',
    verified: true,
    specialties: ['Dengue Response Unit', 'Emergency Medicine', 'ICU', 'Obstetrics'],
  },
  {
    id: 'hosp-osmani',
    name: 'Sylhet MAG Osmani Medical College Hospital',
    nameBn: 'সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল',
    type: 'Government',
    district: 'Sylhet',
    area: 'Kajalshah, Sylhet',
    address: 'Medical Rd, Kajalshah, Sylhet 3100',
    phone: '01700-901007',
    emergencyDeptOpen: true,
    distanceKm: 3.0,
    vacantBeds: 19,
    freeSubsidizedBeds: 25,
    icuAvailable: 2,
    icuTotal: 14,
    ccuAvailable: 3,
    nicuAvailable: 2,
    oxygenBedsAvailable: 17,
    ventilatorsAvailable: 2,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '11 mins ago',
    verified: true,
    specialties: ['Emergency', 'ICU/CCU', 'Maternal & Neonatal', 'Surgery'],
  },
  {
    id: 'hosp-rangpur',
    name: 'Rangpur Medical College Hospital',
    nameBn: 'রংপুর মেডিকেল কলেজ হাসপাতাল',
    type: 'Government',
    district: 'Rangpur',
    area: 'Dhap, Rangpur',
    address: 'Jail Rd, Dhap, Rangpur 5400',
    phone: '01700-901008',
    emergencyDeptOpen: true,
    distanceKm: 2.6,
    vacantBeds: 15,
    freeSubsidizedBeds: 30,
    icuAvailable: 2,
    icuTotal: 12,
    ccuAvailable: 2,
    nicuAvailable: 1,
    oxygenBedsAvailable: 14,
    ventilatorsAvailable: 2,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '8 mins ago',
    verified: true,
    specialties: ['Diarrheal & Pediatric Care', 'ICU', 'Emergency Medicine'],
  },
  {
    id: 'hosp-rajshahi',
    name: 'Rajshahi Medical College Hospital',
    nameBn: 'রাজশাহী মেডিকেল কলেজ হাসপাতাল',
    type: 'Government',
    district: 'Rajshahi',
    area: 'Laxmipur, Rajshahi',
    address: 'Medical College Rd, Laxmipur, Rajshahi',
    phone: '01700-901009',
    emergencyDeptOpen: true,
    distanceKm: 2.9,
    vacantBeds: 22,
    freeSubsidizedBeds: 26,
    icuAvailable: 3,
    icuTotal: 16,
    ccuAvailable: 2,
    nicuAvailable: 2,
    oxygenBedsAvailable: 20,
    ventilatorsAvailable: 3,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '12 mins ago',
    verified: true,
    specialties: ['Emergency', 'ICU/NICU', 'Internal Medicine', 'Cardiology'],
  },
  {
    id: 'hosp-cmch',
    name: 'Chattogram Medical College Hospital',
    nameBn: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল',
    type: 'Government',
    district: 'Chattogram',
    area: 'Panchlaish, Chattogram',
    address: 'K.B. Fazlul Kader Rd, Panchlaish, Chattogram',
    phone: '01700-901010',
    emergencyDeptOpen: true,
    distanceKm: 3.4,
    vacantBeds: 17,
    freeSubsidizedBeds: 24,
    icuAvailable: 2,
    icuTotal: 18,
    ccuAvailable: 3,
    nicuAvailable: 2,
    oxygenBedsAvailable: 15,
    ventilatorsAvailable: 2,
    estimatedAdmissionBdt: 50,
    estimatedIcuDailyBdt: 500,
    lastUpdated: '6 mins ago',
    verified: true,
    specialties: ['Emergency Trauma', 'ICU/CCU', 'Dengue Ward', 'Maternal Care'],
  },
];

export const INITIAL_AMBULANCES: Ambulance[] = [
  {
    id: 'amb-1',
    providerName: 'Dhaka Rapid Life-Support Ambulance',
    providerNameBn: 'ঢাকা র‍্যাপিড লাইফ-সাপোর্ট অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Md. Rafiqul Islam (Dispatcher)',
    phone: '01700-550101',
    district: 'Dhaka',
    area: 'Shahbagh / Dhanmondi',
    type: 'ICU',
    status: 'Available',
    distanceKm: 1.8,
    etaMinutes: 9,
    estimatedFareBdt: 4200,
    equipment: ['Portable Ventilator', 'Cardiac Monitor', 'Defibrillator', 'Dual Oxygen Cylinder'],
    hasParamedic: true,
    hasOxygen: true,
    lastUpdated: '2 mins ago',
  },
  {
    id: 'amb-2',
    providerName: 'Al-Madina Oxygen Ambulance Service',
    providerNameBn: 'আল-মদিনা অক্সিজেন অ্যাম্বুলেন্স সার্ভিস',
    driverOrDispatcher: 'Kamrul Hasan',
    phone: '01700-550102',
    district: 'Dhaka',
    area: 'Mugda / Motijheel',
    type: 'Oxygen',
    status: 'Available',
    distanceKm: 2.5,
    etaMinutes: 12,
    estimatedFareBdt: 1600,
    equipment: ['Central Oxygen Supply', 'Pulse Oximeter', 'Stretcher', 'First-Aid Kit'],
    hasParamedic: false,
    hasOxygen: true,
    lastUpdated: '5 mins ago',
  },
  {
    id: 'amb-3',
    providerName: 'Savar Community Emergency Transport',
    providerNameBn: 'সাভার কমিউনিটি ইমার্জেন্সি ট্রান্সপোর্ট',
    driverOrDispatcher: 'Shahin Mia',
    phone: '01700-550103',
    district: 'Savar',
    area: 'Savar Bazar / Ashulia',
    type: 'ALS',
    status: 'Available',
    distanceKm: 2.1,
    etaMinutes: 11,
    estimatedFareBdt: 2600,
    equipment: ['Oxygen Cylinder', 'Suction Machine', 'ECG Monitor', 'IV Drip Stand'],
    hasParamedic: true,
    hasOxygen: true,
    lastUpdated: '4 mins ago',
  },
  {
    id: 'amb-4',
    providerName: 'Gonoshasthaya Subsidized Ambulance',
    providerNameBn: 'গণস্বাস্থ্য ভর্তুকিযুক্ত অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Abdul Kader',
    phone: '01700-550104',
    district: 'Savar',
    area: 'Nayarhat, Savar',
    type: 'Basic',
    status: 'Available',
    distanceKm: 1.9,
    etaMinutes: 10,
    estimatedFareBdt: 800,
    equipment: ['Folding Stretcher', 'First-Aid Trauma Kit', 'Emergency Splints'],
    hasParamedic: false,
    hasOxygen: false,
    lastUpdated: '7 mins ago',
  },
  {
    id: 'amb-5',
    providerName: 'Cumilla Highway ALS Ambulance',
    providerNameBn: 'কুমিল্লা হাইওয়ে এএলএস অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Jashim Uddin',
    phone: '01700-550105',
    district: 'Cumilla',
    area: 'Kandirpar, Cumilla',
    type: 'ALS',
    status: 'Available',
    distanceKm: 2.4,
    etaMinutes: 13,
    estimatedFareBdt: 2400,
    equipment: ['Cardiac Monitor', 'Oxygen Cylinder', 'Nebulizer', 'Trained Paramedic'],
    hasParamedic: true,
    hasOxygen: true,
    lastUpdated: '3 mins ago',
  },
  {
    id: 'amb-6',
    providerName: 'Surma Care Oxygen Ambulance',
    providerNameBn: 'সুরমা কেয়ার অক্সিজেন অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Faruk Ahmed',
    phone: '01700-550106',
    district: 'Sylhet',
    area: 'Zindabazar, Sylhet',
    type: 'Oxygen',
    status: 'Available',
    distanceKm: 3.1,
    etaMinutes: 14,
    estimatedFareBdt: 1500,
    equipment: ['Oxygen Cylinder', 'Pulse Oximeter', 'Stretcher'],
    hasParamedic: false,
    hasOxygen: true,
    lastUpdated: '9 mins ago',
  },
  {
    id: 'amb-7',
    providerName: 'North Bengal Rural Basic Ambulance',
    providerNameBn: 'উত্তরবঙ্গ গ্রামীণ বেসিক অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Mizanur Rahman',
    phone: '01700-550107',
    district: 'Rangpur',
    area: 'Dhap, Rangpur',
    type: 'Basic',
    status: 'Available',
    distanceKm: 2.2,
    etaMinutes: 11,
    estimatedFareBdt: 950,
    equipment: ['Stretcher', 'ORS & IV Kit', 'First-Aid Box'],
    hasParamedic: false,
    hasOxygen: false,
    lastUpdated: '6 mins ago',
  },
  {
    id: 'amb-8',
    providerName: 'Port City Critical Care ICU Ambulance',
    providerNameBn: 'পোর্ট সিটি ক্রিটিক্যাল কেয়ার আইসিইউ অ্যাম্বুলেন্স',
    driverOrDispatcher: 'Nazmul Haque',
    phone: '01700-550108',
    district: 'Chattogram',
    area: 'Panchlaish, Chattogram',
    type: 'ICU',
    status: 'On Dispatch',
    distanceKm: 4.0,
    etaMinutes: 22,
    estimatedFareBdt: 4500,
    equipment: ['Ventilator', 'Defibrillator', 'Syringe Pump', 'Central Oxygen'],
    hasParamedic: true,
    hasOxygen: true,
    lastUpdated: '5 mins ago',
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Nusrat Jahan Chowdhury',
    nameBn: 'ডা. নুসরাত জাহান চৌধুরী',
    qualifications: 'MBBS, FCPS (Medicine)',
    specialty: 'Internal Medicine & Dengue Care',
    specialtyBn: 'মেডিসিন ও ডেঙ্গু বিশেষজ্ঞ',
    categoryTags: ['fever-dengue', 'general-medicine', 'diabetes-followup'],
    hospitalAffiliation: 'Mugda Medical College & Hospital',
    chamberLocation: 'ShasthoSetu Partner Clinic, Motijheel',
    district: 'Dhaka',
    distanceKm: 2.3,
    consultationFeeBdt: 600,
    subsidizedFeeBdt: 200,
    nextSlots: ['Today 4:30 PM', 'Today 6:00 PM', 'Tomorrow 10:00 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: true,
    phone: '01700-220101',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-54821',
  },
  {
    id: 'doc-2',
    name: 'Dr. Mahmudul Hasan Bhuiyan',
    nameBn: 'ডা. মাহমুদুল হাসান ভূঁইয়া',
    qualifications: 'MBBS, MD (Cardiology)',
    specialty: 'Cardiology & Hypertension',
    specialtyBn: 'হৃদরোগ ও উচ্চ রক্তচাপ বিশেষজ্ঞ',
    categoryTags: ['cardiac-checkup'],
    hospitalAffiliation: 'Dhaka Medical College Hospital',
    chamberLocation: 'Green Health Chamber, Dhanmondi',
    district: 'Dhaka',
    distanceKm: 3.1,
    consultationFeeBdt: 900,
    subsidizedFeeBdt: 350,
    nextSlots: ['Today 5:30 PM', 'Tomorrow 11:30 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: true,
    phone: '01700-220102',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-41902',
  },
  {
    id: 'doc-3',
    name: 'Dr. Farzana Akter',
    nameBn: 'ডা. ফারজানা আক্তার',
    qualifications: 'MBBS, FCPS (Obs & Gynae)',
    specialty: 'Maternal Health & Gynecology',
    specialtyBn: 'মাতৃস্বাস্থ্য ও স্ত্রীরোগ বিশেষজ্ঞ',
    categoryTags: ['maternal-prenatal'],
    hospitalAffiliation: 'Gonoshasthaya Samaj Vittik Medical Hospital',
    chamberLocation: 'Gonoshasthaya Community OPD, Savar',
    district: 'Savar',
    distanceKm: 1.8,
    consultationFeeBdt: 400,
    subsidizedFeeBdt: 100,
    nextSlots: ['Today 3:00 PM', 'Today 5:00 PM', 'Tomorrow 9:30 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: false,
    phone: '01700-220103',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-61209',
  },
  {
    id: 'doc-4',
    name: 'Dr. Tanvir Ahmed Siddiqui',
    nameBn: 'ডা. তানভীর আহমেদ সিদ্দিকী',
    qualifications: 'MBBS, DEM (Endocrinology)',
    specialty: 'Diabetes & Endocrine Care',
    specialtyBn: 'ডায়াবেটিস ও হরমোন বিশেষজ্ঞ',
    categoryTags: ['diabetes-followup', 'general-medicine'],
    hospitalAffiliation: 'Cumilla Medical College Hospital',
    chamberLocation: 'Kandirpar Community Care Center, Cumilla',
    district: 'Cumilla',
    distanceKm: 2.0,
    consultationFeeBdt: 500,
    subsidizedFeeBdt: 150,
    nextSlots: ['Today 4:00 PM', 'Tomorrow 10:30 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: false,
    phone: '01700-220104',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-58410',
  },
  {
    id: 'doc-5',
    name: 'Dr. Sharmin Sultana',
    nameBn: 'ডা. শারমিন সুলতানা',
    qualifications: 'MBBS, CCD, Emergency Medicine Fellow',
    specialty: 'Emergency Medicine & Acute Triage',
    specialtyBn: 'জরুরি চিকিৎসা ও অ্যাকিউট কেয়ার বিশেষজ্ঞ',
    categoryTags: ['fever-dengue', 'general-medicine', 'cardiac-checkup'],
    hospitalAffiliation: 'Dhaka Medical College Hospital',
    chamberLocation: '24/7 ShasthoSetu Emergency Tele-Desk',
    district: 'Dhaka',
    distanceKm: 1.5,
    consultationFeeBdt: 300,
    subsidizedFeeBdt: 0,
    nextSlots: ['Available Now (On-Call)', 'Today 7:00 PM'],
    telemedicineAvailable: true,
    emergencyOnCall: true,
    phone: '01700-220105',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-67311',
  },
  {
    id: 'doc-6',
    name: 'Dr. Ashraful Alam',
    nameBn: 'ডা. আশরাফুল আলম',
    qualifications: 'MBBS, BCS (Health), MD (Internal Medicine)',
    specialty: 'General Medicine & Infectious Diseases',
    specialtyBn: 'সাধারণ মেডিসিন ও সংক্রামক রোগ বিশেষজ্ঞ',
    categoryTags: ['fever-dengue', 'general-medicine'],
    hospitalAffiliation: 'Rangpur Medical College Hospital',
    chamberLocation: 'Dhap Janasheba Chamber, Rangpur',
    district: 'Rangpur',
    distanceKm: 2.2,
    consultationFeeBdt: 400,
    subsidizedFeeBdt: 100,
    nextSlots: ['Today 5:00 PM', 'Tomorrow 10:00 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: true,
    phone: '01700-220106',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-49203',
  },
  {
    id: 'doc-7',
    name: 'Dr. Tahmina Begum',
    nameBn: 'ডা. তাহমিনা বেগম',
    qualifications: 'MBBS, DGO (Obs & Gynae)',
    specialty: 'Antenatal & Family Health',
    specialtyBn: 'প্রসূতি ও পারিবারিক স্বাস্থ্য বিশেষজ্ঞ',
    categoryTags: ['maternal-prenatal', 'general-medicine'],
    hospitalAffiliation: 'Sylhet MAG Osmani Medical College Hospital',
    chamberLocation: 'Kajalshah Health Point, Sylhet',
    district: 'Sylhet',
    distanceKm: 2.6,
    consultationFeeBdt: 500,
    subsidizedFeeBdt: 150,
    nextSlots: ['Today 4:00 PM', 'Tomorrow 11:00 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: false,
    phone: '01700-220107',
    languages: ['Bangla', 'English', 'Sylheti'],
    verifiedBmdc: 'BMDC-A-55190',
  },
  {
    id: 'doc-8',
    name: 'Dr. Rezaul Karim',
    nameBn: 'ডা. রেজাউল করিম',
    qualifications: 'MBBS, DTCD (Respiratory Medicine)',
    specialty: 'Respiratory & Chest Medicine',
    specialtyBn: 'বক্ষব্যাধি ও শ্বাসকষ্ট বিশেষজ্ঞ',
    categoryTags: ['general-medicine', 'fever-dengue'],
    hospitalAffiliation: 'Chattogram Medical College Hospital',
    chamberLocation: 'Panchlaish Care Chamber, Chattogram',
    district: 'Chattogram',
    distanceKm: 2.9,
    consultationFeeBdt: 600,
    subsidizedFeeBdt: 200,
    nextSlots: ['Today 6:00 PM', 'Tomorrow 10:30 AM'],
    telemedicineAvailable: true,
    emergencyOnCall: false,
    phone: '01700-220108',
    languages: ['Bangla', 'English'],
    verifiedBmdc: 'BMDC-A-51874',
  },
];

export const INITIAL_PHARMACIES: Pharmacy[] = [
  {
    id: 'ph-dhaka-model',
    name: 'Shahbagh Model Pharmacy',
    nameBn: 'শাহবাগ মডেল ফার্মেসি',
    district: 'Dhaka',
    area: 'Shahbagh, Dhaka',
    address: '14 Elephant Rd, Shahbagh, Dhaka 1000',
    phone: '01700-330101',
    openingHours: 'Open 24 Hours',
    is24Hours: true,
    distanceKm: 1.4,
    lastUpdated: '3 mins ago',
    verifiedLicense: 'DGDA-MP-1042',
    verificationStatus: 'Verified',
    verifiedDate: '2026-11-12',
    verificationNoteEn:
      'DGDA Grade-A Model Pharmacy with on-duty registered pharmacist, temperature-controlled storage, and valid retail drug license.',
    verificationNoteBn:
      'ডিজিডিএ গ্রেড-এ মডেল ফার্মেসি: নিবন্ধিত ফার্মাসিস্ট, তাপমাত্রা-নিয়ন্ত্রিত সংরক্ষণ ও বৈধ ড্রাগ লাইসেন্স রয়েছে।',
    medicines: [
      {
        id: 'med-dh1-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 24,
        genericAlternativeName: 'Ace XR 665mg (Square)',
        genericAlternativePriceBdt: 22,
        stockStatus: 'In Stock',
        quantityUnits: 140,
        prescriptionRequired: false,
        batchNumber: 'NPX-2604A',
        expiryDate: '2028-04-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-ors',
        name: 'Orsaline-N',
        genericName: 'Oral Rehydration Salts (WHO Formula)',
        strength: '10.25g sachet',
        packUnit: 'Box of 10 sachets',
        category: 'Hydration / Dengue Support',
        priceBdt: 60,
        genericAlternativeName: 'Tasty Saline (Universal)',
        genericAlternativePriceBdt: 55,
        stockStatus: 'In Stock',
        quantityUnits: 85,
        prescriptionRequired: false,
        batchNumber: 'ORS-2602B',
        expiryDate: '2028-02-28',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-seclo',
        name: 'Seclo 20mg',
        genericName: 'Omeprazole 20mg',
        strength: '20mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Gastrointestinal',
        priceBdt: 60,
        genericAlternativeName: 'Sergel / Losectil 20mg',
        genericAlternativePriceBdt: 50,
        stockStatus: 'In Stock',
        quantityUnits: 92,
        prescriptionRequired: true,
        batchNumber: 'SEC-2511C',
        expiryDate: '2027-11-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-bizoran',
        name: 'Bizoran 5/20',
        genericName: 'Amlodipine 5mg + Olmesartan 20mg',
        strength: '5/20mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Cardiac / Hypertension',
        priceBdt: 140,
        genericAlternativeName: 'Camlo-O 5/20 (Incepta)',
        genericAlternativePriceBdt: 120,
        stockStatus: 'Low Stock',
        quantityUnits: 8,
        prescriptionRequired: true,
        batchNumber: 'BIZ-2501-NEAR',
        expiryDate: '2027-01-15',
        expiryStatus: 'Expiring Soon',
      },
      {
        id: 'med-dh1-moxacil',
        name: 'Moxacil 500mg',
        genericName: 'Amoxicillin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Antibiotic (Penicillin)',
        priceBdt: 75,
        genericAlternativeName: 'Tycil 500mg (Beximco)',
        genericAlternativePriceBdt: 66,
        stockStatus: 'In Stock',
        quantityUnits: 120,
        prescriptionRequired: true,
        batchNumber: 'MOX-2603D',
        expiryDate: '2028-03-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-ciprocin',
        name: 'Ciprocin 500mg',
        genericName: 'Ciprofloxacin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Antibiotic (Fluoroquinolone)',
        priceBdt: 150,
        genericAlternativeName: 'Neofloxin 500mg (Beximco)',
        genericAlternativePriceBdt: 130,
        stockStatus: 'In Stock',
        quantityUnits: 64,
        prescriptionRequired: true,
        batchNumber: 'CIP-2606F',
        expiryDate: '2028-06-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-ibuprofen',
        name: 'Reumafen 400mg',
        genericName: 'Ibuprofen 400mg',
        strength: '400mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Pain & Inflammation (NSAID)',
        priceBdt: 35,
        genericAlternativeName: 'Inflam 400mg (Acme)',
        genericAlternativePriceBdt: 28,
        stockStatus: 'In Stock',
        quantityUnits: 96,
        prescriptionRequired: false,
        batchNumber: 'IBU-2510E',
        expiryDate: '2027-10-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-zimax',
        name: 'Zimax 500mg',
        genericName: 'Azithromycin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 6 tablets',
        category: 'Antibiotic (Macrolide)',
        priceBdt: 210,
        genericAlternativeName: 'Azithrocin 500mg (Beximco)',
        genericAlternativePriceBdt: 185,
        stockStatus: 'In Stock',
        quantityUnits: 54,
        prescriptionRequired: true,
        batchNumber: 'ZMX-2605G',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-amlocard',
        name: 'Amlocard 5mg',
        genericName: 'Amlodipine 5mg',
        strength: '5mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Cardiac / Hypertension',
        priceBdt: 50,
        genericAlternativeName: 'Camlodin 5mg (Square)',
        genericAlternativePriceBdt: 42,
        stockStatus: 'In Stock',
        quantityUnits: 105,
        prescriptionRequired: true,
        batchNumber: 'AML-2601H',
        expiryDate: '2028-01-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh1-sultolin',
        name: 'Sultolin Inhaler',
        genericName: 'Salbutamol 100mcg Inhaler',
        strength: '100mcg/puff',
        packUnit: '200 metered doses canister',
        category: 'Respiratory / Asthma',
        priceBdt: 165,
        genericAlternativeName: 'Azmasol Inhaler (Beximco)',
        genericAlternativePriceBdt: 145,
        stockStatus: 'In Stock',
        quantityUnits: 42,
        prescriptionRequired: true,
        batchNumber: 'SUL-2607K',
        expiryDate: '2028-07-31',
        expiryStatus: 'Valid',
      },
    ],
  },
  {
    id: 'ph-dhaka-mugda',
    name: 'Mugda Janasheba Medicine Corner',
    nameBn: 'মুগদা জনসেবা মেডিসিন কর্নার',
    district: 'Dhaka',
    area: 'Mugda, Dhaka',
    address: 'Opposite Mugda Medical Gate 2, Dhaka',
    phone: '01700-330102',
    openingHours: '7:00 AM – 11:30 PM',
    is24Hours: false,
    distanceKm: 2.9,
    lastUpdated: '6 mins ago',
    verifiedLicense: 'DGDA-PH-3318',
    verificationStatus: 'Verified',
    verifiedDate: '2026-10-28',
    verificationNoteEn:
      'DGDA-licensed community pharmacy verified for essential medicine dispensing; batch-level expiry checks enforced.',
    verificationNoteBn:
      'ডিজিডিএ লাইসেন্সপ্রাপ্ত কমিউনিটি ফার্মেসি: ব্যাচ-ভিত্তিক মেয়াদ যাচাই চালু রয়েছে।',
    medicines: [
      {
        id: 'med-dh2-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 22,
        genericAlternativeName: 'Renova XR 665mg',
        genericAlternativePriceBdt: 20,
        stockStatus: 'In Stock',
        quantityUnits: 64,
        prescriptionRequired: false,
        batchNumber: 'NPX-2603M',
        expiryDate: '2028-03-15',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh2-comet',
        name: 'Comet 500mg',
        genericName: 'Metformin Hydrochloride 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Diabetes',
        priceBdt: 40,
        genericAlternativeName: 'Metfo 500mg (Beximco)',
        genericAlternativePriceBdt: 35,
        stockStatus: 'In Stock',
        quantityUnits: 110,
        prescriptionRequired: true,
        batchNumber: 'CMT-2605A',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh2-monas',
        name: 'Monas 10',
        genericName: 'Montelukast Sodium 10mg',
        strength: '10mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Respiratory',
        priceBdt: 175,
        genericAlternativeName: 'Montair 10mg (Incepta)',
        genericAlternativePriceBdt: 150,
        stockStatus: 'In Stock',
        quantityUnits: 45,
        prescriptionRequired: true,
        batchNumber: 'MNS-2512B',
        expiryDate: '2027-12-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh2-atova',
        name: 'Atova 10mg',
        genericName: 'Atorvastatin 10mg',
        strength: '10mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Cardiac / Cholesterol',
        priceBdt: 120,
        genericAlternativeName: 'Lipicon 10mg (Renata)',
        genericAlternativePriceBdt: 105,
        stockStatus: 'Out of Stock',
        quantityUnits: 0,
        prescriptionRequired: true,
        batchNumber: 'ATV-2509C',
        expiryDate: '2027-09-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh2-ciprocin-expired',
        name: 'Ciprocin 500mg',
        genericName: 'Ciprofloxacin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Antibiotic (Fluoroquinolone)',
        priceBdt: 145,
        genericAlternativeName: 'Neofloxin 500mg (Beximco)',
        genericAlternativePriceBdt: 128,
        stockStatus: 'In Stock',
        quantityUnits: 18,
        prescriptionRequired: true,
        batchNumber: 'CIP-2409-EXP',
        expiryDate: '2026-09-30',
        expiryStatus: 'Expired',
      },
      {
        id: 'med-dh2-naprox',
        name: 'Naprox 500mg',
        genericName: 'Naproxen 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Pain & Inflammation (NSAID)',
        priceBdt: 110,
        genericAlternativeName: 'Naprosyn 500mg (Radiant)',
        genericAlternativePriceBdt: 95,
        stockStatus: 'In Stock',
        quantityUnits: 50,
        prescriptionRequired: true,
        batchNumber: 'NPR-2511D',
        expiryDate: '2027-11-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-dh2-folison',
        name: 'Folison (Iron + Folic Acid)',
        genericName: 'Ferrous Fumarate + Folic Acid',
        strength: '200mg + 400mcg',
        packUnit: 'Strip of 15 tablets',
        category: 'Maternal Care',
        priceBdt: 30,
        genericAlternativeName: 'G-Iron Plus (GK Pharma)',
        genericAlternativePriceBdt: 24,
        stockStatus: 'In Stock',
        quantityUnits: 130,
        prescriptionRequired: false,
        batchNumber: 'FOL-2604E',
        expiryDate: '2028-04-30',
        expiryStatus: 'Valid',
      },
    ],
  },
  {
    id: 'ph-dhaka-unverified-demo',
    name: 'Unregistered Roadside Medicine Corner (Demo Unverified)',
    nameBn: 'অনিবন্ধিত রাস্তার পাশের ওষুধের দোকান (ডেমো অযাচাইকৃত)',
    district: 'Dhaka',
    area: 'Kamrangirchar Bazar Rd, Dhaka',
    address: 'Temporary Roadside Stall #4, Kamrangirchar, Dhaka (Unregistered Demo)',
    phone: '01700-000999 (Unverified Demo)',
    openingHours: 'Unverified / Irregular',
    is24Hours: false,
    distanceKm: 0.9,
    lastUpdated: 'Unverified self-listing',
    verifiedLicense: 'UNVERIFIED (No DGDA license on file)',
    verificationStatus: 'Unverified',
    verificationNoteEn:
      'WARNING: No valid DGDA Model Pharmacy or retail drug license on file. Storage conditions and product authenticity are unverified. Dispensing/reservation via ShasthoSetu is blocked.',
    verificationNoteBn:
      'সতর্কতা: বৈধ ডিজিডিএ মডেল ফার্মেসি বা খুচরা ড্রাগ লাইসেন্স নথিভুক্ত নেই। সংরক্ষণ মান ও ওষুধের বিশুদ্ধতা অযাচাইকৃত। স্বাস্থ্যসেতুর মাধ্যমে রিজার্ভেশন বন্ধ রাখা হয়েছে।',
    medicines: [
      {
        id: 'med-unv-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 20,
        genericAlternativeName: 'Ace XR 665mg (Square)',
        genericAlternativePriceBdt: 19,
        stockStatus: 'In Stock',
        quantityUnits: 40,
        prescriptionRequired: false,
        batchNumber: 'UNV-2511X',
        expiryDate: '2027-11-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-unv-moxacil',
        name: 'Moxacil 500mg',
        genericName: 'Amoxicillin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Antibiotic (Penicillin)',
        priceBdt: 68,
        genericAlternativeName: 'Tycil 500mg (Beximco)',
        genericAlternativePriceBdt: 62,
        stockStatus: 'In Stock',
        quantityUnits: 28,
        prescriptionRequired: true,
        batchNumber: 'UNV-2508Y',
        expiryDate: '2027-08-15',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-unv-ibuprofen-exp',
        name: 'Reumafen 400mg',
        genericName: 'Ibuprofen 400mg',
        strength: '400mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Pain & Inflammation (NSAID)',
        priceBdt: 28,
        genericAlternativeName: 'Inflam 400mg (Acme)',
        genericAlternativePriceBdt: 25,
        stockStatus: 'In Stock',
        quantityUnits: 14,
        prescriptionRequired: false,
        batchNumber: 'IBU-2408-EXP',
        expiryDate: '2026-08-31',
        expiryStatus: 'Expired',
      },
    ],
  },
  {
    id: 'ph-savar-gk',
    name: 'Gonoshasthaya Essential Pharmacy',
    nameBn: 'গণস্বাস্থ্য এসেনশিয়াল ফার্মেসি',
    district: 'Savar',
    area: 'Nayarhat, Savar',
    address: 'Gonoshasthaya Campus Gate, Savar',
    phone: '01700-330103',
    openingHours: 'Open 24 Hours',
    is24Hours: true,
    distanceKm: 1.6,
    lastUpdated: '4 mins ago',
    verifiedLicense: 'DGDA-MP-2091',
    verificationStatus: 'Verified',
    verifiedDate: '2026-11-05',
    verificationNoteEn:
      'DGDA-verified charitable hospital pharmacy with licensed pharmacist oversight and subsidized essential medicines.',
    verificationNoteBn:
      'ডিজিডিএ যাচাইকৃত দাতব্য হাসপাতাল ফার্মেসি: নিবন্ধিত ফার্মাসিস্ট ও সাশ্রয়ী প্রয়োজনীয় ওষুধ সরবরাহ।',
    medicines: [
      {
        id: 'med-sv-folison',
        name: 'Folison (Iron + Folic Acid)',
        genericName: 'Ferrous Fumarate + Folic Acid',
        strength: '200mg + 400mcg',
        packUnit: 'Strip of 15 tablets',
        category: 'Maternal Care',
        priceBdt: 30,
        genericAlternativeName: 'G-Iron Plus (GK Pharma)',
        genericAlternativePriceBdt: 22,
        stockStatus: 'In Stock',
        quantityUnits: 200,
        prescriptionRequired: false,
        batchNumber: 'FOL-2605S',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sv-calbo',
        name: 'Calbo-D',
        genericName: 'Calcium 500mg + Vitamin D3',
        strength: '500mg/200IU',
        packUnit: 'Bottle of 30 tablets',
        category: 'Maternal & Bone Health',
        priceBdt: 210,
        genericAlternativeName: 'Coralcal-D (Radiant)',
        genericAlternativePriceBdt: 185,
        stockStatus: 'In Stock',
        quantityUnits: 52,
        prescriptionRequired: false,
        batchNumber: 'CLB-2602S',
        expiryDate: '2028-02-28',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sv-ors',
        name: 'Orsaline-N',
        genericName: 'Oral Rehydration Salts (WHO Formula)',
        strength: '10.25g sachet',
        packUnit: 'Box of 10 sachets',
        category: 'Hydration / Dengue Support',
        priceBdt: 55,
        genericAlternativeName: 'GK Oral Saline',
        genericAlternativePriceBdt: 45,
        stockStatus: 'In Stock',
        quantityUnits: 160,
        prescriptionRequired: false,
        batchNumber: 'ORS-2606S',
        expiryDate: '2028-06-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sv-moxacil',
        name: 'Moxacil 500mg',
        genericName: 'Amoxicillin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Antibiotic (Penicillin)',
        priceBdt: 70,
        genericAlternativeName: 'G-Amox 500mg (GK Pharma)',
        genericAlternativePriceBdt: 58,
        stockStatus: 'In Stock',
        quantityUnits: 88,
        prescriptionRequired: true,
        batchNumber: 'MOX-2601S',
        expiryDate: '2028-01-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sv-ibuprofen',
        name: 'Reumafen 400mg',
        genericName: 'Ibuprofen 400mg',
        strength: '400mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Pain & Inflammation (NSAID)',
        priceBdt: 32,
        genericAlternativeName: 'G-Profen 400mg (GK Pharma)',
        genericAlternativePriceBdt: 25,
        stockStatus: 'In Stock',
        quantityUnits: 74,
        prescriptionRequired: false,
        batchNumber: 'IBU-2509S',
        expiryDate: '2027-09-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sv-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 23,
        genericAlternativeName: 'G-Paracetamol XR 665mg',
        genericAlternativePriceBdt: 19,
        stockStatus: 'In Stock',
        quantityUnits: 118,
        prescriptionRequired: false,
        batchNumber: 'NPX-2603S',
        expiryDate: '2028-03-31',
        expiryStatus: 'Valid',
      },
    ],
  },
  {
    id: 'ph-cumilla-sheba',
    name: 'Kandirpar Sheba Model Pharmacy',
    nameBn: 'কান্দিরপাড় সেবা মডেল ফার্মেসি',
    district: 'Cumilla',
    area: 'Kandirpar, Cumilla',
    address: 'Monoharpur Rd, Kandirpar, Cumilla',
    phone: '01700-330104',
    openingHours: '8:00 AM – 11:00 PM',
    is24Hours: false,
    distanceKm: 1.9,
    lastUpdated: '5 mins ago',
    verifiedLicense: 'DGDA-MP-4410',
    verificationStatus: 'Verified',
    verifiedDate: '2026-11-01',
    verificationNoteEn:
      'DGDA-verified Model Pharmacy in Kandirpar with licensed pharmacist dispensing review.',
    verificationNoteBn:
      'কান্দিরপাড়ের ডিজিডিএ যাচাইকৃত মডেল ফার্মেসি: নিবন্ধিত ফার্মাসিস্ট তত্ত্বাবধান।',
    medicines: [
      {
        id: 'med-cm-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 24,
        genericAlternativeName: 'Ace XR 665mg',
        genericAlternativePriceBdt: 22,
        stockStatus: 'Low Stock',
        quantityUnits: 9,
        prescriptionRequired: false,
        batchNumber: 'NPX-2501-NEAR',
        expiryDate: '2027-01-12',
        expiryStatus: 'Expiring Soon',
      },
      {
        id: 'med-cm-comet',
        name: 'Comet 500mg',
        genericName: 'Metformin Hydrochloride 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Diabetes',
        priceBdt: 40,
        genericAlternativeName: 'Informet 500mg',
        genericAlternativePriceBdt: 34,
        stockStatus: 'In Stock',
        quantityUnits: 75,
        prescriptionRequired: true,
        batchNumber: 'CMT-2604C',
        expiryDate: '2028-04-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-cm-seclo',
        name: 'Seclo 20mg',
        genericName: 'Omeprazole 20mg',
        strength: '20mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Gastrointestinal',
        priceBdt: 60,
        genericAlternativeName: 'Pantonix 20mg',
        genericAlternativePriceBdt: 52,
        stockStatus: 'In Stock',
        quantityUnits: 88,
        prescriptionRequired: true,
        batchNumber: 'SEC-2601C',
        expiryDate: '2028-01-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-cm-sultolin',
        name: 'Sultolin Inhaler',
        genericName: 'Salbutamol 100mcg Inhaler',
        strength: '100mcg/puff',
        packUnit: '200 metered doses canister',
        category: 'Respiratory / Asthma',
        priceBdt: 162,
        genericAlternativeName: 'Azmasol Inhaler (Beximco)',
        genericAlternativePriceBdt: 145,
        stockStatus: 'In Stock',
        quantityUnits: 29,
        prescriptionRequired: true,
        batchNumber: 'SUL-2605C',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-cm-ibuprofen',
        name: 'Reumafen 400mg',
        genericName: 'Ibuprofen 400mg',
        strength: '400mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Pain & Inflammation (NSAID)',
        priceBdt: 34,
        genericAlternativeName: 'Inflam 400mg (Acme)',
        genericAlternativePriceBdt: 28,
        stockStatus: 'In Stock',
        quantityUnits: 62,
        prescriptionRequired: false,
        batchNumber: 'IBU-2510C',
        expiryDate: '2027-10-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-cm-zimax',
        name: 'Zimax 500mg',
        genericName: 'Azithromycin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 6 tablets',
        category: 'Antibiotic (Macrolide)',
        priceBdt: 205,
        genericAlternativeName: 'Azithrocin 500mg (Beximco)',
        genericAlternativePriceBdt: 185,
        stockStatus: 'In Stock',
        quantityUnits: 37,
        prescriptionRequired: true,
        batchNumber: 'ZMX-2603C',
        expiryDate: '2028-03-31',
        expiryStatus: 'Valid',
      },
    ],
  },
  {
    id: 'ph-rangpur-uttara',
    name: 'Dhap Community Medicine Hub',
    nameBn: 'ধাপ কমিউনিটি মেডিসিন হাব',
    district: 'Rangpur',
    area: 'Dhap, Rangpur',
    address: 'Medical More, Dhap, Rangpur',
    phone: '01700-330105',
    openingHours: 'Open 24 Hours',
    is24Hours: true,
    distanceKm: 1.2,
    lastUpdated: '8 mins ago',
    verifiedLicense: 'DGDA-PH-5120',
    verificationStatus: 'Verified',
    verifiedDate: '2026-10-19',
    verificationNoteEn:
      'DGDA-verified 24-hour pharmacy serving Rangpur Medical More with licensed pharmacist review.',
    verificationNoteBn:
      'রংপুর মেডিকেল মোড়ে ডিজিডিএ যাচাইকৃত ২৪ ঘণ্টার ফার্মেসি।',
    medicines: [
      {
        id: 'med-rp-ors',
        name: 'Orsaline-N',
        genericName: 'Oral Rehydration Salts (WHO Formula)',
        strength: '10.25g sachet',
        packUnit: 'Box of 10 sachets',
        category: 'Hydration / Diarrheal Care',
        priceBdt: 58,
        genericAlternativeName: 'SMC Oral Saline',
        genericAlternativePriceBdt: 50,
        stockStatus: 'In Stock',
        quantityUnits: 190,
        prescriptionRequired: false,
        batchNumber: 'ORS-2605R',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-rp-monas',
        name: 'Monas 10',
        genericName: 'Montelukast Sodium 10mg',
        strength: '10mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Respiratory',
        priceBdt: 170,
        genericAlternativeName: 'M-Kast 10mg',
        genericAlternativePriceBdt: 145,
        stockStatus: 'In Stock',
        quantityUnits: 34,
        prescriptionRequired: true,
        batchNumber: 'MNS-2511R',
        expiryDate: '2027-11-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-rp-moxacil',
        name: 'Moxacil 500mg',
        genericName: 'Amoxicillin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 capsules',
        category: 'Antibiotic (Penicillin)',
        priceBdt: 72,
        genericAlternativeName: 'Tycil 500mg (Beximco)',
        genericAlternativePriceBdt: 64,
        stockStatus: 'In Stock',
        quantityUnits: 76,
        prescriptionRequired: true,
        batchNumber: 'MOX-2602R',
        expiryDate: '2028-02-28',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-rp-amlocard',
        name: 'Amlocard 5mg',
        genericName: 'Amlodipine 5mg',
        strength: '5mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Cardiac / Hypertension',
        priceBdt: 48,
        genericAlternativeName: 'Camlodin 5mg (Square)',
        genericAlternativePriceBdt: 40,
        stockStatus: 'In Stock',
        quantityUnits: 84,
        prescriptionRequired: true,
        batchNumber: 'AML-2604R',
        expiryDate: '2028-04-30',
        expiryStatus: 'Valid',
      },
    ],
  },
  {
    id: 'ph-sylhet-surma',
    name: 'Surma Care Pharmacy',
    nameBn: 'সুরমা কেয়ার ফার্মেসি',
    district: 'Sylhet',
    area: 'Kajalshah, Sylhet',
    address: 'Medical College Road, Sylhet',
    phone: '01700-330106',
    openingHours: '7:30 AM – 11:30 PM',
    is24Hours: false,
    distanceKm: 2.1,
    lastUpdated: '10 mins ago',
    verifiedLicense: 'DGDA-PH-6204',
    verificationStatus: 'Verified',
    verifiedDate: '2026-11-08',
    verificationNoteEn:
      'DGDA-verified pharmacy adjacent to Sylhet Osmani Medical College with registered pharmacist review.',
    verificationNoteBn:
      'সিলেট ওসমানী মেডিকেল কলেজ সংলগ্ন ডিজিডিএ যাচাইকৃত ফার্মেসি।',
    medicines: [
      {
        id: 'med-sy-folison',
        name: 'Folison (Iron + Folic Acid)',
        genericName: 'Ferrous Fumarate + Folic Acid',
        strength: '200mg + 400mcg',
        packUnit: 'Strip of 15 tablets',
        category: 'Maternal Care',
        priceBdt: 32,
        genericAlternativeName: 'Fefol-Z',
        genericAlternativePriceBdt: 28,
        stockStatus: 'In Stock',
        quantityUnits: 95,
        prescriptionRequired: false,
        batchNumber: 'FOL-2606Y',
        expiryDate: '2028-06-30',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sy-napa',
        name: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        strength: '665mg',
        packUnit: 'Strip of 12 tablets',
        category: 'Fever & Pain',
        priceBdt: 24,
        genericAlternativeName: 'Ace XR 665mg',
        genericAlternativePriceBdt: 22,
        stockStatus: 'In Stock',
        quantityUnits: 112,
        prescriptionRequired: false,
        batchNumber: 'NPX-2605Y',
        expiryDate: '2028-05-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sy-comet',
        name: 'Comet 500mg',
        genericName: 'Metformin Hydrochloride 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Diabetes',
        priceBdt: 40,
        genericAlternativeName: 'Metfo 500mg (Beximco)',
        genericAlternativePriceBdt: 35,
        stockStatus: 'In Stock',
        quantityUnits: 90,
        prescriptionRequired: true,
        batchNumber: 'CMT-2603Y',
        expiryDate: '2028-03-31',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sy-ciprocin',
        name: 'Ciprocin 500mg',
        genericName: 'Ciprofloxacin 500mg',
        strength: '500mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Antibiotic (Fluoroquinolone)',
        priceBdt: 148,
        genericAlternativeName: 'Neofloxin 500mg (Beximco)',
        genericAlternativePriceBdt: 130,
        stockStatus: 'In Stock',
        quantityUnits: 44,
        prescriptionRequired: true,
        batchNumber: 'CIP-2602Y',
        expiryDate: '2028-02-28',
        expiryStatus: 'Valid',
      },
      {
        id: 'med-sy-atova',
        name: 'Atova 10mg',
        genericName: 'Atorvastatin 10mg',
        strength: '10mg',
        packUnit: 'Strip of 10 tablets',
        category: 'Cardiac / Cholesterol',
        priceBdt: 118,
        genericAlternativeName: 'Lipicon 10mg (Renata)',
        genericAlternativePriceBdt: 102,
        stockStatus: 'In Stock',
        quantityUnits: 60,
        prescriptionRequired: true,
        batchNumber: 'ATV-2601Y',
        expiryDate: '2028-01-31',
        expiryStatus: 'Valid',
      },
    ],
  },
];

export const DIAGNOSTIC_CENTERS: DiagnosticCenter[] = [
  {
    id: 'diag-govt-dhaka',
    name: 'Mugda Govt Public Diagnostic Lab',
    nameBn: 'মুগদা সরকারি ডায়াগনস্টিক ল্যাব',
    type: 'Government',
    district: 'Dhaka',
    area: 'Mugda, Dhaka',
    phone: '01700-440101',
    distanceKm: 4.5,
    accreditation: 'DGHS Verified Public Lab',
    openingHours: '8:00 AM – 2:30 PM',
    tests: [
      {
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        category: 'fever-dengue',
        priceBdt: 100,
        marketAvgBdt: 450,
        reportDeliveryHours: 4,
        reportDeliveryLabel: '4 hrs',
        availableToday: true,
      },
      {
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        category: 'fever-dengue',
        priceBdt: 150,
        marketAvgBdt: 500,
        reportDeliveryHours: 5,
        reportDeliveryLabel: '5 hrs',
        availableToday: true,
      },
      {
        testCode: 'CXR',
        testName: 'Chest X-Ray (PA View)',
        testNameBn: 'চেস্ট এক্স-রে',
        category: 'general-medicine',
        priceBdt: 200,
        marketAvgBdt: 650,
        reportDeliveryHours: 3,
        reportDeliveryLabel: '3 hrs',
        availableToday: true,
      },
      {
        testCode: 'ECG',
        testName: '12-Lead ECG',
        testNameBn: '১২-লিড ইসিজি',
        category: 'cardiac-checkup',
        priceBdt: 120,
        marketAvgBdt: 500,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '30 mins',
        availableToday: true,
      },
    ],
  },
  {
    id: 'diag-metro-trust',
    name: 'Dhaka Community Trust Diagnostics',
    nameBn: 'ঢাকা কমিউনিটি ট্রাস্ট ডায়াগনস্টিকস',
    type: 'NGO / Trust',
    district: 'Dhaka',
    area: 'Dhanmondi, Dhaka',
    phone: '01700-440102',
    distanceKm: 2.1,
    accreditation: 'ISO 15189 Accredited',
    openingHours: '7:00 AM – 10:00 PM',
    tests: [
      {
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        category: 'fever-dengue',
        priceBdt: 300,
        marketAvgBdt: 450,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
      {
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        category: 'fever-dengue',
        priceBdt: 350,
        marketAvgBdt: 500,
        reportDeliveryHours: 3,
        reportDeliveryLabel: '3 hrs',
        availableToday: true,
      },
      {
        testCode: 'ECG',
        testName: '12-Lead ECG',
        testNameBn: '১২-লিড ইসিজি',
        category: 'cardiac-checkup',
        priceBdt: 320,
        marketAvgBdt: 500,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '30 mins',
        availableToday: true,
      },
      {
        testCode: 'LIPID',
        testName: 'Lipid Profile',
        testNameBn: 'লিপিড প্রোফাইল',
        category: 'cardiac-checkup',
        priceBdt: 750,
        marketAvgBdt: 1200,
        reportDeliveryHours: 6,
        reportDeliveryLabel: '6 hrs',
        availableToday: true,
      },
      {
        testCode: 'HBA1C',
        testName: 'HbA1c',
        testNameBn: 'এইচবিএ১সি (ডায়াবেটিস)',
        category: 'diabetes-followup',
        priceBdt: 700,
        marketAvgBdt: 1150,
        reportDeliveryHours: 5,
        reportDeliveryLabel: '5 hrs',
        availableToday: true,
      },
    ],
  },
  {
    id: 'diag-private-dhaka',
    name: 'PrimeCare Lab & Imaging (Dhaka)',
    nameBn: 'প্রাইমকেয়ার ল্যাব ও ইমেজিং (ঢাকা)',
    type: 'Private',
    district: 'Dhaka',
    area: 'Panthapath, Dhaka',
    phone: '01700-440103',
    distanceKm: 1.9,
    accreditation: 'ISO 9001 & BAB Accredited',
    openingHours: 'Open 24 Hours',
    tests: [
      {
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        category: 'fever-dengue',
        priceBdt: 500,
        marketAvgBdt: 450,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '1.5 hrs',
        availableToday: true,
      },
      {
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        category: 'fever-dengue',
        priceBdt: 550,
        marketAvgBdt: 500,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
      {
        testCode: 'ECG',
        testName: '12-Lead ECG',
        testNameBn: '১২-লিড ইসিজি',
        category: 'cardiac-checkup',
        priceBdt: 600,
        marketAvgBdt: 500,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '20 mins',
        availableToday: true,
      },
      {
        testCode: 'LIPID',
        testName: 'Lipid Profile',
        testNameBn: 'লিপিড প্রোফাইল',
        category: 'cardiac-checkup',
        priceBdt: 1350,
        marketAvgBdt: 1200,
        reportDeliveryHours: 4,
        reportDeliveryLabel: '4 hrs',
        availableToday: true,
      },
      {
        testCode: 'HBA1C',
        testName: 'HbA1c',
        testNameBn: 'এইচবিএ১সি (ডায়াবেটিস)',
        category: 'diabetes-followup',
        priceBdt: 1250,
        marketAvgBdt: 1150,
        reportDeliveryHours: 3,
        reportDeliveryLabel: '3 hrs',
        availableToday: true,
      },
    ],
  },
  {
    id: 'diag-gk-savar',
    name: 'Gonoshasthaya Diagnostic Center',
    nameBn: 'গণস্বাস্থ্য ডায়াগনস্টিক সেন্টার',
    type: 'NGO / Trust',
    district: 'Savar',
    area: 'Nayarhat, Savar',
    phone: '01700-440104',
    distanceKm: 1.7,
    accreditation: 'DGHS & Charitable Trust Verified',
    openingHours: '7:30 AM – 9:00 PM',
    tests: [
      {
        testCode: 'USG-OBS',
        testName: 'Obstetric Ultrasound',
        testNameBn: 'প্রসূতি আল্ট্রাসাউন্ড',
        category: 'maternal-prenatal',
        priceBdt: 450,
        marketAvgBdt: 1100,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '45 mins',
        availableToday: true,
      },
      {
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        category: 'maternal-prenatal',
        priceBdt: 220,
        marketAvgBdt: 500,
        reportDeliveryHours: 3,
        reportDeliveryLabel: '3 hrs',
        availableToday: true,
      },
      {
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        category: 'fever-dengue',
        priceBdt: 250,
        marketAvgBdt: 450,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
      {
        testCode: 'CXR',
        testName: 'Chest X-Ray (PA View)',
        testNameBn: 'চেস্ট এক্স-রে',
        category: 'general-medicine',
        priceBdt: 350,
        marketAvgBdt: 650,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
    ],
  },
  {
    id: 'diag-cumilla-lab',
    name: 'Cumilla People’s Diagnostic Lab',
    nameBn: 'কুমিল্লা পিপলস ডায়াগনস্টিক ল্যাব',
    type: 'Private',
    district: 'Cumilla',
    area: 'Kandirpar, Cumilla',
    phone: '01700-440105',
    distanceKm: 2.0,
    accreditation: 'DGHS Verified Lab',
    openingHours: '7:00 AM – 10:00 PM',
    tests: [
      {
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        category: 'fever-dengue',
        priceBdt: 300,
        marketAvgBdt: 450,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
      {
        testCode: 'HBA1C',
        testName: 'HbA1c',
        testNameBn: 'এইচবিএ১সি (ডায়াবেটিস)',
        category: 'diabetes-followup',
        priceBdt: 800,
        marketAvgBdt: 1150,
        reportDeliveryHours: 5,
        reportDeliveryLabel: '5 hrs',
        availableToday: true,
      },
      {
        testCode: 'FBG',
        testName: 'Fasting Blood Glucose',
        testNameBn: 'ফাস্টিং ব্লাড সুগার',
        category: 'diabetes-followup',
        priceBdt: 150,
        marketAvgBdt: 250,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
    ],
  },
  {
    id: 'diag-rangpur-lab',
    name: 'Rangpur Janasheba Diagnostics',
    nameBn: 'রংপুর জনসেবা ডায়াগনস্টিকস',
    type: 'NGO / Trust',
    district: 'Rangpur',
    area: 'Dhap, Rangpur',
    phone: '01700-440106',
    distanceKm: 1.5,
    accreditation: 'DGHS Verified Trust Lab',
    openingHours: '7:30 AM – 9:30 PM',
    tests: [
      {
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        category: 'fever-dengue',
        priceBdt: 250,
        marketAvgBdt: 500,
        reportDeliveryHours: 3,
        reportDeliveryLabel: '3 hrs',
        availableToday: true,
      },
      {
        testCode: 'CXR',
        testName: 'Chest X-Ray (PA View)',
        testNameBn: 'চেস্ট এক্স-রে',
        category: 'general-medicine',
        priceBdt: 380,
        marketAvgBdt: 650,
        reportDeliveryHours: 2,
        reportDeliveryLabel: '2 hrs',
        availableToday: true,
      },
      {
        testCode: 'USG-OBS',
        testName: 'Obstetric Ultrasound',
        testNameBn: 'প্রসূতি আল্ট্রাসাউন্ড',
        category: 'maternal-prenatal',
        priceBdt: 550,
        marketAvgBdt: 1100,
        reportDeliveryHours: 1,
        reportDeliveryLabel: '1 hr',
        availableToday: true,
      },
    ],
  },
];

export const SUBSIDY_PROGRAMS: SubsidyProgram[] = [
  {
    id: 'sub-ssk',
    name: 'Shastho Suroksha Karmasuchi (SSK) Support',
    nameBn: 'স্বাস্থ্য সুরক্ষা কর্মসূচি (এসএসকে) সহায়তা',
    provider: 'Health Economics Unit, Ministry of Health & Family Welfare',
    providerType: 'Government',
    districtsCovered: ['Dhaka', 'Savar', 'Cumilla', 'Rangpur', 'Sylhet', 'Rajshahi', 'Chattogram'],
    coverageSummary: 'Covers essential diagnostics, OPD medicines & up to 50,000 BDT inpatient care for eligible low-income households.',
    coverageSummaryBn: 'যোগ্য নিম্ন-আয়ের পরিবারের জন্য প্রয়োজনীয় টেস্ট, ওষুধ এবং ৫০,০০০ টাকা পর্যন্ত ভর্তি চিকিৎসা সহায়তা।',
    estimatedBenefitBdt: 850,
    maxIncomeTier: 'low',
    applicableCategories: ['fever-dengue', 'maternal-prenatal', 'cardiac-checkup', 'diabetes-followup', 'general-medicine'],
    eligibilityNotes: 'NID / Community Agent verification for ultra-low and low-income families.',
    contactPhone: '16263 (Shastho Batayon)',
  },
  {
    id: 'sub-dengue-govt',
    name: 'DGHS Subsidized Dengue NS1 & CBC Program',
    nameBn: 'ডিজিএইচএস ভর্তুকিযুক্ত ডেঙ্গু এনএস১ ও সিবিসি সেবা',
    provider: 'Directorate General of Health Services (DGHS)',
    providerType: 'Government',
    districtsCovered: ['Dhaka', 'Savar', 'Cumilla', 'Chattogram', 'Sylhet', 'Rajshahi', 'Rangpur'],
    coverageSummary: 'Fixed 100 BDT Dengue NS1 Antigen test and free ORS packets at public hospitals & participating urban clinics.',
    coverageSummaryBn: 'সরকারি হাসপাতাল ও নির্ধারিত ক্লিনিকে মাত্র ১০০ টাকায় ডেঙ্গু এনএস১ টেস্ট এবং বিনামূল্যে খাবার স্যালাইন।',
    estimatedBenefitBdt: 400,
    maxIncomeTier: 'standard',
    applicableCategories: ['fever-dengue'],
    eligibilityNotes: 'Open to all citizens presenting with fever referral.',
    contactPhone: '16263',
  },
  {
    id: 'sub-brac-maternal',
    name: 'BRAC Manoshi Maternal & Prenatal Voucher',
    nameBn: 'ব্র্যাক মানসী মাতৃস্বাস্থ্য ও প্রসবপূর্ব ভাউচার',
    provider: 'BRAC Health Programme',
    providerType: 'NGO',
    districtsCovered: ['Dhaka', 'Savar', 'Rangpur', 'Sylhet', 'Chattogram'],
    coverageSummary: 'Subsidized antenatal checkups, iron/folic supplements, and safe delivery referral transport.',
    coverageSummaryBn: 'ভর্তুকিযুক্ত প্রসবপূর্ব চেকআপ, আয়রন-ফলিক অ্যাসিড ও নিরাপদ প্রসব রেফারেল সহায়তা।',
    estimatedBenefitBdt: 700,
    maxIncomeTier: 'lower-middle',
    applicableCategories: ['maternal-prenatal'],
    eligibilityNotes: 'Registered expectant mothers via ShasthoSetu Community Agent or BRAC Shasthya Kormi.',
    contactPhone: '01700-880201',
  },
  {
    id: 'sub-gk-card',
    name: 'Gonoshasthaya Sliding-Scale Health Card',
    nameBn: 'গণস্বাস্থ্য স্বল্পমূল্যের স্বাস্থ্য কার্ড',
    provider: 'Gonoshasthaya Kendra Trust',
    providerType: 'Charitable',
    districtsCovered: ['Savar', 'Dhaka'],
    coverageSummary: '60–80% discount on consultations, diagnostics, and subsidized inpatient/ICU beds.',
    coverageSummaryBn: 'ডাক্তার ফি, ডায়াগনস্টিক টেস্ট ও ভর্তিতে ৬০–৮০% পর্যন্ত ছাড়।',
    estimatedBenefitBdt: 650,
    maxIncomeTier: 'lower-middle',
    applicableCategories: ['maternal-prenatal', 'fever-dengue', 'diabetes-followup', 'general-medicine'],
    eligibilityNotes: 'Nominal annual registration card available at Savar & Dhanmondi desks.',
    contactPhone: '01700-880202',
  },
  {
    id: 'sub-hospital-welfare',
    name: 'Hospital Social Welfare & Zakat Medical Fund',
    nameBn: 'হাসপাতাল সমাজকল্যাণ ও যাকাত চিকিৎসা তহবিল',
    provider: 'Public Medical College Social Service Office',
    providerType: 'Hospital Welfare',
    districtsCovered: ['Dhaka', 'Cumilla', 'Sylhet', 'Rangpur', 'Rajshahi', 'Chattogram'],
    coverageSummary: 'Direct fee waiver for cardiac ECG/Lipid tests, emergency medicines, and free inpatient ward beds.',
    coverageSummaryBn: 'ইসিজি, লিপিড টেস্ট, জরুরি ওষুধ এবং বিনামূল্যে ওয়ার্ড বেডের জন্য সরাসরি ফি মওকুফ।',
    estimatedBenefitBdt: 950,
    maxIncomeTier: 'low',
    applicableCategories: ['cardiac-checkup', 'diabetes-followup', 'fever-dengue', 'general-medicine'],
    eligibilityNotes: 'Requires Community Agent referral slip + basic means verification at hospital welfare desk.',
    contactPhone: '01700-880203',
  },
];

export const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'SHS-K7M4-P9X2',
    fullName: 'Rahima Begum',
    age: 34,
    gender: 'Female',
    district: 'Savar',
    upazilaOrArea: 'Ashulia Union, Savar',
    phoneOrGuardian: '01711-004821 (Husband: Karim Mia)',
    emergencyContact: '01711-004821',
    bloodGroup: 'B+',
    knownAllergies: 'Penicillin (skin rash)',
    isPregnant: true,
    pregnancyWeeks: 28,
    chiefConcern: '7 months pregnant; routine prenatal ultrasound and iron supplementation referral',
    needCategory: 'maternal-prenatal',
    incomeTier: 'low',
    informedConsentGiven: true,
    registeredByAgentId: 'AGT-SVR-019',
    registeredByAgentName: 'Nasrin Akter (Savar Agent)',
    registeredAt: 'Today, 10:15 AM',
    referralSummary: 'Booked Dr. Farzana Akter (100 BDT subsidized) + Gonoshasthaya USG',
    hasSmartphone: false,
    registrationChannel: 'agent',
    registeredFacilityOrPoint: 'Ashulia Union Community Health Kiosk (Savar)',
    nidIndependenceVerified: true,
    participatingProvidersVisited: [
      'Ashulia Union Community Health Kiosk',
      'Gonoshasthaya Samaj Vittik Medical Hospital',
      'Gonoshasthaya Diagnostic Center',
    ],
    chronicConditions: ['Mild Pregnancy-Induced Anemia (Monitored)', 'Pregnancy (28 weeks gestation)'],
    activeMedications: [
      {
        name: 'Folison (Iron 200mg + Folic Acid 400mcg)',
        dosage: '1 tablet daily after lunch',
        prescribedBy: 'Dr. Farzana Akter (BMDC-A-61209)',
        startDate: '18 days ago',
        status: 'Active',
      },
      {
        name: 'Calbo-D (Calcium + Vitamin D3)',
        dosage: '1 tablet nightly after dinner',
        prescribedBy: 'Dr. Farzana Akter (BMDC-A-61209)',
        startDate: '18 days ago',
        status: 'Active',
      },
    ],
    clinicalEncounters: [
      {
        id: 'enc-rahima-1',
        date: '4 days ago',
        providerName: 'Gonoshasthaya Samaj Vittik Medical Hospital',
        doctorName: 'Dr. Farzana Akter',
        bmdcNumber: 'BMDC-A-61209',
        department: 'Maternal Health & Obstetrics',
        summaryEn:
          '28-week antenatal checkup stable (BP 114/74 mmHg, fetal heart rate normal). Reviewed Gonoshasthaya USG and CBC; hemoglobin 10.8 g/dL. Continue oral iron and calcium.',
        summaryBn:
          '২৮ সপ্তাহের প্রসবপূর্ব চেকআপ স্বাভাবিক (রক্তচাপ ১১৪/৭৪, ভ্রূণের হৃদস্পন্দন স্বাভাবিক)। আল্ট্রাসাউন্ড ও সিবিসি পর্যালোচনা করা হয়েছে; হিমোগ্লোবিন ১০.৮। আয়রন ও ক্যালসিয়াম চালিয়ে যাওয়ার পরামর্শ।',
        followUpDate: 'In 14 days (30-week ANC)',
      },
      {
        id: 'enc-rahima-2',
        date: '18 days ago',
        providerName: 'Ashulia Union Community Health Kiosk',
        doctorName: 'Dr. Farzana Akter (Tele-ANC)',
        bmdcNumber: 'BMDC-A-61209',
        department: 'Community Antenatal Outreach',
        summaryEn:
          'Initial second-trimester screening assisted via community agent without repeat hospital registration. Enrolled in BRAC Manoshi maternal subsidy.',
        summaryBn:
          'কমিউনিটি এজেন্টের সহায়তায় পুনরায় নিবন্ধন ছাড়াই প্রাথমিক গর্ভকালীন পরীক্ষা সম্পন্ন ও ব্র্যাক মানসী ভাউচারে যুক্ত করা হয়েছে।',
      },
    ],
    diagnosticHistory: [
      {
        id: 'diag-rahima-usg',
        testCode: 'USG-OBS',
        testName: 'Obstetric Ultrasound',
        testNameBn: 'প্রসূতি আল্ট্রাসাউন্ড',
        performedAt: 'Gonoshasthaya Diagnostic Center, Savar',
        performedDate: '5 days ago',
        daysAgo: 5,
        validityWindowDays: 30,
        resultSummaryEn:
          'Single live intrauterine fetus at 28 weeks; normal amniotic fluid index & anterior placenta.',
        resultSummaryBn:
          '২৮ সপ্তাহের একক জীবিত ভ্রূণ; অ্যামনিওটিক ফ্লুইড ও প্লাসেন্টার অবস্থান স্বাভাবিক।',
        estimatedCostBdt: 450,
      },
      {
        id: 'diag-rahima-cbc',
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        performedAt: 'Gonoshasthaya Diagnostic Center, Savar',
        performedDate: '4 days ago',
        daysAgo: 4,
        validityWindowDays: 14,
        resultSummaryEn: 'Hb 10.8 g/dL (mild anemia), WBC 8,400/cmm, Platelets 245,000/cmm.',
        resultSummaryBn: 'হিমোগ্লোবিন ১০.৮ গ্রাম/ডেসিলিটার (মৃদু রক্তস্বল্পতা), প্লেটলেট ২,৪৫,০০০।',
        estimatedCostBdt: 220,
      },
    ],
    referrals: [
      {
        id: 'ref-rahima-1',
        createdAt: '4 days ago',
        fromProvider: 'Ashulia Union Community Health Kiosk',
        toProvider: 'Gonoshasthaya Samaj Vittik Medical Hospital',
        department: 'Obs & Gynae (Safe Delivery Unit)',
        reasonEn:
          '30-week antenatal follow-up and subsidized safe-delivery bed registration under BRAC Manoshi voucher.',
        reasonBn:
          '৩০ সপ্তাহের প্রসবপূর্ব ফলো-আপ এবং ব্র্যাক মানসী ভাউচারের অধীনে নিরাপদ প্রসব বেড বুকিং।',
        urgency: 'Routine',
        status: 'Booked',
        linkedTestIds: ['diag-rahima-usg', 'diag-rahima-cbc'],
      },
    ],
  },
  {
    id: 'SHS-R3V8-N6Q5',
    fullName: 'Md. Solaiman Hossain',
    age: 52,
    gender: 'Male',
    district: 'Cumilla',
    upazilaOrArea: 'Burichang, Cumilla',
    phoneOrGuardian: '01812-004822 (Feature phone)',
    emergencyContact: '01812-009911',
    bloodGroup: 'O+',
    knownAllergies: 'Sulfa drugs, Penicillin',
    isPregnant: false,
    chiefConcern: '3 days high fever with body ache; clinician advised Dengue NS1 and CBC screening',
    needCategory: 'fever-dengue',
    incomeTier: 'ultra-low',
    informedConsentGiven: true,
    registeredByAgentId: 'AGT-CML-042',
    registeredByAgentName: 'Jahidul Islam (Cumilla Agent)',
    registeredAt: 'Today, 11:40 AM',
    referralSummary: 'Referred to Cumilla Govt Dengue Unit (100 BDT NS1) + Orsaline-N pickup',
    hasSmartphone: false,
    registrationChannel: 'agent',
    registeredFacilityOrPoint: 'Burichang Upazila Health Desk (Cumilla)',
    nidIndependenceVerified: true,
    participatingProvidersVisited: [
      'Burichang Upazila Health Desk',
      'Cumilla People’s Diagnostic Lab',
      'Cumilla Medical College Hospital',
    ],
    chronicConditions: ['Seasonal Asthma (Mild)', 'Acute Dengue Fever (NS1 Positive, Day 4)'],
    activeMedications: [
      {
        name: 'Napa Extend (Paracetamol 665mg)',
        dosage: '1 tablet every 8 hours for fever (max 3/day)',
        prescribedBy: 'Dr. Tanvir Ahmed Siddiqui (BMDC-A-58410)',
        startDate: '2 days ago',
        status: 'Active',
      },
      {
        name: 'Orsaline-N (WHO Oral Rehydration Salts)',
        dosage: '1 sachet in 500ml safe water after loose stool / frequent sips',
        prescribedBy: 'Dr. Tanvir Ahmed Siddiqui (BMDC-A-58410)',
        startDate: '2 days ago',
        status: 'Active',
      },
    ],
    clinicalEncounters: [
      {
        id: 'enc-solaiman-1',
        date: '2 days ago',
        providerName: 'Cumilla Medical College Hospital (Dengue OPD)',
        doctorName: 'Dr. Tanvir Ahmed Siddiqui',
        bmdcNumber: 'BMDC-A-58410',
        department: 'Internal Medicine & Dengue Desk',
        summaryEn:
          'Presented with 102.4°F fever and myalgia. Dengue NS1 positive; platelets 162,000/cmm without mucosal bleeding. Advised strict hydration, avoid NSAIDs/sulfa drugs, and repeat platelet check in 48 hours if danger signs appear.',
        summaryBn:
          '১০২.৪°ফা জ্বর ও শরীর ব্যথা নিয়ে উপস্থিত। ডেঙ্গু এনএস১ পজিটিভ; প্লেটলেট ১,৬২,০০০ (রক্তপাতের লক্ষণ নেই)। পর্যাপ্ত তরল পান, এনএসএআইডি/সালফা এড়িয়ে চলা এবং বিপদচিহ্ন দেখলে ৪৮ ঘণ্টায় ফলো-আপের পরামর্শ।',
        followUpDate: 'Tomorrow, 10:00 AM',
      },
    ],
    diagnosticHistory: [
      {
        id: 'diag-solaiman-ns1',
        testCode: 'NS1',
        testName: 'Dengue NS1 Antigen',
        testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
        performedAt: 'Cumilla People’s Diagnostic Lab',
        performedDate: '2 days ago',
        daysAgo: 2,
        validityWindowDays: 7,
        resultSummaryEn: 'Reactive (Positive): acute dengue screening confirmed.',
        resultSummaryBn: 'পজিটিভ: প্রাথমিক ডেঙ্গু শনাক্ত।',
        estimatedCostBdt: 300,
      },
      {
        id: 'diag-solaiman-cbc',
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        performedAt: 'Cumilla People’s Diagnostic Lab',
        performedDate: '2 days ago',
        daysAgo: 2,
        validityWindowDays: 5,
        resultSummaryEn: 'Platelets 162,000/cmm, Hematocrit 41%, WBC 4,200/cmm.',
        resultSummaryBn: 'প্লেটলেট ১,৬২,০০০, হেমাটোক্রিট ৪১%, শ্বেতকণিকা ৪,২০০।',
        estimatedCostBdt: 350,
      },
    ],
    referrals: [
      {
        id: 'ref-solaiman-1',
        createdAt: 'Today, 11:45 AM',
        fromProvider: 'Burichang Upazila Health Desk',
        toProvider: 'Cumilla Medical College Hospital',
        department: 'Dedicated Dengue Response Unit',
        reasonEn:
          'Day-4 dengue clinical monitoring & hydration review using existing NS1/CBC reports without duplicate lab billing.',
        reasonBn:
          'পূর্বের এনএস১ ও সিবিসি রিপোর্টসহ ৪র্থ দিনের ডেঙ্গু ফলো-আপ, পুনরায় অপ্রয়োজনীয় টেস্ট ছাড়াই।',
        urgency: 'Urgent',
        status: 'Issued',
        linkedTestIds: ['diag-solaiman-ns1', 'diag-solaiman-cbc'],
      },
    ],
  },
  {
    id: 'SHS-W9C2-H5T8',
    fullName: 'Anowara Khatun',
    age: 61,
    gender: 'Female',
    district: 'Dhaka',
    upazilaOrArea: 'Kamrangirchar, Dhaka',
    phoneOrGuardian: '01913-004823 (Son: Rubel)',
    emergencyContact: '01913-004823',
    bloodGroup: 'A+',
    knownAllergies: 'Aspirin / NSAID sensitivity',
    isPregnant: false,
    chiefConcern: 'Follow-up for high blood pressure and mild chest tightness; ECG advised',
    needCategory: 'cardiac-checkup',
    incomeTier: 'low',
    informedConsentGiven: true,
    registeredByAgentId: 'AGT-DHK-007',
    registeredByAgentName: 'Sumaiya Rahman (Dhaka Agent)',
    registeredAt: 'Yesterday, 4:20 PM',
    referralSummary: 'DMCH Welfare ECG (120 BDT) + Dr. Mahmudul Hasan subsidized slot',
    hasSmartphone: false,
    registrationChannel: 'agent',
    registeredFacilityOrPoint: 'Kamrangirchar Urban Health Point (Dhaka)',
    nidIndependenceVerified: true,
    participatingProvidersVisited: [
      'Kamrangirchar Urban Health Point',
      'Dhaka Community Trust Diagnostics',
      'Dhaka Medical College Hospital (DMCH)',
      'Mugda Govt Public Diagnostic Lab',
    ],
    chronicConditions: ['Stage 2 Hypertension', 'Dyslipidemia', 'Gastric Ulcer History'],
    activeMedications: [
      {
        name: 'Bizoran 5/20 (Amlodipine 5mg + Olmesartan 20mg)',
        dosage: '1 tablet every morning',
        prescribedBy: 'Dr. Mahmudul Hasan Bhuiyan (BMDC-A-41902)',
        startDate: '45 days ago',
        status: 'Active',
      },
      {
        name: 'Atova 10mg (Atorvastatin)',
        dosage: '1 tablet at bedtime',
        prescribedBy: 'Dr. Mahmudul Hasan Bhuiyan (BMDC-A-41902)',
        startDate: '45 days ago',
        status: 'Active',
      },
    ],
    clinicalEncounters: [
      {
        id: 'enc-anowara-1',
        date: '5 days ago',
        providerName: 'Dhaka Medical College Hospital (DMCH)',
        doctorName: 'Dr. Mahmudul Hasan Bhuiyan',
        bmdcNumber: 'BMDC-A-41902',
        department: 'Cardiology & Hypertension Clinic',
        summaryEn:
          'BP 148/92 mmHg. Reviewed 12-Lead ECG (normal sinus rhythm, mild LVH, no acute ST elevation) and recent Lipid Profile. Aspirin avoided due to documented sensitivity; continued Bizoran 5/20 & low-salt counseling.',
        summaryBn:
          'রক্তচাপ ১৪৮/৯২। ১২-লিড ইসিজি (স্বাভাবিক রিদম, তীব্র পরিবর্তন নেই) ও লিপিড প্রোফাইল দেখা হয়েছে। অ্যাসপিরিন অ্যালার্জির কারণে তা বাদ রাখা হয়েছে; বিজোরান ৫/২০ ও কম লবণ গ্রহণের পরামর্শ।',
        followUpDate: 'In 10 days (BP & cardiology review)',
      },
      {
        id: 'enc-anowara-2',
        date: '22 days ago',
        providerName: 'Kamrangirchar Urban Health Point',
        doctorName: 'Dr. Sharmin Sultana',
        bmdcNumber: 'BMDC-A-67311',
        department: 'Primary Care & Screening',
        summaryEn:
          'Screened for exertional chest tightness. Linked Shastho ID to the DMCH Cardiology welfare desk so baseline labs carry over.',
        summaryBn:
          'বুক ধড়ফড় ও চাপের প্রাথমিক মূল্যায়ন। স্বাস্থ্য আইডি সরাসরি ঢামেক কার্ডিওলজি সমাজকল্যাণ ডেস্কের সাথে যুক্ত করা হয়েছে।',
      },
    ],
    diagnosticHistory: [
      {
        id: 'diag-anowara-ecg',
        testCode: 'ECG',
        testName: '12-Lead ECG',
        testNameBn: '১২-লিড ইসিজি',
        performedAt: 'Mugda Govt Public Diagnostic Lab',
        performedDate: '5 days ago',
        daysAgo: 5,
        validityWindowDays: 14,
        resultSummaryEn: 'Normal sinus rhythm (78 bpm), mild LVH, no acute ischemic changes.',
        resultSummaryBn: 'স্বাভাবিক সাইনাস রিদম (৭৮ বিপিএম), তীব্র ইস্কেমিয়ার লক্ষণ নেই।',
        estimatedCostBdt: 320,
      },
      {
        id: 'diag-anowara-lipid',
        testCode: 'LIPID',
        testName: 'Lipid Profile',
        testNameBn: 'লিপিড প্রোফাইল',
        performedAt: 'Dhaka Community Trust Diagnostics',
        performedDate: '16 days ago',
        daysAgo: 16,
        validityWindowDays: 90,
        resultSummaryEn: 'Total Cholesterol 218 mg/dL, LDL 136 mg/dL, HDL 44 mg/dL, TG 182 mg/dL.',
        resultSummaryBn: 'টোটাল কোলেস্টেরল ২১৮, এলডিএল ১৩৬, এইচডিএল ৪৪, ট্রাইগ্লিসারাইড ১৮২।',
        estimatedCostBdt: 750,
      },
      {
        id: 'diag-anowara-cxr',
        testCode: 'CXR',
        testName: 'Chest X-Ray (PA View)',
        testNameBn: 'চেস্ট এক্স-রে',
        performedAt: 'Mugda Govt Public Diagnostic Lab',
        performedDate: '12 days ago',
        daysAgo: 12,
        validityWindowDays: 30,
        resultSummaryEn: 'Clear lung fields, borderline cardiomegaly, no pleural effusion.',
        resultSummaryBn: 'ফুসফুস পরিষ্কার, কোনো পানি জমার লক্ষণ নেই।',
        estimatedCostBdt: 350,
      },
      {
        id: 'diag-anowara-creat',
        testCode: 'CREAT',
        testName: 'Serum Creatinine',
        testNameBn: 'সিরাম ক্রিয়েটিনিন',
        performedAt: 'Dhaka Community Trust Diagnostics',
        performedDate: '14 days ago',
        daysAgo: 14,
        validityWindowDays: 30,
        resultSummaryEn: '0.94 mg/dL (within normal renal function range).',
        resultSummaryBn: '০.৯৪ মিগ্রা/ডেসিলিটার (কিডনির কার্যকারিতা স্বাভাবিক)।',
        estimatedCostBdt: 300,
      },
    ],
    referrals: [
      {
        id: 'ref-anowara-1',
        createdAt: '5 days ago',
        fromProvider: 'Kamrangirchar Urban Health Point',
        toProvider: 'Dhaka Medical College Hospital (DMCH)',
        department: 'Cardiology Outpatient Welfare Desk',
        reasonEn:
          'Hypertension & aspirin-allergy safe cardiac medication optimization with existing ECG & Lipid Profile.',
        reasonBn:
          'পূর্বের ইসিজি ও লিপিড রিপোর্টসহ উচ্চ রক্তচাপ ও অ্যাসপিরিন-মুক্ত হৃদরোগ চিকিৎসা সমন্বয়।',
        urgency: 'Urgent',
        status: 'Seen by Specialist',
        linkedTestIds: ['diag-anowara-ecg', 'diag-anowara-lipid', 'diag-anowara-cxr'],
      },
    ],
  },
  {
    id: 'SHS-D6F9-Y4B7',
    fullName: 'Tanvir Rahman Chowdhury',
    age: 46,
    gender: 'Male',
    district: 'Sylhet',
    upazilaOrArea: 'Zindabazar, Sylhet',
    phoneOrGuardian: '01718-334910 (Self, smartphone)',
    emergencyContact: '01718-334911',
    bloodGroup: 'AB+',
    knownAllergies: 'None reported',
    isPregnant: false,
    chiefConcern: 'Type 2 diabetes quarterly HbA1c review & inter-district specialist referral',
    needCategory: 'diabetes-followup',
    incomeTier: 'lower-middle',
    informedConsentGiven: true,
    registeredByAgentId: 'SELF-PORTAL',
    registeredByAgentName: 'Self-Registered via ShasthoSetu Portal',
    registeredAt: '3 weeks ago',
    referralSummary: 'Cross-district follow-up: Sylhet Osmani MCH → Dhaka Mugda/BIRDEM Medicine OPD',
    hasSmartphone: true,
    registrationChannel: 'self',
    registeredFacilityOrPoint: 'ShasthoSetu Patient Self-Registration Portal',
    nidIndependenceVerified: true,
    participatingProvidersVisited: [
      'Sylhet MAG Osmani Medical College Hospital',
      'Mugda Medical College & Hospital',
      'Dhaka Community Trust Diagnostics',
    ],
    chronicConditions: ['Type 2 Diabetes Mellitus (4 years)', 'Mild GERD / Peptic Ulcer History'],
    activeMedications: [
      {
        name: 'Comet 500mg (Metformin HCl)',
        dosage: '1 tablet twice daily with meals',
        prescribedBy: 'Dr. Nusrat Jahan Chowdhury (BMDC-A-54821)',
        startDate: '6 months ago',
        status: 'Active',
      },
      {
        name: 'Seclo 20mg (Omeprazole)',
        dosage: '1 capsule before breakfast (14-day course)',
        prescribedBy: 'Dr. Nusrat Jahan Chowdhury (BMDC-A-54821)',
        startDate: '25 days ago',
        status: 'Completed',
      },
    ],
    clinicalEncounters: [
      {
        id: 'enc-tanvir-1',
        date: '19 days ago',
        providerName: 'Mugda Medical College & Hospital',
        doctorName: 'Dr. Nusrat Jahan Chowdhury',
        bmdcNumber: 'BMDC-A-54821',
        department: 'Internal Medicine & Diabetes Care',
        summaryEn:
          'Reviewed Sylhet HbA1c (7.4%) and Serum Creatinine (1.02 mg/dL) directly via Shastho ID without repeating tests in Dhaka. Reinforced diet plan and kept Metformin 500mg BD.',
        summaryBn:
          'ঢাকায় পুনরায় টেস্ট না করেই সিলেটের এইচবিএ১সি (৭.৪%) ও ক্রিয়েটিনিন (১.০২) রিপোর্ট স্বাস্থ্য আইডির মাধ্যমে দেখা হয়েছে। খাদ্যাভ্যাস ও মেটফরমিন ৫০০ মিগ্রা চালিয়ে যাওয়ার পরামর্শ।',
        followUpDate: 'In 6 weeks (Quarterly review)',
      },
      {
        id: 'enc-tanvir-2',
        date: '48 days ago',
        providerName: 'Sylhet MAG Osmani Medical College Hospital',
        doctorName: 'Dr. Tahmina Begum',
        bmdcNumber: 'BMDC-A-55190',
        department: 'Outpatient Family Medicine',
        summaryEn:
          'Self-registered patient presented with Shastho ID for fasting glucose check; coordinated cross-district referral ahead of work travel to Dhaka.',
        summaryBn:
          'স্ব-নিবন্ধিত রোগী স্বাস্থ্য আইডি নিয়ে ফাস্টিং সুগার পরীক্ষার জন্য আসেন; ঢাকা ভ্রমণের আগে আন্তঃজেলা ফলো-আপ সমন্বয় করা হয়।',
      },
    ],
    diagnosticHistory: [
      {
        id: 'diag-tanvir-hba1c',
        testCode: 'HBA1C',
        testName: 'HbA1c',
        testNameBn: 'এইচবিএ১সি (ডায়াবেটিস)',
        performedAt: 'Dhaka Community Trust Diagnostics',
        performedDate: '21 days ago',
        daysAgo: 21,
        validityWindowDays: 90,
        resultSummaryEn: '7.4% (moderately controlled; target < 7.0% with diet & walking).',
        resultSummaryBn: '৭.৪% (মাঝারি নিয়ন্ত্রণে; খাদ্যাভ্যাস ও হাঁটার মাধ্যমে < ৭.০% লক্ষ্য)।',
        estimatedCostBdt: 700,
      },
      {
        id: 'diag-tanvir-creat',
        testCode: 'CREAT',
        testName: 'Serum Creatinine',
        testNameBn: 'সিরাম ক্রিয়েটিনিন',
        performedAt: 'Dhaka Community Trust Diagnostics',
        performedDate: '19 days ago',
        daysAgo: 19,
        validityWindowDays: 45,
        resultSummaryEn: '1.02 mg/dL (normal baseline kidney screening for Metformin safety).',
        resultSummaryBn: '১.০২ মিগ্রা/ডেসিলিটার (মেটফরমিন নিরাপত্তার জন্য কিডনি রিপোর্ট স্বাভাবিক)।',
        estimatedCostBdt: 350,
      },
      {
        id: 'diag-tanvir-cbc-old',
        testCode: 'CBC',
        testName: 'CBC with ESR',
        testNameBn: 'সিবিসি এবং ইএসআর',
        performedAt: 'Sylhet MAG Osmani Medical College Hospital',
        performedDate: '45 days ago',
        daysAgo: 45,
        validityWindowDays: 14,
        resultSummaryEn: 'Older routine baseline CBC (validity window expired; repeat allowed if needed).',
        resultSummaryBn: 'পুরানো রুটিন সিবিসি (মেয়াদ উত্তীর্ণ; প্রয়োজনে নতুন টেস্ট করা যাবে)।',
        estimatedCostBdt: 250,
      },
    ],
    referrals: [
      {
        id: 'ref-tanvir-1',
        createdAt: '19 days ago',
        fromProvider: 'Sylhet MAG Osmani Medical College Hospital',
        toProvider: 'Mugda Medical College & Hospital',
        department: 'Internal Medicine & Diabetes Care',
        reasonEn:
          'Cross-district diabetes follow-up while visiting Dhaka, avoiding a repeat HbA1c and registration.',
        reasonBn:
          'ঢাকায় অবস্থানকালে আন্তঃজেলা ডায়াবেটিস ফলো-আপ, পুনরায় নিবন্ধন ও এইচবিএ১সি টেস্ট ছাড়াই।',
        urgency: 'Routine',
        status: 'Follow-up Completed',
        linkedTestIds: ['diag-tanvir-hba1c', 'diag-tanvir-creat'],
      },
    ],
  },
];

export const SURVEILLANCE_DISTRICTS: SurveillanceDistrict[] = [
  {
    id: 'surv-dhaka',
    district: 'Dhaka',
    districtBn: 'ঢাকা',
    division: 'Dhaka Division',
    divisionBn: 'ঢাকা বিভাগ',
    riskLevel: 'Alert',
    activeCluster: 'Dengue-like Acute Febrile Cluster (Mugda & Jatrabari)',
    activeClusterBn: 'ডেঙ্গু-সদৃশ তীব্র জ্বরের ক্লাস্টার (মুগদা ও যাত্রাবাড়ী)',
    weeklyReports: 318,
    weekOverWeekChangePct: 46,
    dengueSuspected: 214,
    dengueConfirmed: 52,
    diarrhealCases: 58,
    respiratoryCases: 46,
    reportingAgents: 42,
    recommendedAction: 'Alert DGHS Rapid Response; pre-position NS1 kits & expand Mugda/DMCH dengue ward beds.',
    recommendedActionBn: 'ডিজিএইচএস র‍্যাপিড রেসপন্স সতর্কতা; এনএস১ কিট ও মুগদা/ঢামেক ডেঙ্গু বেড বৃদ্ধি।',
    projectedBedDemand: '+35 Dengue/IV Beds (7-day est.)',
    projectedBedDemandBn: '+৩৫টি ডেঙ্গু বা আইভি সেবার শয্যা (৭ দিনের অনুমান)',
    projectedSupplyNeed: '1,200 NS1 Kits & 4,500 ORS sachets',
    projectedSupplyNeedBn: '১,২০০টি এনএস১ কিট ও ৪,৫০০ প্যাকেট খাবার স্যালাইন',
  },
  {
    id: 'surv-cumilla',
    district: 'Cumilla',
    districtBn: 'কুমিল্লা',
    division: 'Chattogram Division',
    divisionBn: 'চট্টগ্রাম বিভাগ',
    riskLevel: 'Alert',
    activeCluster: 'Rising Dengue-like Fever Reports (Kandirpar & Burichang)',
    activeClusterBn: 'ডেঙ্গু-সদৃশ জ্বরের ক্রমবর্ধমান রিপোর্ট (কান্দিরপাড় ও বুড়িচং)',
    weeklyReports: 174,
    weekOverWeekChangePct: 38,
    dengueSuspected: 118,
    dengueConfirmed: 28,
    diarrhealCases: 34,
    respiratoryCases: 22,
    reportingAgents: 24,
    recommendedAction: 'Issue community mosquito-source reduction SMS via agents; verify Cumilla MCH ICU readiness.',
    recommendedActionBn: 'এজেন্টদের মাধ্যমে মশা নিধন সচেতনতা এসএমএস ও কুমিল্লা মেডিকেল আইসিইউ প্রস্তুতি।',
    projectedBedDemand: '+18 General/Dengue Beds',
    projectedBedDemandBn: '+১৮টি সাধারণ বা ডেঙ্গু শয্যা',
    projectedSupplyNeed: '650 NS1 Kits & 2,200 ORS sachets',
    projectedSupplyNeedBn: '৬৫০টি এনএস১ কিট ও ২,২০০ প্যাকেট খাবার স্যালাইন',
  },
  {
    id: 'surv-savar',
    district: 'Savar',
    districtBn: 'সাভার',
    division: 'Dhaka Division',
    divisionBn: 'ঢাকা বিভাগ',
    riskLevel: 'Elevated',
    activeCluster: 'Industrial Belt Febrile & Respiratory Uptick',
    activeClusterBn: 'শিল্পাঞ্চলে জ্বর ও শ্বাসকষ্টের প্রবণতা বৃদ্ধি',
    weeklyReports: 129,
    weekOverWeekChangePct: 21,
    dengueSuspected: 64,
    dengueConfirmed: 13,
    diarrhealCases: 28,
    respiratoryCases: 37,
    reportingAgents: 19,
    recommendedAction: 'Coordinate workplace hydration & evening clinic hours with Savar community agents.',
    recommendedActionBn: 'সাভার কমিউনিটি এজেন্টদের মাধ্যমে কর্মক্ষেত্রে সচেতনতা ও সান্ধ্যকালীন ক্লিনিক সমন্বয়।',
    projectedBedDemand: '+10 Observation Beds',
    projectedBedDemandBn: '+১০টি পর্যবেক্ষণ শয্যা',
    projectedSupplyNeed: '400 NS1 Kits & Nebulizer supplies',
    projectedSupplyNeedBn: '৪০০টি এনএস১ কিট ও নেবুলাইজারের সরঞ্জাম',
  },
  {
    id: 'surv-rangpur',
    district: 'Rangpur',
    districtBn: 'রংপুর',
    division: 'Rangpur Division',
    divisionBn: 'রংপুর বিভাগ',
    riskLevel: 'Elevated',
    activeCluster: 'Acute Diarrheal & Waterborne Symptom Cluster',
    activeClusterBn: 'তীব্র ডায়রিয়া ও পানিবাহিত রোগের ক্লাস্টার',
    weeklyReports: 142,
    weekOverWeekChangePct: 29,
    dengueSuspected: 19,
    dengueConfirmed: 3,
    diarrhealCases: 94,
    respiratoryCases: 29,
    reportingAgents: 21,
    recommendedAction: 'Distribute ORS + Zinc packets via rural agents; notify Upazila Health Complex.',
    recommendedActionBn: 'গ্রামীণ এজেন্টদের মাধ্যমে খাবার স্যালাইন ও জিঙ্ক বিতরণ; উপজেলা স্বাস্থ্য কমপ্লেক্সে বার্তা।',
    projectedBedDemand: '+14 Pediatric/Diarrheal Beds',
    projectedBedDemandBn: '+১৪টি শিশু বা ডায়রিয়া চিকিৎসার শয্যা',
    projectedSupplyNeed: '6,000 ORS Sachets & IV Fluid packs',
    projectedSupplyNeedBn: '৬,০০০ প্যাকেট খাবার স্যালাইন ও শিরায় দেওয়ার তরলের প্যাক',
  },
  {
    id: 'surv-chattogram',
    district: 'Chattogram',
    districtBn: 'চট্টগ্রাম',
    division: 'Chattogram Division',
    divisionBn: 'চট্টগ্রাম বিভাগ',
    riskLevel: 'Moderate',
    activeCluster: 'Post-Monsoon Febrile & Respiratory Monitoring',
    activeClusterBn: 'বর্ষা-পরবর্তী জ্বর ও শ্বাসতন্ত্র পর্যবেক্ষণ',
    weeklyReports: 112,
    weekOverWeekChangePct: 12,
    dengueSuspected: 51,
    dengueConfirmed: 9,
    diarrhealCases: 29,
    respiratoryCases: 32,
    reportingAgents: 26,
    recommendedAction: 'Maintain standard surveillance threshold; verify pharmacy ORS & paracetamol buffers.',
    recommendedActionBn: 'স্বাভাবিক পর্যবেক্ষণ অব্যাহত রাখা এবং ফার্মেসিতে স্যালাইন ও প্যারাসিটামল মজুদ যাচাই।',
    projectedBedDemand: 'Within normal buffer',
    projectedBedDemandBn: 'স্বাভাবিক শয্যা মজুদের মধ্যে',
    projectedSupplyNeed: 'Standard weekly replenishment',
    projectedSupplyNeedBn: 'সাপ্তাহিক নিয়মিত সরবরাহ',
  },
  {
    id: 'surv-sylhet',
    district: 'Sylhet',
    districtBn: 'সিলেট',
    division: 'Sylhet Division',
    divisionBn: 'সিলেট বিভাগ',
    riskLevel: 'Moderate',
    activeCluster: 'Seasonal Viral Respiratory & Water Quality Watch',
    activeClusterBn: 'মৌসুমি শ্বাসকষ্ট ও নিরাপদ পানি পর্যবেক্ষণ',
    weeklyReports: 86,
    weekOverWeekChangePct: 9,
    dengueSuspected: 18,
    dengueConfirmed: 4,
    diarrhealCases: 33,
    respiratoryCases: 35,
    reportingAgents: 17,
    recommendedAction: 'Continue community safe-water advisories and weekly Upazila reporting.',
    recommendedActionBn: 'নিরাপদ পানি সচেতনতা এবং সাপ্তাহিক উপজেলা প্রতিবেদন অব্যাহত রাখা।',
    projectedBedDemand: 'Within normal buffer',
    projectedBedDemandBn: 'স্বাভাবিক শয্যা মজুদের মধ্যে',
    projectedSupplyNeed: '1,500 ORS Sachets buffer',
    projectedSupplyNeedBn: '১,৫০০ প্যাকেট খাবার স্যালাইনের মজুদ',
  },
  {
    id: 'surv-rajshahi',
    district: 'Rajshahi',
    districtBn: 'রাজশাহী',
    division: 'Rajshahi Division',
    divisionBn: 'রাজশাহী বিভাগ',
    riskLevel: 'Low',
    activeCluster: 'Baseline Seasonal Encounters (No Anomaly)',
    activeClusterBn: 'স্বাভাবিক মৌসুমি স্তর (কোনো অস্বাভাবিকতা নেই)',
    weeklyReports: 58,
    weekOverWeekChangePct: -4,
    dengueSuspected: 12,
    dengueConfirmed: 2,
    diarrhealCases: 21,
    respiratoryCases: 25,
    reportingAgents: 15,
    recommendedAction: 'Routine weekly community surveillance; no alert escalation needed.',
    recommendedActionBn: 'নিয়মিত সাপ্তাহিক কমিউনিটি পর্যবেক্ষণ; জরুরি সতর্কতার প্রয়োজন নেই।',
    projectedBedDemand: 'Stable (normal capacity)',
    projectedBedDemandBn: 'স্থিতিশীল (স্বাভাবিক ধারণক্ষমতা)',
    projectedSupplyNeed: 'Routine stock levels',
    projectedSupplyNeedBn: 'নিয়মিত মজুদের মাত্রা',
  },
];

export const SURVEILLANCE_TRENDS: SurveillanceTrendPoint[] = [
  { week: 'W1', weekBn: 'সপ্তাহ ১', dengueSuspected: 72, dengueConfirmed: 12, acuteDiarrheal: 118, respiratory: 95, baselineThreshold: 180 },
  { week: 'W2', weekBn: 'সপ্তাহ ২', dengueSuspected: 84, dengueConfirmed: 15, acuteDiarrheal: 124, respiratory: 102, baselineThreshold: 180 },
  { week: 'W3', weekBn: 'সপ্তাহ ৩', dengueSuspected: 105, dengueConfirmed: 20, acuteDiarrheal: 132, respiratory: 98, baselineThreshold: 180 },
  { week: 'W4', weekBn: 'সপ্তাহ ৪', dengueSuspected: 136, dengueConfirmed: 27, acuteDiarrheal: 141, respiratory: 110, baselineThreshold: 180 },
  { week: 'W5', weekBn: 'সপ্তাহ ৫', dengueSuspected: 168, dengueConfirmed: 35, acuteDiarrheal: 155, respiratory: 115, baselineThreshold: 180 },
  { week: 'W6', weekBn: 'সপ্তাহ ৬', dengueSuspected: 224, dengueConfirmed: 54, acuteDiarrheal: 164, respiratory: 121, baselineThreshold: 180 },
  { week: 'W7', weekBn: 'সপ্তাহ ৭', dengueSuspected: 298, dengueConfirmed: 72, acuteDiarrheal: 188, respiratory: 128, baselineThreshold: 180 },
  { week: 'W8', weekBn: 'সপ্তাহ ৮', dengueSuspected: 386, dengueConfirmed: 89, acuteDiarrheal: 210, respiratory: 134, baselineThreshold: 180 },
];

export const SAMPLE_OCR_PRESCRIPTION = {
  doctorName: 'Dr. Nusrat Jahan Chowdhury (MBBS, FCPS)',
  date: 'Simulated Sample Rx (Dec 2026)',
  patientHint: 'Adult Febrile Management (Sample Only)',
  extractedItems: [
    {
      rawText: 'Tab. Napa Extend 665mg: 1+1+1 (if fever > 101°F)',
      matchedMedicine: 'Napa Extend',
      genericName: 'Paracetamol 665mg',
      confidence: '97% (Simulated UI Preview)',
    },
    {
      rawText: 'Cap. Seclo 20mg: 1+0+1 before meal x 7 days',
      matchedMedicine: 'Seclo 20mg',
      genericName: 'Omeprazole 20mg',
      confidence: '95% (Simulated UI Preview)',
    },
    {
      rawText: 'Orsaline-N: Adequate oral hydration',
      matchedMedicine: 'Orsaline-N',
      genericName: 'Oral Rehydration Salts (WHO)',
      confidence: '98% (Simulated UI Preview)',
    },
  ],
};

export const PRESCRIPTION_OCR_SAMPLES: PrescriptionOcrSample[] = [
  {
    id: 'rx-fever-infection',
    titleEn: 'Fever & Acute Infection Rx',
    titleBn: 'জ্বর ও সংক্রমণ প্রেসক্রিপশন',
    doctorName: 'Dr. Nusrat Jahan Chowdhury (MBBS, FCPS)',
    bmdcReg: 'BMDC-A-54821',
    hospital: 'Mugda Medical College & Hospital, Dhaka',
    date: '2026-12-03 (Simulated Sample Rx)',
    patientHintEn: 'Adult Febrile & Respiratory Follow-up (Verify Allergies & Original Rx)',
    patientHintBn: 'প্রাপ্তবয়স্ক জ্বর ও শ্বাসতন্ত্র ফলো-আপ (অ্যালার্জি ও মূল প্রেসক্রিপশন যাচাই করুন)',
    items: [
      {
        brandName: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        dosageNote: 'As written by physician on original Rx (for fever > 101°F)',
        searchQuery: 'Napa Extend',
      },
      {
        brandName: 'Moxacil 500mg',
        genericName: 'Amoxicillin 500mg',
        dosageNote: 'Rx-only antibiotic; verify Penicillin allergy and full prescribed course',
        searchQuery: 'Moxacil',
      },
      {
        brandName: 'Orsaline-N',
        genericName: 'Oral Rehydration Salts (WHO Formula)',
        dosageNote: 'Oral hydration support per physician advice',
        searchQuery: 'Orsaline',
      },
      {
        brandName: 'Seclo 20mg',
        genericName: 'Omeprazole 20mg',
        dosageNote: 'Rx gastro-protection per original prescription',
        searchQuery: 'Seclo',
      },
    ],
  },
  {
    id: 'rx-maternal-prenatal',
    titleEn: 'Maternal Antenatal Care Rx',
    titleBn: 'মাতৃত্বকালীন ও প্রসবপূর্ব প্রেসক্রিপশন',
    doctorName: 'Dr. Farzana Akter (MBBS, FCPS, Obs & Gynae)',
    bmdcReg: 'BMDC-A-61209',
    hospital: 'Gonoshasthaya Samaj Vittik Medical Hospital, Savar',
    date: '2026-12-01 (Simulated Sample Rx)',
    patientHintEn: '28-Week Antenatal Routine Care (Pregnancy Safety Screening Enabled)',
    patientHintBn: '২৮ সপ্তাহের প্রসবপূর্ব নিয়মিত যত্ন (গর্ভাবস্থার নিরাপত্তা স্ক্রিনিং সক্রিয়)',
    items: [
      {
        brandName: 'Folison (Iron + Folic Acid)',
        genericName: 'Ferrous Fumarate + Folic Acid',
        dosageNote: 'Antenatal iron-folate supplementation as prescribed',
        searchQuery: 'Folison',
      },
      {
        brandName: 'Calbo-D',
        genericName: 'Calcium 500mg + Vitamin D3',
        dosageNote: 'Antenatal calcium support (ask pharmacist about iron spacing)',
        searchQuery: 'Calbo-D',
      },
      {
        brandName: 'Napa Extend',
        genericName: 'Paracetamol 665mg',
        dosageNote: 'Only if advised by obstetrician for fever or ache; avoid NSAIDs',
        searchQuery: 'Napa Extend',
      },
    ],
  },
  {
    id: 'rx-diabetes-cardiac',
    titleEn: 'Diabetes & Cardiac Follow-up Rx',
    titleBn: 'ডায়াবেটিস ও হৃদরোগ ফলো-আপ প্রেসক্রিপশন',
    doctorName: 'Dr. Mahmudul Hasan Bhuiyan (MBBS, MD, Cardiology)',
    bmdcReg: 'BMDC-A-41902',
    hospital: 'Dhaka Medical College Hospital (DMCH)',
    date: '2026-12-02 (Simulated Sample Rx)',
    patientHintEn: 'Chronic Hypertension, Lipid & Glycemic Refill (Check Interactions)',
    patientHintBn: 'উচ্চ রক্তচাপ, কোলেস্টেরল ও ডায়াবেটিস রিফিল (ইন্টারঅ্যাকশন যাচাই করুন)',
    items: [
      {
        brandName: 'Comet 500mg',
        genericName: 'Metformin Hydrochloride 500mg',
        dosageNote: 'Rx diabetes maintenance; verify renal labs with physician',
        searchQuery: 'Comet',
      },
      {
        brandName: 'Bizoran 5/20',
        genericName: 'Amlodipine 5mg + Olmesartan 20mg',
        dosageNote: 'Rx antihypertensive refill; check batch expiry and pregnancy caution',
        searchQuery: 'Bizoran',
      },
      {
        brandName: 'Atova 10mg',
        genericName: 'Atorvastatin 10mg',
        dosageNote: 'Rx lipid therapy; check stock and macrolide interaction',
        searchQuery: 'Atova',
      },
      {
        brandName: 'Amlocard 5mg',
        genericName: 'Amlodipine 5mg',
        dosageNote: 'Rx blood pressure therapy; pharmacist must verify against Bizoran duplicate',
        searchQuery: 'Amlocard',
      },
    ],
  },
];

/* ============================================================================
   Feature 1 — Health Risk Bar: Intelligent Patient Triage (Round 1 Static UI)
   Deterministic clinical-protocol UI preview (ZERO backend, ZERO AI/ML,
   ZERO arbitrary percentage risk score).
   ============================================================================ */

export const TRIAGE_SYMPTOMS: TriageSymptomOption[] = [
  // Red-flag danger signs
  {
    id: 'chest_pain',
    labelEn: 'Severe chest pain, pressure, or pain spreading to arm/jaw',
    labelBn: 'তীব্র বুকে ব্যথা, চাপ অনুভব বা হাত/চোয়ালে ব্যথা ছড়ানো',
    group: 'red_flag',
    categoryHint: 'cardiac-checkup',
    hospitalNeedHint: 'ccu',
    ambulanceHint: 'ICU',
  },
  {
    id: 'severe_breathing',
    labelEn: 'Severe breathing difficulty, gasping, or bluish lips',
    labelBn: 'তীব্র শ্বাসকষ্ট, হাঁপানো বা ঠোঁট নীল হয়ে যাওয়া',
    group: 'red_flag',
    categoryHint: 'general-medicine',
    hospitalNeedHint: 'icu',
    ambulanceHint: 'ICU',
  },
  {
    id: 'unconscious_seizure',
    labelEn: 'Unconsciousness, sudden confusion, fainting, or seizure',
    labelBn: 'অজ্ঞান হওয়া, হঠাৎ বিভ্রান্তি, মূর্ছা যাওয়া বা খিঁচুনি',
    group: 'red_flag',
    categoryHint: 'general-medicine',
    hospitalNeedHint: 'icu',
    ambulanceHint: 'ICU',
  },
  {
    id: 'severe_bleeding',
    labelEn: 'Heavy uncontrolled bleeding or vomiting blood',
    labelBn: 'অনিয়ন্ত্রিত রক্তক্ষরণ বা রক্ত বমি হওয়া',
    group: 'red_flag',
    categoryHint: 'fever-dengue',
    hospitalNeedHint: 'icu',
    ambulanceHint: 'ALS',
  },
  {
    id: 'pregnancy_danger',
    labelEn: 'Pregnancy danger sign (bleeding, severe abdominal pain, blurred vision)',
    labelBn: 'গর্ভাবস্থার বিপদচিহ্ন (রক্তপাত, তীব্র পেটব্যথা, ঝাপসা দেখা)',
    group: 'red_flag',
    categoryHint: 'maternal-prenatal',
    hospitalNeedHint: 'nicu',
    ambulanceHint: 'ALS',
  },
  {
    id: 'stroke_signs',
    labelEn: 'Sudden face drooping, arm weakness, or slurred speech',
    labelBn: 'হঠাৎ মুখ বেঁকে যাওয়া, হাত অবশ হওয়া বা কথা জড়িয়ে যাওয়া',
    group: 'red_flag',
    categoryHint: 'cardiac-checkup',
    hospitalNeedHint: 'icu',
    ambulanceHint: 'ICU',
  },

  // Moderate / acute warning signs
  {
    id: 'high_fever_dengue',
    labelEn: 'High fever (> 101°F) with severe body ache, rash, or dengue warning',
    labelBn: 'উচ্চ জ্বর (> ১০১°ফা) সাথে তীব্র শরীরব্যথা, র‍্যাশ বা ডেঙ্গু লক্ষণ',
    group: 'warning',
    categoryHint: 'fever-dengue',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Oxygen',
  },
  {
    id: 'moderate_breathing',
    labelEn: 'Moderate wheezing or persistent cough with mild breathlessness',
    labelBn: 'মাঝারি শ্বাসকষ্ট, সাঁই সাঁই শব্দ বা একটানা কাশি',
    group: 'warning',
    categoryHint: 'general-medicine',
    hospitalNeedHint: 'oxygen',
    ambulanceHint: 'Oxygen',
  },
  {
    id: 'persistent_vomiting',
    labelEn: 'Repeated vomiting, severe watery diarrhea, or dehydration',
    labelBn: 'বারবার বমি, তীব্র পাতলা পায়খানা বা পানিশূন্যতার লক্ষণ',
    group: 'warning',
    categoryHint: 'fever-dengue',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Basic',
  },
  {
    id: 'chest_tightness_palpitations',
    labelEn: 'Mild chest tightness, palpitations, or unexplained dizziness',
    labelBn: 'হালকা বুক ধড়ফড়, বুকে আঁটসাঁট ভাব বা মাথা ঘোরা',
    group: 'warning',
    categoryHint: 'cardiac-checkup',
    hospitalNeedHint: 'ccu',
    ambulanceHint: 'ALS',
  },

  // General / routine symptoms
  {
    id: 'mild_fever_cold',
    labelEn: 'Mild fever, runny nose, sore throat, or seasonal cold',
    labelBn: 'হালকা জ্বর, সর্দি, গলাব্যথা বা মৌসুমি ঠান্ডা',
    group: 'general',
    categoryHint: 'general-medicine',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Basic',
  },
  {
    id: 'blood_sugar_check',
    labelEn: 'Elevated blood sugar, excessive thirst, or diabetes follow-up',
    labelBn: 'রক্তে শর্করা বৃদ্ধি, অতিরিক্ত তৃষ্ণা বা ডায়াবেটিস ফলো-আপ',
    group: 'general',
    categoryHint: 'diabetes-followup',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Basic',
  },
  {
    id: 'antenatal_routine',
    labelEn: 'Routine antenatal checkup, mild nausea, or iron/vitamin query',
    labelBn: 'নিয়মিত প্রসবপূর্ব চেকআপ, হালকা বমিভাব বা আয়রন পরামর্শ',
    group: 'general',
    categoryHint: 'maternal-prenatal',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Basic',
  },
  {
    id: 'headache_bodyache',
    labelEn: 'Mild headache, gastric acidity, or general body ache',
    labelBn: 'হালকা মাথাব্যথা, গ্যাস্ট্রিক বা সাধারণ শরীরব্যথা',
    group: 'general',
    categoryHint: 'general-medicine',
    hospitalNeedHint: 'all',
    ambulanceHint: 'Basic',
  },
];

export const TRIAGE_DURATIONS: {
  value: TriageDuration;
  labelEn: string;
  labelBn: string;
}[] = [
  { value: '<6h', labelEn: 'Under 6 hours (Sudden onset)', labelBn: '৬ ঘণ্টার কম (হঠাৎ শুরু)' },
  { value: '6-24h', labelEn: '6 – 24 hours', labelBn: '৬ – ২৪ ঘণ্টা' },
  { value: '1-3d', labelEn: '1 – 3 days', labelBn: '১ – ৩ দিন' },
  { value: '4-7d', labelEn: '4 – 7 days', labelBn: '৪ – ৭ দিন' },
  { value: '>1w', labelEn: 'More than 1 week', labelBn: '১ সপ্তাহের বেশি' },
  { value: 'unknown', labelEn: 'Not sure / Unknown', labelBn: 'নিশ্চিত নয় / অজানা' },
];

export const TRIAGE_CONDITIONS: {
  value: TriageCondition;
  labelEn: string;
  labelBn: string;
}[] = [
  { value: 'diabetes', labelEn: 'Diabetes', labelBn: 'ডায়াবেটিস' },
  { value: 'hypertension', labelEn: 'Hypertension (High BP)', labelBn: 'উচ্চ রক্তচাপ' },
  { value: 'asthma_copd', labelEn: 'Asthma / COPD', labelBn: 'অ্যাজমা / শ্বাসরোগ' },
  { value: 'heart_disease', labelEn: 'Heart Disease', labelBn: 'হৃদরোগ' },
  { value: 'pregnancy', labelEn: 'Pregnancy', labelBn: 'গর্ভাবস্থা' },
  { value: 'immunocompromised', labelEn: 'Immunocompromised / Elderly Care', labelBn: 'রোগ প্রতিরোধ ক্ষমতা কম' },
  { value: 'none', labelEn: 'None known', labelBn: 'জানা কোনো রোগ নেই' },
];

export const TRIAGE_PRESETS: TriagePreset[] = [
  {
    id: 'preset-emergency-cardiac',
    titleEn: 'Emergency Cardiac / Hypoxia',
    titleBn: 'জরুরি হৃদরোগ / অক্সিজেন ঘাটতি',
    subtitleEn: 'Age 58 • Chest pain, severe breathing difficulty, SpO2 89, BP 186',
    subtitleBn: 'বয়স ৫৮ • বুকে ব্যথা, তীব্র শ্বাসকষ্ট, অক্সিজেন ৮৯, রক্তচাপ ১৮৬',
    expectedUrgency: 'emergency',
    input: {
      sourceMode: 'agent',
      patientName: 'Md. Abdul Karim',
      district: 'Dhaka',
      age: 58,
      symptoms: ['chest_pain', 'severe_breathing'],
      symptomDuration: '<6h',
      existingConditions: ['hypertension', 'heart_disease'],
      previousHistory: 'Prior mild angina 2 years ago; missed BP medicine for 4 days.',
      vitals: {
        tempF: 98.8,
        spo2: 89,
        systolicBp: 186,
        pulseBpm: 118,
        vitalsUnavailable: false,
      },
    },
  },
  {
    id: 'preset-urgent-dengue',
    titleEn: 'Urgent Dengue Warning',
    titleBn: 'আর্জেন্ট ডেঙ্গু সতর্কতা',
    subtitleEn: 'Age 31 • High fever 103.2°F, vomiting, 2 days in Cumilla',
    subtitleBn: 'বয়স ৩১ • উচ্চ জ্বর ১০৩.২°ফা, বমি, ২ দিন (কুমিল্লা)',
    expectedUrgency: 'urgent',
    input: {
      sourceMode: 'agent',
      patientName: 'Salma Akter',
      district: 'Cumilla',
      age: 31,
      symptoms: ['high_fever_dengue', 'persistent_vomiting'],
      symptomDuration: '1-3d',
      existingConditions: ['none'],
      previousHistory: 'Dengue cases reported in neighborhood this week.',
      vitals: {
        tempF: 103.2,
        spo2: 96,
        systolicBp: 108,
        pulseBpm: 104,
        vitalsUnavailable: false,
      },
    },
  },
  {
    id: 'preset-routine-cold',
    titleEn: 'Routine Mild Cold',
    titleBn: 'সাধারণ সর্দি-জ্বর (রুটিন)',
    subtitleEn: 'Age 24 • Mild cold/sore throat, 12 hrs, normal vitals',
    subtitleBn: 'বয়স ২৪ • হালকা সর্দি-গলাব্যথা, ১২ ঘণ্টা, স্বাভাবিক ভাইটালস',
    expectedUrgency: 'routine',
    input: {
      sourceMode: 'self',
      patientName: 'Tanvir Rahman',
      district: 'Savar',
      age: 24,
      symptoms: ['mild_fever_cold'],
      symptomDuration: '6-24h',
      existingConditions: ['none'],
      previousHistory: 'No chronic illnesses.',
      vitals: {
        tempF: 99.4,
        spo2: 99,
        systolicBp: 118,
        pulseBpm: 76,
        vitalsUnavailable: false,
      },
    },
  },
  {
    id: 'preset-unable-to-assess',
    titleEn: 'Insufficient Info (Unable to Assess)',
    titleBn: 'অপর্যাপ্ত তথ্য (মূল্যায়ন অসম্ভব)',
    subtitleEn: 'No symptoms or vitals entered; refuses to guess urgency',
    subtitleBn: 'কোনো লক্ষণ বা ভাইটালস নেই; জরুরিতার স্তর অনুমান করে না',
    expectedUrgency: 'unable_to_assess',
    input: {
      sourceMode: 'agent',
      patientName: 'Walk-in Patient (Incomplete)',
      district: 'Dhaka',
      age: undefined,
      symptoms: [],
      symptomDuration: 'unknown',
      existingConditions: ['none'],
      previousHistory: '',
      vitals: {
        vitalsUnavailable: true,
      },
    },
  },
];

const SPECIALTY_BY_CATEGORY: Record<CareNeedCategory, { en: string; bn: string }> = {
  'fever-dengue': {
    en: 'Internal Medicine & Infectious Disease / Dengue Care',
    bn: 'মেডিসিন ও সংক্রামক রোগ / ডেঙ্গু বিশেষজ্ঞ',
  },
  'maternal-prenatal': {
    en: 'Obstetrics, Gynecology & Maternal Care',
    bn: 'প্রসূতি, স্ত্রীরোগ ও মাতৃস্বাস্থ্য বিশেষজ্ঞ',
  },
  'cardiac-checkup': {
    en: 'Cardiology & Emergency Acute Care',
    bn: 'হৃদরোগ ও জরুরি চিকিৎসা বিশেষজ্ঞ',
  },
  'diabetes-followup': {
    en: 'Endocrinology & Diabetes Care',
    bn: 'ডায়াবেটিস ও হরমোন বিশেষজ্ঞ',
  },
  'general-medicine': {
    en: 'General Medicine & Respiratory Care',
    bn: 'সাধারণ মেডিসিন ও বক্ষব্যাধি বিশেষজ্ঞ',
  },
};

/**
 * Round 1 Static UI Preview evaluator for the Health Risk Bar.
 * Uses transparent deterministic clinical protocol buckets (NO AI/ML, NO backend,
 * NO arbitrary percentage risk score). Full clinician-validated decision rules
 * and audit logging are scheduled for Round 3 (Dec 11–20).
 */
export function evaluateStaticTriagePreview(
  input: TriageAssessmentInput
): TriageAssessmentResult {
  const selectedOptions = TRIAGE_SYMPTOMS.filter((s) => input.symptoms.includes(s.id));
  const redFlags = selectedOptions.filter((s) => s.group === 'red_flag');
  const warnings = selectedOptions.filter((s) => s.group === 'warning');
  const conditions = input.existingConditions.filter((c) => c !== 'none');

  const vitalsActive = !input.vitals.vitalsUnavailable;
  const tempF = vitalsActive ? input.vitals.tempF : undefined;
  const spo2 = vitalsActive ? input.vitals.spo2 : undefined;
  const systolicBp = vitalsActive ? input.vitals.systolicBp : undefined;
  const pulseBpm = vitalsActive ? input.vitals.pulseBpm : undefined;

  const criticalVitalTriggersEn: string[] = [];
  const criticalVitalTriggersBn: string[] = [];
  const urgentVitalTriggersEn: string[] = [];
  const urgentVitalTriggersBn: string[] = [];
  const mildVitalTriggersEn: string[] = [];
  const mildVitalTriggersBn: string[] = [];

  if (spo2 !== undefined && !Number.isNaN(spo2)) {
    if (spo2 < 92) {
      criticalVitalTriggersEn.push(`Critical low oxygen saturation (SpO2 ${spo2})`);
      criticalVitalTriggersBn.push(`অক্সিজেনের মাত্রা মারাত্মক কম (SpO2 ${spo2})`);
    } else if (spo2 <= 94) {
      urgentVitalTriggersEn.push(`Borderline low oxygen saturation (SpO2 ${spo2})`);
      urgentVitalTriggersBn.push(`অক্সিজেনের মাত্রা কমের দিকে (SpO2 ${spo2})`);
    }
  }

  if (systolicBp !== undefined && !Number.isNaN(systolicBp)) {
    if (systolicBp >= 180 || systolicBp < 85) {
      criticalVitalTriggersEn.push(`Critical systolic blood pressure (${systolicBp} mmHg)`);
      criticalVitalTriggersBn.push(`রক্তচাপ বিপজ্জনক স্তরে (${systolicBp} mmHg)`);
    } else if (systolicBp >= 160) {
      urgentVitalTriggersEn.push(`Severely elevated blood pressure (${systolicBp} mmHg)`);
      urgentVitalTriggersBn.push(`অতিরিক্ত উচ্চ রক্তচাপ (${systolicBp} mmHg)`);
    } else if (systolicBp >= 140) {
      mildVitalTriggersEn.push(`Elevated blood pressure (${systolicBp} mmHg)`);
      mildVitalTriggersBn.push(`উচ্চ রক্তচাপ (${systolicBp} mmHg)`);
    }
  }

  if (tempF !== undefined && !Number.isNaN(tempF)) {
    if (tempF >= 104) {
      criticalVitalTriggersEn.push(`Hyperpyrexia / dangerously high fever (${tempF}°F)`);
      criticalVitalTriggersBn.push(`অত্যন্ত বিপজ্জনক উচ্চ জ্বর (${tempF}°ফা)`);
    } else if (tempF >= 102) {
      urgentVitalTriggersEn.push(`High fever (${tempF}°F)`);
      urgentVitalTriggersBn.push(`উচ্চ জ্বর (${tempF}°ফা)`);
    } else if (tempF >= 100.4) {
      mildVitalTriggersEn.push(`Mild-to-moderate fever (${tempF}°F)`);
      mildVitalTriggersBn.push(`হালকা থেকে মাঝারি জ্বর (${tempF}°ফা)`);
    }
  }

  if (pulseBpm !== undefined && !Number.isNaN(pulseBpm)) {
    if (pulseBpm >= 130 || pulseBpm <= 45) {
      criticalVitalTriggersEn.push(`Critical heart rate (${pulseBpm} bpm)`);
      criticalVitalTriggersBn.push(`হৃদস্পন্দন বিপজ্জনক স্তরে (${pulseBpm} bpm)`);
    } else if (pulseBpm >= 110) {
      urgentVitalTriggersEn.push(`Elevated heart rate (${pulseBpm} bpm)`);
      urgentVitalTriggersBn.push(`দ্রুত হৃদস্পন্দন (${pulseBpm} bpm)`);
    }
  }

  // Infer care need category for Doctor Finder / Pathway integration
  let recommendedCareNeed: CareNeedCategory = 'general-medicine';
  if (selectedOptions.length > 0) {
    recommendedCareNeed = selectedOptions[0].categoryHint;
  } else if (conditions.includes('pregnancy')) {
    recommendedCareNeed = 'maternal-prenatal';
  } else if (conditions.includes('heart_disease') || conditions.includes('hypertension')) {
    recommendedCareNeed = 'cardiac-checkup';
  } else if (conditions.includes('diabetes')) {
    recommendedCareNeed = 'diabetes-followup';
  }

  // Infer hospital facility need & ambulance tier
  let recommendedHospitalNeed: TriageHospitalNeed = 'all';
  let recommendedAmbulanceType: AmbulanceType = 'Basic';

  if (input.symptoms.includes('chest_pain') || (systolicBp !== undefined && systolicBp >= 180)) {
    recommendedHospitalNeed = 'ccu';
    recommendedAmbulanceType = 'ICU';
  } else if (
    input.symptoms.includes('severe_breathing') ||
    (spo2 !== undefined && spo2 < 92)
  ) {
    recommendedHospitalNeed = 'icu';
    recommendedAmbulanceType = 'ICU';
  } else if (input.symptoms.includes('pregnancy_danger')) {
    recommendedHospitalNeed = 'nicu';
    recommendedAmbulanceType = 'ALS';
  } else if (redFlags.length > 0) {
    recommendedHospitalNeed = redFlags[0].hospitalNeedHint ?? 'icu';
    recommendedAmbulanceType = redFlags[0].ambulanceHint ?? 'ICU';
  } else if (
    input.symptoms.includes('moderate_breathing') ||
    (spo2 !== undefined && spo2 <= 94)
  ) {
    recommendedHospitalNeed = 'oxygen';
    recommendedAmbulanceType = 'Oxygen';
  } else if (input.symptoms.includes('chest_tightness_palpitations')) {
    recommendedHospitalNeed = 'ccu';
    recommendedAmbulanceType = 'ALS';
  } else if (warnings.length > 0) {
    recommendedHospitalNeed = warnings[0].hospitalNeedHint ?? 'all';
    recommendedAmbulanceType = warnings[0].ambulanceHint ?? 'Oxygen';
  }

  const hasValidAge = input.age !== undefined && !Number.isNaN(input.age) && input.age >= 0;
  const hasAbnormalVitals =
    criticalVitalTriggersEn.length > 0 ||
    urgentVitalTriggersEn.length > 0 ||
    mildVitalTriggersEn.length > 0;

  let urgency: TriageUrgencyLevel;
  const triggersEn: string[] = [];
  const triggersBn: string[] = [];

  // 1. Immediate Emergency check (safety-first: always overrides missing fields)
  if (redFlags.length > 0 || criticalVitalTriggersEn.length > 0) {
    urgency = 'emergency';
    redFlags.forEach((rf) => {
      triggersEn.push(`Red-flag sign: ${rf.labelEn}`);
      triggersBn.push(`বিপদচিহ্ন: ${rf.labelBn}`);
    });
    triggersEn.push(...criticalVitalTriggersEn);
    triggersBn.push(...criticalVitalTriggersBn);
  }
  // 2. Insufficient Information -> Unable to Assess (never falsely reassure!)
  else if (
    (selectedOptions.length === 0 && !hasAbnormalVitals) ||
    (!hasValidAge && input.symptomDuration === 'unknown' && warnings.length === 0 && !hasAbnormalVitals)
  ) {
    urgency = 'unable_to_assess';
    if (selectedOptions.length === 0) {
      triggersEn.push('No symptoms selected');
      triggersBn.push('কোনো লক্ষণ নির্বাচন করা হয়নি');
    }
    if (!hasValidAge) {
      triggersEn.push('Patient age not provided');
      triggersBn.push('রোগীর বয়স প্রদান করা হয়নি');
    }
    if (input.vitals.vitalsUnavailable) {
      triggersEn.push('Basic vitals marked unavailable');
      triggersBn.push('প্রাথমিক ভাইটালস তথ্য অনুপলব্ধ');
    }
  }
  // 3. Urgent (Same-Day Clinical Care)
  else if (
    warnings.length > 0 ||
    urgentVitalTriggersEn.length > 0 ||
    ((conditions.includes('heart_disease') ||
      conditions.includes('pregnancy') ||
      conditions.includes('immunocompromised') ||
      conditions.includes('asthma_copd') ||
      (hasValidAge && (input.age! <= 5 || input.age! >= 65))) &&
      selectedOptions.length > 0 &&
      (input.symptomDuration === '<6h' ||
        input.symptomDuration === '6-24h' ||
        input.symptomDuration === '1-3d'))
  ) {
    urgency = 'urgent';
    warnings.forEach((w) => {
      triggersEn.push(`Acute warning symptom: ${w.labelEn}`);
      triggersBn.push(`সতর্কতামূলক লক্ষণ: ${w.labelBn}`);
    });
    triggersEn.push(...urgentVitalTriggersEn);
    triggersBn.push(...urgentVitalTriggersBn);
    if (conditions.length > 0 && warnings.length === 0 && urgentVitalTriggersEn.length === 0) {
      triggersEn.push('High-risk existing condition with acute symptoms');
      triggersBn.push('উচ্চ-ঝুঁকিপূর্ণ পূর্ববর্তী রোগসহ আকস্মিক লক্ষণ');
    }
    if (hasValidAge && (input.age! <= 5 || input.age! >= 65)) {
      triggersEn.push(`Vulnerable age group (${input.age} yrs) with acute symptoms`);
      triggersBn.push(`সংবেদনশীল বয়স (${input.age} বছর) ও আকস্মিক লক্ষণ`);
    }
  }
  // 4. Soon (Doctor Within 24–48 hrs)
  else if (
    input.symptomDuration === '4-7d' ||
    input.symptomDuration === '>1w' ||
    conditions.length > 0 ||
    mildVitalTriggersEn.length > 0
  ) {
    urgency = 'soon';
    if (input.symptomDuration === '4-7d' || input.symptomDuration === '>1w') {
      triggersEn.push('Persistent symptoms lasting 4+ days');
      triggersBn.push('৪ দিন বা তার বেশি সময় ধরে চলমান লক্ষণ');
    }
    if (conditions.length > 0) {
      triggersEn.push('Existing chronic condition requires clinician review');
      triggersBn.push('পূর্ববর্তী দীর্ঘমেয়াদি রোগের কারণে চিকিৎসকের পরামর্শ প্রয়োজন');
    }
    triggersEn.push(...mildVitalTriggersEn);
    triggersBn.push(...mildVitalTriggersBn);
  }
  // 5. Routine (Scheduled Care / Tele-Guidance)
  else {
    urgency = 'routine';
    triggersEn.push('Mild short-duration symptoms with no red-flag danger signs');
    triggersBn.push('স্বল্পমেয়াদি হালকা লক্ষণ এবং কোনো জরুরি বিপদচিহ্ন নেই');
    if (vitalsActive && !hasAbnormalVitals) {
      triggersEn.push('Provided vital signs are within typical non-urgent range');
      triggersBn.push('প্রদত্ত ভাইটালস সাধারণ অ-জরুরি সীমার মধ্যে রয়েছে');
    }
  }

  const copyByUrgency: Record<
    TriageUrgencyLevel,
    {
      labelEn: string;
      labelBn: string;
      timeframeEn: string;
      timeframeBn: string;
      rationaleEn: string;
      rationaleBn: string;
      actionEn: string;
      actionBn: string;
    }
  > = {
    emergency: {
      labelEn: 'Immediate Emergency',
      labelBn: 'তাৎক্ষণিক জরুরি অবস্থা',
      timeframeEn: 'Act now: call 999 or go to ER',
      timeframeBn: 'এখনই ব্যবস্থা নিন: ৯৯৯ বা জরুরি বিভাগ',
      rationaleEn:
        'Red-flag clinical danger signs or critical vitals detected. Under clinician-approved triage protocols, do not wait for routine outpatient booking.',
      rationaleBn:
        'বিপজ্জনক লক্ষণ বা মারাত্মক ভাইটালস শনাক্ত হয়েছে। ক্লিনিক্যাল ট্রায়াজ নীতিমালা অনুযায়ী সাধারণ সিরিয়ালের জন্য অপেক্ষা করবেন না।',
      actionEn:
        'Call 999 immediately, locate the nearest hospital with matching ICU/CCU/Oxygen capacity, and dispatch an appropriate ambulance right away.',
      actionBn:
        'অবিলম্বে ৯৯৯-এ কল করুন, নিকটস্থ হাসপাতালে আইসিইউ/সিসিইউ/অক্সিজেন বেড নিশ্চিত করুন এবং উপযুক্ত অ্যাম্বুলেন্স ডাকুন।',
    },
    urgent: {
      labelEn: 'Urgent (Same-Day Care)',
      labelBn: 'আর্জেন্ট (আজই চিকিৎসা প্রয়োজন)',
      timeframeEn: 'See a Doctor Today (Within Hours)',
      timeframeBn: 'আজই চিকিৎসক দেখান (কয়েক ঘণ্টার মধ্যে)',
      rationaleEn:
        'Acute warning symptoms, high fever/borderline oxygen, or vulnerable health factors require prompt same-day clinical evaluation to prevent deterioration.',
      rationaleBn:
        'সতর্কতামূলক লক্ষণ, উচ্চ জ্বর বা ঝুঁকিপূর্ণ শারীরিক অবস্থার কারণে আজই নিবন্ধিত চিকিৎসকের মূল্যায়ন প্রয়োজন।',
      actionEn:
        'Use the Care Pathway / Doctor Finder for a same-day slot and diagnostic screening, or check Emergency Hub if symptoms worsen at any moment.',
      actionBn:
        'আজই চিকিৎসকের স্লট ও প্রয়োজনীয় টেস্টের জন্য সেবা পথ ব্যবহার করুন; লক্ষণ বাড়লে অবিলম্বে জরুরি সেবা হাবে যান।',
    },
    soon: {
      labelEn: 'Soon (Within 24–48 Hours)',
      labelBn: 'শীঘ্রই (২৪–৪৮ ঘণ্টার মধ্যে)',
      timeframeEn: 'Book Doctor Within 24–48 hrs',
      timeframeBn: '২৪–৪৮ ঘণ্টার মধ্যে চিকিৎসক দেখান',
      rationaleEn:
        'Symptoms have persisted several days or intersect with an existing chronic condition, warranting timely outpatient evaluation without emergency delay.',
      rationaleBn:
        'লক্ষণ কয়েক দিন ধরে চলমান অথবা দীর্ঘমেয়াদি রোগের সাথে সম্পর্কিত হওয়ায় দ্রুত আউটডোর চিকিৎসকের পরামর্শ নেওয়া উচিত।',
      actionEn:
        'Coordinate an affordable specialist consultation, diagnostic test comparison, and pharmacy pickup via the Care Pathway Coordinator.',
      actionBn:
        'সাশ্রয়ী স্বাস্থ্যসেবা পথ সমন্বয়কের মাধ্যমে চিকিৎসক, ডায়াগনস্টিক টেস্ট ও ওষুধের তালিকা সমন্বয় করুন।',
    },
    routine: {
      labelEn: 'Routine (Scheduled Care)',
      labelBn: 'রুটিন (নিয়মিত পরামর্শ)',
      timeframeEn: 'Scheduled Outpatient / Tele-Consult',
      timeframeBn: 'নির্ধারিত চেম্বার / টেলিমেডিসিন পরামর্শ',
      rationaleEn:
        'No emergency red flags or acute warning signs were reported. Routine outpatient or telemedicine review is appropriate; seek urgent care if new symptoms appear.',
      rationaleBn:
        'কোনো জরুরি বিপদচিহ্ন পাওয়া যায়নি। নিয়মিত চেম্বার বা টেলিমেডিসিন পরামর্শ উপযুক্ত; নতুন লক্ষণ দেখা দিলে দ্রুত চিকিৎসা নিন।',
      actionEn:
        'Compare affordable doctors, nearby diagnostic rates, and verified pharmacy availability via ShasthoSetu Care Pathway.',
      actionBn:
        'স্বাস্থ্যসেতু সেবা পথের মাধ্যমে সাশ্রয়ী চিকিৎসক, টেস্টের মূল্য ও কাছের ফার্মেসিতে ওষুধের প্রাপ্যতা দেখুন।',
    },
    unable_to_assess: {
      labelEn: 'Unable to Assess',
      labelBn: 'মূল্যায়ন অসম্ভব (অপর্যাপ্ত তথ্য)',
      timeframeEn: 'Add Clinical Info or Consult Clinician',
      timeframeBn: 'আরও তথ্য দিন বা চিকিৎসকের পরামর্শ নিন',
      rationaleEn:
        'There is not enough symptom, age, or vital-sign information to classify urgency safely. ShasthoSetu never guesses or issues a reassuring score with incomplete data.',
      rationaleBn:
        'নিরাপদভাবে জরুরিতার স্তর নির্ণয়ের জন্য পর্যাপ্ত লক্ষণ, বয়স বা ভাইটালস তথ্য নেই। অসম্পূর্ণ তথ্যে স্বাস্থ্যসেতু কখনোই অনুমান করে না।',
      actionEn:
        'Please select current symptoms and age above, speak with a licensed doctor (or Shastho Batayon 16263), or call 999 immediately if the patient feels seriously unwell.',
      actionBn:
        'অনুগ্রহ করে লক্ষণ ও বয়স যোগ করুন, নিবন্ধিত চিকিৎসক বা স্বাস্থ্য বাতায়ন ১৬২৬৩-এ যোগাযোগ করুন, অথবা রোগী গুরুতর অসুস্থ হলে ৯৯৯-এ কল করুন।',
    },
  };

  const copy = copyByUrgency[urgency];
  const spec = SPECIALTY_BY_CATEGORY[recommendedCareNeed];

  return {
    urgency,
    labelEn: copy.labelEn,
    labelBn: copy.labelBn,
    timeframeEn: copy.timeframeEn,
    timeframeBn: copy.timeframeBn,
    protocolRationaleEn: copy.rationaleEn,
    protocolRationaleBn: copy.rationaleBn,
    recommendedActionEn: copy.actionEn,
    recommendedActionBn: copy.actionBn,
    triggersEn,
    triggersBn,
    recommendedCareNeed,
    recommendedHospitalNeed,
    recommendedAmbulanceType,
    recommendedSpecialtyEn: spec.en,
    recommendedSpecialtyBn: spec.bn,
    assessedAt: 'Just now (Round 1 Static Protocol Preview)',
    input,
  };
}

/* ============================================================================
   Feature 2 — Regional Voice AI Agent with Animated Visual Responses
   Culturally respectful Bangladesh regional dialect previews (100% static UI)
   ============================================================================ */

export const REGIONAL_DIALECTS: RegionalDialectOption[] = [
  {
    id: 'bn-standard',
    nameEn: 'Standard Bangla',
    nameBn: 'প্রমিত বাংলা',
    nativeLabel: 'প্রমিত বাংলা (ঢাকা)',
    regionEn: 'Dhaka & Central Bangladesh',
    regionBn: 'ঢাকা ও মধ্যাঞ্চল',
    defaultDistrict: 'Dhaka',
    greetingRegional:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কোথায় কষ্ট হচ্ছে তা মুখে বলুন বা ছবির শরীরের অংশে চাপ দিন।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কোথায় কষ্ট হচ্ছে তা বলুন বা শরীরের ছবিতে স্পর্শ করুন।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa. Tell me how you feel in your own words, or tap where it hurts on the body illustration.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'sylheti',
    nameEn: 'Sylheti',
    nameBn: 'সিলেটি',
    nativeLabel: 'সিলটি (সিলেট)',
    regionEn: 'Sylhet Division',
    regionBn: 'সিলেট বিভাগ',
    defaultDistrict: 'Sylhet',
    greetingRegional:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কিতা অসুবিধা অইছে, আরাম করি কইন বা ছবিত হাত দিয়া দেখাইন।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কী অসুবিধা হয়েছে, ধীরে ধীরে বলুন বা ছবিতে হাত দিয়ে দেখান।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa (Sylheti mode). Please tell me slowly what discomfort you feel, or point on the body map.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'chittagonian',
    nameEn: 'Chittagonian (Chatgaiya)',
    nameBn: 'চাটগাঁইয়া (চট্টগ্রাম)',
    nativeLabel: 'চাটগাঁইয়া (চট্টগ্রাম)',
    regionEn: 'Chattogram Division',
    regionBn: 'চট্টগ্রাম বিভাগ',
    defaultDistrict: 'Chattogram',
    greetingRegional:
      'আসসালামু আলাইকুম, আঁই সেতু আপা। আঁরারে কন অনর কডে ব্যথা বা কষ্ট অইর, অথবা ছবিত টিপি দেখান।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আমাকে বলুন আপনার কোথায় ব্যথা বা কষ্ট হচ্ছে, অথবা ছবিতে চাপ দিয়ে দেখান।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa (Chittagonian mode). Tell me where you have pain or discomfort, or tap the body map.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'rangpuri',
    nameEn: 'Rangpuri',
    nameBn: 'রংপুরী',
    nativeLabel: 'রংপুরী (রংপুর)',
    regionEn: 'Rangpur & North Bengal',
    regionBn: 'রংপুর ও উত্তরবঙ্গ',
    defaultDistrict: 'Rangpur',
    greetingRegional:
      'আসসালামু আলাইকুম, মুই সেতু আপা। তোমার কোনটে ব্যথা বা অসুখ হইছে, আস্তে করি কও বা ছবিত চাপ দাও।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কোথায় ব্যথা বা অসুস্থতা হয়েছে, ধীরে ধীরে বলুন বা ছবিতে চাপ দিন।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa (Rangpuri mode). Please share where it hurts or how you feel, or tap on the body map.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'noakhailla',
    nameEn: 'Noakhailla / Cumilla',
    nameBn: 'নোয়াখালী ও কুমিল্লা আঞ্চলিক',
    nativeLabel: 'নোয়াখাইল্লা / কুমিল্লা',
    regionEn: 'Cumilla & Greater Noakhali',
    regionBn: 'কুমিল্লা ও বৃহত্তর নোয়াখালী',
    defaultDistrict: 'Cumilla',
    greetingRegional:
      'আসসালামু আলাইকুম, আঁই সেতু আপা। আঁপনের কডে কষ্ট হইতাসে খোলাখুলি কন, অথবা ছবির গায়ে টিপ দেন।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার কোথায় কষ্ট হচ্ছে খোলাখুলি বলুন, অথবা শরীরের ছবিতে চাপ দিন।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa (Cumilla/Noakhali mode). Tell me openly where it hurts, or tap the body illustration.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'barishali',
    nameEn: 'Barishali',
    nameBn: 'বরিশালী',
    nativeLabel: 'বরিশালী (বরিশাল)',
    regionEn: 'Barishal & Southern Delta',
    regionBn: 'বরিশাল ও দক্ষিণাঞ্চল',
    defaultDistrict: 'Dhaka',
    greetingRegional:
      'আসসালামু আলাইকুম, মুই সেতু আপা। আপনের শইলের কোনহানে ব্যথা বা জ্বর লাগতেছে, ধীরে ধীরে কন।',
    greetingStandardBn:
      'আসসালামু আলাইকুম, আমি সেতু আপা। আপনার শরীরের কোথায় ব্যথা বা জ্বর লাগছে, ধীরে ধীরে বলুন।',
    greetingEn:
      'Assalamu Alaikum, I am Setu Apa (Barishali mode). Please tell me slowly where your body hurts or if you have fever.',
    speechLocale: 'bn-BD',
  },
  {
    id: 'english',
    nameEn: 'English',
    nameBn: 'ইংরেজি',
    nativeLabel: 'English (Bangladesh)',
    regionEn: 'Nationwide / Urban & Caregivers',
    regionBn: 'সারাদেশ / শহর ও সেবাদানকারী',
    defaultDistrict: 'Dhaka',
    greetingRegional:
      'Hello, I am Setu Apa, your ShasthoSetu voice healthcare companion. Tap the microphone or touch any body area to show where you feel discomfort.',
    greetingStandardBn:
      'হ্যালো, আমি সেতু আপা, আপনার স্বাস্থ্যসেতু ভয়েস স্বাস্থ্য সহায়ক। মাইক্রোফোনে চাপ দিন অথবা শরীরের ছবিতে কষ্টের জায়গা দেখান।',
    greetingEn:
      'Hello, I am Setu Apa, your ShasthoSetu voice healthcare companion. Tap the microphone or touch any body area to show where you feel discomfort.',
    speechLocale: 'en-US',
  },
];

export const VOICE_SAMPLE_SCENARIOS: VoiceSampleScenario[] = [
  {
    id: 'voice-bn-dengue',
    dialectId: 'bn-standard',
    titleEn: 'High Fever & Body Ache (Dengue Warning)',
    titleBn: 'তীব্র জ্বর ও শরীরব্যথা (ডেঙ্গু সতর্কতা)',
    regionalUtterance:
      'আপা, তিন দিন ধরে খুব জ্বর, গা-হাত-পা ব্যথা করছে আর দুবার বমি হয়েছে। কিছু খেতে পারছি না।',
    standardBangla:
      'তিন দিন ধরে তীব্র জ্বর, সারা শরীরে ব্যথা এবং দুবার বমি হয়েছে; খাওয়ায় অরুচি।',
    clinicalEnglish:
      '3-day high fever with generalized myalgia, headache, and 2 episodes of vomiting (oral intake reduced). Clinician screening for Dengue NS1 + CBC advised.',
    assistantReplyRegional:
      'আমি আপনার কথা বুঝতে পেরেছি। তিন দিনের বেশি জ্বর ও বমি হলে আজই ডাক্তার দেখানো ও ডেঙ্গু পরীক্ষা করা জরুরি। নিচের ছবি দেখে খাবার স্যালাইন খান এবং এখনই ট্রায়াজ ধাপে যান।',
    assistantReplyBn:
      'তিন দিনের জ্বর ও বমির জন্য আজই চিকিৎসকের পরামর্শ ও ডেঙ্গু পরীক্ষা জরুরি। পর্যাপ্ত খাবার স্যালাইন পান করুন এবং ট্রায়াজ যাচাই করুন।',
    assistantReplyEn:
      'I heard you clearly. Because you have 3 days of high fever with vomiting, same-day doctor evaluation and Dengue screening are recommended. Drink ORS carefully and continue to Health Risk Triage.',
    bodyParts: [
      { partId: 'head', severity: 'moderate' },
      { partId: 'abdomen', severity: 'moderate' },
    ],
    triageSymptoms: ['high_fever_dengue', 'persistent_vomiting'],
    suggestedDuration: '1-3d',
    requiresEscalation: false,
    recommendedPictorialIds: ['pic-ors', 'pic-doctor', 'pic-rest', 'pic-qr'],
  },
  {
    id: 'voice-sylheti-chest',
    dialectId: 'sylheti',
    titleEn: 'Severe Chest Pain & Breathlessness (Red Flag)',
    titleBn: 'তীব্র বুকে ব্যথা ও শ্বাসকষ্ট (বিপদচিহ্ন)',
    regionalUtterance:
      'আপা, সকাল থাকি আমার বুকোত খুব ব্যথা করের, দম নিতাম পাররাম না আর বাম হাত অবশ লাগতাছে।',
    standardBangla:
      'সকাল থেকে বুকে তীব্র ব্যথা হচ্ছে, শ্বাস নিতে খুব কষ্ট হচ্ছে এবং বাম হাত অবশ লাগছে।',
    clinicalEnglish:
      'RED FLAG: Acute onset severe chest pain since morning with marked dyspnea and left arm numbness/radiation. Immediate emergency evaluation (999 / CCU) required.',
    assistantReplyRegional:
      'এইটা খুবই জরুরি বিপদচিহ্ন! দয়া করি একদম দেরি করবা না। এখনই ৯৯৯-এ ফোন দিয়া বা জরুরি হাসপাতাল ও আইসিইউ অ্যাম্বুলেন্সে যোগাযোগ করইন।',
    assistantReplyBn:
      'এটি অত্যন্ত জরুরি বিপদচিহ্ন! দয়া করে কোনো বিলম্ব করবেন না। অবিলম্বে ৯৯৯-এ কল করুন অথবা জরুরি হাসপাতাল ও অ্যাম্বুলেন্স সহায়তা নিন।',
    assistantReplyEn:
      'URGENT SAFETY ALERT: Severe chest pain with breathing difficulty requires immediate emergency care. Do not wait. Call 999 or open Emergency Hub for CCU/ICU beds and ambulance dispatch right now.',
    bodyParts: [
      { partId: 'chest', severity: 'severe' },
      { partId: 'lungs', severity: 'severe' },
      { partId: 'arms', severity: 'moderate' },
    ],
    triageSymptoms: ['chest_pain', 'severe_breathing'],
    suggestedDuration: '<6h',
    requiresEscalation: true,
    recommendedPictorialIds: ['pic-999', 'pic-doctor', 'pic-qr'],
  },
  {
    id: 'voice-ctg-breathing',
    dialectId: 'chittagonian',
    titleEn: 'Chest Tightness & Severe Breathing (Red Flag)',
    titleBn: 'বুকে চাপ ও শ্বাসকষ্ট (জরুরি সতর্কতা)',
    regionalUtterance:
      'আপা, আঁর বুকত খুব চাপ লাগের, শ্বাস লইতে পারির না, মাথা ঘুরাইর দুই ঘণ্টা ধরি।',
    standardBangla:
      'আমার বুকে খুব চাপ লাগছে, শ্বাস নিতে পারছি না এবং দুই ঘণ্টা ধরে মাথা ঘুরছে।',
    clinicalEnglish:
      'RED FLAG: 2-hour acute chest tightness/pressure with severe shortness of breath and dizziness. Immediate emergency triage and oxygen/cardiac evaluation advised.',
    assistantReplyRegional:
      'অনর বুকে চাপ আর শ্বাসকষ্ট খুব জরুরি লক্ষণ। একদম দেরি ন করি এহনই ৯৯৯-এ কল দেন বা কাছের অক্সিজেন অ্যাম্বুলেন্স ও জরুরি বিভাগে যান।',
    assistantReplyBn:
      'বুকে চাপ এবং শ্বাসকষ্ট অত্যন্ত জরুরি লক্ষণ। দেরি না করে এখনই ৯৯৯-এ কল করুন অথবা জরুরি অক্সিজেন/কার্ডিয়াক সেবা নিন।',
    assistantReplyEn:
      'Chest pressure with breathing difficulty is a red-flag danger sign. Please escalate immediately via 999 or Emergency Hub for an Oxygen/ICU ambulance and nearest hospital.',
    bodyParts: [
      { partId: 'chest', severity: 'severe' },
      { partId: 'lungs', severity: 'severe' },
    ],
    triageSymptoms: ['chest_pain', 'severe_breathing'],
    suggestedDuration: '<6h',
    requiresEscalation: true,
    recommendedPictorialIds: ['pic-999', 'pic-doctor', 'pic-qr'],
  },
  {
    id: 'voice-rangpuri-diarrhea',
    dialectId: 'rangpuri',
    titleEn: 'Acute Diarrhea & Weakness (ORS Guidance)',
    titleBn: 'পাতলা পায়খানা ও দুর্বলতা (স্যালাইন নির্দেশনা)',
    regionalUtterance:
      'আপা, কাল রাইত থাকি প্যাটোত মোচড় দিয়া বারবার পাতলা পায়খানা আর বমি হইতেছে, খুব দুর্বল লাগতেছে।',
    standardBangla:
      'গতকাল রাত থেকে পেট মোচড় দিয়ে বারবার পাতলা পায়খানা ও বমি হচ্ছে, শরীরে খুব দুর্বলতা লাগছে।',
    clinicalEnglish:
      'Acute onset watery diarrhea with abdominal cramping, vomiting, and marked weakness since last night. Dehydration risk; prompt ORS hydration and same-day clinical assessment advised.',
    assistantReplyRegional:
      'একদম চিন্তা করিও না, বারবার পায়খানা হইলে শরীর শুকায়া যায়। নিচের ছবি দেইখা আধা লিটার ফুটানো পানিত এক প্যাকেট খাবার স্যালাইন গোলাইয়া আস্তে আস্তে খাও, আর আজকেই এজেন্টের মাধ্যমে ডাক্তার দেখাও।',
    assistantReplyBn:
      'বারবার পাতলা পায়খানায় পানিশূন্যতা হতে পারে। নিরাপদ পানিতে খাবার স্যালাইন গুলিয়ে অল্প অল্প করে পান করুন এবং আজই চিকিৎসকের পরামর্শ নিন।',
    assistantReplyEn:
      'Frequent diarrhea can cause dehydration quickly. Follow the ORS pictorial card: mix 1 ORS packet in 500 ml safe boiled water, sip steadily, and arrange a same-day doctor checkup.',
    bodyParts: [{ partId: 'abdomen', severity: 'moderate' }],
    triageSymptoms: ['persistent_vomiting'],
    suggestedDuration: '6-24h',
    requiresEscalation: false,
    recommendedPictorialIds: ['pic-ors', 'pic-doctor', 'pic-rest', 'pic-qr'],
  },
  {
    id: 'voice-noakhailla-dengue',
    dialectId: 'noakhailla',
    titleEn: 'High Fever & Eye/Body Pain (Cumilla/Noakhali)',
    titleBn: 'উচ্চ জ্বর ও চোখ-শরীর ব্যথা (কুমিল্লা/নোয়াখালী)',
    regionalUtterance:
      'আপা, দুই দিন ধরি গায় খুব জ্বর, মাথায় আর চোখের পিছনে ব্যথা করতাসে, খাইতে পারতাসি না।',
    standardBangla:
      'দুই দিন ধরে শরীরে তীব্র জ্বর, মাথা ও চোখের পেছনে ব্যথা হচ্ছে এবং খেতে পারছি না।',
    clinicalEnglish:
      '2-day high fever with retro-orbital headache, malaise, and poor appetite in Cumilla/Noakhali region. Same-day Dengue NS1 + CBC testing and doctor evaluation recommended.',
    assistantReplyRegional:
      'দুই দিনের জ্বর আর চোখের পিছনে ব্যথা থাকলি আজই ডাক্তার দেখাইয়া ডেঙ্গু পরীক্ষা করা ভালো। প্রচুর তরল ও খাবার স্যালাইন খান, আর বিশ্রাম নেন।',
    assistantReplyBn:
      'দুই দিনের উচ্চ জ্বর ও চোখের পেছনে ব্যথার জন্য আজই চিকিৎসকের পরামর্শ ও ডেঙ্গু পরীক্ষা করা উচিত। পর্যাপ্ত স্যালাইন পান করুন ও বিশ্রাম নিন।',
    assistantReplyEn:
      'Two days of high fever with pain behind the eyes warrants same-day doctor review and Dengue screening. Stay hydrated with ORS, rest well, and proceed to Triage.',
    bodyParts: [
      { partId: 'head', severity: 'moderate' },
      { partId: 'legs', severity: 'mild' },
    ],
    triageSymptoms: ['high_fever_dengue'],
    suggestedDuration: '1-3d',
    requiresEscalation: false,
    recommendedPictorialIds: ['pic-ors', 'pic-doctor', 'pic-med-schedule', 'pic-rest'],
  },
  {
    id: 'voice-barishali-maternal',
    dialectId: 'barishali',
    titleEn: 'Pregnancy Checkup & Mild Swelling',
    titleBn: 'গর্ভকালীন চেকআপ ও হালকা দুর্বলতা',
    regionalUtterance:
      'আপা, মোর ছয় মাস চলতেছে, কয়দিন ধইরা পা ভারী লাগে আর হালকা মাথা ঘোরে। ডাক্তার দেখামু কেমনে?',
    standardBangla:
      'আমার গর্ভাবস্থার ছয় মাস চলছে, কয়েক দিন ধরে পা ভারী লাগছে এবং হালকা মাথা ঘুরছে। কীভাবে ডাক্তার দেখাব?',
    clinicalEnglish:
      '6 months pregnant (2nd trimester) reporting several days of mild leg heaviness/edema and occasional dizziness. Prompt antenatal blood pressure check and obstetric review advised.',
    assistantReplyRegional:
      'মা, গর্ভাবস্থায় পা ভারী লাগলে বা মাথা ঘুরলে রক্তচাপ মাপা খুব দরকার। আমি আপনাকে কমিউনিটি এজেন্টের মাধ্যমে ভর্তুকিযুক্ত প্রসূতি ডাক্তারের সিরিয়াল করে দিচ্ছি।',
    assistantReplyBn:
      'গর্ভাবস্থায় পা ভারী লাগা ও মাথা ঘোরার জন্য রক্তচাপ পরীক্ষা এবং প্রসূতি বিশেষজ্ঞের পরামর্শ প্রয়োজন। আমাদের এজেন্ট আপনাকে সাশ্রয়ী চেকআপে সাহায্য করবে।',
    assistantReplyEn:
      'During pregnancy, leg heaviness and dizziness should be checked promptly with a blood pressure check and antenatal doctor visit. We can connect you to subsidized maternal care.',
    bodyParts: [
      { partId: 'legs', severity: 'moderate' },
      { partId: 'head', severity: 'mild' },
    ],
    triageSymptoms: ['antenatal_routine', 'headache_bodyache'],
    suggestedDuration: '4-7d',
    requiresEscalation: false,
    recommendedPictorialIds: ['pic-doctor', 'pic-med-schedule', 'pic-rest', 'pic-qr'],
  },
  {
    id: 'voice-english-cold',
    dialectId: 'english',
    titleEn: 'Mild Throat Soreness & Seasonal Cough',
    titleBn: 'হালকা গলাব্যথা ও মৌসুমি কাশি',
    regionalUtterance:
      'I have had a mild sore throat, runny nose, and slight fever since yesterday evening, with no breathing trouble.',
    standardBangla:
      'গতকাল সন্ধ্যা থেকে হালকা গলাব্যথা, সর্দি এবং সামান্য জ্বর আছে, তবে কোনো শ্বাসকষ্ট নেই।',
    clinicalEnglish:
      '1-day mild sore throat, rhinorrhea, and low-grade fever without dyspnea or red-flag signs. Suitable for routine outpatient/telemedicine guidance and rest.',
    assistantReplyRegional:
      'Thank you for sharing clearly. Since there are no danger signs, rest, warm fluids, and a routine doctor or telemedicine consultation are recommended. Let us check your urgency tier next.',
    assistantReplyBn:
      'কোনো বিপদচিহ্ন না থাকায় পর্যাপ্ত বিশ্রাম, হালকা গরম তরল পান এবং নিয়মিত ডাক্তার বা টেলিমেডিসিন পরামর্শ উপযুক্ত।',
    assistantReplyEn:
      'Thank you for sharing clearly. Since there are no danger signs, rest, warm fluids, and a routine doctor or telemedicine consultation are recommended. Let us check your urgency tier next.',
    bodyParts: [{ partId: 'throat', severity: 'mild' }],
    triageSymptoms: ['mild_fever_cold'],
    suggestedDuration: '6-24h',
    requiresEscalation: false,
    recommendedPictorialIds: ['pic-rest', 'pic-med-schedule', 'pic-doctor', 'pic-qr'],
  },
];

export const BODY_PART_OPTIONS: BodyPartOption[] = [
  {
    id: 'head',
    labelEn: 'Head & Eyes',
    labelBn: 'মাথা ও চোখ',
    regionalHint: 'মাথা ব্যথা / মাথা ঘোরা',
    clinicalAreaEn: 'Neurological / Febrile Headache',
    clinicalAreaBn: 'স্নায়বিক / জ্বরজনিত মাথাব্যথা',
    triageSymptomId: 'headache_bodyache',
    severeTriageSymptomId: 'stroke_signs',
    isRedFlagZone: false,
  },
  {
    id: 'throat',
    labelEn: 'Throat & Neck',
    labelBn: 'গলা ও ঘাড়',
    regionalHint: 'গলা ব্যথা / কাশি',
    clinicalAreaEn: 'Upper Respiratory / ENT',
    clinicalAreaBn: 'গলা ও শ্বাসনালি',
    triageSymptomId: 'mild_fever_cold',
    isRedFlagZone: false,
  },
  {
    id: 'chest',
    labelEn: 'Chest & Heart',
    labelBn: 'বুক ও হৃদযন্ত্র',
    regionalHint: 'বুকে ব্যথা / চাপ',
    clinicalAreaEn: 'Cardiovascular / Acute Chest',
    clinicalAreaBn: 'হৃদরোগ / বুকে তীব্র চাপ',
    triageSymptomId: 'chest_tightness_palpitations',
    severeTriageSymptomId: 'chest_pain',
    isRedFlagZone: true,
  },
  {
    id: 'lungs',
    labelEn: 'Lungs & Breathing',
    labelBn: 'ফুসফুস ও শ্বাসপ্রশ্বাস',
    regionalHint: 'দম নিতে কষ্ট / শ্বাসকষ্ট',
    clinicalAreaEn: 'Respiratory / Oxygenation',
    clinicalAreaBn: 'শ্বাসতন্ত্র ও অক্সিজেন',
    triageSymptomId: 'moderate_breathing',
    severeTriageSymptomId: 'severe_breathing',
    isRedFlagZone: true,
  },
  {
    id: 'abdomen',
    labelEn: 'Stomach & Abdomen',
    labelBn: 'পেট ও তলপেট',
    regionalHint: 'পেট ব্যথা / বমি / পাতলা পায়খানা',
    clinicalAreaEn: 'Gastrointestinal / Abdominal',
    clinicalAreaBn: 'পরিপাকতন্ত্র ও পেটের সমস্যা',
    triageSymptomId: 'persistent_vomiting',
    severeTriageSymptomId: 'severe_bleeding',
    isRedFlagZone: false,
  },
  {
    id: 'arms',
    labelEn: 'Arms & Shoulders',
    labelBn: 'হাত ও কাঁধ',
    regionalHint: 'হাত ব্যথা / অবশ ভাব',
    clinicalAreaEn: 'Musculoskeletal / Radiating Pain',
    clinicalAreaBn: 'হাত-কাঁধের ব্যথা বা অবশ ভাব',
    triageSymptomId: 'headache_bodyache',
    severeTriageSymptomId: 'stroke_signs',
    isRedFlagZone: false,
  },
  {
    id: 'legs',
    labelEn: 'Legs & Joints',
    labelBn: 'পা ও হাঁটু',
    regionalHint: 'পা ফোলা / হাঁটু ব্যথা',
    clinicalAreaEn: 'Lower Limb / Joint & Edema',
    clinicalAreaBn: 'পা ও অস্থিসন্ধি',
    triageSymptomId: 'headache_bodyache',
    isRedFlagZone: false,
  },
];

export const PICTORIAL_INSTRUCTIONS: PictorialInstruction[] = [
  {
    id: 'pic-ors',
    iconKey: 'ors',
    titleEn: 'Drink Safe ORS Hydration',
    titleBn: 'নিরাপদ খাবার স্যালাইন পান করুন',
    spokenScriptEn:
      'Mix one full packet of oral saline in half a liter of clean boiled and cooled water. Take small sips frequently.',
    spokenScriptBn:
      'আধা লিটার ফুটানো ঠান্ডা পানিতে এক প্যাকেট খাবার স্যালাইন ভালো করে গুলে অল্প অল্প করে বারবার পান করুন।',
    visualCueEn: '1 ORS Packet + 500 ml Clean Water → Sip Slowly',
    visualCueBn: '১ প্যাকেট স্যালাইন + আধা লিটার নিরাপদ পানি → অল্প অল্প পান',
  },
  {
    id: 'pic-med-schedule',
    iconKey: 'medicine_schedule',
    titleEn: 'Follow Doctor’s Sun-Moon Dose',
    titleBn: 'ডাক্তারের সকাল-দুপুর-রাত নিয়ম মানুন',
    spokenScriptEn:
      'Take only medicines prescribed by a licensed doctor. Follow morning sun, afternoon, and night moon timing after food.',
    spokenScriptBn:
      'শুধুমাত্র নিবন্ধিত চিকিৎসকের দেওয়া ওষুধ সকাল, দুপুর ও রাতের নিয়ম অনুযায়ী খাবারের পর খান।',
    visualCueEn: 'Morning ☀ • Noon 🌤 • Night 🌙 (Doctor Rx Only)',
    visualCueBn: 'সকাল ☀ • দুপুর 🌤 • রাত 🌙 (শুধু ডাক্তারের প্রেসক্রিপশন)',
  },
  {
    id: 'pic-rest',
    iconKey: 'rest',
    titleEn: 'Rest & Monitor Fever',
    titleBn: 'বিশ্রাম নিন ও জ্বর পর্যবেক্ষণ করুন',
    spokenScriptEn:
      'Take full bed rest in a cool space and check body temperature regularly. Visit a doctor if symptoms worsen.',
    spokenScriptBn:
      'শীতল স্থানে পূর্ণ বিশ্রাম নিন এবং নিয়মিত জ্বর মাপুন। শারীরিক অবস্থা খারাপ হলে দ্রুত ডাক্তার দেখান।',
    visualCueEn: 'Full Rest • Cool Sponge • Track Temperature',
    visualCueBn: 'পূর্ণ বিশ্রাম • জলপট্টি • জ্বর মাপা',
  },
  {
    id: 'pic-qr',
    iconKey: 'qr_card',
    titleEn: 'Carry Your QR Health Card',
    titleBn: 'আপনার কিউআর হেলথ কার্ড সাথে রাখুন',
    spokenScriptEn:
      'Bring your printed ShasthoSetu QR card when visiting a doctor, lab, or pharmacy. No smartphone is needed.',
    spokenScriptBn:
      'ডাক্তার, ল্যাব বা ফার্মেসিতে যাওয়ার সময় আপনার প্রিন্ট করা স্বাস্থ্যসেতু কিউআর কার্ড সাথে রাখুন। স্মার্টফোন লাগবে না।',
    visualCueEn: 'Show Paper QR Card → Instant History with Consent',
    visualCueBn: 'কাগজের কিউআর কার্ড দেখান → সম্মতিতে দ্রুত সেবা',
  },
  {
    id: 'pic-doctor',
    iconKey: 'doctor_visit',
    titleEn: 'Consult a Licensed Doctor',
    titleBn: 'নিবন্ধিত চিকিৎসকের পরামর্শ নিন',
    spokenScriptEn:
      'Setu Apa helps you prepare and reach care, but only a licensed doctor can diagnose and prescribe treatment.',
    spokenScriptBn:
      'সেতু আপা আপনাকে সঠিক সেবায় পৌঁছাতে সাহায্য করে, কিন্তু শুধুমাত্র নিবন্ধিত চিকিৎসকই রোগ নির্ণয় ও ওষুধ দিতে পারেন।',
    visualCueEn: 'Agent-Assisted Booking or Telemedicine Visit',
    visualCueBn: 'এজেন্টের সাহায্যে সিরিয়াল বা টেলিমেডিসিন',
  },
  {
    id: 'pic-999',
    iconKey: 'emergency_999',
    titleEn: 'Danger Sign? Call 999 Now!',
    titleBn: 'বিপদচিহ্ন দেখলে এখনই ৯৯৯ কল করুন!',
    spokenScriptEn:
      'If there is severe chest pain, trouble breathing, heavy bleeding, or fainting, call 999 or go to the nearest emergency hospital immediately.',
    spokenScriptBn:
      'তীব্র বুকে ব্যথা, শ্বাসকষ্ট, অতিরিক্ত রক্তপাত বা অজ্ঞান হলে এক মুহূর্ত দেরি না করে ৯৯৯-এ কল করুন অথবা জরুরি হাসপাতালে যান।',
    visualCueEn: 'Chest Pain / Breathlessness → Dial 999 Immediately',
    visualCueBn: 'বুকে ব্যথা / শ্বাসকষ্ট → অবিলম্বে ৯৯৯ ডায়াল করুন',
    urgent: true,
  },
];

/* ============================================================================
   Feature 3 — Preliminary Healthcare Guidance Engine (Round 1 Static UI)
   12 illustrative routing categories & 6-factor explainable institution engine.
   Illustrative healthcare routing categories — not a complete symptom-to-
   diagnosis protocol. ZERO backend, ZERO AI/ML, ZERO arbitrary % score.
   ============================================================================ */

export const GUIDANCE_ROUTING_CATEGORIES: GuidanceRoutingCategory[] = [
  {
    id: 'severe_chest_pain',
    concernEn: 'Severe chest pain',
    concernBn: 'তীব্র বুকে ব্যথা',
    destinationEn: 'Emergency department with cardiac care',
    destinationBn: 'হৃদরোগ সেবাসহ জরুরি বিভাগ (কার্ডিয়াক ইমার্জেন্সি)',
    specialtyEn: 'Emergency Cardiology & CCU',
    specialtyBn: 'জরুরি হৃদরোগ ও সিসিইউ',
    requiredFacilitiesEn: ['24/7 Emergency Dept', '12-Lead ECG', 'Cardiac CCU', 'Oxygen & Defibrillator'],
    requiredFacilitiesBn: ['২৪/৭ জরুরি বিভাগ', '১২-লিড ইসিজি', 'কার্ডিয়াক সিসিইউ', 'অক্সিজেন ও ডিফিব্রিলেটর'],
    urgencyTier: 'emergency',
    mappedCareNeed: 'cardiac-checkup',
    mappedHospitalNeed: 'ccu',
    avoidRandomVisitNoteEn:
      'Avoids delays at general clinics without ECG or CCU by routing straight to 24/7 cardiac emergency units.',
    avoidRandomVisitNoteBn:
      'ইসিজি বা সিসিইউ নেই এমন সাধারণ চেম্বারে সময় নষ্ট না করে সরাসরি ২৪/৭ কার্ডিয়াক ইমার্জেন্সিতে পৌঁছাতে সাহায্য করে।',
  },
  {
    id: 'stroke_warning',
    concernEn: 'Stroke warning signs',
    concernBn: 'স্ট্রোকের সতর্কতা লক্ষণ',
    destinationEn: 'Emergency department with stroke treatment capabilities',
    destinationBn: 'স্ট্রোক চিকিৎসা সুবিধাসহ জরুরি বিভাগ',
    specialtyEn: 'Neurology & Acute Stroke Unit',
    specialtyBn: 'নিউরোলজি ও অ্যাকিউট স্ট্রোক ইউনিট',
    requiredFacilitiesEn: ['24/7 CT Scan', 'Neuro-ICU / Stroke Unit', 'Emergency Neurology Team'],
    requiredFacilitiesBn: ['২৪/৭ সিটি স্ক্যান', 'নিউরো-আইসিইউ / স্ট্রোক ইউনিট', 'জরুরি নিউরোলজি টিম'],
    urgencyTier: 'emergency',
    mappedCareNeed: 'cardiac-checkup',
    mappedHospitalNeed: 'icu',
    avoidRandomVisitNoteEn:
      'Minutes matter in acute stroke. Skips small clinics without CT imaging and routes directly to stroke-capable emergency centers.',
    avoidRandomVisitNoteBn:
      'স্ট্রোকে প্রতিটি মিনিট গুরুত্বপূর্ণ। সিটি স্ক্যানহীন ছোট ক্লিনিকে সময় না হারিয়ে সরাসরি স্ট্রোক ইউনিটে নির্দেশনা দেয়।',
  },
  {
    id: 'bone_joint',
    concernEn: 'Bone or joint problems',
    concernBn: 'হাড় বা অস্থিসন্ধির সমস্যা',
    destinationEn: 'Orthopedic department',
    destinationBn: 'অর্থোপেডিক বিভাগ',
    specialtyEn: 'Orthopedics & Musculoskeletal Care',
    specialtyBn: 'অর্থোপেডিক্স ও হাড়-জোড়া বিশেষজ্ঞ',
    requiredFacilitiesEn: ['Digital X-Ray', 'Plaster / Casting Room', 'Orthopedic OPD & Physiotherapy'],
    requiredFacilitiesBn: ['ডিজিটাল এক্স-রে', 'প্লাস্টার রুম', 'অর্থোপেডিক আউটডোর ও ফিজিওথেরাপি'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Eliminates multiple general-medicine visits and repeat imaging by matching patients directly to orthopedic clinics with on-site X-ray.',
    avoidRandomVisitNoteBn:
      'একাধিক সাধারণ চেম্বার ও পুনরাবৃত্তি এক্স-রে খরচ কমিয়ে সরাসরি এক্স-রে সুবিধাসহ অর্থোপেডিক বিভাগে যুক্ত করে।',
  },
  {
    id: 'skin_problems',
    concernEn: 'Skin problems',
    concernBn: 'চর্মরোগ বা ত্বকের সমস্যা',
    destinationEn: 'Dermatology department',
    destinationBn: 'চর্মরোগ (ডার্মাটোলজি) বিভাগ',
    specialtyEn: 'Dermatology & Skin Care',
    specialtyBn: 'ডার্মাটোলজি ও চর্মরোগ বিশেষজ্ঞ',
    requiredFacilitiesEn: ['Dermatology OPD', 'Skin Allergy / Fungal Lab', 'Subsidized Essential Topical Pharmacy'],
    requiredFacilitiesBn: ['চর্মরোগ আউটডোর', 'স্কিন ও অ্যালার্জি পরীক্ষা', 'ভর্তুকিযুক্ত ওষুধ সরবরাহ'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Prevents trial-and-error steroid creams from unverified shops by connecting patients to affordable hospital dermatology OPDs.',
    avoidRandomVisitNoteBn:
      'অননুমোদিত মলম ব্যবহারের ঝুঁকি এড়িয়ে সাশ্রয়ী সরকারি ও কমিউনিটি হাসপাতালের চর্মরোগ বিভাগে নিয়ে যায়।',
  },
  {
    id: 'pregnancy_routine',
    concernEn: 'Pregnancy-related routine care',
    concernBn: 'গর্ভাবস্থার নিয়মিত যত্ন ও চেকআপ',
    destinationEn: 'Maternal and gynecology services',
    destinationBn: 'মাতৃস্বাস্থ্য ও গাইনোকোলজি সেবা',
    specialtyEn: 'Obstetrics & Gynecology (Antenatal Care)',
    specialtyBn: 'প্রসূতি ও স্ত্রীরোগ (প্রসবপূর্ব সেবা)',
    requiredFacilitiesEn: ['Antenatal Clinic', 'Obstetric Ultrasound', 'Iron/Folic & Safe Delivery Referral'],
    requiredFacilitiesBn: ['প্রসবপূর্ব ক্লিনিক', 'প্রসূতি আল্ট্রাসাউন্ড', 'আয়রন-ফলিক ও নিরাপদ প্রসব রেফারেল'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'maternal-prenatal',
    mappedHospitalNeed: 'nicu',
    avoidRandomVisitNoteEn:
      'Connects expectant mothers to verified antenatal clinics and NGO/Govt vouchers instead of fragmented private visits.',
    avoidRandomVisitNoteBn:
      'বিচ্ছিন্ন ব্যয়বহুল ভিজিট এড়িয়ে যাচাইকৃত মাতৃস্বাস্থ্য কেন্দ্র ও সরকারি/এনজিও ভর্তুকিযুক্ত সেবায় যুক্ত করে।',
  },
  {
    id: 'diabetes_management',
    concernEn: 'Diabetes management',
    concernBn: 'ডায়াবেটিস ব্যবস্থাপনা ও ফলো-আপ',
    destinationEn: 'Endocrinology or diabetes care center',
    destinationBn: 'এন্ডোক্রাইনোলজি বা ডায়াবেটিস কেয়ার সেন্টার',
    specialtyEn: 'Endocrinology & Diabetology',
    specialtyBn: 'এন্ডোক্রাইনোলজি ও ডায়াবেটিস বিশেষজ্ঞ',
    requiredFacilitiesEn: ['HbA1c & Fasting Glucose Lab', 'Diabetic Foot & Nutrition Counseling', 'Insulin/Metformin Access'],
    requiredFacilitiesBn: ['এইচবিএ১সি ও ব্লাড সুগার ল্যাব', 'পুষ্টি ও পায়ের যত্ন পরামর্শ', 'ইনসুলিন ও ওষুধ প্রাপ্যতা'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'diabetes-followup',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Combines endocrinology consultation, HbA1c lab pricing, and long-term counseling in one coordinated center rather than ad-hoc visits.',
    avoidRandomVisitNoteBn:
      'একই কেন্দ্রে ডায়াবেটিস বিশেষজ্ঞ, সাশ্রয়ী এইচবিএ১সি টেস্ট ও পুষ্টি পরামর্শ সমন্বয় করে অপ্রয়োজনীয় যাতায়াত কমায়।',
  },
  {
    id: 'eye_problems',
    concernEn: 'Eye problems',
    concernBn: 'চোখের সমস্যা ও দৃষ্টিশক্তি',
    destinationEn: 'Ophthalmology department',
    destinationBn: 'চক্ষু (অফথালমোলজি) বিভাগ',
    specialtyEn: 'Ophthalmology & Vision Care',
    specialtyBn: 'চক্ষু বিশেষজ্ঞ ও দৃষ্টিসেবা',
    requiredFacilitiesEn: ['Slit-Lamp Eye Exam', 'Cataract & Vision Screening', 'Subsidized Eye Surgery Unit'],
    requiredFacilitiesBn: ['স্লিট-ল্যাম্প চক্ষু পরীক্ষা', 'ছানি ও দৃষ্টি পরীক্ষা', 'ভর্তুকিযুক্ত চক্ষু অপারেশন ইউনিট'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Routes eye symptoms directly to specialized ophthalmology centers instead of general clinics lacking slit-lamp equipment.',
    avoidRandomVisitNoteBn:
      'চোখের পরীক্ষার যন্ত্রপাতিহীন সাধারণ ক্লিনিক এড়িয়ে সরাসরি বিশেষায়িত চক্ষু হাসপাতালে নির্দেশনা দেয়।',
  },
  {
    id: 'dental_problems',
    concernEn: 'Dental problems',
    concernBn: 'দাঁত ও মাড়ির সমস্যা',
    destinationEn: 'Dental hospital or clinic',
    destinationBn: 'ডেন্টাল হাসপাতাল বা ডেন্টাল ক্লিনিক',
    specialtyEn: 'Dentistry & Oral Surgery',
    specialtyBn: 'ডেন্টিস্ট্রি ও ওরাল সার্জারি',
    requiredFacilitiesEn: ['Dental Chair & Sterilization', 'Dental X-Ray', 'Affordable Extraction / Filling OPD'],
    requiredFacilitiesBn: ['জীবাণুমুক্ত ডেন্টাল চেয়ার', 'ডেন্টাল এক্স-রে', 'সাশ্রয়ী ফিলিং ও দাঁতের চিকিৎসা'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Prevents infection risks at informal street practitioners by surfacing verified government dental colleges and trust clinics.',
    avoidRandomVisitNoteBn:
      'অননুমোদিত দন্তচিকিৎসকের ঝুঁকি এড়িয়ে যাচাইকৃত সরকারি ডেন্টাল কলেজ ও ট্রাস্ট ক্লিনিকের সন্ধান দেয়।',
  },
  {
    id: 'mental_health',
    concernEn: 'Mental health concerns',
    concernBn: 'মানসিক স্বাস্থ্য ও উদ্বেগ',
    destinationEn: 'Qualified mental health services',
    destinationBn: 'নিবন্ধিত মানসিক স্বাস্থ্য ও সাইকিয়াট্রি সেবা',
    specialtyEn: 'Psychiatry & Clinical Psychology',
    specialtyBn: 'মানসিক স্বাস্থ্য ও সাইকিয়াট্রি বিশেষজ্ঞ',
    requiredFacilitiesEn: ['Confidential Consultation Room', 'Licensed Psychiatrist / Counselor', 'Low-Cost Govt OPD'],
    requiredFacilitiesBn: ['গোপনীয় পরামর্শ কক্ষ', 'নিবন্ধিত সাইকিয়াট্রিস্ট ও কাউন্সেলর', 'স্বল্পমূল্যের সরকারি আউটডোর'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Reduces stigma and wasted physical workups by confidentially guiding patients to qualified mental health institutes and hospital OPDs.',
    avoidRandomVisitNoteBn:
      'গোপনীয়তা বজায় রেখে অপ্রয়োজনীয় শারীরিক পরীক্ষা কমিয়ে নিবন্ধিত মানসিক স্বাস্থ্য সেবায় সংযুক্ত করে।',
  },
  {
    id: 'severe_accident_trauma',
    concernEn: 'Severe accident or injury',
    concernBn: 'গুরুতর দুর্ঘটনা বা আঘাত (ট্রমা)',
    destinationEn: 'Emergency department or trauma center',
    destinationBn: 'জরুরি বিভাগ বা ট্রমা সেন্টার',
    specialtyEn: 'Emergency Trauma & Orthopedic Surgery',
    specialtyBn: 'জরুরি ট্রমা ও সার্জারি বিভাগ',
    requiredFacilitiesEn: ['24/7 Trauma Bay', 'Blood Bank & OT', 'ICU / Ventilator Backup', 'Orthopedic Imaging'],
    requiredFacilitiesBn: ['২৪/৭ ট্রমা ইউনিট', 'ব্লাড ব্যাংক ও ওটি', 'আইসিইউ ও ভেন্টিলেটর ব্যাকআপ', 'এক্স-রে/ইমেজিং'],
    urgencyTier: 'emergency',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'icu',
    avoidRandomVisitNoteEn:
      'Avoids fatal inter-hospital transfers by locating trauma centers equipped with 24/7 operating theaters, blood banks, and ICU backup.',
    avoidRandomVisitNoteBn:
      'হাসপাতাল বদলাতে গিয়ে প্রাণঘাতী বিলম্ব এড়াতে সরাসরি ২৪/৭ ওটি, ব্লাড ব্যাংক ও আইসিইউ সমৃদ্ধ ট্রমা সেন্টার দেখায়।',
  },
  {
    id: 'general_non_urgent',
    concernEn: 'General non-urgent illness',
    concernBn: 'সাধারণ অ-জরুরি অসুস্থতা (জ্বর, সর্দি, গ্যাস্ট্রিক)',
    destinationEn: 'Primary healthcare center or general physician',
    destinationBn: 'প্রাথমিক স্বাস্থ্যকেন্দ্র বা জেনারেল ফিজিশিয়ান',
    specialtyEn: 'Primary Care & General Medicine',
    specialtyBn: 'প্রাথমিক স্বাস্থ্যসেবা ও সাধারণ মেডিসিন',
    requiredFacilitiesEn: ['General Medicine OPD', 'Basic CBC / NS1 Lab', 'Subsidized Essential Medicines'],
    requiredFacilitiesBn: ['সাধারণ মেডিসিন আউটডোর', 'সিবিসি ও ডেঙ্গু ল্যাব', 'ভর্তুকিযুক্ত প্রয়োজনীয় ওষুধ'],
    urgencyTier: 'scheduled',
    mappedCareNeed: 'general-medicine',
    mappedHospitalNeed: 'all',
    avoidRandomVisitNoteEn:
      'Prevents overcrowding tertiary hospitals and high specialist fees when a nearby primary clinic or general physician is ideal.',
    avoidRandomVisitNoteBn:
      'সাধারণ সমস্যায় বড় হাসপাতালের ভিড় ও অতিরিক্ত বিশেষজ্ঞ ফি এড়িয়ে কাছের প্রাথমিক স্বাস্থ্যকেন্দ্রে দ্রুত সেবা নিশ্চিত করে।',
  },
  {
    id: 'childhood_illness',
    concernEn: 'Childhood illness',
    concernBn: 'শিশুদের অসুস্থতা (জ্বর, ডায়রিয়া, শ্বাসকষ্ট)',
    destinationEn: 'Pediatric or primary healthcare services',
    destinationBn: 'শিশু (পেডিয়াট্রিক) বা প্রাথমিক স্বাস্থ্যসেবা',
    specialtyEn: 'Pediatrics & Neonatal Care',
    specialtyBn: 'শিশু রোগ ও নবজাতক বিশেষজ্ঞ',
    requiredFacilitiesEn: ['Pediatric Emergency & OPD', 'ORS / Nebulization Corner', 'NICU / Pediatric Ward'],
    requiredFacilitiesBn: ['শিশু জরুরি ও আউটডোর', 'স্যালাইন ও নেবুলাইজেশন কর্নার', 'এনআইসিইউ ও শিশু ওয়ার্ড'],
    urgencyTier: 'urgent',
    mappedCareNeed: 'fever-dengue',
    mappedHospitalNeed: 'nicu',
    avoidRandomVisitNoteEn:
      'Ensures infants and children see pediatric-trained teams with child-safe dosing, nebulization, and NICU backup when needed.',
    avoidRandomVisitNoteBn:
      'শিশুদের জন্য নিরাপদ ডোজ, নেবুলাইজেশন এবং প্রয়োজনে এনআইসিইউ সুবিধাসহ শিশু বিশেষজ্ঞের কাছে দ্রুত পৌঁছে দেয়।',
  },
];

export const GUIDANCE_INSTITUTIONS: GuidanceInstitution[] = [
  {
    id: 'inst-nicvd',
    name: 'National Institute of Cardiovascular Diseases (NICVD)',
    nameBn: 'জাতীয় হৃদরোগ ইনস্টিটিউট ও হাসপাতাল (এনআইসিভিডি)',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Sher-e-Bangla Nagar, Dhaka',
    phone: '01700-910101',
    distanceKm: 3.4,
    supportedConcerns: ['severe_chest_pain'],
    departmentsEn: ['24/7 Cardiac Emergency', 'Coronary Care Unit (CCU)', 'Interventional Cardiology'],
    departmentsBn: ['২৪/৭ কার্ডিয়াক ইমার্জেন্সি', 'করোনারি কেয়ার ইউনিট (সিসিইউ)', 'কার্ডিওলজি'],
    facilitiesEn: ['24/7 Emergency ECG', 'Cardiac CCU', 'Cath Lab & Thrombolysis', 'Subsidized Govt Care'],
    facilitiesBn: ['২৪/৭ জরুরি ইসিজি', 'কার্ডিয়াক সিসিইউ', 'ক্যাথ ল্যাব', 'সরকারি ভর্তুকিযুক্ত সেবা'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt ticket • Free/subsidized emergency cardiac beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে/ভর্তুকিযুক্ত জরুরি বেড',
    availabilitySummaryEn: '24/7 Cardiac Emergency Open • High demand, confirm CCU via desk',
    availabilitySummaryBn: '২৪/৭ কার্ডিয়াক জরুরি বিভাগ খোলা • সিসিইউ যাচাই করে নিন',
    emergency24x7: true,
  },
  {
    id: 'inst-nins',
    name: 'National Institute of Neurosciences & Hospital (NINS)',
    nameBn: 'ন্যাশনাল ইনস্টিটিউট অব নিউরোসায়েন্সেস ও হাসপাতাল (নিনস)',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Agargaon, Dhaka',
    phone: '01700-910102',
    distanceKm: 3.8,
    supportedConcerns: ['stroke_warning'],
    departmentsEn: ['Acute Stroke Unit', 'Emergency Neurology', 'Neuro-ICU'],
    departmentsBn: ['অ্যাকিউট স্ট্রোক ইউনিট', 'জরুরি নিউরোলজি', 'নিউরো-আইসিইউ'],
    facilitiesEn: ['24/7 Emergency CT Scan', 'Dedicated Stroke Unit', 'Neuro-ICU & Ventilators'],
    facilitiesBn: ['২৪/৭ জরুরি সিটি স্ক্যান', 'ডেডিকেটেড স্ট্রোক ইউনিট', 'নিউরো-আইসিইউ ও ভেন্টিলেটর'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '50 BDT Govt emergency admission • Subsidized CT & stroke care',
    costSummaryBn: '৫০ টাকা সরকারি জরুরি ভর্তি • ভর্তুকিযুক্ত সিটি স্ক্যান ও স্ট্রোক সেবা',
    availabilitySummaryEn: '24/7 Stroke Emergency Open • Specialized triage active',
    availabilitySummaryBn: '২৪/৭ স্ট্রোক জরুরি বিভাগ খোলা • বিশেষায়িত ট্রায়াজ সক্রিয়',
    emergency24x7: true,
  },
  {
    id: 'inst-nitor',
    name: 'NITOR (National Orthopedic & Trauma Hospital)',
    nameBn: 'নিটোর (জাতীয় অর্থোপেডিক ও পঙ্গু হাসপাতাল)',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Sher-e-Bangla Nagar, Dhaka',
    phone: '01700-910103',
    distanceKm: 3.6,
    supportedConcerns: ['bone_joint', 'severe_accident_trauma'],
    departmentsEn: ['24/7 Trauma Emergency', 'Orthopedic Surgery', 'Bone & Joint Rehabilitation'],
    departmentsBn: ['২৪/৭ ট্রমা ইমার্জেন্সি', 'অর্থোপেডিক সার্জারি', 'হাড় ও পুনর্বাসন বিভাগ'],
    facilitiesEn: ['24/7 Trauma OT', 'Digital X-Ray & Plaster Bay', 'Orthopedic ICU', 'Blood Bank'],
    facilitiesBn: ['২৪/৭ ট্রমা ওটি', 'ডিজিটাল এক্স-রে ও প্লাস্টার', 'অর্থোপেডিক আইসিইউ', 'ব্লাড ব্যাংক'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD/Emergency • Free orthopedic ward beds available',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে অর্থোপেডিক ওয়ার্ড বেড',
    availabilitySummaryEn: '24/7 Trauma Open • OPD 8:00 AM – 2:30 PM (Sat–Thu)',
    availabilitySummaryBn: '২৪/৭ ট্রমা খোলা • আউটডোর সকাল ৮টা – দুপুর ২:৩০',
    emergency24x7: true,
  },
  {
    id: 'inst-birdem',
    name: 'BIRDEM General Hospital (Diabetes & Endocrinology)',
    nameBn: 'বারডেম জেনারেল হাসপাতাল (ডায়াবেটিস ও এন্ডোক্রাইনোলজি)',
    institutionType: 'NGO / Charitable',
    district: 'Dhaka',
    area: 'Shahbagh, Dhaka',
    phone: '01700-910104',
    distanceKm: 2.2,
    supportedConcerns: ['diabetes_management', 'eye_problems'],
    departmentsEn: ['Endocrinology & Diabetology', 'Diabetic Eye Clinic', 'Nutrition & Foot Care'],
    departmentsBn: ['এন্ডোক্রাইনোলজি ও ডায়াবেটিস', 'ডায়াবেটিক চক্ষু ক্লিনিক', 'পুষ্টি ও পায়ের যত্ন'],
    facilitiesEn: ['Comprehensive HbA1c Lab', 'Retina & Eye Screening', 'Subsidized Diabetic Registry'],
    facilitiesBn: ['এইচবিএ১সি ল্যাব', 'রেটিনা ও চক্ষু পরীক্ষা', 'ভর্তুকিযুক্ত ডায়াবেটিক রেজিস্ট্রি'],
    estimatedVisitCostBdt: 350,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '350 BDT OPD (free/subsidized quota for registered low-income patients)',
    costSummaryBn: '৩৫০ টাকা আউটডোর (নিম্ন-আয়ের নিবন্ধিত রোগীদের জন্য ভর্তুকি কোটা)',
    availabilitySummaryEn: 'OPD 8:00 AM – 5:00 PM • 24/7 Endocrine Emergency',
    availabilitySummaryBn: 'আউটডোর সকাল ৮টা – বিকাল ৫টা • ২৪/৭ জরুরি সেবা',
    emergency24x7: true,
  },
  {
    id: 'inst-nioh',
    name: 'National Institute of Ophthalmology & Hospital (NIOH)',
    nameBn: 'জাতীয় চক্ষুবিজ্ঞান ইনস্টিটিউট ও হাসপাতাল',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Sher-e-Bangla Nagar, Dhaka',
    phone: '01700-910105',
    distanceKm: 3.7,
    supportedConcerns: ['eye_problems'],
    departmentsEn: ['Ophthalmology OPD', 'Cataract & Retina Unit', 'Eye Emergency'],
    departmentsBn: ['চক্ষু আউটডোর', 'ছানি ও রেটিনা ইউনিট', 'জরুরি চক্ষু বিভাগ'],
    facilitiesEn: ['Slit-Lamp Diagnostics', 'Subsidized Cataract Surgery', '24/7 Eye Trauma Desk'],
    facilitiesBn: ['স্লিট-ল্যাম্প পরীক্ষা', 'ভর্তুকিযুক্ত ছানি অপারেশন', '২৪/৭ জরুরি চক্ষু ডেস্ক'],
    estimatedVisitCostBdt: 20,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–20 BDT Govt OPD ticket • Free/low-cost vision & cataract care',
    costSummaryBn: '১০–২০ টাকা সরকারি টিকিট • বিনামূল্যে/স্বল্পমূল্যে ছানি ও চক্ষু চিকিৎসা',
    availabilitySummaryEn: 'OPD 8:00 AM – 2:30 PM • 24/7 Eye Injury Emergency',
    availabilitySummaryBn: 'আউটডোর সকাল ৮টা – দুপুর ২:৩০ • ২৪/৭ চক্ষু জরুরি',
    emergency24x7: true,
  },
  {
    id: 'inst-ddch',
    name: 'Dhaka Dental College & Hospital',
    nameBn: 'ঢাকা ডেন্টাল কলেজ ও হাসপাতাল',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Mirpur-14, Dhaka',
    phone: '01700-910106',
    distanceKm: 6.2,
    supportedConcerns: ['dental_problems'],
    departmentsEn: ['Conservative Dentistry', 'Oral & Maxillofacial Surgery', 'Periodontology'],
    departmentsBn: ['কনজারভেটিভ ডেন্টিস্ট্রি', 'ওরাল সার্জারি', 'মাড়ি ও দন্তরোগ বিভাগ'],
    facilitiesEn: ['Sterilized Dental Chairs', 'Dental X-Ray', 'Low-Cost Filling & Extraction'],
    facilitiesBn: ['জীবাণুমুক্ত ডেন্টাল চেয়ার', 'ডেন্টাল এক্স-রে', 'স্বল্পমূল্যে ফিলিং ও দাঁত তোলা'],
    estimatedVisitCostBdt: 30,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–30 BDT Govt dental ticket • Lowest-cost verified dental procedures',
    costSummaryBn: '১০–৩০ টাকা সরকারি ডেন্টাল টিকিট • সর্বনিম্ন খরচে যাচাইকৃত দন্তসেবা',
    availabilitySummaryEn: 'OPD 8:00 AM – 2:30 PM (Sat–Thu) • Same-day dental triage',
    availabilitySummaryBn: 'আউটডোর সকাল ৮টা – দুপুর ২:৩০ (শনি–বৃহঃ)',
    emergency24x7: false,
  },
  {
    id: 'inst-nimh',
    name: 'National Institute of Mental Health (NIMH)',
    nameBn: 'জাতীয় মানসিক স্বাস্থ্য ইনস্টিটিউট ও হাসপাতাল',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Sher-e-Bangla Nagar, Dhaka',
    phone: '01700-910107',
    distanceKm: 3.5,
    supportedConcerns: ['mental_health'],
    departmentsEn: ['Adult Psychiatry', 'Child & Adolescent Mental Health', 'Clinical Psychology Counseling'],
    departmentsBn: ['প্রাপ্তবয়স্ক সাইকিয়াট্রি', 'শিশু-কিশোর মানসিক স্বাস্থ্য', 'ক্লিনিক্যাল সাইকোলজি কাউন্সেলিং'],
    facilitiesEn: ['Private Counseling Rooms', 'Licensed Psychiatrists', 'Subsidized Psychiatric Medicines'],
    facilitiesBn: ['গোপনীয় কাউন্সেলিং কক্ষ', 'নিবন্ধিত সাইকিয়াট্রিস্ট', 'ভর্তুকিযুক্ত ওষুধ'],
    estimatedVisitCostBdt: 20,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–20 BDT Govt OPD • Confidential, stigma-free public psychiatric care',
    costSummaryBn: '১০–২০ টাকা সরকারি টিকিট • গোপনীয় ও ভর্তুকিযুক্ত মানসিক স্বাস্থ্যসেবা',
    availabilitySummaryEn: 'OPD 8:00 AM – 2:30 PM • Emergency psychiatric intake available',
    availabilitySummaryBn: 'আউটডোর সকাল ৮টা – দুপুর ২:৩০ • জরুরি মানসিক সহায়তা উপলব্ধ',
    emergency24x7: true,
  },
  {
    id: 'inst-shishu',
    name: 'Bangladesh Shishu Hospital & Institute',
    nameBn: 'বাংলাদেশ শিশু হাসপাতাল ও ইনস্টিটিউট',
    institutionType: 'Specialized National Institute',
    district: 'Dhaka',
    area: 'Sher-e-Bangla Nagar, Dhaka',
    phone: '01700-910108',
    distanceKm: 3.6,
    supportedConcerns: ['childhood_illness'],
    departmentsEn: ['Pediatric Emergency', 'General Pediatrics', 'Neonatal ICU (NICU)'],
    departmentsBn: ['শিশু জরুরি বিভাগ', 'সাধারণ শিশুরোগ', 'নবজাতক আইসিইউ (এনআইসিইউ)'],
    facilitiesEn: ['24/7 Pediatric ER', 'NICU & PICU', 'Nebulization & ORS Corner', 'Free Welfare Beds'],
    facilitiesBn: ['২৪/৭ শিশু ইমার্জেন্সি', 'এনআইসিইউ ও পিআইসিইউ', 'নেবুলাইজেশন ও স্যালাইন কর্নার', 'ফ্রি ওয়ার্ড বেড'],
    estimatedVisitCostBdt: 100,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '50–100 BDT Pediatric OPD • Free & subsidized children’s beds',
    costSummaryBn: '৫০–১০০ টাকা শিশু আউটডোর • বিনামূল্যে ও ভর্তুকিযুক্ত শিশু বেড',
    availabilitySummaryEn: '24/7 Pediatric Emergency Open • Rapid child triage active',
    availabilitySummaryBn: '২৪/৭ শিশু জরুরি বিভাগ খোলা • দ্রুত শিশু ট্রায়াজ সক্রিয়',
    emergency24x7: true,
  },
  {
    id: 'inst-azimpur',
    name: 'Azimpur Maternal & Child Health Training Institute',
    nameBn: 'আজিমপুর মাতৃসদন ও শিশু স্বাস্থ্য প্রশিক্ষণ প্রতিষ্ঠান',
    institutionType: 'Government Medical College',
    district: 'Dhaka',
    area: 'Azimpur, Dhaka',
    phone: '01700-910109',
    distanceKm: 2.9,
    supportedConcerns: ['pregnancy_routine', 'childhood_illness'],
    departmentsEn: ['Antenatal Care (ANC)', 'Obstetrics & Gynecology', 'Immunization & Child Health'],
    departmentsBn: ['প্রসবপূর্ব চেকআপ (এএনসি)', 'প্রসূতি ও স্ত্রীরোগ', 'টিকাদান ও শিশুস্বাস্থ্য'],
    facilitiesEn: ['Obstetric Ultrasound', 'Safe Delivery Suites', 'Free Iron/Folic & Vaccines'],
    facilitiesBn: ['প্রসূতি আল্ট্রাসাউন্ড', 'নিরাপদ প্রসব কক্ষ', 'বিনামূল্যে আয়রন-ফলিক ও টিকা'],
    estimatedVisitCostBdt: 30,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: 'Free / 30 BDT Govt maternal care • Free antenatal supplements',
    costSummaryBn: 'বিনামূল্যে / ৩০ টাকা সরকারি মাতৃসেবা • ফ্রি আয়রন-ফলিক সাপ্লিমেন্ট',
    availabilitySummaryEn: '24/7 Maternity Open • Antenatal OPD 8:00 AM – 2:30 PM',
    availabilitySummaryBn: '২৪/৭ মাতৃসদন খোলা • প্রসবপূর্ব আউটডোর সকাল ৮টা – ২:৩০',
    emergency24x7: true,
  },
  {
    id: 'inst-dmch',
    name: 'Dhaka Medical College Hospital (DMCH)',
    nameBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক)',
    institutionType: 'Government Medical College',
    district: 'Dhaka',
    area: 'Bakshibazar, Dhaka',
    phone: '01700-901001',
    distanceKm: 3.2,
    supportedConcerns: [
      'severe_chest_pain',
      'stroke_warning',
      'severe_accident_trauma',
      'skin_problems',
      'bone_joint',
      'pregnancy_routine',
      'general_non_urgent',
      'mental_health',
    ],
    departmentsEn: ['Emergency Trauma & Medicine', 'Cardiology/CCU', 'Dermatology', 'Orthopedics', 'Obs & Gynae'],
    departmentsBn: ['জরুরি ট্রমা ও মেডিসিন', 'কার্ডিওলজি/সিসিইউ', 'চর্মরোগ', 'অর্থোপেডিক্স', 'গাইনি'],
    facilitiesEn: ['24/7 Trauma & ER', 'ICU/CCU/NICU', 'Blood Bank', 'All Major Specialty OPDs'],
    facilitiesBn: ['২৪/৭ ট্রমা ও জরুরি', 'আইসিইউ/সিসিইউ/এনআইসিইউ', 'ব্লাড ব্যাংক', 'সকল বিশেষজ্ঞ আউটডোর'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt ticket • Free inpatient & welfare beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে ওয়ার্ড ও সমাজকল্যাণ বেড',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • স্বাস্থ্যসেতুতে বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-dmch',
  },
  {
    id: 'inst-mugda',
    name: 'Mugda Medical College & Hospital',
    nameBn: 'মুগদা মেডিকেল কলেজ ও হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Dhaka',
    area: 'Mugda, Dhaka',
    phone: '01700-901002',
    distanceKm: 4.8,
    supportedConcerns: ['general_non_urgent', 'childhood_illness', 'skin_problems', 'diabetes_management'],
    departmentsEn: ['General Medicine OPD', 'Dedicated Dengue & Pediatric Unit', 'Dermatology'],
    departmentsBn: ['সাধারণ মেডিসিন আউটডোর', 'ডেঙ্গু ও শিশু ইউনিট', 'চর্মরোগ বিভাগ'],
    facilitiesEn: ['100 BDT Dengue NS1 Lab', 'General & Pediatric Wards', 'Oxygen & ICU Backup'],
    facilitiesBn: ['১০০ টাকায় ডেঙ্গু এনএস১ ল্যাব', 'মেডিসিন ও শিশু ওয়ার্ড', 'অক্সিজেন ও আইসিইউ'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD • Subsidized labs & free beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি আউটডোর • ভর্তুকিযুক্ত ল্যাব ও ফ্রি বেড',
    availabilitySummaryEn: '24/7 Emergency • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি সেবা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-mugda',
  },
  {
    id: 'inst-crescent',
    name: 'Dhaka Metro Specialized Hospital',
    nameBn: 'ঢাকা মেট্রো স্পেশালাইজড হাসপাতাল',
    institutionType: 'Private Specialized',
    district: 'Dhaka',
    area: 'Dhanmondi, Dhaka',
    phone: '01700-901003',
    distanceKm: 2.4,
    supportedConcerns: ['severe_chest_pain', 'stroke_warning', 'bone_joint', 'diabetes_management'],
    departmentsEn: ['24/7 Cardiac CCU', 'Neurology & CT Stroke Desk', 'Orthopedics', 'Endocrinology'],
    departmentsBn: ['২৪/৭ কার্ডিয়াক সিসিইউ', 'নিউরোলজি ও সিটি স্ক্যান', 'অর্থোপেডিক্স', 'এন্ডোক্রাইনোলজি'],
    facilitiesEn: ['Fast-Track 24/7 CT & ECG', 'ICU/CCU/Ventilator', 'Low Wait Time'],
    facilitiesBn: ['দ্রুত ২৪/৭ সিটি স্ক্যান ও ইসিজি', 'আইসিইউ/সিসিইউ/ভেন্টিলেটর', 'কম অপেক্ষার সময়'],
    estimatedVisitCostBdt: 1200,
    hasFreeOrSubsidizedCare: false,
    costSummaryEn: '1,200 BDT specialist consult • Private emergency admission ~3,500 BDT',
    costSummaryBn: '১,২০০ টাকা বিশেষজ্ঞ পরামর্শ • প্রাইভেট জরুরি ভর্তি ~৩,৫০০ টাকা',
    availabilitySummaryEn: '24/7 Emergency Open • ICU/CCU bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • আইসিইউ/সিসিইউ বেড হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-crescent',
  },
  {
    id: 'inst-gk-savar',
    name: 'Gonoshasthaya Samaj Vittik Medical Hospital',
    nameBn: 'গণস্বাস্থ্য সমাজ ভিত্তিক মেডিকেল হাসপাতাল (সাভার)',
    institutionType: 'NGO / Charitable',
    district: 'Savar',
    area: 'Nayarhat, Savar',
    phone: '01700-901004',
    distanceKm: 2.1,
    supportedConcerns: [
      'pregnancy_routine',
      'general_non_urgent',
      'childhood_illness',
      'skin_problems',
      'dental_problems',
      'diabetes_management',
      'eye_problems',
    ],
    departmentsEn: ['Maternal & Gynae', 'Primary Medicine', 'Pediatrics', 'Dental & Eye OPD'],
    departmentsBn: ['মাতৃস্বাস্থ্য ও গাইনি', 'প্রাথমিক মেডিসিন', 'শিশুরোগ', 'ডেন্টাল ও চক্ষু আউটডোর'],
    facilitiesEn: ['Sliding-Scale Health Card', 'Obstetric USG', 'Subsidized ICU & Beds', '24/7 Community ER'],
    facilitiesBn: ['স্বল্পমূল্যের স্বাস্থ্য কার্ড', 'প্রসূতি আল্ট্রাসাউন্ড', 'ভর্তুকিযুক্ত আইসিইউ', '২৪/৭ কমিউনিটি জরুরি'],
    estimatedVisitCostBdt: 150,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '100–150 BDT subsidized OPD • Sliding-scale subsidized fees with GK Health Card',
    costSummaryBn: '১০০–১৫০ টাকা ভর্তুকিযুক্ত আউটডোর • স্বাস্থ্য কার্ডে ব্যাপক ছাড়',
    availabilitySummaryEn: '24/7 Community ER • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ কমিউনিটি জরুরি খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-gonoshasthaya',
  },
  {
    id: 'inst-cumilla',
    name: 'Cumilla Medical College Hospital',
    nameBn: 'কুমিল্লা মেডিকেল কলেজ হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Cumilla',
    area: 'Kuchaitoli, Cumilla',
    phone: '01700-901006',
    distanceKm: 2.8,
    supportedConcerns: [
      'severe_chest_pain',
      'severe_accident_trauma',
      'pregnancy_routine',
      'general_non_urgent',
      'childhood_illness',
      'eye_problems',
      'diabetes_management',
    ],
    departmentsEn: ['Emergency & Trauma', 'Cardiology/CCU', 'Obstetrics', 'Pediatrics', 'Ophthalmology'],
    departmentsBn: ['জরুরি ও ট্রমা', 'কার্ডিওলজি/সিসিইউ', 'প্রসূতি বিভাগ', 'শিশুরোগ', 'চক্ষু বিভাগ'],
    facilitiesEn: ['24/7 Highway Trauma ER', 'ICU & CCU', 'Govt Dengue & Eye OPD'],
    facilitiesBn: ['২৪/৭ হাইওয়ে ট্রমা জরুরি', 'আইসিইউ ও সিসিইউ', 'সরকারি ডেঙ্গু ও চক্ষু আউটডোর'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD/ER • Free & subsidized ward beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে ও ভর্তুকিযুক্ত ওয়ার্ড বেড',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-cumilla',
  },
  {
    id: 'inst-sylhet',
    name: 'Sylhet MAG Osmani Medical College Hospital',
    nameBn: 'সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Sylhet',
    area: 'Kajalshah, Sylhet',
    phone: '01700-901007',
    distanceKm: 3.0,
    supportedConcerns: [
      'severe_chest_pain',
      'stroke_warning',
      'bone_joint',
      'pregnancy_routine',
      'mental_health',
      'general_non_urgent',
      'childhood_illness',
    ],
    departmentsEn: ['Emergency & CCU', 'Neurology', 'Orthopedics', 'Maternal & NICU', 'Psychiatry OPD'],
    departmentsBn: ['জরুরি ও সিসিইউ', 'নিউরোলজি', 'অর্থোপেডিক্স', 'মাতৃস্বাস্থ্য ও এনআইসিইউ', 'মানসিক স্বাস্থ্য'],
    facilitiesEn: ['24/7 Tertiary ER', 'ICU/CCU/NICU', 'Orthopedic X-Ray & Psychiatry Clinic'],
    facilitiesBn: ['২৪/৭ টারশিয়ারি জরুরি', 'আইসিইউ/সিসিইউ/এনআইসিইউ', 'অর্থোপেডিক ও মানসিক স্বাস্থ্য ক্লিনিক'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD • Free & subsidized inpatient beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি আউটডোর • বিনামূল্যে ও ভর্তুকিযুক্ত বেড',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-osmani',
  },
  {
    id: 'inst-rangpur',
    name: 'Rangpur Medical College Hospital',
    nameBn: 'রংপুর মেডিকেল কলেজ হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Rangpur',
    area: 'Dhap, Rangpur',
    phone: '01700-901008',
    distanceKm: 2.6,
    supportedConcerns: [
      'severe_accident_trauma',
      'childhood_illness',
      'general_non_urgent',
      'skin_problems',
      'eye_problems',
      'diabetes_management',
      'pregnancy_routine',
    ],
    departmentsEn: ['Trauma & Emergency', 'Pediatrics & Diarrheal Care', 'Dermatology', 'Ophthalmology'],
    departmentsBn: ['ট্রমা ও জরুরি', 'শিশুরোগ ও ডায়রিয়া সেবা', 'চর্মরোগ', 'চক্ষু বিভাগ'],
    facilitiesEn: ['24/7 Regional Trauma ER', 'Pediatric & ORS Unit', 'ICU/Oxygen Support'],
    facilitiesBn: ['২৪/৭ আঞ্চলিক ট্রমা জরুরি', 'শিশু ও স্যালাইন ইউনিট', 'আইসিইউ ও অক্সিজেন'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD • 30+ free subsidized beds in district hub',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • ৩০+ বিনামূল্যে ও ভর্তুকিযুক্ত বেড',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-rangpur',
  },
  {
    id: 'inst-rajshahi',
    name: 'Rajshahi Medical College Hospital',
    nameBn: 'রাজশাহী মেডিকেল কলেজ হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Rajshahi',
    area: 'Laxmipur, Rajshahi',
    phone: '01700-901009',
    distanceKm: 2.9,
    supportedConcerns: [
      'severe_chest_pain',
      'bone_joint',
      'dental_problems',
      'mental_health',
      'general_non_urgent',
      'childhood_illness',
    ],
    departmentsEn: ['Cardiac CCU', 'Orthopedics', 'Dental Unit', 'Psychiatry OPD', 'Pediatrics'],
    departmentsBn: ['কার্ডিয়াক সিসিইউ', 'অর্থোপেডিক্স', 'ডেন্টাল ইউনিট', 'মানসিক স্বাস্থ্য', 'শিশুরোগ'],
    facilitiesEn: ['24/7 Emergency & CCU', 'Dental & Mental Health OPDs', 'ICU & NICU'],
    facilitiesBn: ['২৪/৭ জরুরি ও সিসিইউ', 'ডেন্টাল ও মানসিক স্বাস্থ্য আউটডোর', 'আইসিইউ ও এনআইসিইউ'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt OPD • Free & subsidized regional referral care',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে আঞ্চলিক রেফারেল সেবা',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-rajshahi',
  },
  {
    id: 'inst-cmch',
    name: 'Chattogram Medical College Hospital',
    nameBn: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল',
    institutionType: 'Government Medical College',
    district: 'Chattogram',
    area: 'Panchlaish, Chattogram',
    phone: '01700-901010',
    distanceKm: 3.4,
    supportedConcerns: [
      'severe_chest_pain',
      'stroke_warning',
      'severe_accident_trauma',
      'skin_problems',
      'dental_problems',
      'eye_problems',
      'pregnancy_routine',
      'general_non_urgent',
    ],
    departmentsEn: ['24/7 Cardiac & Trauma ER', 'Neurology', 'Dermatology', 'Dental & Eye Units'],
    departmentsBn: ['২৪/৭ কার্ডিয়াক ও ট্রমা জরুরি', 'নিউরোলজি', 'চর্মরোগ', 'ডেন্টাল ও চক্ষু ইউনিট'],
    facilitiesEn: ['24/7 Emergency & Trauma', 'ICU/CCU/NICU', 'All Major Specialty Departments'],
    facilitiesBn: ['২৪/৭ জরুরি ও ট্রমা', 'আইসিইউ/সিসিইউ/এনআইসিইউ', 'সকল প্রধান বিশেষজ্ঞ বিভাগ'],
    estimatedVisitCostBdt: 50,
    hasFreeOrSubsidizedCare: true,
    costSummaryEn: '10–50 BDT Govt ticket • Free/subsidized emergency & specialty beds',
    costSummaryBn: '১০–৫০ টাকা সরকারি টিকিট • বিনামূল্যে/ভর্তুকিযুক্ত জরুরি ও বিশেষায়িত বেড',
    availabilitySummaryEn: '24/7 Emergency Open • Bed counts updated via ShasthoSetu',
    availabilitySummaryBn: '২৪/৭ জরুরি বিভাগ খোলা • বেড সংখ্যা হালনাগাদ হয়',
    emergency24x7: true,
    linkedHospitalId: 'hosp-cmch',
  },
];

/**
 * Pure deterministic Round 1 static evaluator for Feature 3:
 * Preliminary Healthcare Guidance Engine.
 * Evaluates 6 transparent factors (Specialty, Facilities, Location, Cost,
 * Live Availability, and Clinical Urgency) and explains WHY each institution
 * fits — never a bare ranking or arbitrary % score.
 */
export function evaluateHealthcareGuidance(
  input: GuidanceEvaluationInput
): GuidanceRecommendation[] {
  const { concernId, district, maxBudgetBdt, triageAssessment, liveHospitals } = input;
  const category =
    GUIDANCE_ROUTING_CATEGORIES.find((c) => c.id === concernId) ??
    GUIDANCE_ROUTING_CATEGORIES[0];

  const matchingInstitutions = GUIDANCE_INSTITUTIONS.filter((inst) =>
    inst.supportedConcerns.includes(concernId)
  );

  const effectiveUrgencyEmergency =
    category.urgencyTier === 'emergency' || triageAssessment?.urgency === 'emergency';

  const hospitalById = new Map<string, Hospital>();
  liveHospitals.forEach((h) => hospitalById.set(h.id, h));

  const results: GuidanceRecommendation[] = matchingInstitutions.map((inst) => {
    const linked = inst.linkedHospitalId ? hospitalById.get(inst.linkedHospitalId) : undefined;
    const isDistrictMatch = district === 'All' || inst.district === district;
    const withinBudget =
      inst.estimatedVisitCostBdt <= maxBudgetBdt || inst.hasFreeOrSubsidizedCare;

    const liveVacantBeds = linked?.vacantBeds;
    const liveFreeBeds = linked?.freeSubsidizedBeds;
    const liveIcuBeds = linked?.icuAvailable;
    const liveLastUpdated = linked?.lastUpdated;

    const hasLiveCapacity = linked
      ? effectiveUrgencyEmergency
        ? linked.icuAvailable > 0 || linked.ccuAvailable > 0 || linked.vacantBeds > 0
        : linked.vacantBeds > 0 || linked.freeSubsidizedBeds > 0
      : true;

    const urgencyMatched = effectiveUrgencyEmergency ? inst.emergency24x7 : true;

    const reasons: GuidanceReasonItem[] = [
      {
        factor: 'specialty',
        labelEn: 'Medical Specialty',
        labelBn: 'চিকিৎসা বিশেষজ্ঞতা',
        detailEn: `Dedicated ${category.specialtyEn} (${inst.departmentsEn.slice(0, 2).join(', ')})`,
        detailBn: `নির্ধারিত ${category.specialtyBn} (${inst.departmentsBn.slice(0, 2).join(', ')})`,
        matched: true,
      },
      {
        factor: 'facilities',
        labelEn: 'Hospital Facilities',
        labelBn: 'হাসপাতাল সুবিধা',
        detailEn: inst.facilitiesEn.slice(0, 3).join(' • '),
        detailBn: inst.facilitiesBn.slice(0, 3).join(' • '),
        matched: true,
      },
      {
        factor: 'location',
        labelEn: 'Location & Access',
        labelBn: 'অবস্থান ও দূরত্ব',
        detailEn: isDistrictMatch
          ? `${inst.area}, ${inst.district} (~${inst.distanceKm} km from center)`
          : `National/regional referral in ${inst.district} (${inst.area})`,
        detailBn: isDistrictMatch
          ? `${inst.area}, ${inst.district} (প্রায় ${inst.distanceKm} কিমি)`
          : `${inst.district} রেফারেল কেন্দ্র (${inst.area})`,
        matched: isDistrictMatch,
      },
      {
        factor: 'cost',
        labelEn: 'Cost & Subsidies',
        labelBn: 'খরচ ও ভর্তুকি',
        detailEn: withinBudget
          ? `${inst.costSummaryEn}`
          : `Estimated ~${inst.estimatedVisitCostBdt} BDT (above ${maxBudgetBdt} BDT filter)`,
        detailBn: withinBudget
          ? `${inst.costSummaryBn}`
          : `আনুমানিক ~${inst.estimatedVisitCostBdt} টাকা (${maxBudgetBdt} টাকা বাজেটের বেশি)`,
        matched: withinBudget,
      },
      {
        factor: 'availability',
        labelEn: 'Current Availability',
        labelBn: 'বর্তমান প্রাপ্যতা',
        detailEn: linked
          ? `Updated (${linked.lastUpdated}): ${linked.vacantBeds} vacant, ${linked.freeSubsidizedBeds} free/subsidized, ${linked.icuAvailable} ICU`
          : inst.availabilitySummaryEn,
        detailBn: linked
          ? `হালনাগাদ (${linked.lastUpdated}): ${linked.vacantBeds} খালি, ${linked.freeSubsidizedBeds} ফ্রি/ভর্তুকি, ${linked.icuAvailable} আইসিইউ`
          : inst.availabilitySummaryBn,
        matched: hasLiveCapacity,
      },
      {
        factor: 'urgency',
        labelEn: 'Clinical Urgency Fit',
        labelBn: 'জরুরিতার সামঞ্জস্য',
        detailEn: effectiveUrgencyEmergency
          ? inst.emergency24x7
            ? '24/7 emergency intake available; matches immediate emergency routing'
            : 'Daytime OPD only; use a 24/7 emergency unit for acute danger signs'
          : triageAssessment
            ? `Aligned with active Health Risk Bar tier (${triageAssessment.labelEn})`
            : `Appropriate for ${category.urgencyTier === 'urgent' ? 'same-day urgent' : 'scheduled specialty'} care`,
        detailBn: effectiveUrgencyEmergency
          ? inst.emergency24x7
            ? '২৪/৭ জরুরি বিভাগ প্রস্তুত; তাৎক্ষণিক জরুরি রাউটিংয়ের উপযুক্ত'
            : 'শুধু দিনের আউটডোর; জরুরি বিপদচিহ্নে ২৪/৭ জরুরি বিভাগ বেছে নিন'
          : triageAssessment
            ? `সক্রিয় হেলথ রিস্ক বার স্তরের (${triageAssessment.labelBn}) সাথে সামঞ্জস্যপূর্ণ`
            : `${category.urgencyTier === 'urgent' ? 'আজকের আর্জেন্ট' : 'নির্ধারিত বিশেষজ্ঞ'} সেবার উপযুক্ত`,
        matched: urgencyMatched,
      },
    ];

    const matchedCount = reasons.filter((r) => r.matched).length;
    const matchTierLabelEn =
      matchedCount === 6
        ? 'Primary Recommended Destination'
        : matchedCount >= 5
          ? 'Strong Specialty Match'
          : 'Regional Referral Alternative';
    const matchTierLabelBn =
      matchedCount === 6
        ? 'প্রধান সুপারিশকৃত কেন্দ্র'
        : matchedCount >= 5
          ? 'উপযুক্ত বিশেষজ্ঞ কেন্দ্র'
          : 'আঞ্চলিক রেফারেল বিকল্প';

    return {
      institution: inst,
      liveVacantBeds,
      liveFreeBeds,
      liveIcuBeds,
      liveLastUpdated,
      reasons,
      withinBudget,
      matchTierLabelEn,
      matchTierLabelBn,
    };
  });

  // Sort deterministically by clinical & access priority (never an opaque score)
  return results.sort((a, b) => {
    const aDist = district === 'All' || a.institution.district === district ? 1 : 0;
    const bDist = district === 'All' || b.institution.district === district ? 1 : 0;
    if (aDist !== bDist) return bDist - aDist;

    const aUrg = effectiveUrgencyEmergency ? (a.institution.emergency24x7 ? 1 : 0) : 1;
    const bUrg = effectiveUrgencyEmergency ? (b.institution.emergency24x7 ? 1 : 0) : 1;
    if (aUrg !== bUrg) return bUrg - aUrg;

    const aSpec = a.institution.institutionType === 'Specialized National Institute' ? 1 : 0;
    const bSpec = b.institution.institutionType === 'Specialized National Institute' ? 1 : 0;
    if (aSpec !== bSpec) return bSpec - aSpec;

    if (a.withinBudget !== b.withinBudget) return a.withinBudget ? -1 : 1;
    return a.institution.distanceKm - b.institution.distanceKm;
  });
}

/* ============================================================================
   Feature 4 — Centralized Patient Database with Unique Patient ID (Shastho ID)
   100% Client-Side Round 1 Static Data & Helpers (Zero Backend / Zero NID Link)
   ============================================================================ */

/** Unambiguous 32-character alphabet (omits 0, O, 1, I) — divides 256 cleanly (zero modulo bias) */
const SHASTHO_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function getSecureRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

/**
 * Generates a cryptographically random, non-sequential Shastho ID (`SHS-XXXX-XXXX`).
 * Strictly independent of National ID (NID), phone number, or date of birth.
 */
export function generateShasthoId(existingIds: string[] = []): string {
  const existingSet = new Set(existingIds.map((id) => id.toUpperCase()));
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const bytes = getSecureRandomBytes(8);
    let partA = '';
    let partB = '';
    for (let i = 0; i < 4; i += 1) {
      partA += SHASTHO_ID_ALPHABET[bytes[i] % SHASTHO_ID_ALPHABET.length];
      partB += SHASTHO_ID_ALPHABET[bytes[i + 4] % SHASTHO_ID_ALPHABET.length];
    }
    const candidate = `SHS-${partA}-${partB}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }
  const fallbackBytes = getSecureRandomBytes(8);
  const seg = (start: number) =>
    Array.from(fallbackBytes.slice(start, start + 4))
      .map((b) => SHASTHO_ID_ALPHABET[b % SHASTHO_ID_ALPHABET.length])
      .join('');
  return `SHS-${seg(0)}-${seg(4)}`;
}

/** Generates a simulated 6-digit patient consent OTP token for Round 1 interactive demo */
export function generateConsentOtp(): string {
  const bytes = getSecureRandomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += String(bytes[i] % 10);
  }
  return code;
}

export const DIAGNOSTIC_TEST_CATALOG: DiagnosticCatalogOption[] = [
  {
    testCode: 'CBC',
    testName: 'CBC with ESR',
    testNameBn: 'সিবিসি এবং ইএসআর',
    standardCostBdt: 350,
    defaultValidityDays: 14,
  },
  {
    testCode: 'NS1',
    testName: 'Dengue NS1 Antigen',
    testNameBn: 'ডেঙ্গু এনএস১ অ্যান্টিজেন',
    standardCostBdt: 300,
    defaultValidityDays: 7,
  },
  {
    testCode: 'ECG',
    testName: '12-Lead ECG',
    testNameBn: '১২-লিড ইসিজি',
    standardCostBdt: 320,
    defaultValidityDays: 14,
  },
  {
    testCode: 'CXR',
    testName: 'Chest X-Ray (PA View)',
    testNameBn: 'চেস্ট এক্স-রে',
    standardCostBdt: 350,
    defaultValidityDays: 30,
  },
  {
    testCode: 'HBA1C',
    testName: 'HbA1c',
    testNameBn: 'এইচবিএ১সি (ডায়াবেটিস)',
    standardCostBdt: 700,
    defaultValidityDays: 90,
  },
  {
    testCode: 'CREAT',
    testName: 'Serum Creatinine',
    testNameBn: 'সিরাম ক্রিয়েটিনিন',
    standardCostBdt: 350,
    defaultValidityDays: 30,
  },
  {
    testCode: 'USG-OBS',
    testName: 'Obstetric Ultrasound',
    testNameBn: 'প্রসূতি আল্ট্রাসাউন্ড',
    standardCostBdt: 450,
    defaultValidityDays: 30,
  },
  {
    testCode: 'LIPID',
    testName: 'Lipid Profile',
    testNameBn: 'লিপিড প্রোফাইল',
    standardCostBdt: 750,
    defaultValidityDays: 90,
  },
];

export const INITIAL_CONSENT_GRANTS: ConsentGrant[] = [
  {
    id: 'cg-rahima-doc',
    patientId: 'SHS-K7M4-P9X2',
    granteeName: 'Dr. Farzana Akter',
    granteeRole: 'doctor',
    granteeCredential: 'BMDC-A-61209',
    facilityName: 'Gonoshasthaya Samaj Vittik Medical Hospital',
    scope: 'full_clinical',
    status: 'Active',
    grantedAt: '4 days ago (OTP Verified)',
    expiresAt: 'Valid 30 days',
    consentTokenCode: '482915',
  },
  {
    id: 'cg-rahima-agt',
    patientId: 'SHS-K7M4-P9X2',
    granteeName: 'Nasrin Akter (Savar Agent)',
    granteeRole: 'agent',
    granteeCredential: 'AGT-SVR-019',
    facilityName: 'Ashulia Union Community Health Kiosk',
    scope: 'agent_navigation_only',
    status: 'Active',
    grantedAt: 'Today, 10:15 AM',
    expiresAt: 'Valid 7 days (Navigation Only)',
    consentTokenCode: '719204',
  },
  {
    id: 'cg-solaiman-doc-pending',
    patientId: 'SHS-R3V8-N6Q5',
    granteeName: 'Dr. Tanvir Ahmed Siddiqui',
    granteeRole: 'doctor',
    granteeCredential: 'BMDC-A-58410',
    facilityName: 'Cumilla Medical College Hospital',
    scope: 'diagnostics_and_referrals',
    status: 'Pending',
    grantedAt: 'Requested 15 mins ago (Awaiting Patient OTP)',
    expiresAt: '72 hours once approved',
    consentTokenCode: '639148',
  },
  {
    id: 'cg-solaiman-agt',
    patientId: 'SHS-R3V8-N6Q5',
    granteeName: 'Jahidul Islam (Cumilla Agent)',
    granteeRole: 'agent',
    granteeCredential: 'AGT-CML-042',
    facilityName: 'Burichang Upazila Health Desk',
    scope: 'agent_navigation_only',
    status: 'Active',
    grantedAt: 'Today, 11:40 AM',
    expiresAt: 'Valid 7 days (Navigation Only)',
    consentTokenCode: '205814',
  },
  {
    id: 'cg-anowara-doc',
    patientId: 'SHS-W9C2-H5T8',
    granteeName: 'Dr. Mahmudul Hasan Bhuiyan',
    granteeRole: 'doctor',
    granteeCredential: 'BMDC-A-41902',
    facilityName: 'Dhaka Medical College Hospital (DMCH)',
    scope: 'full_clinical',
    status: 'Active',
    grantedAt: '5 days ago (OTP Verified)',
    expiresAt: 'Valid 30 days',
    consentTokenCode: '914627',
  },
  {
    id: 'cg-anowara-revoked',
    patientId: 'SHS-W9C2-H5T8',
    granteeName: 'Mirpur Walk-in Diagnostic Desk',
    granteeRole: 'facility',
    granteeCredential: 'DGHS-LAB-882',
    facilityName: 'Mirpur Private Clinic (External)',
    scope: 'diagnostics_and_referrals',
    status: 'Revoked',
    grantedAt: '12 days ago',
    expiresAt: 'Revoked by patient',
    consentTokenCode: '351908',
  },
  {
    id: 'cg-anowara-agt',
    patientId: 'SHS-W9C2-H5T8',
    granteeName: 'Sumaiya Rahman (Dhaka Agent)',
    granteeRole: 'agent',
    granteeCredential: 'AGT-DHK-007',
    facilityName: 'Kamrangirchar Urban Health Point',
    scope: 'agent_navigation_only',
    status: 'Active',
    grantedAt: 'Yesterday, 4:20 PM',
    expiresAt: 'Valid 7 days (Navigation Only)',
    consentTokenCode: '842173',
  },
  {
    id: 'cg-tanvir-doc',
    patientId: 'SHS-D6F9-Y4B7',
    granteeName: 'Dr. Nusrat Jahan Chowdhury',
    granteeRole: 'doctor',
    granteeCredential: 'BMDC-A-54821',
    facilityName: 'Mugda Medical College & Hospital',
    scope: 'full_clinical',
    status: 'Active',
    grantedAt: '19 days ago (Self-Portal OTP)',
    expiresAt: 'Valid 90 days',
    consentTokenCode: '527490',
  },
  {
    id: 'cg-tanvir-expired',
    patientId: 'SHS-D6F9-Y4B7',
    granteeName: 'Sylhet Osmani OPD Desk',
    granteeRole: 'facility',
    granteeCredential: 'DGHS-SYL-204',
    facilityName: 'Sylhet MAG Osmani Medical College Hospital',
    scope: 'diagnostics_and_referrals',
    status: 'Expired',
    grantedAt: '48 days ago',
    expiresAt: 'Expired 18 days ago',
    consentTokenCode: '164832',
  },
];

export const INITIAL_ACCESS_AUDIT_LOG: AccessAuditEntry[] = [
  {
    id: 'aud-1',
    patientId: 'SHS-K7M4-P9X2',
    timestamp: 'Today, 10:42 AM',
    actorName: 'Unverified External Lookup (ID-Only)',
    actorRole: 'unauthenticated_id_only',
    actionEn: 'Attempted clinical record lookup using Shastho ID without patient consent token.',
    actionBn: 'রোগীর সম্মতি টোকেন ছাড়াই শুধুমাত্র স্বাস্থ্য আইডি দিয়ে চিকিৎসা তথ্য দেখার চেষ্টা।',
    outcome: 'Denied — Consent Required',
  },
  {
    id: 'aud-2',
    patientId: 'SHS-K7M4-P9X2',
    timestamp: 'Today, 10:18 AM',
    actorName: 'Nasrin Akter (AGT-SVR-019)',
    actorRole: 'healthcare_agent',
    actionEn: 'Opened returning-patient navigation view & printed referral slip (clinical notes hidden).',
    actionBn: 'পুনরায় আসা রোগীর নেভিগেশন ও রেফারেল স্লিপ প্রিন্ট (গোপন ক্লিনিক্যাল নোট লুকানো ছিল)।',
    outcome: 'Scoped View',
    scopeUsed: 'agent_navigation_only',
  },
  {
    id: 'aud-3',
    patientId: 'SHS-K7M4-P9X2',
    timestamp: '4 days ago',
    actorName: 'Dr. Farzana Akter (BMDC-A-61209)',
    actorRole: 'authorized_doctor',
    actionEn: 'Reviewed antenatal USG & CBC reports and logged 28-week clinical follow-up.',
    actionBn: 'প্রসবপূর্ব আল্ট্রাসাউন্ড ও সিবিসি রিপোর্ট পর্যালোচনা এবং ২৮ সপ্তাহের ফলো-আপ নোট যুক্ত।',
    outcome: 'Granted',
    scopeUsed: 'full_clinical',
  },
  {
    id: 'aud-4',
    patientId: 'SHS-R3V8-N6Q5',
    timestamp: '15 mins ago',
    actorName: 'Dr. Tanvir Ahmed Siddiqui (BMDC-A-58410)',
    actorRole: 'authorized_doctor',
    actionEn: 'Requested Diagnostics & Referrals consent (OTP #639148 sent; records remain locked until approved).',
    actionBn: 'ডায়াগনস্টিক ও রেফারেল সম্মতির অনুরোধ (ওটিপি #৬৩৯১৪৮; অনুমোদনের আগ পর্যন্ত তথ্য লক থাকবে)।',
    outcome: 'Denied — Consent Required',
  },
  {
    id: 'aud-5',
    patientId: 'SHS-R3V8-N6Q5',
    timestamp: 'Today, 11:45 AM',
    actorName: 'Jahidul Islam (AGT-CML-042)',
    actorRole: 'healthcare_agent',
    actionEn: 'Confirmed returning patient identity & coordinated Cumilla MCH Dengue Unit referral without re-registration.',
    actionBn: 'পুনরায় নিবন্ধন ছাড়াই রোগীর পরিচয় নিশ্চিত ও কুমিল্লা মেডিকেল ডেঙ্গু ইউনিট রেফারেল সমন্বয়।',
    outcome: 'Scoped View',
    scopeUsed: 'agent_navigation_only',
  },
  {
    id: 'aud-6',
    patientId: 'SHS-W9C2-H5T8',
    timestamp: '3 days ago',
    actorName: 'Anowara Khatun (Patient Self)',
    actorRole: 'patient_self',
    actionEn: 'Revoked diagnostics consent previously issued to Mirpur Walk-in Diagnostic Desk.',
    actionBn: 'মিরপুর প্রাইভেট ডায়াগনস্টিক ডেস্কের পূর্বের সম্মতি রোগী নিজে বাতিল করেছেন।',
    outcome: 'Revoked',
    scopeUsed: 'diagnostics_and_referrals',
  },
  {
    id: 'aud-7',
    patientId: 'SHS-W9C2-H5T8',
    timestamp: '5 days ago',
    actorName: 'Dr. Mahmudul Hasan Bhuiyan (BMDC-A-41902)',
    actorRole: 'authorized_doctor',
    actionEn: 'Reviewed 12-Lead ECG & Lipid Profile; avoided repeat ECG order (saved 320 BDT).',
    actionBn: '১২-লিড ইসিজি ও লিপিড প্রোফাইল দেখা হয়েছে; পুনরায় ইসিজি টেস্ট এড়ানো হয়েছে (সাশ্রয় ৩২০ টাকা)।',
    outcome: 'Granted',
    scopeUsed: 'full_clinical',
  },
  {
    id: 'aud-8',
    patientId: 'SHS-D6F9-Y4B7',
    timestamp: '19 days ago',
    actorName: 'Dr. Nusrat Jahan Chowdhury (BMDC-A-54821)',
    actorRole: 'authorized_doctor',
    actionEn: 'Cross-district access granted via patient OTP; reviewed Sylhet HbA1c & Serum Creatinine.',
    actionBn: 'রোগীর ওটিপি সম্মতিতে আন্তঃজেলা অ্যাক্সেস; সিলেটের এইচবিএ১সি ও ক্রিয়েটিনিন রিপোর্ট দেখা হয়েছে।',
    outcome: 'Granted',
    scopeUsed: 'full_clinical',
  },
];

const DIAGNOSTIC_QUERY_ALIASES: Record<string, string[]> = {
  CBC: ['cbc', 'esr', 'complete blood', 'blood count', 'সিবিসি'],
  NS1: ['ns1', 'dengue', 'ডেঙ্গু', 'এনএস১'],
  ECG: ['ecg', 'ekg', '12-lead', 'ইসিজি'],
  CXR: ['cxr', 'chest x-ray', 'x-ray', 'xray', 'এক্স-রে'],
  HBA1C: ['hba1c', 'a1c', 'glycated', 'এইচবিএ১সি'],
  CREAT: ['creat', 'creatinine', 'serum creatinine', 'ক্রিয়েটিনিন'],
  'USG-OBS': ['usg', 'ultrasound', 'obstetric', 'আল্ট্রাসাউন্ড'],
  LIPID: ['lipid', 'cholesterol', 'লিপিড'],
  FBG: ['fbg', 'fasting blood', 'glucose', 'সুগার'],
};

function matchesDiagnosticQuery(test: PatientDiagnosticRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return false;
  const codeLower = test.testCode.toLowerCase();
  const nameLower = test.testName.toLowerCase();
  const nameBnLower = test.testNameBn.toLowerCase();

  if (
    codeLower === normalizedQuery ||
    codeLower.includes(normalizedQuery) ||
    nameLower.includes(normalizedQuery) ||
    nameBnLower.includes(normalizedQuery)
  ) {
    return true;
  }

  const aliases = DIAGNOSTIC_QUERY_ALIASES[test.testCode.toUpperCase()] ?? [];
  return aliases.some(
    (alias) => normalizedQuery.includes(alias) || alias.includes(normalizedQuery)
  );
}

/**
 * Pure helper to detect recent valid diagnostic tests on a patient's Shastho ID record
 * so clinicians can avoid unnecessary duplicate lab orders and save patient costs.
 */
export function checkDuplicateDiagnosticTest(
  patient: PatientRecord,
  queryTestNameOrCode: string
): DuplicateDiagnosticCheckResult {
  const normalized = queryTestNameOrCode.trim().toLowerCase();
  if (!normalized) {
    return {
      isDuplicate: false,
      matchedTest: null,
      remainingValidDays: 0,
      estimatedSavingsBdt: 0,
      advisoryEn: 'Select or enter a diagnostic test to check for recent valid reports.',
      advisoryBn: 'সাম্প্রতিক বৈধ রিপোর্ট যাচাই করতে একটি ডায়াগনস্টিক টেস্ট নির্বাচন করুন।',
    };
  }

  const matchingTests = patient.diagnosticHistory
    .filter((test) => matchesDiagnosticQuery(test, normalized))
    .sort((a, b) => a.daysAgo - b.daysAgo);

  const validRecent = matchingTests.find((test) => test.daysAgo <= test.validityWindowDays);
  if (validRecent) {
    const remainingValidDays = Math.max(0, validRecent.validityWindowDays - validRecent.daysAgo);
    return {
      isDuplicate: true,
      matchedTest: validRecent,
      remainingValidDays,
      estimatedSavingsBdt: validRecent.estimatedCostBdt,
      advisoryEn: `Recent valid ${validRecent.testName} found (${validRecent.performedDate} at ${validRecent.performedAt}), valid for ${remainingValidDays} more day(s). Reviewing the existing report avoids unnecessary repeat billing (~${validRecent.estimatedCostBdt} BDT saved) unless acute clinical change requires re-testing.`,
      advisoryBn: `সাম্প্রতিক বৈধ ${validRecent.testNameBn} রিপোর্ট পাওয়া গেছে (${validRecent.performedDate}, ${validRecent.performedAt}), আরও ${remainingValidDays} দিন কার্যকর। জরুরি ক্লিনিক্যাল পরিবর্তন না থাকলে পূর্বের রিপোর্ট ব্যবহার করলে অপ্রয়োজনীয় খরচ (~${validRecent.estimatedCostBdt} টাকা) সাশ্রয় হবে।`,
    };
  }

  const latestExpired = matchingTests[0] ?? null;
  if (latestExpired) {
    return {
      isDuplicate: false,
      matchedTest: latestExpired,
      remainingValidDays: 0,
      estimatedSavingsBdt: 0,
      advisoryEn: `A previous ${latestExpired.testName} was done ${latestExpired.daysAgo} days ago (outside its ${latestExpired.validityWindowDays}-day validity window). Ordering a fresh test is appropriate if clinically indicated.`,
      advisoryBn: `পূর্বের ${latestExpired.testNameBn} টেস্ট ${latestExpired.daysAgo} দিন আগে করা হয়েছিল (${latestExpired.validityWindowDays} দিনের মেয়াদ উত্তীর্ণ)। চিকিৎসকের পরামর্শে নতুন টেস্ট করা যেতে পারে।`,
    };
  }

  return {
    isDuplicate: false,
    matchedTest: null,
    remainingValidDays: 0,
    estimatedSavingsBdt: 0,
    advisoryEn:
      'No recent duplicate found on this Shastho ID; safe to order if clinically indicated.',
    advisoryBn:
      'এই স্বাস্থ্য আইডিতে সাম্প্রতিক কোনো ডুপ্লিকেট টেস্ট নেই; চিকিৎসকের পরামর্শ অনুযায়ী অর্ডার করা যাবে।',
  };
}

/** Checks whether an active consent grant exists for a patient (optionally filtered by grantee role & allowed scopes). */
export function hasActiveConsent(
  grants: ConsentGrant[],
  patientId: string,
  role?: ConsentGranteeRole,
  allowedScopes?: ConsentScope[]
): ConsentGrant | undefined {
  return grants.find(
    (g) =>
      g.patientId === patientId &&
      g.status === 'Active' &&
      (role === undefined || g.granteeRole === role) &&
      (allowedScopes === undefined || allowedScopes.includes(g.scope))
  );
}

/* ============================================================================
   Feature 5 — Nearest Medicine Shop & Medication Safety Screening (Round 1)
   100% Static Verified Clinical Reference Database + Pure Deterministic Engine
   STRICT GUARDRAIL: Never independently authorizes medication use, recommends
   dosage changes, or substitutes prescribed medicines.
   ============================================================================ */

const VERIFIED_REF_SOURCE = 'DGDA / BNF Verified Reference (Simulated Round 1)';

const SCREENING_DISCLAIMER_EN =
  'Clinical Safety Guardrail: This screening uses a static verified medication reference database (simulated Round 1) for decision support only. ShasthoSetu NEVER independently authorizes medication use, recommends dosage changes, or substitutes prescribed medicines. Always confirm with a licensed physician or pharmacist.';

const SCREENING_DISCLAIMER_BN =
  'ক্লিনিক্যাল নিরাপত্তা নীতিমালা: এই স্ক্রিনিং কেবল তথ্য-সহায়তার জন্য স্ট্যাটিক যাচাইকৃত ওষুধ রেফারেন্স ডেটাবেস (সিমুলেটেড রাউন্ড ১) ব্যবহার করে। স্বাস্থ্যসেতু কখনোই স্বতন্ত্রভাবে ওষুধ গ্রহণের অনুমোদন দেয় না, ডোজ পরিবর্তনের পরামর্শ দেয় না বা নির্ধারিত ওষুধ পরিবর্তন করে না। সর্বদা নিবন্ধিত চিকিৎসক বা ফার্মাসিস্টের সাথে নিশ্চিত হন।';

export const VERIFIED_MEDICATION_SAFETY_DB: Record<string, MedicationSafetyReference> = {
  paracetamol: {
    genericKey: 'paracetamol',
    displayName: 'Paracetamol 665mg (Extended Release)',
    drugClassEn: 'Analgesic & Antipyretic (Non-NSAID)',
    drugClassBn: 'জ্বর ও ব্যথানাশক (নন-এনএসএআইডি)',
    allergenTags: ['paracetamol', 'acetaminophen'],
    minAgeYears: 12,
    geriatricCautionAge: 75,
    ageNoteEn:
      '665mg extended-release tablets are formulated for ages 12+ only; pediatric patients require age-appropriate formulations reviewed by a physician or pharmacist.',
    ageNoteBn:
      '৬৬৫ মিগ্রা এক্সটেন্ডেড-রিলিজ ট্যাবলেট ১২ বছর ও তার বেশি বয়সীদের জন্য; শিশুদের ক্ষেত্রে চিকিৎসক বা ফার্মাসিস্টের তত্ত্বাবধানে উপযুক্ত ফর্মুলেশন প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'paracetamol',
        severity: 'high',
        noteEn:
          'Duplicate paracetamol-containing therapy detected; a pharmacist must review total daily intake to prevent liver toxicity.',
        noteBn:
          'চলমান ওষুধে ইতিমধ্যে প্যারাসিটামল রয়েছে; লিভারের ক্ষতি এড়াতে ফার্মাসিস্টের মাধ্যমে দৈনিক মোট মাত্রা যাচাই জরুরি।',
      },
      {
        keyword: 'napa',
        severity: 'high',
        noteEn:
          'Active regimen already includes Napa (Paracetamol); avoid duplicate dispensing without pharmacist verification.',
        noteBn:
          'চলমান ওষুধে ইতিমধ্যে নাপা (প্যারাসিটামল) রয়েছে; ফার্মাসিস্টের যাচাই ছাড়া দ্বৈত গ্রহণ এড়িয়ে চলুন।',
      },
      {
        keyword: 'warfarin',
        severity: 'moderate',
        noteEn:
          'Regular prolonged paracetamol use may enhance warfarin anticoagulant effect; physician/pharmacist review recommended.',
        noteBn:
          'দীর্ঘমেয়াদি প্যারাসিটামল ব্যবহারে ওয়ারফারিনের প্রভাব বাড়তে পারে; চিকিৎসক/ফার্মাসিস্টের পরামর্শ নিন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'liver',
        severity: 'contraindicated',
        noteEn: 'Severe hepatic impairment requires physician evaluation prior to paracetamol use.',
        noteBn: 'গুরুতর লিভার রোগে প্যারাসিটামল গ্রহণের আগে চিকিৎসকের মূল্যায়ন আবশ্যক।',
      },
      {
        keyword: 'hepatic',
        severity: 'contraindicated',
        noteEn: 'Documented hepatic condition requires prescriber review before dispensing.',
        noteBn: 'লিভারের জটিলতার কারণে চিকিৎসকের পর্যালোচনা প্রয়োজন।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Generally preferred antipyretic/analgesic reference option in pregnancy when clinically indicated; confirm with obstetrician or pharmacist.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় প্রয়োজনে সাধারণত অগ্রাধিকারযোগ্য জ্বর ও ব্যথানাশক রেফারেন্স ওষুধ; প্রসূতি চিকিৎসক বা ফার্মাসিস্টের সাথে নিশ্চিত হন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  oral_rehydration_salts: {
    genericKey: 'oral_rehydration_salts',
    displayName: 'Oral Rehydration Salts (WHO Formula)',
    drugClassEn: 'Electrolyte & Oral Rehydration Therapy',
    drugClassBn: 'ইলেকট্রোলাইট ও ওরাল রিহাইড্রেশন স্যালাইন',
    allergenTags: [],
    ageNoteEn:
      'Suitable across age groups with accurate WHO dilution in clean drinking water; confirm preparation guidance with a pharmacist.',
    ageNoteBn:
      'সঠিক পরিমাপে নিরাপদ পানিতে গুলে সব বয়সে ব্যবহারযোগ্য; প্রস্তুতিবিধি ফার্মাসিস্টের সাথে নিশ্চিত করুন।',
    interactingMedKeywords: [],
    contraindicatedConditions: [
      {
        keyword: 'kidney',
        severity: 'caution',
        noteEn:
          'Severe renal impairment requires physician oversight regarding sodium and potassium intake.',
        noteBn: 'গুরুতর কিডনি রোগে সোডিয়াম ও পটাশিয়াম গ্রহণের বিষয়ে চিকিৎসকের পরামর্শ প্রয়োজন।',
      },
      {
        keyword: 'renal',
        severity: 'caution',
        noteEn: 'Renal impairment warrants clinician review of electrolyte load.',
        noteBn: 'কিডনির সমস্যায় ইলেকট্রোলাইট গ্রহণে চিকিৎসকের পরামর্শ আবশ্যক।',
      },
      {
        keyword: 'hypertension',
        severity: 'caution',
        noteEn:
          'Patients with Stage 2 hypertension should verify sodium intake with a pharmacist or physician when using multiple ORS sachets.',
        noteBn:
          'উচ্চ রক্তচাপের রোগীদের একাধিক স্যালাইন গ্রহণের আগে সোডিয়াম মাত্রা নিয়ে চিকিৎসক বা ফার্মাসিস্টের পরামর্শ নেওয়া উচিত।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Generally compatible for hydration support during pregnancy; confirm with antenatal clinician if hypertension or swelling is present.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় পানিশূন্যতা রোধে সাধারণত উপযোগী; উচ্চ রক্তচাপ বা ফোলা থাকলে চিকিৎসকের সাথে পরামর্শ করুন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  omeprazole: {
    genericKey: 'omeprazole',
    displayName: 'Omeprazole 20mg',
    drugClassEn: 'Proton Pump Inhibitor (Acid Reducer)',
    drugClassBn: 'প্রোটন পাম্প ইনহিবিটর (গ্যাস্ট্রিক অ্যাসিড নিয়ন্ত্রক)',
    allergenTags: ['omeprazole', 'ppi', 'benzimidazole'],
    minAgeYears: 12,
    geriatricCautionAge: 65,
    ageNoteEn:
      '20mg delayed-release capsule is generally for ages 12+; long-term use in older adults (65+) warrants periodic physician review.',
    ageNoteBn:
      '২০ মিগ্রা ক্যাপসুল সাধারণত ১২+ বছর বয়সীদের জন্য; বয়োজ্যেষ্ঠদের (৬৫+) দীর্ঘমেয়াদি ব্যবহারে চিকিৎসকের পর্যালোচনা প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'clopidogrel',
        severity: 'high',
        noteEn:
          'Omeprazole inhibits CYP2C19 activation of clopidogrel, potentially lowering antiplatelet protection. Physician review required.',
        noteBn:
          'ওমিপ্রাজল ক্লোপিডোগ্রেলের কার্যকারিতা কমাতে পারে; চিকিৎসকের পর্যালোচনা আবশ্যক।',
      },
      {
        keyword: 'iron',
        severity: 'moderate',
        noteEn:
          'Acid suppression can modestly reduce oral iron absorption; ask pharmacist for guidance aligned with prescriber plan.',
        noteBn:
          'পাকস্থলীর অ্যাসিড কমে যাওয়ায় আয়রন শোষণ কিছুটা কমতে পারে; ফার্মাসিস্টের পরামর্শ নিন।',
      },
      {
        keyword: 'folison',
        severity: 'moderate',
        noteEn:
          'Co-use with iron supplements (Folison) may reduce iron absorption; confirm timing with pharmacist.',
        noteBn: 'আয়রন সাপ্লিমেন্টের (ফলিসন) সাথে একত্রে সেবনে শোষণ কমতে পারে; ফার্মাসিস্টের পরামর্শ নিন।',
      },
      {
        keyword: 'warfarin',
        severity: 'moderate',
        noteEn: 'May alter warfarin clearance; clinician monitoring advised.',
        noteBn: 'ওয়ারফারিনের বিপাক প্রভাবিত করতে পারে; চিকিৎসকের পর্যবেক্ষণ প্রয়োজন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'liver',
        severity: 'caution',
        noteEn: 'Moderate-to-severe hepatic impairment requires prescriber oversight.',
        noteBn: 'লিভার রোগে চিকিৎসকের তত্ত্বাবধানে ব্যবহার করা উচিত।',
      },
    ],
    pregnancyCategory: 'caution_physician_review',
    pregnancyNoteEn:
      'Use during pregnancy only after obstetrician review when benefits outweigh risks.',
    pregnancyNoteBn: 'গর্ভাবস্থায় কেবল প্রসূতি চিকিৎসকের পর্যালোচনা ও নির্দেশনা অনুযায়ী গ্রহণযোগ্য।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  amlodipine_olmesartan: {
    genericKey: 'amlodipine_olmesartan',
    displayName: 'Amlodipine 5mg + Olmesartan 20mg',
    drugClassEn: 'Antihypertensive Combination (CCB + ARB)',
    drugClassBn: 'উচ্চ রক্তচাপ নিয়ন্ত্রক সমন্বয় (সিসিবি + এআরবি)',
    allergenTags: ['amlodipine', 'olmesartan', 'arb', 'dihydropyridine'],
    minAgeYears: 18,
    geriatricCautionAge: 70,
    ageNoteEn:
      'Adult fixed-dose antihypertensive (18+); monitor orthostatic blood pressure in older adults (70+) with prescribing clinician.',
    ageNoteBn:
      'প্রাপ্তবয়স্কদের (১৮+) উচ্চ রক্তচাপের সমন্বিত ওষুধ; ৭০+ বয়সীদের ক্ষেত্রে চিকিৎসকের তত্ত্বাবধানে রক্তচাপ পর্যবেক্ষণ প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'ibuprofen',
        severity: 'high',
        noteEn:
          'NSAIDs (Ibuprofen) blunt Olmesartan blood-pressure control and increase acute kidney injury risk.',
        noteBn:
          'এনএসএআইডি (আইবুপ্রোফেন) ওলমেসার্টানের কার্যকারিতা কমায় এবং কিডনি ক্ষতির ঝুঁকি বাড়ায়।',
      },
      {
        keyword: 'naproxen',
        severity: 'high',
        noteEn:
          'NSAIDs (Naproxen) reduce antihypertensive effect and elevate renal injury risk with ARBs.',
        noteBn: 'এনএসএআইডি (ন্যাপ্রোক্সেন) রক্তচাপ নিয়ন্ত্রণ ব্যাহত করে এবং কিডনির ঝুঁকি বাড়ায়।',
      },
      {
        keyword: 'bizoran',
        severity: 'moderate',
        noteEn:
          'Already listed in active medications; pharmacist must confirm scheduled refill and prevent duplicate dosing.',
        noteBn:
          'চলমান ওষুধে ইতিমধ্যে তালিকাভুক্ত; নির্ধারিত রিফিল নিশ্চিত করতে ও দ্বৈত গ্রহণ এড়াতে ফার্মাসিস্ট যাচাই করবেন।',
      },
      {
        keyword: 'amlodipine',
        severity: 'high',
        noteEn:
          'Active regimen already includes Amlodipine; verify against duplicate calcium-channel blocker therapy with physician.',
        noteBn:
          'চলমান ওষুধে ইতিমধ্যে অ্যামলোডিপিন রয়েছে; দ্বৈত ওষুধ এড়াতে চিকিৎসকের সাথে যাচাই জরুরি।',
      },
      {
        keyword: 'potassium',
        severity: 'high',
        noteEn: 'Olmesartan with potassium supplements increases hyperkalemia risk.',
        noteBn: 'ওলমেসার্টানের সাথে পটাশিয়াম গ্রহণে রক্তে পটাশিয়াম বৃদ্ধির ঝুঁকি থাকে।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'kidney',
        severity: 'caution',
        noteEn: 'Renal impairment requires physician monitoring of serum creatinine and potassium.',
        noteBn: 'কিডনি জটিলতায় ক্রিয়েটিনিন ও পটাশিয়াম পর্যবেক্ষণসহ চিকিৎসকের পরামর্শ আবশ্যক।',
      },
      {
        keyword: 'renal',
        severity: 'caution',
        noteEn: 'ARB therapy requires physician review of renal function tests.',
        noteBn: 'এআরবি ওষুধের ক্ষেত্রে কিডনি রিপোর্ট চিকিৎসকের পর্যালোচনা প্রয়োজন।',
      },
      {
        keyword: 'hypotension',
        severity: 'contraindicated',
        noteEn: 'Avoid in severe hypotension; requires immediate physician evaluation.',
        noteBn: 'অতিরিক্ত নিম্ন রক্তচাপে নিষেধাজ্ঞা; চিকিৎসকের মূল্যায়ন আবশ্যক।',
      },
    ],
    pregnancyCategory: 'avoid_in_pregnancy',
    pregnancyNoteEn:
      'HIGH ALERT: Angiotensin receptor blockers (Olmesartan) carry serious fetal toxicity risks in pregnancy and must be avoided. Immediate physician review required.',
    pregnancyNoteBn:
      'উচ্চ সতর্কতা: ওলমেসার্টান (এআরবি) গর্ভাবস্থায় ভ্রূণের জন্য মারাত্মক ঝুঁকিপূর্ণ এবং পরিহার করা আবশ্যক। অবিলম্বে চিকিৎসকের পরামর্শ নিন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  amlodipine: {
    genericKey: 'amlodipine',
    displayName: 'Amlodipine 5mg',
    drugClassEn: 'Calcium Channel Blocker (Antihypertensive)',
    drugClassBn: 'ক্যালসিয়াম চ্যানেল ব্লকার (উচ্চ রক্তচাপ নিয়ন্ত্রক)',
    allergenTags: ['amlodipine', 'dihydropyridine'],
    minAgeYears: 18,
    geriatricCautionAge: 70,
    ageNoteEn:
      'Standard 5mg tablet is for adult hypertension (18+); geriatric patients (70+) require prescriber monitoring.',
    ageNoteBn:
      '৫ মিগ্রা ট্যাবলেট প্রাপ্তবয়স্কদের (১৮+) জন্য; ৭০+ বয়সীদের ক্ষেত্রে চিকিৎসকের পর্যবেক্ষণ প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'bizoran',
        severity: 'high',
        noteEn:
          'Duplicate Amlodipine alert: active regimen includes Bizoran (Amlodipine + Olmesartan). Pharmacist and physician review required.',
        noteBn:
          'দ্বৈত অ্যামলোডিপিন সতর্কতা: চলমান ওষুধে বিজোরান (অ্যামলোডিপিন + ওলমেসার্টান) রয়েছে। চিকিৎসক ও ফার্মাসিস্টের যাচাই আবশ্যক।',
      },
      {
        keyword: 'amlodipine',
        severity: 'high',
        noteEn: 'Duplicate Amlodipine detected in active medications; confirm with prescriber.',
        noteBn: 'চলমান ওষুধে ইতিমধ্যে অ্যামলোডিপিন রয়েছে; চিকিৎসকের সাথে নিশ্চিত হন।',
      },
      {
        keyword: 'atorvastatin',
        severity: 'moderate',
        noteEn:
          'Co-administration with statins (Atorvastatin/Atova) is common under cardiology care; pharmacist should confirm prescribed regimen.',
        noteBn:
          'স্ট্যাটিনের (অ্যাটোরভাস্ট্যাটিন) সাথে একত্রে সেবনে কার্ডিওলজি প্রেসক্রিপশন অনুযায়ী ফার্মাসিস্টের যাচাই প্রয়োজন।',
      },
      {
        keyword: 'atova',
        severity: 'moderate',
        noteEn: 'Active regimen includes Atova (Atorvastatin); confirm cardiology prescription details.',
        noteBn: 'চলমান ওষুধে অ্যাটোভা রয়েছে; হৃদরোগ বিশেষজ্ঞের প্রেসক্রিপশন অনুযায়ী যাচাই করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'hypotension',
        severity: 'contraindicated',
        noteEn: 'Avoid in severe hypotension or cardiogenic shock without specialist evaluation.',
        noteBn: 'তীব্র নিম্ন রক্তচাপে বিশেষজ্ঞের পরামর্শ ছাড়া গ্রহণ নিষিদ্ধ।',
      },
      {
        keyword: 'liver',
        severity: 'caution',
        noteEn: 'Hepatic impairment slows Amlodipine clearance; requires physician oversight.',
        noteBn: 'লিভার রোগে ওষুধের বিপাক ধীর হয়; চিকিৎসকের তত্ত্বাবধান প্রয়োজন।',
      },
    ],
    pregnancyCategory: 'caution_physician_review',
    pregnancyNoteEn:
      'Antihypertensive choice in pregnancy requires obstetrician approval; do not initiate or change without physician review.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় উচ্চ রক্তচাপের ওষুধ প্রসূতি চিকিৎসকের অনুমোদন সাপেক্ষে নির্ধারিত হয়।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  metformin: {
    genericKey: 'metformin',
    displayName: 'Metformin Hydrochloride 500mg',
    drugClassEn: 'Biguanide Antidiabetic',
    drugClassBn: 'বিগুয়ানাইড ডায়াবেটিস ওষুধ',
    allergenTags: ['metformin', 'biguanide'],
    minAgeYears: 10,
    geriatricCautionAge: 65,
    ageNoteEn:
      'Generally indicated for ages 10+ under medical supervision; older adults (65+) require periodic kidney function review by a physician.',
    ageNoteBn:
      'চিকিৎসকের তত্ত্বাবধানে ১০+ বয়সীদের জন্য; ৬৫+ বয়সীদের ক্ষেত্রে নিয়মিত কিডনি পরীক্ষা ও চিকিৎসকের পর্যালোচনা প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'ciprofloxacin',
        severity: 'high',
        noteEn:
          'Fluoroquinolones (Ciprofloxacin) with Metformin can cause severe blood sugar fluctuations (hypoglycemia or hyperglycemia).',
        noteBn:
          'সিপ্রোফ্লক্সাসিনের সাথে মেটফরমিন সেবনে রক্তের শর্করার মারাত্মক ওঠানামা হতে পারে।',
      },
      {
        keyword: 'ibuprofen',
        severity: 'moderate',
        noteEn:
          'NSAIDs can reduce renal clearance and increase Metformin accumulation risk; physician/pharmacist review needed.',
        noteBn: 'এনএসএআইডি কিডনির কার্যকারিতা কমিয়ে মেটফরমিন জমার ঝুঁকি বাড়াতে পারে।',
      },
      {
        keyword: 'metformin',
        severity: 'moderate',
        noteEn:
          'Already listed in active medications; pharmacist should verify refill schedule and avoid duplicate supply.',
        noteBn:
          'চলমান ওষুধে ইতিমধ্যে মেটফরমিন রয়েছে; নিয়মিত রিফিল নিশ্চিত করতে ফার্মাসিস্ট যাচাই করবেন।',
      },
      {
        keyword: 'comet',
        severity: 'moderate',
        noteEn: 'Active regimen already lists Comet (Metformin); confirm scheduled refill with pharmacist.',
        noteBn: 'চলমান ওষুধে ইতিমধ্যে কমেট রয়েছে; ফার্মাসিস্টের সাথে রিফিল নিশ্চিত করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'kidney',
        severity: 'contraindicated',
        noteEn:
          'Significant renal impairment increases lactic acidosis risk; physician must verify recent serum creatinine/eGFR.',
        noteBn:
          'কিডনি জটিলতায় ল্যাকটিক অ্যাসিডোসিসের ঝুঁকি থাকে; চিকিৎসককে ক্রিয়েটিনিন রিপোর্ট যাচাই করতে হবে।',
      },
      {
        keyword: 'renal',
        severity: 'contraindicated',
        noteEn: 'Renal impairment requires physician clearance of eGFR prior to Metformin use.',
        noteBn: 'কিডনির সমস্যায় মেটফরমিন গ্রহণের আগে চিকিৎসকের অনুমোদন আবশ্যক।',
      },
      {
        keyword: 'liver',
        severity: 'caution',
        noteEn: 'Hepatic impairment raises lactic acidosis risk; physician review required.',
        noteBn: 'লিভার রোগে ল্যাকটিক অ্যাসিডোসিসের ঝুঁকি থাকায় চিকিৎসকের পর্যালোচনা প্রয়োজন।',
      },
    ],
    pregnancyCategory: 'caution_physician_review',
    pregnancyNoteEn:
      'Use in gestational or pre-existing diabetes during pregnancy requires specialist obstetric/endocrine prescription.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় ডায়াবেটিস নিয়ন্ত্রণে মেটফরমিন ব্যবহারে প্রসূতি ও হরমোন বিশেষজ্ঞের নির্দেশনা আবশ্যক।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  montelukast: {
    genericKey: 'montelukast',
    displayName: 'Montelukast Sodium 10mg',
    drugClassEn: 'Leukotriene Receptor Antagonist (Respiratory)',
    drugClassBn: 'লিউকোট্রিন রিসেপ্টর অ্যান্টাগনিস্ট (শ্বাসতন্ত্র)',
    allergenTags: ['montelukast'],
    minAgeYears: 15,
    ageNoteEn:
      '10mg adult film-coated tablet is intended for ages 15+; younger patients require pediatric chewable/granule formulations prescribed by a physician.',
    ageNoteBn:
      '১০ মিগ্রা ট্যাবলেট ১৫+ বয়সীদের জন্য; ছোট শিশুদের ক্ষেত্রে চিকিৎসকের নির্ধারিত পেডিয়াট্রিক ফর্মুলেশন প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'phenobarbital',
        severity: 'moderate',
        noteEn: 'CYP enzyme inducers may lower Montelukast levels; clinician review advised.',
        noteBn: 'ফেনোবারবিটাল মন্টেলুকাস্টের কার্যকারিতা কমাতে পারে; চিকিৎসকের পরামর্শ নিন।',
      },
      {
        keyword: 'rifampicin',
        severity: 'moderate',
        noteEn: 'Rifampicin may reduce Montelukast efficacy; consult prescribing physician.',
        noteBn: 'রিফামপিসিন মন্টেলুকাস্টের মাত্রা কমাতে পারে; চিকিৎসকের সাথে কথা বলুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'depression',
        severity: 'caution',
        noteEn:
          'Reference safety advisory notes mood/neuropsychiatric monitoring; discuss with prescribing physician.',
        noteBn:
          'মানসিক বা মুড পরিবর্তনের সতর্কতার কারণে চিকিৎসকের পর্যবেক্ষণে গ্রহণ করা উচিত।',
      },
    ],
    pregnancyCategory: 'caution_physician_review',
    pregnancyNoteEn:
      'Continue or start during pregnancy only under physician supervision when clinically necessary for asthma control.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় অ্যাজমা নিয়ন্ত্রণে কেবল চিকিৎসকের তত্ত্বাবধানে ব্যবহারযোগ্য।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  atorvastatin: {
    genericKey: 'atorvastatin',
    displayName: 'Atorvastatin 10mg',
    drugClassEn: 'HMG-CoA Reductase Inhibitor (Statin)',
    drugClassBn: 'স্ট্যাটিন (কোলেস্টেরল নিয়ন্ত্রক)',
    allergenTags: ['atorvastatin', 'statin'],
    minAgeYears: 18,
    geriatricCautionAge: 70,
    ageNoteEn:
      'Adult lipid-lowering therapy (18+); monitor for muscle symptoms in older adults (70+) with physician.',
    ageNoteBn:
      'প্রাপ্তবয়স্কদের (১৮+) কোলেস্টেরল নিয়ন্ত্রক ওষুধ; ৭০+ বয়সীদের পেশি ব্যথার লক্ষণ চিকিৎসকের সাথে পর্যালোচনা করুন।',
    interactingMedKeywords: [
      {
        keyword: 'azithromycin',
        severity: 'moderate',
        noteEn:
          'Macrolide antibiotics with statins warrant pharmacist/physician review for rare myopathy risk.',
        noteBn:
          'ম্যাক্রোলাইড অ্যান্টিবায়োটিক ও স্ট্যাটিন একত্রে গ্রহণে পেশির পার্শ্বপ্রতিক্রিয়া এড়াতে ফার্মাসিস্টের যাচাই প্রয়োজন।',
      },
      {
        keyword: 'zimax',
        severity: 'moderate',
        noteEn: 'Co-use with Zimax (Azithromycin) warrants pharmacist and prescriber review.',
        noteBn: 'জিম্যাক্সের সাথে একত্রে সেবনে চিকিৎসক ও ফার্মাসিস্টের পর্যালোচনা প্রয়োজন।',
      },
      {
        keyword: 'atova',
        severity: 'moderate',
        noteEn: 'Already active in patient regimen; confirm routine refill and avoid duplicate supply.',
        noteBn: 'চলমান ওষুধে ইতিমধ্যে অ্যাটোভা রয়েছে; নিয়মিত রিফিল নিশ্চিত করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'liver',
        severity: 'contraindicated',
        noteEn: 'Active hepatic disease is a contraindication to statin therapy; physician evaluation required.',
        noteBn: 'সক্রিয় লিভার রোগে স্ট্যাটিন নিষিদ্ধ; চিকিৎসকের মূল্যায়ন আবশ্যক।',
      },
    ],
    pregnancyCategory: 'avoid_in_pregnancy',
    pregnancyNoteEn:
      'HIGH ALERT: Statins (Atorvastatin) are generally avoided during pregnancy. Immediate physician review required.',
    pregnancyNoteBn:
      'উচ্চ সতর্কতা: গর্ভাবস্থায় স্ট্যাটিন (অ্যাটোরভাস্ট্যাটিন) পরিহার করা হয়। চিকিৎসকের পরামর্শ আবশ্যক।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  iron_folic_acid: {
    genericKey: 'iron_folic_acid',
    displayName: 'Ferrous Fumarate + Folic Acid',
    drugClassEn: 'Hematinic / Maternal Micronutrient Supplement',
    drugClassBn: 'আয়রন ও ফলিক অ্যাসিড সাপ্লিমেন্ট',
    allergenTags: ['iron', 'folic acid'],
    minAgeYears: 12,
    ageNoteEn:
      'Adult/adolescent prenatal tablet (12+); keep iron tablets strictly out of reach of young children.',
    ageNoteBn:
      '১২+ বয়সীদের জন্য প্রসবপূর্ব ও রক্তস্বল্পতার ট্যাবলেট; ছোট শিশুদের নাগালের বাইরে রাখুন।',
    interactingMedKeywords: [
      {
        keyword: 'ciprofloxacin',
        severity: 'high',
        noteEn:
          'Oral iron strongly reduces Ciprofloxacin absorption via chelation; pharmacist guidance on separation required.',
        noteBn:
          'আয়রন সিপ্রোফ্লক্সাসিনের শোষণ মারাত্মকভাবে কমিয়ে দেয়; ফার্মাসিস্টের পরামর্শ আবশ্যক।',
      },
      {
        keyword: 'calbo',
        severity: 'moderate',
        noteEn:
          'Calcium supplements (Calbo-D) taken at the exact same time can reduce iron uptake; ask pharmacist about mealtime spacing per physician plan.',
        noteBn:
          'ক্যালসিয়ামের (ক্যালবো-ডি) সাথে ঠিক একসাথে খেলে আয়রন শোষণ কমতে পারে; ফার্মাসিস্টের কাছ থেকে সময়ের ব্যবধান জেনে নিন।',
      },
      {
        keyword: 'calcium',
        severity: 'moderate',
        noteEn: 'Calcium may decrease iron absorption if taken simultaneously; confirm spacing with pharmacist.',
        noteBn: 'একসাথে সেবনে ক্যালসিয়াম আয়রন শোষণ কমাতে পারে; ফার্মাসিস্টের পরামর্শ নিন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'thalassemia',
        severity: 'contraindicated',
        noteEn: 'Iron-overload / thalassemia conditions require hematologist evaluation before iron supplements.',
        noteBn: 'থ্যালাসেমিয়া বা আয়রন আধিক্যে বিশেষজ্ঞ চিকিৎসকের অনুমোদন ছাড়া আয়রন নেওয়া যাবে না।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Standard antenatal micronutrient reference category; confirm ongoing schedule with obstetrician or midwife.',
    pregnancyNoteBn:
      'প্রসবপূর্ব যত্নের নিয়মিত রেফারেন্স সাপ্লিমেন্ট; প্রসূতি চিকিৎসকের নির্ধারিত সূচি অনুযায়ী গ্রহণ করুন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  calcium_vitamin_d: {
    genericKey: 'calcium_vitamin_d',
    displayName: 'Calcium 500mg + Vitamin D3',
    drugClassEn: 'Mineral & Vitamin Supplement',
    drugClassBn: 'ক্যালসিয়াম ও ভিটামিন ডি৩ সাপ্লিমেন্ট',
    allergenTags: ['calcium', 'vitamin d'],
    minAgeYears: 12,
    ageNoteEn: 'Standard 500mg tablet for ages 12+ with pharmacist or clinician review.',
    ageNoteBn: '১২+ বয়সীদের জন্য ৫০০ মিগ্রা ট্যাবলেট; চিকিৎসক বা ফার্মাসিস্টের পরামর্শে গ্রহণ করুন।',
    interactingMedKeywords: [
      {
        keyword: 'ciprofloxacin',
        severity: 'high',
        noteEn:
          'Calcium chelates fluoroquinolones (Ciprofloxacin) and significantly lowers antibiotic absorption.',
        noteBn: 'ক্যালসিয়াম সিপ্রোফ্লক্সাসিনের শোষণ উল্লেখযোগ্যভাবে কমিয়ে দেয়।',
      },
      {
        keyword: 'folison',
        severity: 'moderate',
        noteEn:
          'Active regimen includes Folison (Iron); ask pharmacist about spacing calcium and iron tablets.',
        noteBn:
          'চলমান ওষুধে ফলিসন (আয়রন) রয়েছে; ক্যালসিয়াম ও আয়রন সেবনের সময়ের ব্যবধান ফার্মাসিস্টের সাথে নিশ্চিত করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'kidney stone',
        severity: 'caution',
        noteEn: 'History of kidney stones or hypercalcemia warrants physician review.',
        noteBn: 'কিডনিতে পাথর বা হাইপারক্যালসেমিয়ার ইতিহাস থাকলে চিকিৎসকের পরামর্শ নিন।',
      },
      {
        keyword: 'renal',
        severity: 'caution',
        noteEn: 'Renal impairment requires physician oversight of calcium and vitamin D intake.',
        noteBn: 'কিডনি জটিলতায় ক্যালসিয়াম ও ভিটামিন ডি গ্রহণে চিকিৎসকের পর্যবেক্ষণ প্রয়োজন।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Commonly recommended antenatal supplement; confirm timing alongside iron tablets with clinician or pharmacist.',
    pregnancyNoteBn:
      'প্রসবপূর্ব যত্নে প্রচলিত সাপ্লিমেন্ট; আয়রন ট্যাবলেটের সাথে সময়ের সমন্বয় চিকিৎসক বা ফার্মাসিস্টের কাছ থেকে জেনে নিন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  amoxicillin: {
    genericKey: 'amoxicillin',
    displayName: 'Amoxicillin 500mg',
    drugClassEn: 'Beta-Lactam Antibiotic (Penicillin Class)',
    drugClassBn: 'বিটা-ল্যাকটাম অ্যান্টিবায়োটিক (পেনিসিলিন গ্রুপ)',
    allergenTags: ['penicillin', 'amoxicillin', 'beta-lactam', 'ampicillin'],
    minAgeYears: 12,
    geriatricCautionAge: 75,
    ageNoteEn:
      '500mg adult capsule is intended for ages 12+; younger children require weight-based pediatric suspension prescribed by a physician.',
    ageNoteBn:
      '৫০০ মিগ্রা ক্যাপসুল ১২+ বয়সীদের জন্য; শিশুদের জন্য চিকিৎসকের নির্ধারিত ওজন-ভিত্তিক সাসপেনশন প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'warfarin',
        severity: 'high',
        noteEn: 'May elevate INR / bleeding risk with warfarin; physician monitoring required.',
        noteBn: 'ওয়ারফারিনের সাথে রক্তপাতের ঝুঁকি বাড়াতে পারে; চিকিৎসকের পর্যবেক্ষণ আবশ্যক।',
      },
      {
        keyword: 'methotrexate',
        severity: 'high',
        noteEn: 'Penicillins may reduce methotrexate clearance; specialist review required.',
        noteBn: 'মেথোট্রেক্সেটের নিষ্কাশন কমিয়ে বিষক্রিয়ার ঝুঁকি বাড়াতে পারে।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'kidney',
        severity: 'caution',
        noteEn: 'Severe renal impairment requires physician evaluation of antibiotic plan.',
        noteBn: 'গুরুতর কিডনি জটিলতায় চিকিৎসকের পর্যালোচনা আবশ্যক।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Often prescribed when clinically necessary in pregnancy, ONLY after confirming no Penicillin allergy and under physician prescription.',
    pregnancyNoteBn:
      'পেনিসিলিন অ্যালার্জি না থাকলে চিকিৎসকের প্রেসক্রিপশন অনুযায়ী গর্ভাবস্থায় ব্যবহৃত হতে পারে।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  ibuprofen: {
    genericKey: 'ibuprofen',
    displayName: 'Ibuprofen 400mg',
    drugClassEn: 'NSAID (Non-Steroidal Anti-Inflammatory Drug)',
    drugClassBn: 'এনএসএআইডি (প্রদাহ ও ব্যথানাশক)',
    allergenTags: ['nsaid', 'ibuprofen', 'aspirin', 'naproxen', 'diclofenac'],
    minAgeYears: 12,
    geriatricCautionAge: 60,
    ageNoteEn:
      '400mg adult tablet is for ages 12+; adults aged 60+ carry elevated GI bleeding, blood pressure, and kidney risks with NSAIDs. Physician or pharmacist review is essential.',
    ageNoteBn:
      '৪০০ মিগ্রা ট্যাবলেট ১২+ বয়সীদের জন্য; ৬০+ বয়সীদের ক্ষেত্রে এনএসএআইডি থেকে পাকস্থলীর রক্তক্ষরণ, উচ্চ রক্তচাপ ও কিডনির ঝুঁকি বেশি। চিকিৎসক বা ফার্মাসিস্টের পর্যালোচনা জরুরি।',
    interactingMedKeywords: [
      {
        keyword: 'aspirin',
        severity: 'high',
        noteEn: 'Increases GI bleeding risk and may interfere with low-dose aspirin cardioprotection.',
        noteBn: 'পাকস্থলীতে রক্তক্ষরণের ঝুঁকি বাড়ায় এবং অ্যাসপিরিনের কার্যকারিতা ব্যাহত করতে পারে।',
      },
      {
        keyword: 'bizoran',
        severity: 'high',
        noteEn:
          'Co-use with Bizoran (Amlodipine + Olmesartan) blunts BP control and significantly elevates acute kidney injury risk.',
        noteBn:
          'বিজোরানের (অ্যামলোডিপিন + ওলমেসার্টান) সাথে সেবনে রক্তচাপ নিয়ন্ত্রণ ব্যাহত হয় এবং তীব্র কিডনি ক্ষতির ঝুঁকি বাড়ে।',
      },
      {
        keyword: 'olmesartan',
        severity: 'high',
        noteEn: 'NSAIDs with ARBs (Olmesartan) raise nephrotoxicity risk and reduce BP control.',
        noteBn: 'এআরবি ওষুধের সাথে এনএসএআইডি কিডনির ঝুঁকি বাড়ায় ও রক্তচাপ নিয়ন্ত্রণে বিঘ্ন ঘটায়।',
      },
      {
        keyword: 'amlodipine',
        severity: 'moderate',
        noteEn: 'NSAIDs may blunt blood-pressure-lowering effect of Amlodipine.',
        noteBn: 'এনএসএআইডি অ্যামলোডিপিনের রক্তচাপ কমানোর প্রভাব হ্রাস করতে পারে।',
      },
      {
        keyword: 'metformin',
        severity: 'moderate',
        noteEn:
          'NSAID-associated renal strain can affect Metformin safety; confirm with physician/pharmacist.',
        noteBn: 'এনএসএআইডি-জনিত কিডনির চাপ মেটফরমিনের নিরাপত্তায় প্রভাব ফেলতে পারে।',
      },
      {
        keyword: 'comet',
        severity: 'moderate',
        noteEn: 'Active regimen includes Comet (Metformin); review kidney safety before NSAID use.',
        noteBn: 'চলমান ওষুধে কমেট রয়েছে; এনএসএআইডি গ্রহণের আগে কিডনির নিরাপত্তা যাচাই জরুরি।',
      },
      {
        keyword: 'warfarin',
        severity: 'high',
        noteEn: 'Major gastrointestinal bleeding risk when combined with anticoagulants.',
        noteBn: 'রক্ত পাতলা করার ওষুধের সাথে সেবনে গুরুতর রক্তক্ষরণের ঝুঁকি।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'dengue',
        severity: 'contraindicated',
        noteEn:
          'CRITICAL: NSAIDs (Ibuprofen) are strictly contraindicated in suspected or confirmed Dengue fever due to severe platelet/hemorrhage risk.',
        noteBn:
          'জরুরি সতর্কতা: সন্দেহভাজন বা নিশ্চিত ডেঙ্গু জ্বরে আইবুপ্রোফেন (এনএসএআইডি) সম্পূর্ণ নিষিদ্ধ। মারাত্মক রক্তক্ষরণের ঝুঁকি রয়েছে।',
      },
      {
        keyword: 'ulcer',
        severity: 'contraindicated',
        noteEn: 'History of gastric/peptic ulcer carries high risk of severe GI bleeding with NSAIDs.',
        noteBn: 'গ্যাস্ট্রিক বা পেপটিক আলসারের ইতিহাসে এনএসএআইডি থেকে তীব্র রক্তক্ষরণের উচ্চ ঝুঁকি রয়েছে।',
      },
      {
        keyword: 'asthma',
        severity: 'contraindicated',
        noteEn: 'NSAIDs can trigger severe bronchospasm (NSAID-exacerbated respiratory disease) in asthma patients.',
        noteBn: 'অ্যাজমা রোগীদের ক্ষেত্রে এনএসএআইডি তীব্র শ্বাসকষ্ট সৃষ্টি করতে পারে।',
      },
      {
        keyword: 'hypertension',
        severity: 'caution',
        noteEn: 'NSAIDs promote fluid retention and can worsen Stage 2 hypertension.',
        noteBn: 'এনএসএআইডি রক্তচাপ বাড়াতে এবং উচ্চ রক্তচাপের নিয়ন্ত্রণ নষ্ট করতে পারে।',
      },
      {
        keyword: 'kidney',
        severity: 'contraindicated',
        noteEn: 'NSAIDs risk acute kidney injury in chronic kidney disease.',
        noteBn: 'কিডনি রোগে এনএসএআইডি কিডনির মারাত্মক ক্ষতি করতে পারে।',
      },
    ],
    pregnancyCategory: 'avoid_in_pregnancy',
    pregnancyNoteEn:
      'HIGH ALERT: NSAIDs (Ibuprofen) must be avoided in pregnancy (especially >= 20 weeks / 3rd trimester) due to fetal renal and ductus arteriosus risks. Physician review required.',
    pregnancyNoteBn:
      'উচ্চ সতর্কতা: গর্ভাবস্থায় (বিশেষত ২০ সপ্তাহের পর) আইবুপ্রোফেন ভ্রূণের কিডনি ও হৃদপিণ্ডের জন্য ঝুঁকিপূর্ণ এবং পরিহার করা আবশ্যক।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  naproxen: {
    genericKey: 'naproxen',
    displayName: 'Naproxen 500mg',
    drugClassEn: 'NSAID (Non-Steroidal Anti-Inflammatory Drug)',
    drugClassBn: 'এনএসএআইডি (প্রদাহ ও ব্যথানাশক)',
    allergenTags: ['nsaid', 'naproxen', 'aspirin', 'ibuprofen'],
    minAgeYears: 18,
    geriatricCautionAge: 60,
    ageNoteEn:
      '500mg prescription NSAID for adults (18+); heightened GI, renal, and cardiovascular risk in patients aged 60+.',
    ageNoteBn:
      'প্রাপ্তবয়স্কদের (১৮+) প্রেসক্রিপশন এনএসএআইডি; ৬০+ বয়সীদের ক্ষেত্রে পাকস্থলী, কিডনি ও হৃদরোগের ঝুঁকি বেশি।',
    interactingMedKeywords: [
      {
        keyword: 'bizoran',
        severity: 'high',
        noteEn:
          'Co-use with Bizoran (Amlodipine + Olmesartan) blunts BP control and elevates acute kidney injury risk.',
        noteBn: 'বিজোরানের সাথে সেবনে রক্তচাপ নিয়ন্ত্রণ ব্যাহত হয় এবং কিডনি ক্ষতির ঝুঁকি বাড়ে।',
      },
      {
        keyword: 'aspirin',
        severity: 'high',
        noteEn: 'Elevated gastrointestinal hemorrhage risk when combined with aspirin.',
        noteBn: 'অ্যাসপিরিনের সাথে সেবনে পাকস্থলীতে রক্তক্ষরণের ঝুঁকি বেড়ে যায়।',
      },
      {
        keyword: 'metformin',
        severity: 'moderate',
        noteEn: 'Potential renal impairment risk affecting Metformin clearance; clinician review needed.',
        noteBn: 'কিডনির ওপর প্রভাবের কারণে মেটফরমিনের সাথে সতর্কতা ও চিকিৎসকের পর্যালোচনা প্রয়োজন।',
      },
      {
        keyword: 'comet',
        severity: 'moderate',
        noteEn: 'Active Comet (Metformin) regimen warrants renal safety check before NSAID use.',
        noteBn: 'কমেট চলাকালীন এনএসএআইডি গ্রহণের আগে কিডনির নিরাপত্তা যাচাই করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'dengue',
        severity: 'contraindicated',
        noteEn: 'CRITICAL: Strictly contraindicated in suspected or confirmed Dengue fever due to bleeding risk.',
        noteBn: 'জরুরি সতর্কতা: ডেঙ্গু জ্বরে ন্যাপ্রোক্সেন সম্পূর্ণ নিষিদ্ধ (রক্তক্ষরণের মারাত্মক ঝুঁকি)।',
      },
      {
        keyword: 'ulcer',
        severity: 'contraindicated',
        noteEn: 'High risk of peptic/gastric ulcer bleeding; physician review required.',
        noteBn: 'আলসারের ইতিহাসে তীব্র রক্তক্ষরণের ঝুঁকি; চিকিৎসকের পর্যালোচনা আবশ্যক।',
      },
      {
        keyword: 'asthma',
        severity: 'contraindicated',
        noteEn: 'Risk of NSAID-induced bronchospasm in asthma patients.',
        noteBn: 'অ্যাজমা রোগীদের শ্বাসকষ্ট তীব্র করার ঝুঁকি রয়েছে।',
      },
      {
        keyword: 'hypertension',
        severity: 'caution',
        noteEn: 'May elevate blood pressure and counteract antihypertensive therapy.',
        noteBn: 'উচ্চ রক্তচাপ বাড়িয়ে দিতে পারে এবং রক্তচাপের ওষুধের কার্যকারিতা কমাতে পারে।',
      },
    ],
    pregnancyCategory: 'avoid_in_pregnancy',
    pregnancyNoteEn:
      'HIGH ALERT: Avoid Naproxen during pregnancy (especially after 20 weeks) due to fetal renal and cardiovascular toxicity risks.',
    pregnancyNoteBn:
      'উচ্চ সতর্কতা: গর্ভাবস্থায় (বিশেষত ২০ সপ্তাহের পর) ভ্রূণের ঝুঁকির কারণে ন্যাপ্রোক্সেন পরিহার করা আবশ্যক।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  ciprofloxacin: {
    genericKey: 'ciprofloxacin',
    displayName: 'Ciprofloxacin 500mg',
    drugClassEn: 'Fluoroquinolone Antibiotic',
    drugClassBn: 'ফ্লুরোকুইনোলোন অ্যান্টিবায়োটিক',
    allergenTags: ['ciprofloxacin', 'fluoroquinolone', 'quinolone', 'levofloxacin'],
    minAgeYears: 18,
    geriatricCautionAge: 60,
    ageNoteEn:
      'Generally avoided in patients under 18 due to pediatric cartilage/joint concerns; adults aged 60+ carry elevated tendonitis/tendon rupture risk. Physician review is mandatory.',
    ageNoteBn:
      '১৮ বছরের কম বয়সীদের অস্থিসন্ধির ঝুঁকির কারণে সাধারণত পরিহারযোগ্য; ৬০+ বয়সীদের টেন্ডন ক্ষতির ঝুঁকি থাকায় চিকিৎসকের পর্যালোচনা আবশ্যক।',
    interactingMedKeywords: [
      {
        keyword: 'metformin',
        severity: 'high',
        noteEn:
          'Fluoroquinolones with antidiabetic agents (Metformin) can trigger severe dysglycemia (hypoglycemia or hyperglycemia).',
        noteBn:
          'মেটফরমিনের সাথে সিপ্রোফ্লক্সাসিন সেবনে রক্তের শর্করা হঠাৎ কমে বা বেড়ে যাওয়ার ঝুঁকি থাকে।',
      },
      {
        keyword: 'comet',
        severity: 'high',
        noteEn:
          'Active Comet (Metformin) therapy detected; fluoroquinolones carry a dysglycemia warning requiring physician review.',
        noteBn:
          'চলমান কমেট (মেটফরমিন) চিকিৎসার সাথে ডিসগ্লাইসেমিয়ার সতর্কতা রয়েছে; চিকিৎসকের পর্যালোচনা প্রয়োজন।',
      },
      {
        keyword: 'folison',
        severity: 'high',
        noteEn:
          'Iron supplements (Folison) chelate Ciprofloxacin and drastically reduce antibiotic absorption. Pharmacist review required.',
        noteBn: 'আয়রন সাপ্লিমেন্ট সিপ্রোফ্লক্সাসিনের শোষণ মারাত্মকভাবে কমিয়ে দেয়।',
      },
      {
        keyword: 'calbo',
        severity: 'high',
        noteEn:
          'Calcium supplements (Calbo-D) strongly impair Ciprofloxacin absorption; pharmacist counseling required.',
        noteBn: 'ক্যালসিয়াম সাপ্লিমেন্ট সিপ্রোফ্লক্সাসিনের কার্যকারিতা কমিয়ে দেয়।',
      },
      {
        keyword: 'ibuprofen',
        severity: 'high',
        noteEn: 'Co-administration with NSAIDs increases CNS stimulation and seizure risk.',
        noteBn: 'এনএসএআইডি-এর সাথে একত্রে সেবনে স্নায়ুতন্ত্রের ঝুঁকি ও খিঁচুনির আশঙ্কা বাড়ে।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'diabetes',
        severity: 'caution',
        noteEn: 'Fluoroquinolones require careful blood glucose monitoring in diabetes patients.',
        noteBn: 'ডায়াবেটিস রোগীদের ক্ষেত্রে রক্তের শর্করা নিবিড়ভাবে পর্যবেক্ষণ করা আবশ্যক।',
      },
      {
        keyword: 'epilepsy',
        severity: 'contraindicated',
        noteEn: 'History of seizures/epilepsy increases CNS adverse event risk.',
        noteBn: 'খিঁচুনি বা মৃগী রোগের ইতিহাসে স্নায়বিক পার্শ্বপ্রতিক্রিয়ার ঝুঁকি বাড়ে।',
      },
      {
        keyword: 'kidney',
        severity: 'caution',
        noteEn: 'Renal impairment requires physician evaluation of antibiotic selection.',
        noteBn: 'কিডনি জটিলতায় চিকিৎসকের পর্যালোচনা আবশ্যক।',
      },
    ],
    pregnancyCategory: 'avoid_in_pregnancy',
    pregnancyNoteEn:
      'HIGH ALERT: Fluoroquinolones (Ciprofloxacin) are generally avoided during pregnancy due to fetal arthropathy/cartilage concerns. Physician review required.',
    pregnancyNoteBn:
      'উচ্চ সতর্কতা: ভ্রূণের অস্থিসন্ধির ঝুঁকির কারণে গর্ভাবস্থায় সিপ্রোফ্লক্সাসিন সাধারণত পরিহার করা হয়। চিকিৎসকের পরামর্শ নিন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  azithromycin: {
    genericKey: 'azithromycin',
    displayName: 'Azithromycin 500mg',
    drugClassEn: 'Macrolide Antibiotic',
    drugClassBn: 'ম্যাক্রোলাইড অ্যান্টিবায়োটিক',
    allergenTags: ['azithromycin', 'macrolide', 'erythromycin', 'clarithromycin'],
    minAgeYears: 12,
    geriatricCautionAge: 65,
    ageNoteEn:
      '500mg adult tablet is for ages 12+; older adults (65+) with cardiac history require physician QT-interval review.',
    ageNoteBn:
      '৫০০ মিগ্রা ট্যাবলেট ১২+ বয়সীদের জন্য; ৬৫+ বয়সী হৃদরোগীদের ক্ষেত্রে চিকিৎসকের পর্যালোচনা প্রয়োজন।',
    interactingMedKeywords: [
      {
        keyword: 'atova',
        severity: 'moderate',
        noteEn:
          'Active regimen includes Atova (Atorvastatin); macrolides with statins require pharmacist or prescriber monitoring for muscle symptoms.',
        noteBn:
          'চলমান ওষুধে অ্যাটোভা (অ্যাটোরভাস্ট্যাটিন) রয়েছে; ম্যাক্রোলাইড ও স্ট্যাটিন একত্রে সেবনে ফার্মাসিস্টের যাচাই প্রয়োজন।',
      },
      {
        keyword: 'atorvastatin',
        severity: 'moderate',
        noteEn: 'Potential statin interaction risk; review with pharmacist or prescribing physician.',
        noteBn: 'স্ট্যাটিনের সাথে সম্ভাব্য ইন্টারঅ্যাকশন; চিকিৎসক বা ফার্মাসিস্টের সাথে যাচাই করুন।',
      },
      {
        keyword: 'warfarin',
        severity: 'high',
        noteEn: 'May increase INR and bleeding risk with warfarin.',
        noteBn: 'ওয়ারফারিনের সাথে রক্তপাতের ঝুঁকি বাড়াতে পারে।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'arrhythmia',
        severity: 'caution',
        noteEn: 'Macrolides carry QT-prolongation caution in cardiac rhythm disorders.',
        noteBn: 'হৃদস্পন্দনের অনিয়মে ম্যাক্রোলাইড কিউটি-প্রোলঙ্গেশন ঝুঁকি সৃষ্টি করতে পারে।',
      },
      {
        keyword: 'hypertension',
        severity: 'caution',
        noteEn: 'Cardiovascular history warrants physician confirmation before macrolide dispensing.',
        noteBn: 'উচ্চ রক্তচাপ ও হৃদরোগের ইতিহাসে চিকিৎসকের নিশ্চিতকরণ প্রয়োজন।',
      },
      {
        keyword: 'liver',
        severity: 'caution',
        noteEn: 'Hepatic impairment requires clinician oversight.',
        noteBn: 'লিভার জটিলতায় চিকিৎসকের তত্ত্বাবধান আবশ্যক।',
      },
    ],
    pregnancyCategory: 'caution_physician_review',
    pregnancyNoteEn:
      'Use during pregnancy only when clearly prescribed by a physician after clinical assessment.',
    pregnancyNoteBn: 'গর্ভাবস্থায় কেবল চিকিৎসকের স্পষ্ট প্রেসক্রিপশন ও মূল্যায়ন সাপেক্ষে ব্যবহারযোগ্য।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
  salbutamol: {
    genericKey: 'salbutamol',
    displayName: 'Salbutamol 100mcg Inhaler',
    drugClassEn: 'Short-Acting Beta-2 Agonist (Bronchodilator)',
    drugClassBn: 'শ্বাসনালী প্রসারক ইনহেলার (ব্রঙ্কোডাইলেটর)',
    allergenTags: ['salbutamol', 'albuterol'],
    minAgeYears: 4,
    geriatricCautionAge: 70,
    ageNoteEn:
      'Metered-dose inhaler generally used for ages 4+ (with spacer for children); pharmacist should verify inhaler technique.',
    ageNoteBn:
      '৪+ বয়সীদের জন্য ইনহেলার (শিশুদের ক্ষেত্রে স্পেসারসহ); ফার্মাসিস্ট ব্যবহারবিধি নিশ্চিত করবেন।',
    interactingMedKeywords: [
      {
        keyword: 'propranolol',
        severity: 'high',
        noteEn: 'Non-selective beta-blockers antagonize bronchodilation and can worsen bronchospasm.',
        noteBn: 'বিটা-ব্লকার ইনহেলারের কার্যকারিতা কমিয়ে শ্বাসকষ্ট বাড়াতে পারে।',
      },
      {
        keyword: 'atenolol',
        severity: 'moderate',
        noteEn: 'Beta-blockers may oppose bronchodilator effect; confirm with physician.',
        noteBn: 'বিটা-ব্লকার ব্রঙ্কোডাইলেটরের প্রভাব কমাতে পারে; চিকিৎসকের সাথে যাচাই করুন।',
      },
    ],
    contraindicatedConditions: [
      {
        keyword: 'hypertension',
        severity: 'caution',
        noteEn: 'Beta-2 agonists may transiently raise heart rate or blood pressure; physician review advised.',
        noteBn: 'বিটা-২ অ্যাগনিস্ট সাময়িকভাবে হৃদস্পন্দন বা রক্তচাপ বাড়াতে পারে; চিকিৎসকের পরামর্শ নিন।',
      },
      {
        keyword: 'diabetes',
        severity: 'caution',
        noteEn: 'Frequent high-dose use can modestly elevate blood glucose; inform physician.',
        noteBn: 'অতিরিক্ত ব্যবহারে রক্তের শর্করা কিছুটা বাড়তে পারে; চিকিৎসককে অবহিত করুন।',
      },
    ],
    pregnancyCategory: 'compatible_with_review',
    pregnancyNoteEn:
      'Inhaled bronchodilators are widely used when prescribed for asthma control in pregnancy; confirm with obstetrician/pulmonologist.',
    pregnancyNoteBn:
      'গর্ভাবস্থায় অ্যাজমা নিয়ন্ত্রণে চিকিৎসকের নির্দেশে ব্যবহৃত হয়; প্রসূতি বা বক্ষব্যাধি বিশেষজ্ঞের সাথে নিশ্চিত হন।',
    referenceSource: VERIFIED_REF_SOURCE,
  },
};

const FALLBACK_SAFETY_REF: MedicationSafetyReference = {
  genericKey: 'general_reference',
  displayName: 'General Verified Reference Entry',
  drugClassEn: 'Verified Pharmacy Formulary Item',
  drugClassBn: 'যাচাইকৃত ফার্মেসি তালিকাভুক্ত ওষুধ',
  allergenTags: [],
  ageNoteEn: 'Confirm age suitability with a licensed pharmacist or prescribing physician.',
  ageNoteBn: 'বয়স-উপযোগিতা নিবন্ধিত ফার্মাসিস্ট বা চিকিৎসকের সাথে নিশ্চিত করুন।',
  interactingMedKeywords: [],
  contraindicatedConditions: [],
  pregnancyCategory: 'caution_physician_review',
  pregnancyNoteEn: 'Pregnancy safety must be verified by an obstetrician or licensed pharmacist.',
  pregnancyNoteBn: 'গর্ভাবস্থায় নিরাপত্তা প্রসূতি চিকিৎসক বা নিবন্ধিত ফার্মাসিস্ট দ্বারা যাচাই আবশ্যক।',
  referenceSource: VERIFIED_REF_SOURCE,
};

/** Resolves a MedicineItem genericName (with strengths/salts) to its verified static reference entry. */
export function resolveMedicationSafetyReference(genericName: string): MedicationSafetyReference {
  const g = genericName.toLowerCase();
  if (g.includes('amlodipine') && g.includes('olmesartan')) {
    return VERIFIED_MEDICATION_SAFETY_DB.amlodipine_olmesartan;
  }
  if (g.includes('paracetamol') || g.includes('acetaminophen')) {
    return VERIFIED_MEDICATION_SAFETY_DB.paracetamol;
  }
  if (g.includes('oral rehydration') || g.includes('ors')) {
    return VERIFIED_MEDICATION_SAFETY_DB.oral_rehydration_salts;
  }
  if (g.includes('omeprazole')) {
    return VERIFIED_MEDICATION_SAFETY_DB.omeprazole;
  }
  if (g.includes('amlodipine')) {
    return VERIFIED_MEDICATION_SAFETY_DB.amlodipine;
  }
  if (g.includes('metformin')) {
    return VERIFIED_MEDICATION_SAFETY_DB.metformin;
  }
  if (g.includes('montelukast')) {
    return VERIFIED_MEDICATION_SAFETY_DB.montelukast;
  }
  if (g.includes('atorvastatin')) {
    return VERIFIED_MEDICATION_SAFETY_DB.atorvastatin;
  }
  if (g.includes('ferrous') || g.includes('folic acid')) {
    return VERIFIED_MEDICATION_SAFETY_DB.iron_folic_acid;
  }
  if (g.includes('calcium')) {
    return VERIFIED_MEDICATION_SAFETY_DB.calcium_vitamin_d;
  }
  if (g.includes('amoxicillin')) {
    return VERIFIED_MEDICATION_SAFETY_DB.amoxicillin;
  }
  if (g.includes('ibuprofen')) {
    return VERIFIED_MEDICATION_SAFETY_DB.ibuprofen;
  }
  if (g.includes('naproxen')) {
    return VERIFIED_MEDICATION_SAFETY_DB.naproxen;
  }
  if (g.includes('ciprofloxacin')) {
    return VERIFIED_MEDICATION_SAFETY_DB.ciprofloxacin;
  }
  if (g.includes('azithromycin')) {
    return VERIFIED_MEDICATION_SAFETY_DB.azithromycin;
  }
  if (g.includes('salbutamol') || g.includes('albuterol')) {
    return VERIFIED_MEDICATION_SAFETY_DB.salbutamol;
  }
  return {
    ...FALLBACK_SAFETY_REF,
    displayName: genericName,
  };
}

/** Pure helper converting a Shastho ID PatientRecord into a PatientScreeningProfile for Feature 5. */
export function buildScreeningProfileFromPatient(
  patient: PatientRecord,
  hasValidPrescription: boolean
): PatientScreeningProfile {
  const rawAllergies = patient.knownAllergies.trim();
  const knownAllergies =
    !rawAllergies || /^none(\s+reported|\s+known)?$/i.test(rawAllergies)
      ? []
      : rawAllergies
          .split(/[,;]/)
          .map((item) => item.trim())
          .filter((item) => item.length > 0 && !/^none(\s+reported|\s+known)?$/i.test(item));

  const activeMedications = patient.activeMedications
    .filter((med) => med.status === 'Active')
    .map((med) => med.name);

  return {
    source: 'shastho_id',
    patientId: patient.id,
    displayName: patient.fullName,
    age: patient.age,
    isPregnant: Boolean(patient.isPregnant),
    knownAllergies,
    activeMedications,
    existingConditions: [...patient.chronicConditions],
    hasValidPrescription,
  };
}

/**
 * Pure deterministic 9-point Medication Safety Screening engine (Round 1 Static UI).
 * Always returns all 9 SafetyCheckResult items in exact canonical order.
 * Never independently authorizes medication use, dosage changes, or substitution.
 */
export function evaluateMedicationSafetyScreening(
  medicine: MedicineItem,
  pharmacy: Pharmacy,
  profile: PatientScreeningProfile
): MedicationSafetyScreeningResult {
  const ref = resolveMedicationSafetyReference(medicine.genericName);
  const checks: SafetyCheckResult[] = [];

  // 1. Prescription Requirement
  if (medicine.prescriptionRequired) {
    if (profile.hasValidPrescription) {
      checks.push({
        id: 'prescription_requirement',
        titleEn: 'Prescription Requirement',
        titleBn: 'প্রেসক্রিপশনের প্রয়োজনীয়তা',
        purposeEn:
          'Verifies whether a licensed physician’s prescription is required before pharmacy dispensing.',
        purposeBn:
          'ফার্মেসি থেকে ওষুধ নেওয়ার আগে নিবন্ধিত চিকিৎসকের বৈধ প্রেসক্রিপশন প্রয়োজন কি না তা যাচাই করে।',
        status: 'review_required',
        summaryEn:
          'Rx-only medicine; valid prescription declared. A licensed pharmacist must inspect the original Rx.',
        summaryBn:
          'প্রেসক্রিপশন-আবশ্যক ওষুধ; বৈধ প্রেসক্রিপশন ঘোষণা করা হয়েছে। নিবন্ধিত ফার্মাসিস্ট মূল প্রেসক্রিপশন যাচাই করবেন।',
        detailEn: `${medicine.name} (${medicine.genericName}) is a prescription-only medicine (${ref.drugClassEn}). ShasthoSetu does not validate or authorize prescriptions; present the original BMDC-registered physician prescription at the pharmacy counter.`,
        detailBn: `${medicine.name} (${medicine.genericName}) একটি প্রেসক্রিপশন-আবশ্যক ওষুধ (${ref.drugClassBn})। স্বাস্থ্যসেতু প্রেসক্রিপশন অনুমোদন করে না; ফার্মেসি কাউন্টারে বিএমডিসি-নিবন্ধিত চিকিৎসকের মূল প্রেসক্রিপশন দেখান।`,
      });
    } else {
      checks.push({
        id: 'prescription_requirement',
        titleEn: 'Prescription Requirement',
        titleBn: 'প্রেসক্রিপশনের প্রয়োজনীয়তা',
        purposeEn:
          'Verifies whether a licensed physician’s prescription is required before pharmacy dispensing.',
        purposeBn:
          'ফার্মেসি থেকে ওষুধ নেওয়ার আগে নিবন্ধিত চিকিৎসকের বৈধ প্রেসক্রিপশন প্রয়োজন কি না তা যাচাই করে।',
        status: 'high_alert',
        summaryEn:
          'Rx-only medicine: valid physician prescription not yet confirmed.',
        summaryBn:
          'প্রেসক্রিপশন-আবশ্যক ওষুধ: বৈধ চিকিৎসকের প্রেসক্রিপশন এখনো নিশ্চিত করা হয়নি।',
        detailEn: `${medicine.name} (${medicine.genericName}) cannot be dispensed without a valid prescription from a registered physician. Consult a doctor first and bring the signed Rx for licensed pharmacist review.`,
        detailBn: `নিবন্ধিত চিকিৎসকের বৈধ প্রেসক্রিপশন ছাড়া ${medicine.name} (${medicine.genericName}) নেওয়া যাবে না। প্রথমে চিকিৎসকের পরামর্শ নিন এবং স্বাক্ষরিত প্রেসক্রিপশন নিয়ে ফার্মাসিস্টের সাথে যাচাই করুন।`,
      });
    }
  } else {
    checks.push({
      id: 'prescription_requirement',
      titleEn: 'Prescription Requirement',
      titleBn: 'প্রেসক্রিপশনের প্রয়োজনীয়তা',
      purposeEn:
        'Verifies whether a licensed physician’s prescription is required before pharmacy dispensing.',
      purposeBn:
        'ফার্মেসি থেকে ওষুধ নেওয়ার আগে নিবন্ধিত চিকিৎসকের বৈধ প্রেসক্রিপশন প্রয়োজন কি না তা যাচাই করে।',
      status: 'no_flag',
      summaryEn: 'Listed as non-prescription (OTC); pharmacist verification still recommended.',
      summaryBn: 'ওটিসি (প্রেসক্রিপশনবিহীন) তালিকাভুক্ত; তবুও ফার্মাসিস্টের সাথে যাচাই করা উচিত।',
      detailEn: `${medicine.name} (${medicine.genericName}) does not carry an Rx-only tag in this reference catalog, but a licensed pharmacist should still review your symptoms, allergies, and concurrent medicines before use.`,
      detailBn: `${medicine.name} (${medicine.genericName}) ওটিসি তালিকাভুক্ত হলেও গ্রহণের আগে নিবন্ধিত ফার্মাসিস্টের সাথে আপনার উপসর্গ, অ্যালার্জি ও চলমান ওষুধ যাচাই করে নিন।`,
    });
  }

  // 2. Known Allergies
  const matchedAllergies: string[] = [];
  const medSearchText = `${medicine.name} ${medicine.genericName}`.toLowerCase();
  for (const allergy of profile.knownAllergies) {
    const allergyLower = allergy.toLowerCase();
    const tagMatch = ref.allergenTags.some(
      (tag) => allergyLower.includes(tag) || tag.includes(allergyLower)
    );
    const directMatch =
      allergyLower.length >= 4 &&
      (medSearchText.includes(allergyLower) ||
        allergyLower
          .split(/[\s/(),-]+/)
          .filter((tok) => tok.length >= 4)
          .some((tok) => ref.allergenTags.includes(tok) || medSearchText.includes(tok)));
    if (tagMatch || directMatch) {
      matchedAllergies.push(allergy);
    }
  }

  if (matchedAllergies.length > 0) {
    checks.push({
      id: 'known_allergies',
      titleEn: 'Known Allergies',
      titleBn: 'পরিচিত অ্যালার্জি যাচাই',
      purposeEn:
        'Screens documented drug allergies against the medication’s verified allergen class.',
      purposeBn:
        'রোগীর নথিভুক্ত ওষুধের অ্যালার্জি ও সংশ্লিষ্ট ওষুধের গ্রুপের সাথে মিলিয়ে দেখে।',
      status: 'high_alert',
      summaryEn: `ALLERGY ALERT: Matches documented allergy (${matchedAllergies.join(', ')}).`,
      summaryBn: `অ্যালার্জি সতর্কতা: নথিভুক্ত অ্যালার্জির (${matchedAllergies.join(', ')}) সাথে মিলে গেছে।`,
      detailEn: `${medicine.name} (${ref.drugClassEn}) matches the patient’s documented allergy record (${matchedAllergies.join(', ')}). Do not take or dispense without immediate physician review, and never self-substitute.`,
      detailBn: `${medicine.name} (${ref.drugClassBn}) রোগীর নথিভুক্ত অ্যালার্জির (${matchedAllergies.join(', ')}) সাথে মিলেছে। অবিলম্বে চিকিৎসকের পর্যালোচনা ছাড়া গ্রহণ বা বিতরণ করবেন না এবং নিজে ওষুধ বদলাবেন না।`,
    });
  } else if (profile.knownAllergies.length === 0) {
    checks.push({
      id: 'known_allergies',
      titleEn: 'Known Allergies',
      titleBn: 'পরিচিত অ্যালার্জি যাচাই',
      purposeEn:
        'Screens documented drug allergies against the medication’s verified allergen class.',
      purposeBn:
        'রোগীর নথিভুক্ত ওষুধের অ্যালার্জি ও সংশ্লিষ্ট ওষুধের গ্রুপের সাথে মিলিয়ে দেখে।',
      status: 'info',
      summaryEn: 'No drug allergies recorded in profile; confirm verbally with pharmacist.',
      summaryBn: 'প্রোফাইলে কোনো ওষুধের অ্যালার্জি নথিভুক্ত নেই; ফার্মাসিস্টের সাথে মৌখিকভাবে নিশ্চিত হন।',
      detailEn: `No allergies are entered for ${profile.displayName}. Always inform the pharmacist of any past rash, swelling, or breathing reaction to medicines before pickup.`,
      detailBn: `${profile.displayName}-এর প্রোফাইলে কোনো অ্যালার্জি উল্লেখ নেই। ওষুধ নেওয়ার আগে পূর্বের কোনো অ্যালার্জি প্রতিক্রিয়া থাকলে অবশ্যই ফার্মাসিস্টকে জানান।`,
    });
  } else {
    checks.push({
      id: 'known_allergies',
      titleEn: 'Known Allergies',
      titleBn: 'পরিচিত অ্যালার্জি যাচাই',
      purposeEn:
        'Screens documented drug allergies against the medication’s verified allergen class.',
      purposeBn:
        'রোগীর নথিভুক্ত ওষুধের অ্যালার্জি ও সংশ্লিষ্ট ওষুধের গ্রুপের সাথে মিলিয়ে দেখে।',
      status: 'no_flag',
      summaryEn: `No direct class match against documented allergies (${profile.knownAllergies.join(', ')}).`,
      summaryBn: `নথিভুক্ত অ্যালার্জির (${profile.knownAllergies.join(', ')}) সাথে সরাসরি মিল পাওয়া যায়নি।`,
      detailEn: `Reference database shows no direct allergen-class overlap between ${medicine.genericName} and (${profile.knownAllergies.join(', ')}). Licensed pharmacist verification is still required.`,
      detailBn: `রেফারেন্স ডেটাবেস অনুযায়ী ${medicine.genericName}-এর সাথে (${profile.knownAllergies.join(', ')})-এর সরাসরি মিল নেই। তবুও নিবন্ধিত ফার্মাসিস্টের যাচাই আবশ্যক।`,
    });
  }

  // 3. Age Restrictions
  if (ref.minAgeYears !== undefined && profile.age < ref.minAgeYears) {
    checks.push({
      id: 'age_restrictions',
      titleEn: 'Age Restrictions',
      titleBn: 'বয়স-ভিত্তিক সতর্কতা',
      purposeEn:
        'Checks pediatric minimum-age thresholds and geriatric caution ages from verified reference data.',
      purposeBn:
        'যাচাইকৃত রেফারেন্স ডেটা অনুযায়ী শিশুদের সর্বনিম্ন বয়সসীমা এবং বয়োজ্যেষ্ঠদের সতর্কতা যাচাই করে।',
      status: 'high_alert',
      summaryEn: `AGE ALERT: Patient age (${profile.age} yrs) is below reference minimum (${ref.minAgeYears}+ yrs) for this formulation.`,
      summaryBn: `বয়স সতর্কতা: রোগীর বয়স (${profile.age} বছর) এই ওষুধের রেফারেন্স সর্বনিম্ন বয়সের (${ref.minAgeYears}+ বছর) নিচে।`,
      detailEn: `${ref.ageNoteEn} Do not split tablets or modify dosage independently; consult a physician or licensed pharmacist.`,
      detailBn: `${ref.ageNoteBn} নিজে থেকে ট্যাবলেট ভেঙে বা ডোজ পরিবর্তন করে খাওয়াবেন না; চিকিৎসক বা নিবন্ধিত ফার্মাসিস্টের পরামর্শ নিন।`,
    });
  } else if (ref.geriatricCautionAge !== undefined && profile.age >= ref.geriatricCautionAge) {
    checks.push({
      id: 'age_restrictions',
      titleEn: 'Age Restrictions',
      titleBn: 'বয়স-ভিত্তিক সতর্কতা',
      purposeEn:
        'Checks pediatric minimum-age thresholds and geriatric caution ages from verified reference data.',
      purposeBn:
        'যাচাইকৃত রেফারেন্স ডেটা অনুযায়ী শিশুদের সর্বনিম্ন বয়সসীমা এবং বয়োজ্যেষ্ঠদের সতর্কতা যাচাই করে।',
      status: 'review_required',
      summaryEn: `Older adult caution (${profile.age} yrs ≥ ${ref.geriatricCautionAge} yrs threshold); physician or pharmacist review recommended.`,
      summaryBn: `বয়োজ্যেষ্ঠ সতর্কতা (বয়স ${profile.age} বছর ≥ ${ref.geriatricCautionAge} বছর); চিকিৎসক বা ফার্মাসিস্টের পর্যালোচনা প্রয়োজন।`,
      detailEn: `${ref.ageNoteEn} Do not adjust dosage without clinician guidance.`,
      detailBn: `${ref.ageNoteBn} চিকিৎসকের নির্দেশনা ছাড়া ডোজ পরিবর্তন করবেন না।`,
    });
  } else {
    checks.push({
      id: 'age_restrictions',
      titleEn: 'Age Restrictions',
      titleBn: 'বয়স-ভিত্তিক সতর্কতা',
      purposeEn:
        'Checks pediatric minimum-age thresholds and geriatric caution ages from verified reference data.',
      purposeBn:
        'যাচাইকৃত রেফারেন্স ডেটা অনুযায়ী শিশুদের সর্বনিম্ন বয়সসীমা এবং বয়োজ্যেষ্ঠদের সতর্কতা যাচাই করে।',
      status: 'no_flag',
      summaryEn: `Patient age (${profile.age} yrs) falls within standard reference age range.`,
      summaryBn: `রোগীর বয়স (${profile.age} বছর) সাধারণ রেফারেন্স বয়সসীমার মধ্যে রয়েছে।`,
      detailEn: ref.ageNoteEn,
      detailBn: ref.ageNoteBn,
    });
  }

  // 4. Drug Interactions
  const matchedInteractions: {
    medName: string;
    severity: 'moderate' | 'high';
    noteEn: string;
    noteBn: string;
  }[] = [];

  for (const activeMed of profile.activeMedications) {
    const activeLower = activeMed.toLowerCase();
    for (const rule of ref.interactingMedKeywords) {
      if (activeLower.includes(rule.keyword)) {
        const alreadyLogged = matchedInteractions.some(
          (m) => m.medName === activeMed && m.noteEn === rule.noteEn
        );
        if (!alreadyLogged) {
          matchedInteractions.push({
            medName: activeMed,
            severity: rule.severity,
            noteEn: rule.noteEn,
            noteBn: rule.noteBn,
          });
        }
      }
    }
  }

  const hasHighInteraction = matchedInteractions.some((i) => i.severity === 'high');
  if (matchedInteractions.length > 0) {
    const matchedMedNames = Array.from(new Set(matchedInteractions.map((i) => i.medName)));
    checks.push({
      id: 'drug_interactions',
      titleEn: 'Drug Interactions',
      titleBn: 'ওষুধের পারস্পরিক ক্রিয়া (ইন্টারঅ্যাকশন)',
      purposeEn:
        'Screens patient’s active medications for known drug-drug interactions or duplicate therapy.',
      purposeBn:
        'রোগীর চলমান ওষুধের সাথে সম্ভাব্য ইন্টারঅ্যাকশন বা দ্বৈত ওষুধের ঝুঁকি পরীক্ষা করে।',
      status: hasHighInteraction ? 'high_alert' : 'review_required',
      summaryEn: `${hasHighInteraction ? 'HIGH-PRIORITY' : 'Moderate'} interaction/overlap flagged with: ${matchedMedNames.join('; ')}.`,
      summaryBn: `${hasHighInteraction ? 'উচ্চ সতর্কতা' : 'মাঝারি সতর্কতা'}: চলমান ওষুধের (${matchedMedNames.join('; ')}) সাথে ইন্টারঅ্যাকশন/দ্বৈত ঝুঁকি শনাক্ত।`,
      detailEn: `${matchedInteractions.map((i) => `• ${i.medName}: ${i.noteEn}`).join(' ')} Review with a licensed pharmacist or physician, and never stop or change prescribed doses on your own.`,
      detailBn: `${matchedInteractions.map((i) => `• ${i.medName}: ${i.noteBn}`).join(' ')} নিবন্ধিত চিকিৎসক বা ফার্মাসিস্টের সাথে যাচাই করুন; নিজে কোনো নির্ধারিত ওষুধ বন্ধ বা পরিবর্তন করবেন না।`,
    });
  } else if (profile.activeMedications.length === 0) {
    checks.push({
      id: 'drug_interactions',
      titleEn: 'Drug Interactions',
      titleBn: 'ওষুধের পারস্পরিক ক্রিয়া (ইন্টারঅ্যাকশন)',
      purposeEn:
        'Screens patient’s active medications for known drug-drug interactions or duplicate therapy.',
      purposeBn:
        'রোগীর চলমান ওষুধের সাথে সম্ভাব্য ইন্টারঅ্যাকশন বা দ্বৈত ওষুধের ঝুঁকি পরীক্ষা করে।',
      status: 'info',
      summaryEn: 'No active medications listed; inform pharmacist of any OTC or herbal medicines.',
      summaryBn: 'কোনো চলমান ওষুধ তালিকাভুক্ত নেই; অন্য কোনো ওষুধ বা ভেষজ সেবন করলে ফার্মাসিস্টকে জানান।',
      detailEn:
        'Interaction screening could not compare against concurrent therapies because none are entered in the current profile. Confirm all current medicines with your pharmacist.',
      detailBn:
        'বর্তমান প্রোফাইলে কোনো চলমান ওষুধ না থাকায় তুলনা করা সম্ভব হয়নি। ফার্মেসি কাউন্টারে আপনার সব বর্তমান ওষুধের কথা জানান।',
    });
  } else {
    checks.push({
      id: 'drug_interactions',
      titleEn: 'Drug Interactions',
      titleBn: 'ওষুধের পারস্পরিক ক্রিয়া (ইন্টারঅ্যাকশন)',
      purposeEn:
        'Screens patient’s active medications for known drug-drug interactions or duplicate therapy.',
      purposeBn:
        'রোগীর চলমান ওষুধের সাথে সম্ভাব্য ইন্টারঅ্যাকশন বা দ্বৈত ওষুধের ঝুঁকি পরীক্ষা করে।',
      status: 'no_flag',
      summaryEn: `No listed interaction found with ${profile.activeMedications.length} active medication(s) in static reference DB.`,
      summaryBn: `রেফারেন্স ডেটাবেস অনুযায়ী চলমান ${profile.activeMedications.length}টি ওষুধের সাথে কোনো ইন্টারঅ্যাকশন পাওয়া যায়নি।`,
      detailEn: `Checked against active regimen (${profile.activeMedications.join(', ')}). A licensed pharmacist must still confirm full medication reconciliation.`,
      detailBn: `চলমান ওষুধের (${profile.activeMedications.join(', ')}) সাথে যাচাই করা হয়েছে। তবুও নিবন্ধিত ফার্মাসিস্টের চূড়ান্ত যাচাই আবশ্যক।`,
    });
  }

  // 5. Existing Conditions
  const matchedConditions: {
    condition: string;
    severity: 'caution' | 'contraindicated';
    noteEn: string;
    noteBn: string;
  }[] = [];

  for (const cond of profile.existingConditions) {
    const condLower = cond.toLowerCase();
    for (const rule of ref.contraindicatedConditions) {
      if (condLower.includes(rule.keyword)) {
        const alreadyLogged = matchedConditions.some(
          (c) => c.condition === cond && c.noteEn === rule.noteEn
        );
        if (!alreadyLogged) {
          matchedConditions.push({
            condition: cond,
            severity: rule.severity,
            noteEn: rule.noteEn,
            noteBn: rule.noteBn,
          });
        }
      }
    }
  }

  const hasContraindication = matchedConditions.some((c) => c.severity === 'contraindicated');
  if (matchedConditions.length > 0) {
    const condLabels = Array.from(new Set(matchedConditions.map((c) => c.condition)));
    checks.push({
      id: 'existing_conditions',
      titleEn: 'Existing Conditions',
      titleBn: 'বিদ্যমান শারীরিক অবস্থা',
      purposeEn:
        'Screens documented chronic or acute medical conditions for contraindications or cautions.',
      purposeBn:
        'রোগীর বিদ্যমান দীর্ঘমেয়াদি বা তীব্র রোগের ক্ষেত্রে নিষেধাজ্ঞা বা সতর্কতা যাচাই করে।',
      status: hasContraindication ? 'high_alert' : 'review_required',
      summaryEn: `${hasContraindication ? 'CONTRAINDICATION ALERT' : 'Clinical caution'} for documented condition(s): ${condLabels.join('; ')}.`,
      summaryBn: `${hasContraindication ? 'নিষেধাজ্ঞা সতর্কতা' : 'ক্লিনিক্যাল সতর্কতা'}: বিদ্যমান অবস্থা (${condLabels.join('; ')})-এর জন্য পর্যালোচনা আবশ্যক।`,
      detailEn: `${matchedConditions.map((c) => `• ${c.condition}: ${c.noteEn}`).join(' ')} Physician approval is required before use.`,
      detailBn: `${matchedConditions.map((c) => `• ${c.condition}: ${c.noteBn}`).join(' ')} গ্রহণের আগে চিকিৎসকের অনুমোদন আবশ্যক।`,
    });
  } else if (profile.existingConditions.length === 0) {
    checks.push({
      id: 'existing_conditions',
      titleEn: 'Existing Conditions',
      titleBn: 'বিদ্যমান শারীরিক অবস্থা',
      purposeEn:
        'Screens documented chronic or acute medical conditions for contraindications or cautions.',
      purposeBn:
        'রোগীর বিদ্যমান দীর্ঘমেয়াদি বা তীব্র রোগের ক্ষেত্রে নিষেধাজ্ঞা বা সতর্কতা যাচাই করে।',
      status: 'info',
      summaryEn: 'No medical conditions entered; disclose chronic illnesses to the pharmacist.',
      summaryBn: 'কোনো বিদ্যমান রোগ উল্লেখ নেই; দীর্ঘমেয়াদি কোনো অসুস্থতা থাকলে ফার্মাসিস্টকে জানান।',
      detailEn:
        'No existing conditions are listed in this screening profile. Inform your doctor or pharmacist of kidney, liver, heart, ulcer, asthma, or febrile conditions.',
      detailBn:
        'বর্তমান প্রোফাইলে কোনো রোগ উল্লেখ নেই। কিডনি, লিভার, হৃদরোগ, আলসার, অ্যাজমা বা জ্বরের ইতিহাস থাকলে অবশ্যই ফার্মাসিস্টকে জানান।',
    });
  } else {
    checks.push({
      id: 'existing_conditions',
      titleEn: 'Existing Conditions',
      titleBn: 'বিদ্যমান শারীরিক অবস্থা',
      purposeEn:
        'Screens documented chronic or acute medical conditions for contraindications or cautions.',
      purposeBn:
        'রোগীর বিদ্যমান দীর্ঘমেয়াদি বা তীব্র রোগের ক্ষেত্রে নিষেধাজ্ঞা বা সতর্কতা যাচাই করে।',
      status: 'no_flag',
      summaryEn: `No listed contraindication for documented condition(s) (${profile.existingConditions.join(', ')}).`,
      summaryBn: `নথিভুক্ত শারীরিক অবস্থার (${profile.existingConditions.join(', ')}) জন্য কোনো নিষেধাজ্ঞা পাওয়া যায়নি।`,
      detailEn:
        'No direct disease contraindication flagged in the static reference table. Confirm complete clinical history with your physician or pharmacist.',
      detailBn:
        'স্ট্যাটিক রেফারেন্স তালিকায় সরাসরি কোনো রোগজনিত নিষেধাজ্ঞা পাওয়া যায়নি। তবুও চিকিৎসক বা ফার্মাসিস্টের সাথে পূর্ণ ইতিহাস যাচাই করুন।',
    });
  }

  // 6. Pregnancy Considerations
  if (!profile.isPregnant) {
    checks.push({
      id: 'pregnancy_considerations',
      titleEn: 'Pregnancy Considerations',
      titleBn: 'গর্ভাবস্থাকালীন সতর্কতা',
      purposeEn:
        'Evaluates pregnancy safety classification when the patient profile indicates pregnancy.',
      purposeBn:
        'রোগী গর্ভবতী হলে ওষুধটির গর্ভাবস্থাকালীন নিরাপত্তার শ্রেণিবিন্যাস যাচাই করে।',
      status: 'no_flag',
      summaryEn: 'Not flagged as pregnant in active screening profile.',
      summaryBn: 'বর্তমান স্ক্রিনিং প্রোফাইলে গর্ভাবস্থা চিহ্নিত নয়।',
      detailEn: `Reference pregnancy note (if applicable or breastfeeding): ${ref.pregnancyNoteEn}`,
      detailBn: `প্রযোজ্য ক্ষেত্রে বা স্তন্যদানকালীন রেফারেন্স নোট: ${ref.pregnancyNoteBn}`,
    });
  } else if (ref.pregnancyCategory === 'avoid_in_pregnancy') {
    checks.push({
      id: 'pregnancy_considerations',
      titleEn: 'Pregnancy Considerations',
      titleBn: 'গর্ভাবস্থাকালীন সতর্কতা',
      purposeEn:
        'Evaluates pregnancy safety classification when the patient profile indicates pregnancy.',
      purposeBn:
        'রোগী গর্ভবতী হলে ওষুধটির গর্ভাবস্থাকালীন নিরাপত্তার শ্রেণিবিন্যাস যাচাই করে।',
      status: 'high_alert',
      summaryEn: `PREGNANCY HIGH ALERT: ${medicine.genericName} is classified as AVOID in pregnancy.`,
      summaryBn: `গর্ভাবস্থার উচ্চ সতর্কতা: ${medicine.genericName} গর্ভাবস্থায় পরিহারযোগ্য হিসেবে শ্রেণিবদ্ধ।`,
      detailEn: ref.pregnancyNoteEn,
      detailBn: ref.pregnancyNoteBn,
    });
  } else if (ref.pregnancyCategory === 'caution_physician_review') {
    checks.push({
      id: 'pregnancy_considerations',
      titleEn: 'Pregnancy Considerations',
      titleBn: 'গর্ভাবস্থাকালীন সতর্কতা',
      purposeEn:
        'Evaluates pregnancy safety classification when the patient profile indicates pregnancy.',
      purposeBn:
        'রোগী গর্ভবতী হলে ওষুধটির গর্ভাবস্থাকালীন নিরাপত্তার শ্রেণিবিন্যাস যাচাই করে।',
      status: 'review_required',
      summaryEn: `Pregnancy caution: ${medicine.genericName} requires explicit obstetrician review.`,
      summaryBn: `গর্ভাবস্থার সতর্কতা: ${medicine.genericName} গ্রহণে প্রসূতি চিকিৎসকের স্পষ্ট পর্যালোচনা আবশ্যক।`,
      detailEn: ref.pregnancyNoteEn,
      detailBn: ref.pregnancyNoteBn,
    });
  } else {
    checks.push({
      id: 'pregnancy_considerations',
      titleEn: 'Pregnancy Considerations',
      titleBn: 'গর্ভাবস্থাকালীন সতর্কতা',
      purposeEn:
        'Evaluates pregnancy safety classification when the patient profile indicates pregnancy.',
      purposeBn:
        'রোগী গর্ভবতী হলে ওষুধটির গর্ভাবস্থাকালীন নিরাপত্তার শ্রেণিবিন্যাস যাচাই করে।',
      status: 'info',
      summaryEn:
        'Reference category generally compatible in pregnancy; confirm with obstetrician or pharmacist.',
      summaryBn:
        'রেফারেন্স অনুযায়ী গর্ভাবস্থায় সাধারণত উপযোগী; তবুও প্রসূতি চিকিৎসক বা ফার্মাসিস্টের সাথে নিশ্চিত হন।',
      detailEn: ref.pregnancyNoteEn,
      detailBn: ref.pregnancyNoteBn,
    });
  }

  // 7. Generic Alternatives (Informational Only — NEVER Auto-Substitutes)
  if (medicine.genericAlternativeName && medicine.genericAlternativePriceBdt !== undefined) {
    const savingsBdt = Math.max(0, medicine.priceBdt - medicine.genericAlternativePriceBdt);
    checks.push({
      id: 'generic_alternatives',
      titleEn: 'Generic Alternatives (Reference Info)',
      titleBn: 'জেনেরিক বিকল্প (তথ্যসূত্র)',
      purposeEn:
        'Shows lower-cost generic equivalent information for discussion with a physician or pharmacist; never auto-substitutes.',
      purposeBn:
        'সাশ্রয়ী জেনেরিক বিকল্পের তথ্য দেখায়, যা কেবল চিকিৎসক বা ফার্মাসিস্টের পরামর্শে বিবেচনাযোগ্য; স্বয়ংক্রিয় পরিবর্তন নয়।',
      status: 'info',
      summaryEn: `Reference equivalent: ${medicine.genericAlternativeName} (৳${medicine.genericAlternativePriceBdt} vs ৳${medicine.priceBdt}${savingsBdt > 0 ? `, est. ৳${savingsBdt} lower` : ''}). Ask your doctor or pharmacist.`,
      summaryBn: `সমতুল্য রেফারেন্স: ${medicine.genericAlternativeName} (৳${medicine.genericAlternativePriceBdt} বনাম ৳${medicine.priceBdt}${savingsBdt > 0 ? `, আনুমানিক ৳${savingsBdt} সাশ্রয়` : ''})। চিকিৎসক বা ফার্মাসিস্টকে জিজ্ঞাসা করুন।`,
      detailEn: `Same generic ingredient (${medicine.genericName}). Informational reference only: ShasthoSetu never substitutes prescribed brands. Only your prescribing physician or licensed pharmacist may approve a generic equivalent.`,
      detailBn: `একই জেনেরিক উপাদান (${medicine.genericName})। এটি কেবল তথ্যসূত্র: স্বাস্থ্যসেতু কখনোই নির্ধারিত ওষুধ পরিবর্তন করে না। কেবল আপনার চিকিৎসক বা নিবন্ধিত ফার্মাসিস্ট জেনেরিক বিকল্প অনুমোদন করতে পারেন।`,
    });
  } else {
    checks.push({
      id: 'generic_alternatives',
      titleEn: 'Generic Alternatives (Reference Info)',
      titleBn: 'জেনেরিক বিকল্প (তথ্যসূত্র)',
      purposeEn:
        'Shows lower-cost generic equivalent information for discussion with a physician or pharmacist; never auto-substitutes.',
      purposeBn:
        'সাশ্রয়ী জেনেরিক বিকল্পের তথ্য দেখায়, যা কেবল চিকিৎসক বা ফার্মাসিস্টের পরামর্শে বিবেচনাযোগ্য; স্বয়ংক্রিয় পরিবর্তন নয়।',
      status: 'info',
      summaryEn: `Generic molecule: ${medicine.genericName}. Ask your physician or pharmacist about DGDA-approved equivalents.`,
      summaryBn: `জেনেরিক উপাদান: ${medicine.genericName}। ডিজিডিএ অনুমোদিত বিকল্প সম্পর্কে চিকিৎসক বা ফার্মাসিস্টকে জিজ্ঞাসা করুন।`,
      detailEn:
        'ShasthoSetu never recommends or performs automatic prescription substitution. Discuss affordability options directly with your licensed pharmacist or doctor.',
      detailBn:
        'স্বাস্থ্যসেতু কখনোই স্বয়ংক্রিয়ভাবে ওষুধ পরিবর্তন করে না। সাশ্রয়ী বিকল্পের বিষয়ে সরাসরি চিকিৎসক বা ফার্মাসিস্টের সাথে কথা বলুন।',
    });
  }

  // 8. Expiry Date & Batch Verification
  if (medicine.expiryStatus === 'Expired') {
    checks.push({
      id: 'expiry_date',
      titleEn: 'Expiry Date & Batch Verification',
      titleBn: 'মেয়াদ উত্তীর্ণ ও ব্যাচ যাচাই',
      purposeEn:
        'Prevents distribution of expired batches and flags soon-expiring stock before pickup.',
      purposeBn:
        'মেয়াদোত্তীর্ণ ওষুধ বিতরণ প্রতিরোধ করে এবং শীঘ্রই মেয়াদ শেষ হতে চলা ব্যাচ সম্পর্কে সতর্ক করে।',
      status: 'blocked',
      summaryEn: `BLOCKED: Expired batch (${medicine.batchNumber}, expired ${medicine.expiryDate}).`,
      summaryBn: `ব্লকড: মেয়াদোত্তীর্ণ ব্যাচ (${medicine.batchNumber}, মেয়াদ শেষ ${medicine.expiryDate})।`,
      detailEn: `This pharmacy batch (${medicine.batchNumber}) expired on ${medicine.expiryDate}. Reservation and dispensing are strictly blocked to prevent distribution of expired medication. Select a verified pharmacy with a valid batch.`,
      detailBn: `এই ফার্মেসির ব্যাচটি (${medicine.batchNumber}) ${medicine.expiryDate} তারিখে মেয়াদোত্তীর্ণ হয়েছে। মেয়াদোত্তীর্ণ ওষুধ বিতরণ রোধে রিজার্ভেশন সম্পূর্ণ বন্ধ রাখা হয়েছে। বৈধ ব্যাচসহ অন্য যাচাইকৃত ফার্মেসি নির্বাচন করুন।`,
    });
  } else if (medicine.expiryStatus === 'Expiring Soon') {
    checks.push({
      id: 'expiry_date',
      titleEn: 'Expiry Date & Batch Verification',
      titleBn: 'মেয়াদ উত্তীর্ণ ও ব্যাচ যাচাই',
      purposeEn:
        'Prevents distribution of expired batches and flags soon-expiring stock before pickup.',
      purposeBn:
        'মেয়াদোত্তীর্ণ ওষুধ বিতরণ প্রতিরোধ করে এবং শীঘ্রই মেয়াদ শেষ হতে চলা ব্যাচ সম্পর্কে সতর্ক করে।',
      status: 'review_required',
      summaryEn: `Expiring soon: Batch ${medicine.batchNumber} expires ${medicine.expiryDate}.`,
      summaryBn: `শীঘ্রই মেয়াদ শেষ: ব্যাচ ${medicine.batchNumber}-এর মেয়াদ ${medicine.expiryDate} পর্যন্ত।`,
      detailEn: `Batch ${medicine.batchNumber} is approaching expiry (${medicine.expiryDate}). Confirm with the pharmacist that your full prescribed course finishes well before the expiry date, or request a newer batch.`,
      detailBn: `ব্যাচ ${medicine.batchNumber}-এর মেয়াদ শীঘ্রই শেষ হবে (${medicine.expiryDate})। আপনার সম্পূর্ণ কোর্স মেয়াদ শেষের আগেই সম্পন্ন হবে কি না তা ফার্মাসিস্টের সাথে যাচাই করুন অথবা নতুন ব্যাচ চান।`,
    });
  } else {
    checks.push({
      id: 'expiry_date',
      titleEn: 'Expiry Date & Batch Verification',
      titleBn: 'মেয়াদ উত্তীর্ণ ও ব্যাচ যাচাই',
      purposeEn:
        'Prevents distribution of expired batches and flags soon-expiring stock before pickup.',
      purposeBn:
        'মেয়াদোত্তীর্ণ ওষুধ বিতরণ প্রতিরোধ করে এবং শীঘ্রই মেয়াদ শেষ হতে চলা ব্যাচ সম্পর্কে সতর্ক করে।',
      status: 'no_flag',
      summaryEn: `Valid batch (${medicine.batchNumber}, Exp: ${medicine.expiryDate}).`,
      summaryBn: `বৈধ ব্যাচ (${medicine.batchNumber}, মেয়াদ: ${medicine.expiryDate})।`,
      detailEn: `Reported batch ${medicine.batchNumber} has a valid expiry date (${medicine.expiryDate}). Always physically inspect the printed expiry date and seal on the strip at pickup.`,
      detailBn: `নথিভুক্ত ব্যাচ ${medicine.batchNumber}-এর মেয়াদ বৈধ (${medicine.expiryDate})। ওষুধ নেওয়ার সময় সর্বদা পাতার গায়ে মুদ্রিত মেয়াদ ও সিল চোখে দেখে নিশ্চিত হন।`,
    });
  }

  // 9. Pharmacy Verification
  if (pharmacy.verificationStatus === 'Unverified') {
    checks.push({
      id: 'pharmacy_verification',
      titleEn: 'Pharmacy Verification',
      titleBn: 'ফার্মেসি লাইসেন্স যাচাই',
      purposeEn:
        'Verifies DGDA pharmacy registration status and warns against unauthorized medicine sellers.',
      purposeBn:
        'ডিজিডিএ নিবন্ধিত ফার্মেসি যাচাই করে এবং অননুমোদিত বিক্রেতাদের বিরুদ্ধে সতর্ক করে।',
      status: 'blocked',
      summaryEn: `BLOCKED: Unverified seller (${pharmacy.verifiedLicense}).`,
      summaryBn: `ব্লকড: অযাচাইকৃত বিক্রেতা (${pharmacy.verifiedLicense})।`,
      detailEn:
        pharmacy.verificationNoteEn ??
        'This seller has no verified DGDA retail drug license on file. To protect against counterfeit or improperly stored medicines, reservation through ShasthoSetu is blocked.',
      detailBn:
        pharmacy.verificationNoteBn ??
        'এই বিক্রেতার বৈধ ডিজিডিএ ড্রাগ লাইসেন্স নথিভুক্ত নেই। নকল বা মানহীন ওষুধ থেকে সুরক্ষার জন্য স্বাস্থ্যসেতুতে রিজার্ভেশন বন্ধ রাখা হয়েছে।',
    });
  } else {
    checks.push({
      id: 'pharmacy_verification',
      titleEn: 'Pharmacy Verification',
      titleBn: 'ফার্মেসি লাইসেন্স যাচাই',
      purposeEn:
        'Verifies DGDA pharmacy registration status and warns against unauthorized medicine sellers.',
      purposeBn:
        'ডিজিডিএ নিবন্ধিত ফার্মেসি যাচাই করে এবং অননুমোদিত বিক্রেতাদের বিরুদ্ধে সতর্ক করে।',
      status: 'no_flag',
      summaryEn: `DGDA-Verified Pharmacy (${pharmacy.verifiedLicense}${pharmacy.verifiedDate ? ` • Verified ${pharmacy.verifiedDate}` : ''}).`,
      summaryBn: `ডিজিডিএ যাচাইকৃত ফার্মেসি (${pharmacy.verifiedLicense}${pharmacy.verifiedDate ? ` • যাচাই: ${pharmacy.verifiedDate}` : ''})।`,
      detailEn:
        pharmacy.verificationNoteEn ??
        `Registered pharmacy with license ${pharmacy.verifiedLicense} and licensed pharmacist dispensing review.`,
      detailBn:
        pharmacy.verificationNoteBn ??
        `লাইসেন্স নম্বর ${pharmacy.verifiedLicense} সহ নিবন্ধিত ফার্মেসি ও ফার্মাসিস্ট তত্ত্বাবধান।`,
    });
  }

  // Compute blocking rules & overall summary
  const blockedReasonsEn: string[] = [];
  const blockedReasonsBn: string[] = [];

  if (medicine.expiryStatus === 'Expired') {
    blockedReasonsEn.push(
      `Expired batch (${medicine.batchNumber}, expired ${medicine.expiryDate}): distribution blocked.`
    );
    blockedReasonsBn.push(
      `মেয়াদোত্তীর্ণ ব্যাচ (${medicine.batchNumber}, মেয়াদ শেষ ${medicine.expiryDate}): বিতরণ নিষিদ্ধ।`
    );
  }
  if (pharmacy.verificationStatus === 'Unverified') {
    blockedReasonsEn.push(
      `Unverified seller (${pharmacy.name}) lacks a valid DGDA pharmacy license.`
    );
    blockedReasonsBn.push(
      `অযাচাইকৃত বিক্রেতা (${pharmacy.nameBn})-এর বৈধ ডিজিডিএ ফার্মেসি লাইসেন্স নেই।`
    );
  }
  if (medicine.stockStatus === 'Out of Stock') {
    blockedReasonsEn.push(`Currently out of stock at ${pharmacy.name}.`);
    blockedReasonsBn.push(`${pharmacy.nameBn}-এ বর্তমানে স্টক শেষ।`);
  }

  const canReserveForPharmacistPickup = blockedReasonsEn.length === 0;
  const flaggedCount = checks.filter(
    (c) =>
      c.status === 'review_required' || c.status === 'high_alert' || c.status === 'blocked'
  ).length;

  const hasBlocked = !canReserveForPharmacistPickup || checks.some((c) => c.status === 'blocked');
  const hasHighAlert = checks.some((c) => c.status === 'high_alert');
  const hasReviewRequired = checks.some((c) => c.status === 'review_required');

  let overallStatus: MedicationSafetyScreeningResult['overallStatus'];
  let overallHeadlineEn: string;
  let overallHeadlineBn: string;
  let overallGuidanceEn: string;
  let overallGuidanceBn: string;

  if (hasBlocked) {
    overallStatus = 'blocked_dispense';
    overallHeadlineEn = 'Dispensing / Pickup Reservation Blocked';
    overallHeadlineBn = 'ওষুধ সংগ্রহ / রিজার্ভেশন ব্লক করা হয়েছে';
    overallGuidanceEn =
      'One or more critical safety gates failed (expired stock, unverified seller, or out of stock). Choose a DGDA-verified pharmacy with valid in-stock inventory and review with a licensed pharmacist.';
    overallGuidanceBn =
      'গুরুত্বপূর্ণ নিরাপত্তা যাচাই ব্যর্থ হয়েছে (মেয়াদোত্তীর্ণ ব্যাচ, অযাচাইকৃত বিক্রেতা বা স্টক নেই)। বৈধ স্টকসহ ডিজিডিএ-যাচাইকৃত ফার্মেসি বেছে নিন এবং নিবন্ধিত ফার্মাসিস্টের সাথে যাচাই করুন।';
  } else if (hasHighAlert) {
    overallStatus = 'high_alert_review';
    overallHeadlineEn = 'High-Alert Safety Flag: Mandatory Physician & Pharmacist Review';
    overallHeadlineBn = 'উচ্চ নিরাপত্তা সতর্কতা: চিকিৎসক ও ফার্মাসিস্টের পর্যালোচনা বাধ্যতামূলক';
    overallGuidanceEn =
      'Critical patient-specific flags were detected (allergy, pregnancy, condition contraindication, age limit, interaction, or missing Rx). Do not consume this medicine until a licensed physician and pharmacist explicitly review these flags.';
    overallGuidanceBn =
      'রোগী-নির্দিষ্ট গুরুতর সতর্কতা (অ্যালার্জি, গর্ভাবস্থা, রোগজনিত নিষেধাজ্ঞা, বয়সসীমা, ইন্টারঅ্যাকশন বা প্রেসক্রিপশন ঘাটতি) শনাক্ত হয়েছে। নিবন্ধিত চিকিৎসক ও ফার্মাসিস্টের স্পষ্ট পর্যালোচনা ছাড়া এই ওষুধ গ্রহণ করবেন না।';
  } else if (hasReviewRequired) {
    overallStatus = 'review_required';
    overallHeadlineEn = 'Pharmacist / Physician Review Required Before Pickup';
    overallHeadlineBn = 'ওষুধ নেওয়ার আগে ফার্মাসিস্ট / চিকিৎসকের পর্যালোচনা প্রয়োজন';
    overallGuidanceEn =
      'Moderate cautions or prescription verification requirements apply. Present your original prescription and screening checklist to the licensed pharmacist at pickup, and never alter dosages independently.';
    overallGuidanceBn =
      'মাঝারি সতর্কতা বা প্রেসক্রিপশন যাচাই প্রয়োজন। ফার্মেসি কাউন্টারে আপনার মূল প্রেসক্রিপশন ও এই স্ক্রিনিং তালিকা নিবন্ধিত ফার্মাসিস্টকে দেখান; নিজে ডোজ পরিবর্তন করবেন না।';
  } else {
    overallStatus = 'pharmacist_review_clear';
    overallHeadlineEn = 'No Reference Flags Detected: Licensed Pharmacist Verification Required';
    overallHeadlineBn = 'রেফারেন্সে কোনো সতর্কতা নেই: নিবন্ধিত ফার্মাসিস্টের যাচাই আবশ্যক';
    overallGuidanceEn =
      'No automated flags were triggered against the entered profile in our static reference database. A licensed pharmacist must still verify suitability, original Rx (if any), and physical strip expiry before dispensing.';
    overallGuidanceBn =
      'প্রদত্ত তথ্যের বিপরীতে স্ট্যাটিক রেফারেন্স ডেটাবেসে কোনো সতর্কতা পাওয়া যায়নি। তবুও ওষুধ নেওয়ার আগে নিবন্ধিত ফার্মাসিস্টের সাথে উপযোগিতা ও পাতার মেয়াদ নিশ্চিত করুন।';
  }

  return {
    medicineName: medicine.name,
    genericName: medicine.genericName,
    pharmacyName: pharmacy.name,
    overallStatus,
    overallHeadlineEn,
    overallHeadlineBn,
    overallGuidanceEn,
    overallGuidanceBn,
    canReserveForPharmacistPickup,
    flaggedCount,
    blockedReasonsEn,
    blockedReasonsBn,
    checks,
    referenceSource: ref.referenceSource,
    disclaimerEn: SCREENING_DISCLAIMER_EN,
    disclaimerBn: SCREENING_DISCLAIMER_BN,
  };
}

/* ============================================================================
   Role-Based Demo Accounts & Isolated Doctor Appointment Queues (Static Only)
   100% client-side simulated credentials for Round 1 UI demonstration.
   ============================================================================ */

export const DEMO_ACCOUNTS: DemoAccount[] = [
  // Patients (2)
  {
    id: 'acc-patient-rahima',
    role: 'patient',
    loginId: 'SHS-K7M4-P9X2',
    password: 'patient123',
    displayName: 'Rahima Begum',
    displayNameBn: 'রহিমা বেগম',
    subtitleEn: 'Patient · Savar (Maternal Care)',
    subtitleBn: 'রোগী · সাভার (মাতৃত্বকালীন সেবা)',
    credentialCode: 'SHS-K7M4-P9X2',
    landingPage: 'landing',
    district: 'Savar',
    linkedPatientId: 'SHS-K7M4-P9X2',
  },
  {
    id: 'acc-patient-tanvir',
    role: 'patient',
    loginId: 'SHS-D6F9-Y4B7',
    password: 'patient123',
    displayName: 'Tanvir Rahman Chowdhury',
    displayNameBn: 'তানভীর রহমান চৌধুরী',
    subtitleEn: 'Patient · Sylhet (Diabetes Follow-up)',
    subtitleBn: 'রোগী · সিলেট (ডায়াবেটিস ফলো-আপ)',
    credentialCode: 'SHS-D6F9-Y4B7',
    landingPage: 'landing',
    district: 'Sylhet',
    linkedPatientId: 'SHS-D6F9-Y4B7',
  },

  // Doctors (2)
  {
    id: 'acc-doctor-mahmudul',
    role: 'doctor',
    loginId: 'dr.mahmudul@shasthosetu.demo',
    password: 'doctor123',
    displayName: 'Dr. Mahmudul Hasan Bhuiyan',
    displayNameBn: 'ডা. মাহমুদুল হাসান ভূঁইয়া',
    subtitleEn: 'Cardiology & Hypertension · DMCH',
    subtitleBn: 'হৃদরোগ ও উচ্চ রক্তচাপ · ঢামেক',
    credentialCode: 'BMDC-A-41902',
    landingPage: 'doctor-portal',
    district: 'Dhaka',
    linkedDoctorId: 'doc-2',
  },
  {
    id: 'acc-doctor-nusrat',
    role: 'doctor',
    loginId: 'dr.nusrat@shasthosetu.demo',
    password: 'doctor123',
    displayName: 'Dr. Nusrat Jahan Chowdhury',
    displayNameBn: 'ডা. নুসরাত জাহান চৌধুরী',
    subtitleEn: 'Internal Medicine & Dengue · Mugda MCH',
    subtitleBn: 'মেডিসিন ও ডেঙ্গু · মুগদা মেডিকেল',
    credentialCode: 'BMDC-A-54821',
    landingPage: 'doctor-portal',
    district: 'Dhaka',
    linkedDoctorId: 'doc-1',
  },

  // Hospitals (2)
  {
    id: 'acc-hospital-dmch',
    role: 'hospital',
    loginId: 'dmch@hospital.demo',
    password: 'hospital123',
    displayName: 'Dhaka Medical College Hospital (DMCH)',
    displayNameBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক)',
    subtitleEn: 'Government Medical College · Bakshibazar, Dhaka',
    subtitleBn: 'সরকারি মেডিকেল কলেজ · বকশীবাজার, ঢাকা',
    credentialCode: 'DGHS-HOSP-DMCH',
    landingPage: 'hospital-portal',
    district: 'Dhaka',
    linkedHospitalId: 'hosp-dmch',
  },
  {
    id: 'acc-hospital-savar',
    role: 'hospital',
    loginId: 'savar@hospital.demo',
    password: 'hospital123',
    displayName: 'Gonoshasthaya Samaj Vittik Medical Hospital',
    displayNameBn: 'গণস্বাস্থ্য সমাজ ভিত্তিক মেডিকেল হাসপাতাল',
    subtitleEn: 'NGO / Charitable Hospital · Nayarhat, Savar',
    subtitleBn: 'এনজিও / দাতব্য হাসপাতাল · নয়ারহাট, সাভার',
    credentialCode: 'DGHS-HOSP-GKSVR',
    landingPage: 'hospital-portal',
    district: 'Savar',
    linkedHospitalId: 'hosp-gonoshasthaya',
  },

  // Pharmacies (2)
  {
    id: 'acc-pharmacy-dhaka',
    role: 'pharmacy',
    loginId: 'lazz@pharmacy.demo',
    password: 'pharmacy123',
    displayName: 'Shahbagh Model Pharmacy',
    displayNameBn: 'শাহবাগ মডেল ফার্মেসি',
    subtitleEn: 'DGDA Grade-A Model Pharmacy · Shahbagh, Dhaka',
    subtitleBn: 'ডিজিডিএ গ্রেড-এ মডেল ফার্মেসি · শাহবাগ, ঢাকা',
    credentialCode: 'DGDA-MP-1042',
    landingPage: 'pharmacy-portal',
    district: 'Dhaka',
    linkedPharmacyId: 'ph-dhaka-model',
  },
  {
    id: 'acc-pharmacy-savar',
    role: 'pharmacy',
    loginId: 'savar@pharmacy.demo',
    password: 'pharmacy123',
    displayName: 'Gonoshasthaya Essential Pharmacy',
    displayNameBn: 'গণস্বাস্থ্য এসেনশিয়াল ফার্মেসি',
    subtitleEn: 'DGDA Verified Charitable Pharmacy · Nayarhat, Savar',
    subtitleBn: 'ডিজিডিএ যাচাইকৃত ফার্মেসি · নয়ারহাট, সাভার',
    credentialCode: 'DGDA-MP-2091',
    landingPage: 'pharmacy-portal',
    district: 'Savar',
    linkedPharmacyId: 'ph-savar-gk',
  },

  // Community Healthcare Agents (2)
  {
    id: 'acc-agent-dhaka',
    role: 'agent',
    loginId: 'agt.dhk.014',
    password: 'agent123',
    displayName: 'Farhana Yasmin',
    displayNameBn: 'ফারহানা ইয়াসমিন',
    subtitleEn: 'Community Health Agent · Savar Health Kiosk',
    subtitleBn: 'কমিউনিটি স্বাস্থ্যকর্মী · সাভার স্বাস্থ্য কিয়স্ক',
    credentialCode: 'AGT-DHK-014',
    landingPage: 'agent',
    district: 'Savar',
    linkedAgentId: 'AGT-DHK-014',
  },
  {
    id: 'acc-agent-cumilla',
    role: 'agent',
    loginId: 'agt.cum.022',
    password: 'agent123',
    displayName: 'Kamrul Islam',
    displayNameBn: 'কামরুল ইসলাম',
    subtitleEn: 'Community Health Agent · Cumilla Upazila Desk',
    subtitleBn: 'কমিউনিটি স্বাস্থ্যকর্মী · কুমিল্লা উপজেলা ডেস্ক',
    credentialCode: 'AGT-CUM-022',
    landingPage: 'agent',
    district: 'Cumilla',
    linkedAgentId: 'AGT-CUM-022',
  },
];

export const INITIAL_DOCTOR_APPOINTMENTS: DoctorAppointment[] = [
  // Queue for Dr. Mahmudul Hasan Bhuiyan (doc-2, Cardiology)
  {
    id: 'apt-doc2-1',
    doctorId: 'doc-2',
    patientId: 'SHS-W9C2-H5T8',
    patientName: 'Anowara Khatun',
    timeSlot: 'Today 4:30 PM',
    visitType: 'In-Person',
    reasonEn: 'Stage 2 hypertension & mild chest tightness review (prior ECG & Lipid Profile)',
    reasonBn: 'উচ্চ রক্তচাপ ও বুক ধড়ফড় পর্যালোচনা (পূর্বের ইসিজি ও লিপিড প্রোফাইলসহ)',
    status: 'In Consultation',
  },
  {
    id: 'apt-doc2-2',
    doctorId: 'doc-2',
    patientId: 'SHS-D6F9-Y4B7',
    patientName: 'Tanvir Rahman Chowdhury',
    timeSlot: 'Today 5:30 PM',
    visitType: 'Telemedicine',
    reasonEn: 'Cardiovascular risk & blood pressure screening alongside Type 2 Diabetes',
    reasonBn: 'টাইপ-২ ডায়াবেটিসের পাশাপাশি হৃদরোগ ঝুঁকি ও রক্তচাপ পর্যালোচনা',
    status: 'Scheduled',
  },
  {
    id: 'apt-doc2-3',
    doctorId: 'doc-2',
    patientId: 'SHS-R3V8-N6Q5',
    patientName: 'Md. Solaiman Hossain',
    timeSlot: 'Tomorrow 11:30 AM',
    visitType: 'Telemedicine',
    reasonEn: 'Post-dengue recovery pulse & blood pressure stability check',
    reasonBn: 'ডেঙ্গু-পরবর্তী সুস্থতা এবং নাড়ি ও রক্তচাপের স্থিতিশীলতা পরীক্ষা',
    status: 'Scheduled',
  },

  // Queue for Dr. Nusrat Jahan Chowdhury (doc-1, Internal Medicine & Dengue)
  {
    id: 'apt-doc1-1',
    doctorId: 'doc-1',
    patientId: 'SHS-D6F9-Y4B7',
    patientName: 'Tanvir Rahman Chowdhury',
    timeSlot: 'Today 4:30 PM',
    visitType: 'In-Person',
    reasonEn: 'Quarterly HbA1c review & inter-district Type 2 Diabetes medication follow-up',
    reasonBn: 'ত্রৈমাসিক এইচবিএ১সি ও আন্তঃজেলা টাইপ-২ ডায়াবেটিস ওষুধ ফলো-আপ',
    status: 'In Consultation',
  },
  {
    id: 'apt-doc1-2',
    doctorId: 'doc-1',
    patientId: 'SHS-R3V8-N6Q5',
    patientName: 'Md. Solaiman Hossain',
    timeSlot: 'Today 6:00 PM',
    visitType: 'Telemedicine',
    reasonEn: 'Day-4 Dengue NS1-positive hydration monitoring & platelet trend review',
    reasonBn: '৪র্থ দিনের ডেঙ্গু এনএস১-পজিটিভ তরল পর্যবেক্ষণ ও প্লেটলেট ফলো-আপ',
    status: 'Scheduled',
  },
  {
    id: 'apt-doc1-3',
    doctorId: 'doc-1',
    patientId: 'SHS-K7M4-P9X2',
    patientName: 'Rahima Begum',
    timeSlot: 'Today 11:00 AM',
    visitType: 'In-Person',
    reasonEn: 'Mild pregnancy-induced anemia nutritional & general medicine consultation',
    reasonBn: 'গর্ভকালীন মৃদু রক্তস্বল্পতা ও সাধারণ মেডিসিন পুষ্টি পরামর্শ',
    status: 'Completed',
  },
];





