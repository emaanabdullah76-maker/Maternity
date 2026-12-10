import React from 'react';
import { UI_STRINGS } from '../../data/translations';
import {
  AntenatalFormData,
  Language,
  YesNoDeclined,
  YesNoUnknown,
} from '../../types/antenatal';
import { PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

export const Step6: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];

  const substanceRows: {
    label: string;
    statusKey: 'tobacco' | 'secondHand' | 'alcohol' | 'nonMedicalDrugs' | 'toxins';
    detailsKey:
      | 'tobaccoDetails'
      | 'secondHandDetails'
      | 'alcoholDetails'
      | 'nonMedicalDrugsDetails'
      | 'toxinsDetails';
  }[] = [
    { label: t.subTobacco, statusKey: 'tobacco', detailsKey: 'tobaccoDetails' },
    { label: t.subSecondHand, statusKey: 'secondHand', detailsKey: 'secondHandDetails' },
    { label: t.subAlcohol, statusKey: 'alcohol', detailsKey: 'alcoholDetails' },
    {
      label: t.subDrugs,
      statusKey: 'nonMedicalDrugs',
      detailsKey: 'nonMedicalDrugsDetails',
    },
    {
      label: t.subToxins,
      statusKey: 'toxins',
      detailsKey: 'toxinsDetails',
    },
  ];

  const mentalHealthQuestions = [
    { key: 'mh1' as const, label: t.mh1 },
    { key: 'mh2' as const, label: t.mh2 },
    { key: 'mh3' as const, label: t.mh3 },
    { key: 'mh4' as const, label: t.mh4 },
    { key: 'mh5' as const, label: t.mh5 },
    { key: 'mh6' as const, label: t.mh6 },
    { key: 'mh7' as const, label: t.mh7 },
    { key: 'mh8' as const, label: t.mh8 },
  ];

  return (
    <>
      {/* Card 1: 6. Social Context, Nutrition & Daily Life */}
      <SectionCard icon="home_health" title={t.s6a}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="rel-status"
            label={t.relStatus}
            value={data.relationshipStatus}
            onChange={(val) => onChange((p) => ({ ...p, relationshipStatus: val }))}
            placeholder={t.relStatusPh}
          />
          <TextField
            id="lives-with"
            label={t.livesWith}
            value={data.livesWith}
            onChange={(val) => onChange((p) => ({ ...p, livesWith: val }))}
            placeholder={t.livesWithPh}
          />
          <TextField
            id="occupation"
            label={t.occupation}
            value={data.occupation}
            onChange={(val) => onChange((p) => ({ ...p, occupation: val }))}
            placeholder={t.occupationPh}
          />
          <TextField
            id="support-person"
            label={t.supportPerson}
            value={data.supportPerson}
            onChange={(val) => onChange((p) => ({ ...p, supportPerson: val }))}
            placeholder={t.supportPersonPh}
          />
        </div>

        {/* Social toggles */}
        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.housingStable}</span>
            <PillGroup<'Yes' | 'No'>
              ariaLabel={t.housingStable}
              value={data.housingStable}
              onChange={(val) => onChange((p) => ({ ...p, housingStable: val }))}
              size="sm"
              options={[
                { value: 'Yes', label: t.yes },
                { value: 'No', label: t.no },
              ]}
            />
          </div>

          <div className="py-3 flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.foodSecurity}</span>
            <PillGroup<'No' | 'Yes'>
              ariaLabel={t.foodSecurity}
              value={data.foodSecurityConcern}
              onChange={(val) => onChange((p) => ({ ...p, foodSecurityConcern: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
              ]}
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                {t.transportBarrier}
              </span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.transportBarrier}
                value={data.transportBarrier}
                onChange={(val) => onChange((p) => ({ ...p, transportBarrier: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.transportDetails}
              onChange={(e) => onChange((p) => ({ ...p, transportDetails: e.target.value }))}
              placeholder={t.detailsIfYes}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Nutrition, Activity, Sleep & Environment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
          <TextField
            id="diet-pattern"
            label={t.dietPattern}
            value={data.dietPattern}
            onChange={(val) => onChange((p) => ({ ...p, dietPattern: val }))}
            placeholder={t.dietPatternPh}
          />
          <TextField
            id="caffeine-intake"
            label={t.caffeineIntake}
            value={data.caffeineIntake}
            onChange={(val) => onChange((p) => ({ ...p, caffeineIntake: val }))}
            placeholder={t.caffeinePh}
          />
          <TextField
            id="physical-activity"
            label={t.physicalActivity}
            value={data.physicalActivity}
            onChange={(val) => onChange((p) => ({ ...p, physicalActivity: val }))}
            placeholder={t.physicalActivityPh}
            colSpan2
          />
        </div>

        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.picaCravings}</span>
            <PillGroup<'No' | 'Yes'>
              ariaLabel={t.picaCravings}
              value={data.picaCravings}
              onChange={(val) => onChange((p) => ({ ...p, picaCravings: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
              ]}
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.sleepConcern}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.sleepConcern}
                value={data.sleepConcern}
                onChange={(val) => onChange((p) => ({ ...p, sleepConcern: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.sleepDetails}
              onChange={(e) => onChange((p) => ({ ...p, sleepDetails: e.target.value }))}
              placeholder={t.detailsIfYes}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.envExposure}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.envExposure}
                value={data.envExposure}
                onChange={(val) => onChange((p) => ({ ...p, envExposure: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.envDetails}
              onChange={(e) => onChange((p) => ({ ...p, envDetails: e.target.value }))}
              placeholder={t.detailsIfYes}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>
      </SectionCard>

      {/* Card 2: Substance Exposure */}
      <SectionCard icon="smoke_free" title={t.s6b}>
        <div className="flex flex-col divide-y divide-border">
          {substanceRows.map((row) => (
            <div key={row.statusKey} className="py-3 flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface">{row.label}</span>
                <PillGroup<'Never' | 'Current or recent'>
                  ariaLabel={row.label}
                  value={data.substances[row.statusKey]}
                  onChange={(val) =>
                    onChange((p) => ({
                      ...p,
                      substances: { ...p.substances, [row.statusKey]: val },
                    }))
                  }
                  size="sm"
                  options={[
                    { value: 'Never', label: t.never },
                    { value: 'Current or recent', label: t.currentOrRecent },
                  ]}
                />
              </div>
              <input
                type="text"
                value={data.substances[row.detailsKey]}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    substances: { ...p.substances, [row.detailsKey]: e.target.value },
                  }))
                }
                placeholder={t.subDetailsPh}
                className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Card 3: 7. Mental Health, Wellbeing & Safeguarding */}
      <SectionCard icon="psychology" title={t.s6c}>
        <div className="rounded-md bg-primary-soft text-on-primary-soft p-3.5 flex items-start gap-2.5 border border-primary/20">
          <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
            lock
          </span>
          <p className="font-label text-label-md text-on-primary-soft text-pretty">
            {t.mhPrivacyNote}
          </p>
        </div>

        <div className="flex flex-col divide-y divide-border">
          {mentalHealthQuestions.map((q) => (
            <div
              key={q.key}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <p className="font-body text-body-sm text-on-surface text-pretty">{q.label}</p>
              <div className="shrink-0 self-end sm:self-center">
                <PillGroup<YesNoDeclined>
                  ariaLabel={q.label}
                  value={data.mentalHealth[q.key]}
                  onChange={(val) =>
                    onChange((p) => ({
                      ...p,
                      mentalHealth: { ...p.mentalHealth, [q.key]: val },
                    }))
                  }
                  size="sm"
                  options={[
                    { value: 'No', label: t.no },
                    { value: 'Yes', label: t.yes },
                    { value: 'Declined', label: t.declined },
                  ]}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Card 4: 8. Infection, Travel & Immunization History */}
      <SectionCard icon="vaccines" title={t.s6d}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="inf-fever"
            label={t.infFever}
            value={data.infFever}
            onChange={(val) => onChange((p) => ({ ...p, infFever: val }))}
            placeholder={t.infFeverPh}
          />
          <TextField
            id="inf-tb"
            label={t.infTb}
            value={data.infTb}
            onChange={(val) => onChange((p) => ({ ...p, infTb: val }))}
            placeholder={t.infFeverPh}
          />
          <TextField
            id="inf-malaria"
            label={t.infMalaria}
            value={data.infMalaria}
            onChange={(val) => onChange((p) => ({ ...p, infMalaria: val }))}
            placeholder={t.infMalariaPh}
          />
          <TextField
            id="inf-travel"
            label={t.infTravel}
            value={data.infTravel}
            onChange={(val) => onChange((p) => ({ ...p, infTravel: val }))}
            placeholder={t.infTravelPh}
          />
        </div>

        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.hivKnown}</span>
            <PillGroup<YesNoDeclined>
              ariaLabel={t.hivKnown}
              value={data.hivStatusKnown}
              onChange={(val) => onChange((p) => ({ ...p, hivStatusKnown: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
                { value: 'Declined', label: t.declined },
              ]}
            />
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.prevStiHep}</span>
            <PillGroup<YesNoUnknown>
              ariaLabel={t.prevStiHep}
              value={data.prevStiHepatitis}
              onChange={(val) => onChange((p) => ({ ...p, prevStiHepatitis: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
                { value: 'Unknown', label: t.unknown },
              ]}
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.vaxRecord}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.vaxRecord}
                value={data.vaxRecordAvailable}
                onChange={(val) => onChange((p) => ({ ...p, vaxRecordAvailable: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <CalendarDatePicker
              ariaLabel={t.vaxRecord}
              value={data.vaxReviewedDate}
              onChange={(val) => onChange((p) => ({ ...p, vaxReviewedDate: val }))}
              placeholder={t.vaxReviewedPh}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
          <TextField
            id="varicella"
            label={t.varicella}
            value={data.varicellaImmunity}
            onChange={(val) => onChange((p) => ({ ...p, varicellaImmunity: val }))}
            placeholder={t.varicellaPh}
          />
          <TextField
            id="vaccines-due"
            label={t.vaccinesDue}
            value={data.vaccinesDue}
            onChange={(val) => onChange((p) => ({ ...p, vaccinesDue: val }))}
            placeholder={t.vaccinesDuePh}
          />
          <TextField
            id="outbreak-risk"
            label={t.outbreakRisk}
            value={data.outbreakRisk}
            onChange={(val) => onChange((p) => ({ ...p, outbreakRisk: val }))}
            placeholder={t.outbreakRiskPh}
          />
        </div>
      </SectionCard>
    </>
  );
};
