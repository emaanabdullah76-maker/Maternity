import React from 'react';
import { MEDICAL_CONDITION_OPTIONS } from '../../data/defaults';
import { UI_STRINGS } from '../../data/translations';
import {
  AllergyRow,
  AntenatalFormData,
  Language,
  MedicationRow,
  SurgeryRow,
} from '../../types/antenatal';
import { CheckboxChipGrid, PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

export const Step4: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];

  const toggleCondition = (item: string) => {
    onChange((p) => ({
      ...p,
      medicalConditions: p.medicalConditions.includes(item)
        ? p.medicalConditions.filter((c) => c !== item)
        : [...p.medicalConditions, item],
    }));
  };

  // Allergies handlers
  const addAllergy = () => {
    onChange((p) => ({
      ...p,
      allergies: [
        ...p.allergies,
        {
          id: 'allergy-' + Date.now(),
          substance: '',
          reaction: '',
          severity: '',
          verifiedByDate: '',
        },
      ],
    }));
  };

  const updateAllergy = (id: string, field: keyof AllergyRow, val: string) => {
    onChange((p) => ({
      ...p,
      allergies: p.allergies.map((a) => (a.id === id ? { ...a, [field]: val } : a)),
    }));
  };

  const removeAllergy = (id: string) => {
    onChange((p) =>
      p.allergies.length <= 1
        ? p
        : { ...p, allergies: p.allergies.filter((a) => a.id !== id) }
    );
  };

  // Medication handlers
  const addMed = () => {
    onChange((p) => ({
      ...p,
      medications: [
        ...p.medications,
        {
          id: 'med-' + Date.now(),
          name: '',
          dose: '',
          route: '',
          frequency: '',
          indicationAdherence: '',
        },
      ],
    }));
  };

  const updateMed = (id: string, field: keyof MedicationRow, val: string) => {
    onChange((p) => ({
      ...p,
      medications: p.medications.map((m) => (m.id === id ? { ...m, [field]: val } : m)),
    }));
  };

  const removeMed = (id: string) => {
    onChange((p) =>
      p.medications.length <= 1
        ? p
        : { ...p, medications: p.medications.filter((m) => m.id !== id) }
    );
  };

  // Surgery handlers
  const addSurgery = () => {
    onChange((p) => ({
      ...p,
      surgeries: [
        ...p.surgeries,
        {
          id: 'surg-' + Date.now(),
          procedure: '',
          dateYear: '',
          reason: '',
        },
      ],
    }));
  };

  const updateSurgery = (id: string, field: keyof SurgeryRow, val: string) => {
    onChange((p) => ({
      ...p,
      surgeries: p.surgeries.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    }));
  };

  const removeSurgery = (id: string) => {
    onChange((p) =>
      p.surgeries.length <= 1
        ? p
        : { ...p, surgeries: p.surgeries.filter((s) => s.id !== id) }
    );
  };

  return (
    <>
      {/* Card 1: Medical Conditions */}
      <SectionCard icon="medical_information" title={t.s4a}>
        <CheckboxChipGrid
          options={MEDICAL_CONDITION_OPTIONS}
          selected={data.medicalConditions}
          onToggle={toggleCondition}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <TextField
            id="other-medical"
            label={t.otherMedicalDetails}
            value={data.otherMedicalDetails}
            onChange={(val) => onChange((p) => ({ ...p, otherMedicalDetails: val }))}
            placeholder={t.otherMedicalPh}
            colSpan2
          />

          <TextField
            id="prev-admission"
            label={t.prevAdmission}
            value={data.prevAdmission}
            onChange={(val) => onChange((p) => ({ ...p, prevAdmission: val }))}
            placeholder={t.prevAdmissionPh}
          />

          <TextField
            id="current-specialist"
            label={t.currentSpecialist}
            value={data.currentSpecialist}
            onChange={(val) => onChange((p) => ({ ...p, currentSpecialist: val }))}
            placeholder={t.currentSpecialistPh}
          />

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.dentalConcern}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.dentalConcern}
                value={data.dentalConcern}
                onChange={(val) => onChange((p) => ({ ...p, dentalConcern: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              id="dental-details"
              type="text"
              value={data.dentalDetails}
              onChange={(e) => onChange((p) => ({ ...p, dentalDetails: e.target.value }))}
              placeholder={t.dentalDetailsPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>
      </SectionCard>

      {/* Card 2: Allergy & Adverse Reaction Record */}
      <SectionCard
        icon="coronavirus"
        title={t.s4b}
        action={
          <button
            type="button"
            onClick={addAllergy}
            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md hover:bg-primary-soft transition-colors duration-150 cursor-pointer"
          >
            <span>{t.addAllergy}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-2.5">
          {data.allergies.map((allergy, idx) => (
            <article
              key={allergy.id}
              className="rounded-md border border-border bg-surface-input p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between border-b border-border pb-1.5">
                <span className="font-mono text-label-md font-semibold text-primary tabular-nums">
                  {t.allergyNum}
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeAllergy(allergy.id)}
                  disabled={data.allergies.length <= 1}
                  aria-label="Remove allergy"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.substance}
                  </label>
                  <input
                    type="text"
                    value={allergy.substance}
                    onChange={(e) => updateAllergy(allergy.id, 'substance', e.target.value)}
                    placeholder="Penicillin"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.reaction}
                  </label>
                  <input
                    type="text"
                    value={allergy.reaction}
                    onChange={(e) => updateAllergy(allergy.id, 'reaction', e.target.value)}
                    placeholder="Rash & urticaria"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.severity}
                  </label>
                  <input
                    type="text"
                    value={allergy.severity}
                    onChange={(e) => updateAllergy(allergy.id, 'severity', e.target.value)}
                    placeholder="Moderate"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.verifiedByDate}
                  </label>
                  <CalendarDatePicker
                    value={allergy.verifiedByDate}
                    onChange={(val) => updateAllergy(allergy.id, 'verifiedByDate', val)}
                    placeholder="Patient report · 04/2024"
                    ariaLabel={t.verifiedByDate}
                    compact
                    surfaceWhite
                    allowFreeText
                    popoverAlign="end"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      {/* Card 3: Medication & Supplement Reconciliation */}
      <SectionCard
        icon="medication"
        title={t.s4c}
        action={
          <button
            type="button"
            onClick={addMed}
            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md hover:bg-primary-soft transition-colors duration-150 cursor-pointer"
          >
            <span>{t.addMedication}</span>
          </button>
        }
      >
        <div className="rounded-sm bg-primary-soft text-on-primary-soft p-3 flex items-start gap-2">
          <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-sm text-on-primary-soft text-pretty">{t.medInfoNote}</p>
        </div>

        <div className="flex flex-col gap-2.5">
          {data.medications.map((med, idx) => (
            <article
              key={med.id}
              className="rounded-md border border-border bg-surface-input p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between border-b border-border pb-1.5">
                <span className="font-mono text-label-md font-semibold text-primary tabular-nums">
                  {t.medNum}
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeMed(med.id)}
                  disabled={data.medications.length <= 1}
                  aria-label="Remove medication"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.medName}
                  </label>
                  <input
                    type="text"
                    value={med.name}
                    onChange={(e) => updateMed(med.id, 'name', e.target.value)}
                    placeholder="Folic Acid"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">{t.dose}</label>
                  <input
                    type="text"
                    value={med.dose}
                    onChange={(e) => updateMed(med.id, 'dose', e.target.value)}
                    placeholder="400 mcg"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">{t.route}</label>
                  <input
                    type="text"
                    value={med.route}
                    onChange={(e) => updateMed(med.id, 'route', e.target.value)}
                    placeholder="Oral"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.frequency}
                  </label>
                  <input
                    type="text"
                    value={med.frequency}
                    onChange={(e) => updateMed(med.id, 'frequency', e.target.value)}
                    placeholder="Once daily"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.indicationAdherence}
                  </label>
                  <input
                    type="text"
                    value={med.indicationAdherence}
                    onChange={(e) => updateMed(med.id, 'indicationAdherence', e.target.value)}
                    placeholder="NTD prophylaxis · Adherent"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      {/* Card 4: Surgical History */}
      <SectionCard
        icon="surgical"
        title={t.s4d}
        action={
          <button
            type="button"
            onClick={addSurgery}
            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md hover:bg-primary-soft transition-colors duration-150 cursor-pointer"
          >
            <span>{t.addSurgery}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-2.5">
          {data.surgeries.map((surg, idx) => (
            <article
              key={surg.id}
              className="rounded-md border border-border bg-surface-input p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between border-b border-border pb-1.5">
                <span className="font-mono text-label-md font-semibold text-primary tabular-nums">
                  {t.surgeryNum}
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeSurgery(surg.id)}
                  disabled={data.surgeries.length <= 1}
                  aria-label="Remove surgery"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.surgeryProc}
                  </label>
                  <input
                    type="text"
                    value={surg.procedure}
                    onChange={(e) => updateSurgery(surg.id, 'procedure', e.target.value)}
                    placeholder="Appendectomy"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.surgeryDateYear}
                  </label>
                  <CalendarDatePicker
                    value={surg.dateYear}
                    onChange={(val) => updateSurgery(surg.id, 'dateYear', val)}
                    placeholder="2019"
                    ariaLabel={t.surgeryDateYear}
                    compact
                    surfaceWhite
                    allowFreeText
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.surgeryReason}
                  </label>
                  <input
                    type="text"
                    value={surg.reason}
                    onChange={(e) => updateSurgery(surg.id, 'reason', e.target.value)}
                    placeholder="Acute appendicitis"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>
    </>
  );
};
