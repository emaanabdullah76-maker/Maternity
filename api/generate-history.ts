import { GoogleGenAI } from '@google/genai';
import type { AntenatalFormData } from '../src/types/antenatal.ts';

const VARIATION_DIRECTIVES: readonly string[] = [
  'Open directly with the mother’s name, age, ANC number, and gestational age or LMP, then walk chronologically through her presenting concern, past obstetric history, medical and medication background, and current clinical and obstetric findings.',
  'Start with the reason for visit and referral source alongside basic patient details, then connect current symptoms and danger signs before weaving in past pregnancies, gynecological and social context, and exam findings.',
  'Lead with the patient’s main concern in her own words and pregnancy dating, group medical, surgical, allergy, and medication history in paragraph two, and summarize vitals, fetal assessment, and lab screening in the closing paragraphs.',
  'Write in 3 to 4 smooth, short clinical paragraphs using natural nursing-note transitions such as "In her past pregnancies...", "Regarding her medical background...", and "On today’s examination..." without repeating the same sentence starters.',
  'Adopt a concise ward-handover student style: state the patient profile and chief complaint first, then pertinent positives and negatives, obstetric and social context, and current assessment.',
  'Begin with the encounter date and brief patient introduction, link current pregnancy progress with any risk factors or safeguarding and nutrition notes, and finish with today’s vital signs, fetal heart rate, fundal height, and key investigations.',
];

const SYSTEM_INSTRUCTION = `You are helping a 3rd-stage nursing student write a clear, accurate Antenatal Patient History summary for clinical rounds.

Follow these strict rules:
1. Write in very simple, clear, natural English that is easy to read aloud on ward rounds. Avoid robotic AI buzzwords, stiff templates, or overly complex medical jargon when plain nursing language works better.
2. Write 3 to 4 smooth, flowing paragraphs separated by blank lines. Do NOT use markdown bullet points, numbered lists, asterisks, hashtags, or bold section headings.
3. Be 100% fact-grounded: ONLY state information that is explicitly present in the provided patient facts. NEVER invent or assume symptoms, vital signs, dates, diagnoses, pregnancy counts, allergies, or test results that were left blank. If a section has no entered details, simply skip it.
4. Keep every number and measurement exact (Age, Gravida/Para/TPAL, LMP/EDD, Gestation weeks/days, BP, Pulse, Temp, SpO2, Weight, Height, BMI, Fundal Height, and Fetal Heart Rate).`;

function clean(val?: string): string {
  return (val ?? '').trim();
}

function computeBmiText(weightKg: string, heightCm: string): string {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm) / 100;
  if (w > 0 && h > 0) {
    return `${(w / (h * h)).toFixed(1)} kg/m²`;
  }
  return '';
}

export function formatFactPayload(data: AntenatalFormData): string {
  const lines: string[] = [];

  // Identification & Encounter
  const idParts: string[] = [];
  if (clean(data.patientName)) idParts.push(`Name: ${clean(data.patientName)}`);
  if (clean(data.patientAge)) idParts.push(`Age: ${clean(data.patientAge)} years`);
  if (clean(data.patientDob)) idParts.push(`Date of birth: ${clean(data.patientDob)}`);
  if (clean(data.educationLevel)) idParts.push(`Education: ${clean(data.educationLevel)}`);
  if (clean(data.ancNumber)) idParts.push(`ANC number: ${clean(data.ancNumber)}`);
  if (clean(data.encounterDate)) idParts.push(`Encounter date: ${clean(data.encounterDate)}`);
  if (clean(data.encounterTime)) idParts.push(`Encounter time: ${clean(data.encounterTime)}`);
  if (clean(data.patientAddress)) idParts.push(`Address: ${clean(data.patientAddress)}`);
  if (idParts.length > 0) lines.push(`Identification: ${idParts.join('; ')}`);

  // Initial Triage
  const flaggedTriage: string[] = [];
  if (data.triage?.row1 === 'yes') flaggedTriage.push('Heavy bleeding/convulsion/breathing/chest pain/shock');
  if (data.triage?.row2 === 'yes') flaggedTriage.push('Severe headache with visual symptoms/epigastric pain/sudden swelling');
  if (data.triage?.row3 === 'yes') flaggedTriage.push('Severe abdominal pain/suspected ectopic/fever with severe illness');
  if (data.triage?.row4 === 'yes') flaggedTriage.push('Fluid leakage/preterm contractions/reduced fetal movement');
  if (flaggedTriage.length > 0) {
    lines.push(`Urgent triage signs flagged: ${flaggedTriage.join('; ')}`);
  } else {
    lines.push('Initial triage screen: No immediate emergency danger signs flagged.');
  }

  // Presenting Concern & Dating
  const concernParts: string[] = [];
  if (clean(data.visitReason)) concernParts.push(`Reason for visit: ${clean(data.visitReason)}`);
  if (clean(data.visitSource)) concernParts.push(`Referral/source: ${clean(data.visitSource)}`);
  if (clean(data.mainConcern)) concernParts.push(`Main concern (own words): "${clean(data.mainConcern)}"`);
  if (clean(data.onsetDuration)) concernParts.push(`Onset/duration: ${clean(data.onsetDuration)}`);
  if (clean(data.associatedSymptoms)) concernParts.push(`Associated symptoms: ${clean(data.associatedSymptoms)}`);
  if (clean(data.priorCare)) concernParts.push(`Prior care: ${clean(data.priorCare)}`);
  if (concernParts.length > 0) lines.push(`Presenting concern: ${concernParts.join('; ')}`);

  const datingParts: string[] = [];
  if (clean(data.lmpDate)) datingParts.push(`LMP: ${clean(data.lmpDate)}`);
  if (clean(data.eddDate)) datingParts.push(`EDD: ${clean(data.eddDate)}`);
  if (clean(data.usDate)) datingParts.push(`Dating scan date: ${clean(data.usDate)}`);
  if (clean(data.scanWeeks) || clean(data.scanDays)) {
    datingParts.push(`Gestation at scan: ${clean(data.scanWeeks) || '0'} weeks ${clean(data.scanDays) || '0'} days`);
  }
  if (clean(data.datingBasis)) datingParts.push(`Dating basis: ${clean(data.datingBasis)}`);
  if (clean(data.pregnancyIntention)) datingParts.push(`Pregnancy intention: ${clean(data.pregnancyIntention)}`);
  if (clean(data.conception)) datingParts.push(`Conception: ${clean(data.conception)}`);
  if (clean(data.fetuses)) datingParts.push(`Fetuses: ${clean(data.fetuses)}`);
  if (data.quickeningFelt === 'Yes') {
    datingParts.push(
      `First fetal movement felt: Yes${clean(data.quickeningDate) ? ` on ${clean(data.quickeningDate)}` : ''}`
    );
  }
  if (clean(data.movementNow) && data.movementNow !== 'Not applicable') {
    datingParts.push(`Fetal movement now: ${clean(data.movementNow)}`);
  }
  if (datingParts.length > 0) lines.push(`Pregnancy dating & context: ${datingParts.join('; ')}`);

  if (data.noDangerReported) {
    lines.push('Current symptoms: No current danger sign reported.');
  } else if (data.dangerSymptoms?.length > 0) {
    lines.push(`Current danger signs reported: ${data.dangerSymptoms.join(', ')}`);
  }
  if (clean(data.otherConcern)) lines.push(`Other concern: ${clean(data.otherConcern)}`);

  // Obstetric History
  const c = data.counters;
  if (c && (clean(c.gravida) || clean(c.para))) {
    const obSummary = [
      `G${clean(c.gravida) || '0'} P${clean(c.para) || '0'}`,
      clean(c.term) ? `Term: ${clean(c.term)}` : '',
      clean(c.preterm) ? `Preterm: ${clean(c.preterm)}` : '',
      clean(c.abortions) ? `Abortions: ${clean(c.abortions)}` : '',
      clean(c.living) ? `Living: ${clean(c.living)}` : '',
      clean(c.stillbirths) && clean(c.stillbirths) !== '0' ? `Stillbirths: ${clean(c.stillbirths)}` : '',
      clean(c.neonatal) && clean(c.neonatal) !== '0' ? `Neonatal deaths: ${clean(c.neonatal)}` : '',
      clean(c.ectopic) && clean(c.ectopic) !== '0' ? `Ectopic: ${clean(c.ectopic)}` : '',
      clean(c.multiple) && clean(c.multiple) !== '0' ? `Multiple births: ${clean(c.multiple)}` : '',
      clean(c.cesarean) ? `Cesarean deliveries: ${clean(c.cesarean)}` : '',
      `Blood transfusion history: ${data.transfusionHistory}`,
    ].filter(Boolean);
    lines.push(`Obstetric summary: ${obSummary.join(', ')}`);
  }

  const filledPregnancies = (data.pastPregnancies ?? []).filter(
    (p) => clean(p.year) || clean(p.outcome) || clean(p.gestation)
  );
  if (filledPregnancies.length > 0) {
    const pregDescriptions = filledPregnancies.map((p, idx) => {
      const segs = [
        clean(p.year) ? `year ${clean(p.year)}` : '',
        clean(p.gestation),
        clean(p.outcome),
        clean(p.sex),
        clean(p.modeAndPlace),
        clean(p.birthWeight) ? `birth weight ${clean(p.birthWeight)}` : '',
        clean(p.maternalComplications) ? `maternal complications: ${clean(p.maternalComplications)}` : '',
        clean(p.babyComplications) ? `baby: ${clean(p.babyComplications)}` : '',
      ].filter(Boolean);
      return `Pregnancy ${idx + 1}: ${segs.join(', ')}`;
    });
    lines.push(`Past pregnancies: ${pregDescriptions.join(' | ')}`);
  }

  if (data.previousRisks?.length > 0) {
    lines.push(`Previous obstetric risks: ${data.previousRisks.join(', ')}`);
  }
  if (clean(data.riskDetails)) {
    lines.push(`Obstetric risk notes: ${clean(data.riskDetails)}`);
  }

  // Medical, Allergy, Medications & Surgeries
  if (data.medicalConditions?.length > 0) {
    lines.push(`Medical conditions: ${data.medicalConditions.join(', ')}`);
  }
  if (clean(data.otherMedicalDetails)) lines.push(`Other medical details: ${clean(data.otherMedicalDetails)}`);
  if (clean(data.prevAdmission)) lines.push(`Previous admissions: ${clean(data.prevAdmission)}`);
  if (clean(data.currentSpecialist)) lines.push(`Current specialist care: ${clean(data.currentSpecialist)}`);
  if (data.dentalConcern === 'Yes') {
    lines.push(`Dental/gum concern: Yes${clean(data.dentalDetails) ? ` (${clean(data.dentalDetails)})` : ''}`);
  }

  const filledAllergies = (data.allergies ?? []).filter((a) => clean(a.substance));
  if (filledAllergies.length > 0) {
    lines.push(
      `Allergies: ${filledAllergies
        .map(
          (a) =>
            `${clean(a.substance)}${clean(a.reaction) ? ` (${clean(a.reaction)})` : ''}${
              clean(a.severity) ? `, severity: ${clean(a.severity)}` : ''
            }`
        )
        .join('; ')}`
    );
  }

  const filledMeds = (data.medications ?? []).filter((m) => clean(m.name));
  if (filledMeds.length > 0) {
    lines.push(
      `Medications & supplements: ${filledMeds
        .map((m) =>
          [clean(m.name), clean(m.dose), clean(m.route), clean(m.frequency), clean(m.indicationAdherence)]
            .filter(Boolean)
            .join(' ')
        )
        .join('; ')}`
    );
  }

  const filledSurgeries = (data.surgeries ?? []).filter((s) => clean(s.procedure));
  if (filledSurgeries.length > 0) {
    lines.push(
      `Surgical history: ${filledSurgeries
        .map(
          (s) =>
            `${clean(s.procedure)}${clean(s.dateYear) ? ` (${clean(s.dateYear)})` : ''}${
              clean(s.reason) ? ` for ${clean(s.reason)}` : ''
            }`
        )
        .join('; ')}`
    );
  }

  // Gynecological & Family History
  const gynParts: string[] = [];
  if (clean(data.menarcheAge)) gynParts.push(`Menarche age: ${clean(data.menarcheAge)} yrs`);
  if (clean(data.usualCycle)) gynParts.push(`Cycle: ${clean(data.usualCycle)} days`);
  if (clean(data.flowDays)) gynParts.push(`Flow: ${clean(data.flowDays)} days`);
  if (data.menstrualConcern === 'Yes') {
    gynParts.push(`Menstrual concern: Yes${clean(data.menstrualDetails) ? ` (${clean(data.menstrualDetails)})` : ''}`);
  }
  if (data.gynProcedure === 'Yes') {
    gynParts.push(`Gynecological procedure/condition: ${clean(data.gynProcedureDetails) || 'Yes'}`);
  }
  if (data.infertilityHistory === 'Yes') {
    gynParts.push(`Previous infertility/assisted conception: ${clean(data.infertilityDetails) || 'Yes'}`);
  }
  if (clean(data.prevContraception)) gynParts.push(`Previous contraception: ${clean(data.prevContraception)}`);
  if (clean(data.cervicalScreening)) gynParts.push(`Cervical screening: ${clean(data.cervicalScreening)}`);
  const activeGenital = (data.genitalSymptoms ?? []).filter((s) => s !== 'None');
  if (activeGenital.length > 0) gynParts.push(`Current genital symptoms: ${activeGenital.join(', ')}`);
  if (data.stiHistory === 'Yes') {
    gynParts.push(`STI history: Yes${clean(data.stiDetails) ? ` (${clean(data.stiDetails)})` : ''}`);
  }
  if (gynParts.length > 0) lines.push(`Gynecological history: ${gynParts.join('; ')}`);

  if (data.familyHistory?.length > 0) {
    lines.push(`Family history: ${data.familyHistory.join(', ')}`);
  }
  if (clean(data.familyOtherDetails)) {
    lines.push(`Family history notes: ${clean(data.familyOtherDetails)}`);
  }

  // Social, Substances, Mental Health & Infections
  const socialParts: string[] = [];
  if (clean(data.relationshipStatus)) socialParts.push(`Relationship: ${clean(data.relationshipStatus)}`);
  if (clean(data.livesWith)) socialParts.push(`Lives with: ${clean(data.livesWith)}`);
  if (clean(data.occupation)) socialParts.push(`Occupation: ${clean(data.occupation)}`);
  if (clean(data.supportPerson)) socialParts.push(`Support person: ${clean(data.supportPerson)}`);
  if (data.housingStable === 'No') socialParts.push('Housing stability concern noted');
  if (data.foodSecurityConcern === 'Yes') socialParts.push('Food security concern noted');
  if (data.transportBarrier === 'Yes') {
    socialParts.push(`Transport/financial barrier: ${clean(data.transportDetails) || 'Yes'}`);
  }
  if (clean(data.dietPattern)) socialParts.push(`Diet: ${clean(data.dietPattern)}`);
  if (clean(data.caffeineIntake)) socialParts.push(`Caffeine: ${clean(data.caffeineIntake)}`);
  if (clean(data.physicalActivity)) socialParts.push(`Activity: ${clean(data.physicalActivity)}`);
  if (data.picaCravings === 'Yes') socialParts.push('Pica/non-food cravings reported');
  if (data.sleepConcern === 'Yes') {
    socialParts.push(`Sleep concern: ${clean(data.sleepDetails) || 'Yes'}`);
  }
  if (data.envExposure === 'Yes') {
    socialParts.push(`Environmental/animal exposure: ${clean(data.envDetails) || 'Yes'}`);
  }
  if (socialParts.length > 0) lines.push(`Social & daily life: ${socialParts.join('; ')}`);

  const activeSubstances: string[] = [];
  if (data.substances?.tobacco === 'Current or recent') {
    activeSubstances.push(`Tobacco${clean(data.substances.tobaccoDetails) ? ` (${clean(data.substances.tobaccoDetails)})` : ''}`);
  }
  if (data.substances?.secondHand === 'Current or recent') {
    activeSubstances.push(`Second-hand smoke${clean(data.substances.secondHandDetails) ? ` (${clean(data.substances.secondHandDetails)})` : ''}`);
  }
  if (data.substances?.alcohol === 'Current or recent') {
    activeSubstances.push(`Alcohol${clean(data.substances.alcoholDetails) ? ` (${clean(data.substances.alcoholDetails)})` : ''}`);
  }
  if (data.substances?.nonMedicalDrugs === 'Current or recent') {
    activeSubstances.push(`Non-medical drugs${clean(data.substances.nonMedicalDrugsDetails) ? ` (${clean(data.substances.nonMedicalDrugsDetails)})` : ''}`);
  }
  if (data.substances?.toxins === 'Current or recent') {
    activeSubstances.push(`Occupational/household toxins${clean(data.substances.toxinsDetails) ? ` (${clean(data.substances.toxinsDetails)})` : ''}`);
  }
  if (activeSubstances.length > 0) {
    lines.push(`Substance exposures: ${activeSubstances.join('; ')}`);
  }

  const mhYesCount = Object.values(data.mentalHealth ?? {}).filter((v) => v === 'Yes').length;
  if (mhYesCount > 0) {
    lines.push(`Mental health & safeguarding screen: ${mhYesCount} item(s) answered Yes requiring sensitive follow-up.`);
  }

  const infParts: string[] = [];
  if (clean(data.infFever)) infParts.push(`Fever/rash contact: ${clean(data.infFever)}`);
  if (clean(data.infTb)) infParts.push(`TB contact/symptoms: ${clean(data.infTb)}`);
  if (clean(data.infMalaria)) infParts.push(`Malaria risk: ${clean(data.infMalaria)}`);
  if (clean(data.infTravel)) infParts.push(`Travel: ${clean(data.infTravel)}`);
  if (data.hivStatusKnown === 'Yes') infParts.push('HIV status known: Yes');
  if (data.prevStiHepatitis === 'Yes') infParts.push('Previous syphilis/Hep B/Hep C: Yes');
  if (data.vaxRecordAvailable === 'Yes') {
    infParts.push(`Vaccination record reviewed${clean(data.vaxReviewedDate) ? ` on ${clean(data.vaxReviewedDate)}` : ''}`);
  }
  if (clean(data.varicellaImmunity)) infParts.push(`Varicella/rubella immunity: ${clean(data.varicellaImmunity)}`);
  if (clean(data.vaccinesDue)) infParts.push(`Vaccines due: ${clean(data.vaccinesDue)}`);
  if (clean(data.outbreakRisk)) infParts.push(`Outbreak risk: ${clean(data.outbreakRisk)}`);
  if (infParts.length > 0) lines.push(`Infection & immunization: ${infParts.join('; ')}`);

  // Clinical Assessment & Vitals
  const vitalParts: string[] = [];
  if (clean(data.generalAppearance)) vitalParts.push(`Appearance: ${clean(data.generalAppearance)}`);
  if (clean(data.consciousness)) vitalParts.push(`Consciousness: ${clean(data.consciousness)}`);
  if (clean(data.bpSystolic) && clean(data.bpDiastolic)) {
    vitalParts.push(`BP: ${clean(data.bpSystolic)}/${clean(data.bpDiastolic)} mmHg`);
  }
  if (clean(data.temperature)) vitalParts.push(`Temp: ${clean(data.temperature)} °C`);
  if (clean(data.pulse)) vitalParts.push(`Pulse: ${clean(data.pulse)} bpm`);
  if (clean(data.respRate)) vitalParts.push(`Resp rate: ${clean(data.respRate)} /min`);
  if (clean(data.spo2)) vitalParts.push(`SpO2: ${clean(data.spo2)}%`);
  if (clean(data.currentWeight)) vitalParts.push(`Weight: ${clean(data.currentWeight)} kg`);
  if (clean(data.heightCm)) vitalParts.push(`Height: ${clean(data.heightCm)} cm`);
  if (clean(data.prePregnancyWeight)) vitalParts.push(`Pre-pregnancy weight: ${clean(data.prePregnancyWeight)} kg`);
  const bmi = computeBmiText(data.currentWeight, data.heightCm);
  if (bmi) vitalParts.push(`BMI: ${bmi}`);
  if (data.oedema === 'Yes') {
    vitalParts.push(`Oedema: Yes${clean(data.oedemaDetails) ? ` (${clean(data.oedemaDetails)})` : ''}`);
  } else {
    vitalParts.push('Oedema: No');
  }
  vitalParts.push(`Pallor: ${data.pallor}`);
  if (clean(data.otherClinicalFinding)) vitalParts.push(`Other exam finding: ${clean(data.otherClinicalFinding)}`);
  if (vitalParts.length > 0) lines.push(`Clinical exam & vitals: ${vitalParts.join('; ')}`);

  // Obstetric Exam
  const obExamParts: string[] = [];
  if (clean(data.fundalHeight)) obExamParts.push(`Fundal height: ${clean(data.fundalHeight)} cm`);
  if (clean(data.sizeConsistent) && data.sizeConsistent !== 'N/A') {
    obExamParts.push(`Size consistent with dates: ${clean(data.sizeConsistent)}`);
  }
  if (clean(data.fhrBpm)) obExamParts.push(`Fetal heart rate: ${clean(data.fhrBpm)} bpm (${data.fhrMethod})`);
  if (clean(data.fetalNumber)) obExamParts.push(`Fetal number: ${clean(data.fetalNumber)}`);
  if (clean(data.fetalLie)) obExamParts.push(`Lie: ${clean(data.fetalLie)}`);
  if (clean(data.fetalPresentation)) obExamParts.push(`Presentation: ${clean(data.fetalPresentation)}`);
  if (clean(data.fetalEngagement)) obExamParts.push(`Engagement: ${clean(data.fetalEngagement)}`);
  if (clean(data.fetalMovementObs) && data.fetalMovementObs !== 'N/A') {
    obExamParts.push(`Fetal movement: ${clean(data.fetalMovementObs)}`);
  }
  obExamParts.push(`Contractions: ${data.contractions}`);
  obExamParts.push(`Vaginal loss: ${data.vaginalLoss}`);
  if (obExamParts.length > 0) lines.push(`Obstetric exam: ${obExamParts.join('; ')}`);

  // Investigations
  const relevantLabs = (data.investigations ?? []).filter(
    (i) => i.status !== 'N/A' || clean(i.result) || clean(i.date)
  );
  if (relevantLabs.length > 0) {
    lines.push(
      `Investigations: ${relevantLabs
        .map(
          (i) =>
            `${i.label} [${i.status}]${clean(i.date) ? ` on ${clean(i.date)}` : ''}${
              clean(i.result) ? `: ${clean(i.result)}` : ''
            }`
        )
        .join('; ')}`
    );
  }

  // Care Plan & Counselling
  const activeCarePlans = (data.carePlans ?? []).filter(
    (cp) => clean(cp.assessmentFindings) || clean(cp.relatedTo) || cp.interventions.some((x) => clean(x))
  );
  if (activeCarePlans.length > 0) {
    const cpSummary = activeCarePlans.map((cp) => {
      const bits: string[] = [];
      if (clean(cp.assessmentFindings)) bits.push(`Findings: ${clean(cp.assessmentFindings)}`);
      if (clean(cp.relatedTo)) bits.push(`Related to: ${clean(cp.relatedTo)}`);
      if (clean(cp.asEvidencedBy)) bits.push(`Evidenced by: ${clean(cp.asEvidencedBy)}`);
      const ivs = cp.interventions.map((x) => clean(x)).filter(Boolean);
      if (ivs.length > 0) bits.push(`Interventions: ${ivs.join('; ')}`);
      if (clean(cp.evaluation)) bits.push(`Evaluation: ${clean(cp.evaluation)}`);
      return bits.join(' | ');
    });
    lines.push(`Care plan: ${cpSummary.join(' || ')}`);
  }

  if (data.counsellingTopics?.length > 0) {
    lines.push(`Counselling topics reviewed: ${data.counsellingTopics.join(', ')}`);
  }
  if (clean(data.additionalNotes)) {
    lines.push(`Additional notes: ${clean(data.additionalNotes)}`);
  }

  return lines.join('\n');
}

export function buildFallbackNarrative(data: AntenatalFormData, directiveIndex: number): string {
  const name = clean(data.patientName) || 'The patient';
  const agePart = clean(data.patientAge) ? `${clean(data.patientAge)}-year-old` : 'pregnant';
  const ancPart = clean(data.ancNumber) ? ` (ANC #${clean(data.ancNumber)})` : '';
  const datePart = clean(data.encounterDate) ? ` on ${clean(data.encounterDate)}` : '';

  const visitBit = clean(data.visitReason)
    ? `came in for ${clean(data.visitReason)}${clean(data.visitSource) ? ` (${clean(data.visitSource).toLowerCase()} presentation)` : ''}`
    : 'attended the antenatal clinic for evaluation';

  const concernBit = clean(data.mainConcern)
    ? ` In her own words, she shared: "${clean(data.mainConcern)}".`
    : '';

  const datingBits: string[] = [];
  if (clean(data.lmpDate)) datingBits.push(`her LMP was on ${clean(data.lmpDate)}`);
  if (clean(data.eddDate)) datingBits.push(`the estimated delivery date is ${clean(data.eddDate)}`);
  if (clean(data.scanWeeks) || clean(data.scanDays)) {
    datingBits.push(
      `her dating ultrasound${clean(data.usDate) ? ` on ${clean(data.usDate)}` : ''} showed ${
        clean(data.scanWeeks) || '0'
      } weeks and ${clean(data.scanDays) || '0'} days`
    );
  }

  const p1A = `${name}${ancPart}, a ${agePart} woman, ${visitBit}${datePart}.${concernBit}${
    datingBits.length > 0 ? ` Regarding her pregnancy dating, ${datingBits.join(', and ')}.` : ''
  }`;

  const c = data.counters;
  const obParts: string[] = [];
  if (c && (clean(c.gravida) || clean(c.para))) {
    obParts.push(
      `Her obstetric history is Gravida ${clean(c.gravida) || '0'} Para ${clean(c.para) || '0'} (Term ${
        clean(c.term) || '0'
      }, Preterm ${clean(c.preterm) || '0'}, Abortions ${clean(c.abortions) || '0'}, Living ${
        clean(c.living) || '0'
      })`
    );
  }
  const filledPregs = (data.pastPregnancies ?? []).filter((p) => clean(p.year) || clean(p.outcome));
  if (filledPregs.length > 0) {
    const first = filledPregs[0];
    obParts.push(
      `with a prior pregnancy${clean(first.year) ? ` in ${clean(first.year)}` : ''} resulting in ${
        clean(first.outcome) || 'delivery'
      }${clean(first.modeAndPlace) ? ` via ${clean(first.modeAndPlace)}` : ''}`
    );
  }

  const medBits: string[] = [];
  if (data.medicalConditions?.length > 0) {
    medBits.push(`reported medical history includes ${data.medicalConditions.join(', ')}`);
  }
  const allergies = (data.allergies ?? []).filter((a) => clean(a.substance)).map((a) => clean(a.substance));
  if (allergies.length > 0) medBits.push(`known allergies to ${allergies.join(', ')}`);
  const meds = (data.medications ?? [])
    .filter((m) => clean(m.name))
    .map((m) => `${clean(m.name)}${clean(m.dose) ? ` ${clean(m.dose)}` : ''}`);
  if (meds.length > 0) medBits.push(`current medications or supplements include ${meds.join(', ')}`);
  const surgeries = (data.surgeries ?? []).filter((s) => clean(s.procedure)).map((s) => clean(s.procedure));
  if (surgeries.length > 0) medBits.push(`past surgeries include ${surgeries.join(', ')}`);

  const p2 = [
    obParts.length > 0 ? `${obParts.join(' ')}.` : '',
    medBits.length > 0
      ? `Her ${medBits.join('; ')}.`
      : 'No chronic medical illnesses, drug allergies, or previous surgeries were entered.',
  ]
    .filter(Boolean)
    .join(' ');

  const examBits: string[] = [];
  if (clean(data.bpSystolic) && clean(data.bpDiastolic)) {
    examBits.push(`blood pressure is ${clean(data.bpSystolic)}/${clean(data.bpDiastolic)} mmHg`);
  }
  if (clean(data.pulse)) examBits.push(`pulse ${clean(data.pulse)} bpm`);
  if (clean(data.temperature)) examBits.push(`temperature ${clean(data.temperature)} °C`);
  if (clean(data.spo2)) examBits.push(`SpO2 ${clean(data.spo2)}%`);
  const bmi = computeBmiText(data.currentWeight, data.heightCm);
  if (bmi) examBits.push(`BMI ${bmi}`);
  if (clean(data.fundalHeight)) examBits.push(`fundal height ${clean(data.fundalHeight)} cm`);
  if (clean(data.fhrBpm)) examBits.push(`fetal heart rate ${clean(data.fhrBpm)} bpm`);

  const doneLabs = (data.investigations ?? [])
    .filter((i) => i.status === 'Done' && clean(i.result))
    .slice(0, 5)
    .map((i) => `${i.label.replace(/^\d+\.\s*/, '')} (${clean(i.result)})`);

  const p3 = [
    examBits.length > 0 ? `On today's examination, her ${examBits.join(', ')}.` : '',
    doneLabs.length > 0 ? `Completed screening findings include ${doneLabs.join(', ')}.` : '',
    data.noDangerReported
      ? 'No urgent danger signs were reported during screening.'
      : data.dangerSymptoms?.length > 0
      ? `Reported warning symptoms requiring attention include ${data.dangerSymptoms.join(', ')}.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const paragraphs = directiveIndex % 2 === 1 ? [p1A, p3, p2] : [p1A, p2, p3];
  return paragraphs.filter(Boolean).join('\n\n');
}

export async function generateHistoryNarrative(
  data: AntenatalFormData,
  avoidVariant?: number
): Promise<{ history: string; model: string; variantIndex: number }> {
  const candidates = VARIATION_DIRECTIVES.map((_, i) => i).filter((i) => i !== avoidVariant);
  const variantIndex = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
  const directive = VARIATION_DIRECTIVES[variantIndex];

  const factPayload = formatFactPayload(data);
  const prompt = `Narrative style instruction for this draft:\n${directive}\n\nPatient facts entered on the antenatal form (use ONLY these facts, skip any missing sections):\n${factPayload}`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      history: buildFallbackNarrative(data, variantIndex),
      model: 'local-fallback',
      variantIndex,
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const modelsToTry = ['gemini-3.8-flash', 'gemini-2.5-flash'];
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.88,
        },
      });
      const text = (response.text ?? '').trim();
      if (text) {
        return { history: text, model, variantIndex };
      }
    } catch {
      // Try next fallback model
    }
  }

  return {
    history: buildFallbackNarrative(data, variantIndex),
    model: 'local-fallback',
    variantIndex,
  };
}

// Vercel-compatible serverless handler for POST /api/generate-history
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const formData: AntenatalFormData | undefined = body?.data ?? body;
    const avoidVariant: number | undefined =
      typeof body?.avoidVariant === 'number' ? body.avoidVariant : undefined;

    if (!formData || typeof formData !== 'object') {
      res.status(400).json({ error: 'Missing antenatal form data payload.' });
      return;
    }

    const result = await generateHistoryNarrative(formData, avoidVariant);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate patient history.';
    res.status(500).json({ error: message });
  }
}
