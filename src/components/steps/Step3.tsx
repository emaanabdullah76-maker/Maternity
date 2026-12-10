import React from 'react';
import { PREVIOUS_RISK_OPTIONS } from '../../data/defaults';
import { UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, Language, PastPregnancyRow } from '../../types/antenatal';
import { CheckboxChipGrid, PillGroup, SectionCard } from '../FormControls';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

export const Step3: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];

  const counterFields: { key: keyof AntenatalFormData['counters']; label: string }[] = [
    { key: 'gravida', label: t.cntGravida },
    { key: 'para', label: t.cntPara },
    { key: 'term', label: t.cntTerm },
    { key: 'preterm', label: t.cntPreterm },
    { key: 'abortions', label: t.cntAbortions },
    { key: 'living', label: t.cntLiving },
    { key: 'stillbirths', label: t.cntStillbirths },
    { key: 'neonatal', label: t.cntNeonatal },
    { key: 'ectopic', label: t.cntEctopic },
    { key: 'multiple', label: t.cntMultiple },
    { key: 'cesarean', label: t.cntCesarean },
  ];

  const updateCounter = (key: keyof AntenatalFormData['counters'], val: string) => {
    onChange((p) => ({
      ...p,
      counters: { ...p.counters, [key]: val },
    }));
  };

  const addPregnancyRow = () => {
    onChange((p) => ({
      ...p,
      pastPregnancies: [
        ...p.pastPregnancies,
        {
          id: 'preg-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          year: '',
          gestation: '',
          outcome: '',
          sex: '',
          modeAndPlace: '',
          birthWeight: '',
          maternalComplications: '',
          babyComplications: '',
        },
      ],
    }));
  };

  const updatePregnancyField = (
    id: string,
    field: keyof PastPregnancyRow,
    value: string
  ) => {
    onChange((p) => ({
      ...p,
      pastPregnancies: p.pastPregnancies.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const removePregnancyRow = (id: string) => {
    onChange((p) => {
      if (p.pastPregnancies.length <= 1) return p;
      return {
        ...p,
        pastPregnancies: p.pastPregnancies.filter((row) => row.id !== id),
      };
    });
  };

  const toggleRisk = (item: string) => {
    onChange((p) => {
      const exists = p.previousRisks.includes(item);
      return {
        ...p,
        previousRisks: exists
          ? p.previousRisks.filter((r) => r !== item)
          : [...p.previousRisks, item],
      };
    });
  };

  return (
    <>
      {/* Card 1: Obstetric Summary Counters */}
      <SectionCard icon="calculate" title={t.s3a}>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {counterFields.map((cf) => (
            <div key={cf.key} className="flex flex-col gap-1">
              <label htmlFor={`cnt-${cf.key}`} className="font-label text-label-sm text-on-surface">
                {cf.label}
              </label>
              <input
                id={`cnt-${cf.key}`}
                type="number"
                min={0}
                value={data.counters[cf.key]}
                onChange={(e) => updateCounter(cf.key, e.target.value)}
                className="w-full rounded-sm bg-surface-input border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface text-center tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-on-surface">{t.transfusionHistory}</span>
          <PillGroup<'Yes' | 'No'>
            ariaLabel={t.transfusionHistory}
            value={data.transfusionHistory}
            onChange={(val) => onChange((p) => ({ ...p, transfusionHistory: val }))}
            options={[
              { value: 'Yes', label: t.yes },
              { value: 'No', label: t.no },
            ]}
          />
        </div>
      </SectionCard>

      {/* Card 2: Past Pregnancies Record */}
      <SectionCard
        icon="baby_changing_station"
        title={t.s3b}
        action={
          <button
            type="button"
            id="add-pregnancy-btn"
            onClick={addPregnancyRow}
            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md hover:bg-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 cursor-pointer"
          >
            <span>{t.addPregnancy}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-4">
          {data.pastPregnancies.map((row, idx) => (
            <article
              key={row.id}
              className="rounded-md border border-border bg-surface-input p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border pb-1.5">
                <span className="font-mono text-label-md font-semibold text-primary tabular-nums">
                  {t.pregnancyNum}
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removePregnancyRow(row.id)}
                  disabled={data.pastPregnancies.length <= 1}
                  aria-label="Delete pregnancy record"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">{t.year}</label>
                  <input
                    type="text"
                    value={row.year}
                    onChange={(e) => updatePregnancyField(row.id, 'year', e.target.value)}
                    placeholder="2023"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.gestation}
                  </label>
                  <input
                    type="text"
                    value={row.gestation}
                    onChange={(e) => updatePregnancyField(row.id, 'gestation', e.target.value)}
                    placeholder="39 wks"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">{t.outcome}</label>
                  <input
                    type="text"
                    value={row.outcome}
                    onChange={(e) => updatePregnancyField(row.id, 'outcome', e.target.value)}
                    placeholder="Live birth"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">{t.sex}</label>
                  <input
                    type="text"
                    value={row.sex}
                    onChange={(e) => updatePregnancyField(row.id, 'sex', e.target.value)}
                    placeholder="Female"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.modePlace}
                  </label>
                  <input
                    type="text"
                    value={row.modeAndPlace}
                    onChange={(e) => updatePregnancyField(row.id, 'modeAndPlace', e.target.value)}
                    placeholder="SVD · Ranya General Hospital"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.birthWeight}
                  </label>
                  <input
                    type="text"
                    value={row.birthWeight}
                    onChange={(e) => updatePregnancyField(row.id, 'birthWeight', e.target.value)}
                    placeholder="3,150 g"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.maternalComplications}
                  </label>
                  <input
                    type="text"
                    value={row.maternalComplications}
                    onChange={(e) =>
                      updatePregnancyField(row.id, 'maternalComplications', e.target.value)
                    }
                    placeholder="None reported"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface-muted">
                    {t.babyComplications}
                  </label>
                  <input
                    type="text"
                    value={row.babyComplications}
                    onChange={(e) =>
                      updatePregnancyField(row.id, 'babyComplications', e.target.value)
                    }
                    placeholder="Healthy · Apgar 9/10"
                    className="w-full rounded-sm bg-surface border border-border px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      {/* Card 3: Previous Pregnancy Risk Details */}
      <SectionCard icon="fact_check" title={t.s3c}>
        <CheckboxChipGrid
          options={PREVIOUS_RISK_OPTIONS}
          selected={data.previousRisks}
          onToggle={toggleRisk}
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="risk-details" className="font-label text-label-md text-on-surface">
            {t.riskDetailsLabel}
          </label>
          <textarea
            id="risk-details"
            rows={3}
            value={data.riskDetails}
            onChange={(e) => onChange((p) => ({ ...p, riskDetails: e.target.value }))}
            placeholder={t.riskDetailsPh}
            className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </SectionCard>
    </>
  );
};
