import React from 'react';
import { FAMILY_HISTORY_OPTIONS } from '../../data/defaults';
import { translateOption, UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, Language, YesNoDeclined } from '../../types/antenatal';
import { CheckboxChipGrid, PillGroup, SectionCard, TextField } from '../FormControls';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

const GENITAL_SYMPTOM_OPTIONS = ['None', 'Discharge', 'Itching', 'Lesion', 'Pain'];

export const Step5: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];

  const toggleGenitalSymptom = (symptom: string) => {
    onChange((prev) => {
      if (symptom === 'None') {
        return { ...prev, genitalSymptoms: ['None'] };
      }
      const withoutNone = prev.genitalSymptoms.filter((s) => s !== 'None');
      const exists = withoutNone.includes(symptom);
      const updated = exists
        ? withoutNone.filter((s) => s !== symptom)
        : [...withoutNone, symptom];
      return {
        ...prev,
        genitalSymptoms: updated.length === 0 ? ['None'] : updated,
      };
    });
  };

  const toggleFamilyHistory = (item: string) => {
    onChange((prev) => ({
      ...prev,
      familyHistory: prev.familyHistory.includes(item)
        ? prev.familyHistory.filter((f) => f !== item)
        : [...prev.familyHistory, item],
    }));
  };

  return (
    <>
      {/* Card 1: 4. Gynecological & Sexual Health History */}
      <SectionCard icon="female" title={t.s5a}>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="menarche-age" className="font-label text-label-sm text-on-surface">
              {t.menarcheAge}
            </label>
            <input
              id="menarche-age"
              type="number"
              min={8}
              max={25}
              value={data.menarcheAge}
              onChange={(e) => onChange((p) => ({ ...p, menarcheAge: e.target.value }))}
              placeholder="13"
              className="w-full rounded-sm bg-surface-input border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface text-center tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="usual-cycle" className="font-label text-label-sm text-on-surface">
              {t.usualCycle}
            </label>
            <input
              id="usual-cycle"
              type="number"
              min={15}
              max={60}
              value={data.usualCycle}
              onChange={(e) => onChange((p) => ({ ...p, usualCycle: e.target.value }))}
              placeholder="28"
              className="w-full rounded-sm bg-surface-input border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface text-center tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="flow-days" className="font-label text-label-sm text-on-surface">
              {t.flowDays}
            </label>
            <input
              id="flow-days"
              type="number"
              min={1}
              max={14}
              value={data.flowDays}
              onChange={(e) => onChange((p) => ({ ...p, flowDays: e.target.value }))}
              placeholder="5"
              className="w-full rounded-sm bg-surface-input border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface text-center tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.menstrualConcern}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.menstrualConcern}
                value={data.menstrualConcern}
                onChange={(val) => onChange((p) => ({ ...p, menstrualConcern: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.menstrualDetails}
              onChange={(e) => onChange((p) => ({ ...p, menstrualDetails: e.target.value }))}
              placeholder={t.menstrualPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.gynProcedure}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.gynProcedure}
                value={data.gynProcedure}
                onChange={(val) => onChange((p) => ({ ...p, gynProcedure: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.gynProcedureDetails}
              onChange={(e) => onChange((p) => ({ ...p, gynProcedureDetails: e.target.value }))}
              placeholder={t.gynProcedurePh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                {t.infertilityHistory}
              </span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.infertilityHistory}
                value={data.infertilityHistory}
                onChange={(val) => onChange((p) => ({ ...p, infertilityHistory: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.infertilityDetails}
              onChange={(e) => onChange((p) => ({ ...p, infertilityDetails: e.target.value }))}
              placeholder={t.infertilityPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-border">
          <TextField
            id="prev-contraception"
            label={t.prevContraception}
            value={data.prevContraception}
            onChange={(val) => onChange((p) => ({ ...p, prevContraception: val }))}
            placeholder={t.prevContraceptionPh}
          />
          <TextField
            id="cervical-screening"
            label={t.cervicalScreening}
            value={data.cervicalScreening}
            onChange={(val) => onChange((p) => ({ ...p, cervicalScreening: val }))}
            placeholder={t.cervicalScreeningPh}
          />
        </div>

        <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">{t.genitalSymptoms}</span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.genitalSymptoms}>
            {GENITAL_SYMPTOM_OPTIONS.map((opt) => {
              const active = data.genitalSymptoms.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenitalSymptom(opt)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-primary bg-primary-soft text-on-primary-soft'
                      : 'border-border bg-surface-input text-on-surface hover:border-primary'
                  }`}
                >
                  {translateOption(opt, language)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-border flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.stiHistory}</span>
            <PillGroup<YesNoDeclined>
              ariaLabel={t.stiHistory}
              value={data.stiHistory}
              onChange={(val) => onChange((p) => ({ ...p, stiHistory: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
                { value: 'Declined', label: t.declined },
              ]}
            />
          </div>
          <input
            type="text"
            value={data.stiDetails}
            onChange={(e) => onChange((p) => ({ ...p, stiDetails: e.target.value }))}
            placeholder={t.stiDetailsPh}
            className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </SectionCard>

      {/* Card 2: 5. Family & Genetic History */}
      <SectionCard icon="family_restroom" title={t.s5b}>
        <CheckboxChipGrid
          options={FAMILY_HISTORY_OPTIONS}
          selected={data.familyHistory}
          onToggle={toggleFamilyHistory}
        />

        <TextField
          id="family-other-details"
          label={t.familyOtherDetails}
          value={data.familyOtherDetails}
          onChange={(val) => onChange((p) => ({ ...p, familyOtherDetails: val }))}
          placeholder={t.familyOtherPh}
        />
      </SectionCard>
    </>
  );
};
