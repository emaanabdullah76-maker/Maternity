export type Language = 'en' | 'ku';

export type YesNo = 'yes' | 'no';
export type YesNoDeclined = 'No' | 'Yes' | 'Declined';
export type YesNoUnknown = 'No' | 'Yes' | 'Unknown';
export type TestStatus = 'Done' | 'Due' | 'N/A';

export interface PastPregnancyRow {
  id: string;
  year: string;
  gestation: string;
  outcome: string;
  sex: string;
  modeAndPlace: string;
  birthWeight: string;
  maternalComplications: string;
  babyComplications: string;
}

export interface AllergyRow {
  id: string;
  substance: string;
  reaction: string;
  severity: string;
  verifiedByDate: string;
}

export interface MedicationRow {
  id: string;
  name: string;
  dose: string;
  route: string;
  frequency: string;
  indicationAdherence: string;
}

export interface SurgeryRow {
  id: string;
  procedure: string;
  dateYear: string;
  reason: string;
}

export interface InvestigationItem {
  id: string;
  label: string;
  status: TestStatus;
  date: string;
  result: string;
}

export interface CarePlanRow {
  id: string;
  assessmentFindings: string;
  relatedTo: string;
  asEvidencedBy: string;
  interventions: [string, string, string, string];
  evaluation: string;
}

export interface AntenatalFormData {
  id: string;
  updatedAt: string;
  // Step 1
  triage: {
    row1: YesNo;
    row2: YesNo;
    row3: YesNo;
    row4: YesNo;
  };
  patientName: string;
  educationLevel: string;
  ancNumber: string;
  encounterDate: string;
  encounterTime: string;
  patientAge: string;
  patientDob: string;
  patientAddress: string;
  studentGroupName?: string;
  studentGroupMembers?: string[];

  // Step 2
  visitReason: string;
  visitSource: 'Self' | 'Referral' | 'Transfer';
  mainConcern: string;
  onsetDuration: string;
  associatedSymptoms: string;
  priorCare: string;
  lmpDate: string;
  eddDate: string;
  usDate: string;
  scanWeeks: string;
  scanDays: string;
  datingBasis: 'LMP' | 'Ultrasound' | 'Other';
  pregnancyIntention: 'Planned' | 'Unplanned' | 'Unsure';
  conception: 'Spontaneous' | 'Assisted';
  fetuses: 'One' | 'Multiple' | 'Not confirmed';
  quickeningFelt: 'Yes' | 'No';
  quickeningDate: string;
  movementNow: 'Usual' | 'Reduced' | 'Not applicable';
  noDangerReported: boolean;
  dangerSymptoms: string[];
  otherConcern: string;

  // Step 3
  counters: {
    gravida: string;
    para: string;
    term: string;
    preterm: string;
    abortions: string;
    living: string;
    stillbirths: string;
    neonatal: string;
    ectopic: string;
    multiple: string;
    cesarean: string;
  };
  transfusionHistory: 'Yes' | 'No';
  pastPregnancies: PastPregnancyRow[];
  previousRisks: string[];
  riskDetails: string;

  // Step 4
  medicalConditions: string[];
  otherMedicalDetails: string;
  prevAdmission: string;
  currentSpecialist: string;
  dentalConcern: 'No' | 'Yes';
  dentalDetails: string;
  allergies: AllergyRow[];
  medications: MedicationRow[];
  surgeries: SurgeryRow[];

  // Step 5
  menarcheAge: string;
  usualCycle: string;
  flowDays: string;
  menstrualConcern: 'No' | 'Yes';
  menstrualDetails: string;
  gynProcedure: 'No' | 'Yes';
  gynProcedureDetails: string;
  infertilityHistory: 'No' | 'Yes';
  infertilityDetails: string;
  prevContraception: string;
  cervicalScreening: string;
  genitalSymptoms: string[];
  stiHistory: YesNoDeclined;
  stiDetails: string;
  familyHistory: string[];
  familyOtherDetails: string;

  // Step 6
  relationshipStatus: string;
  livesWith: string;
  occupation: string;
  supportPerson: string;
  housingStable: 'Yes' | 'No';
  foodSecurityConcern: 'No' | 'Yes';
  transportBarrier: 'No' | 'Yes';
  transportDetails: string;
  dietPattern: string;
  caffeineIntake: string;
  physicalActivity: string;
  picaCravings: 'No' | 'Yes';
  sleepConcern: 'No' | 'Yes';
  sleepDetails: string;
  envExposure: 'No' | 'Yes';
  envDetails: string;
  substances: {
    tobacco: 'Never' | 'Current or recent';
    tobaccoDetails: string;
    secondHand: 'Never' | 'Current or recent';
    secondHandDetails: string;
    alcohol: 'Never' | 'Current or recent';
    alcoholDetails: string;
    nonMedicalDrugs: 'Never' | 'Current or recent';
    nonMedicalDrugsDetails: string;
    toxins: 'Never' | 'Current or recent';
    toxinsDetails: string;
  };
  mentalHealth: {
    mh1: YesNoDeclined;
    mh2: YesNoDeclined;
    mh3: YesNoDeclined;
    mh4: YesNoDeclined;
    mh5: YesNoDeclined;
    mh6: YesNoDeclined;
    mh7: YesNoDeclined;
    mh8: YesNoDeclined;
  };
  infFever: string;
  infTb: string;
  infMalaria: string;
  infTravel: string;
  hivStatusKnown: YesNoDeclined;
  prevStiHepatitis: YesNoUnknown;
  vaxRecordAvailable: 'No' | 'Yes';
  vaxReviewedDate: string;
  varicellaImmunity: string;
  vaccinesDue: string;
  outbreakRisk: string;

  // Step 7
  generalAppearance: string;
  consciousness: 'Alert' | 'Altered';
  temperature: string;
  pulse: string;
  respRate: string;
  spo2: string;
  bpSystolic: string;
  bpDiastolic: string;
  currentWeight: string;
  heightCm: string;
  prePregnancyWeight: string;
  oedema: 'No' | 'Yes';
  oedemaDetails: string;
  pallor: 'No' | 'Yes';
  otherClinicalFinding: string;
  fundalHeight: string;
  sizeConsistent: 'Yes' | 'No' | 'N/A';
  fhrBpm: string;
  fhrMethod: 'Doppler' | 'Pinard' | 'Other';
  fetalNumber: 'One' | 'Multiple';
  fetalLie: string;
  fetalPresentation: string;
  fetalEngagement: string;
  fetalMovementObs: 'Present' | 'Reduced' | 'N/A';
  contractions: 'No' | 'Yes';
  vaginalLoss: 'None' | 'Blood' | 'Fluid' | 'Other';
  examIndicated: 'No' | 'Yes';
  examConsentObtained: boolean;
  investigations: InvestigationItem[];

  // Step 8
  carePlans: CarePlanRow[];
  counsellingTopics: string[];
  historyTakenBy: string;
  takerRole: 'Student nurse' | 'Nurse' | 'Midwife' | 'Other';
  takerSignature: string;
  signOffDateTime: string;
  supervisingClinician: string;
  clinicianSignature: string;
  additionalNotes: string;
  aiPatientHistory?: string;
}
