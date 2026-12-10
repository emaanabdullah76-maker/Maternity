import React from 'react';
import { translateOption, UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, Language, TestStatus } from '../../types/antenatal';
import { PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

export function computeBmi(weightKg: string, heightCm: string): string {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm) / 100;
  if (w > 0 && h > 0) {
    return `${(w / (h * h)).toFixed(1)} kg/m²`;
  }
  return '— kg/m²';
}

export const Step7: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];
  const bmiDisplay = computeBmi(data.currentWeight, data.heightCm);

  const updateInvestigation = (
    id: string,
    patch: Partial<{ status: TestStatus; date: string; result: string }>
  ) => {
    onChange((p) => ({
      ...p,
      investigations: p.investigations.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  return (
    <>
      {/* Card 1: 9. Clinical Assessment & Vitals */}
      <SectionCard icon="monitor_heart" title={t.s7a}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="gen-appearance"
            label={t.genAppearance}
            value={data.generalAppearance}
            onChange={(val) => onChange((p) => ({ ...p, generalAppearance: val }))}
            placeholder={t.genAppearancePh}
          />

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.consciousness}</span>
            <PillGroup<'Alert' | 'Altered'>
              ariaLabel={t.consciousness}
              value={data.consciousness}
              onChange={(val) => onChange((p) => ({ ...p, consciousness: val }))}
              options={[
                { value: 'Alert', label: t.alert },
                { value: 'Altered', label: t.altered },
              ]}
            />
          </div>
        </div>

        {/* Vitals Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
          <div className="flex flex-col gap-1">
            <label htmlFor="vital-temp" className="font-label text-label-sm text-on-surface">
              {t.tempC}
            </label>
            <input
              id="vital-temp"
              type="number"
              step="0.1"
              value={data.temperature}
              onChange={(e) => onChange((p) => ({ ...p, temperature: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="vital-pulse" className="font-label text-label-sm text-on-surface">
              {t.pulseBpm}
            </label>
            <input
              id="vital-pulse"
              type="number"
              value={data.pulse}
              onChange={(e) => onChange((p) => ({ ...p, pulse: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="vital-rr" className="font-label text-label-sm text-on-surface">
              {t.respRate}
            </label>
            <input
              id="vital-rr"
              type="number"
              value={data.respRate}
              onChange={(e) => onChange((p) => ({ ...p, respRate: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="vital-spo2" className="font-label text-label-sm text-on-surface">
              {t.spo2Pct}
            </label>
            <input
              id="vital-spo2"
              type="number"
              value={data.spo2}
              onChange={(e) => onChange((p) => ({ ...p, spo2: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Blood Pressure */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t.bpMmhg}</span>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <input
                id="bp-sys"
                type="number"
                value={data.bpSystolic}
                onChange={(e) => onChange((p) => ({ ...p, bpSystolic: e.target.value }))}
                aria-label="Systolic BP"
                className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 pe-14 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <span className="font-label text-label-sm text-on-surface-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none">
                {t.sys}
              </span>
            </div>
            <div className="relative">
              <input
                id="bp-dia"
                type="number"
                value={data.bpDiastolic}
                onChange={(e) => onChange((p) => ({ ...p, bpDiastolic: e.target.value }))}
                aria-label="Diastolic BP"
                className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 pe-14 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <span className="font-label text-label-sm text-on-surface-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none">
                {t.dia}
              </span>
            </div>
          </div>
        </div>

        {/* Anthropometrics + Auto BMI */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border items-end">
          <div className="flex flex-col gap-1">
            <label htmlFor="cur-weight" className="font-label text-label-sm text-on-surface">
              {t.curWeight}
            </label>
            <input
              id="cur-weight"
              type="number"
              step="0.1"
              value={data.currentWeight}
              onChange={(e) => onChange((p) => ({ ...p, currentWeight: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="cur-height" className="font-label text-label-sm text-on-surface">
              {t.heightCm}
            </label>
            <input
              id="cur-height"
              type="number"
              step="0.1"
              value={data.heightCm}
              onChange={(e) => onChange((p) => ({ ...p, heightCm: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="pre-weight" className="font-label text-label-sm text-on-surface">
              {t.preWeight}
            </label>
            <input
              id="pre-weight"
              type="number"
              step="0.1"
              value={data.prePregnancyWeight}
              onChange={(e) => onChange((p) => ({ ...p, prePregnancyWeight: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-muted">{t.autoBmi}</span>
            <div
              id="bmi-badge"
              className="w-full rounded-sm bg-primary-soft text-on-primary-soft border border-primary/20 px-3 py-2 font-mono text-mono-sm font-semibold text-center tabular-nums"
            >
              {bmiDisplay}
            </div>
          </div>
        </div>

        {/* Oedema, Pallor, Other finding */}
        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.oedema}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.oedema}
                value={data.oedema}
                onChange={(val) => onChange((p) => ({ ...p, oedema: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.oedemaDetails}
              onChange={(e) => onChange((p) => ({ ...p, oedemaDetails: e.target.value }))}
              placeholder={t.oedemaPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="py-3 flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.pallor}</span>
            <PillGroup<'No' | 'Yes'>
              ariaLabel={t.pallor}
              value={data.pallor}
              onChange={(val) => onChange((p) => ({ ...p, pallor: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
              ]}
            />
          </div>

          <div className="pt-3 flex flex-col gap-1.5">
            <label htmlFor="other-clinical" className="font-label text-label-md text-on-surface">
              {t.otherFinding}
            </label>
            <input
              id="other-clinical"
              type="text"
              value={data.otherClinicalFinding}
              onChange={(e) => onChange((p) => ({ ...p, otherClinicalFinding: e.target.value }))}
              placeholder={t.otherFindingPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>
      </SectionCard>

      {/* Card 2: Obstetric Assessment */}
      <SectionCard icon="pregnant_woman" title={t.s7b}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="fundal-height"
            label={t.fundalHeight}
            value={data.fundalHeight}
            onChange={(val) => onChange((p) => ({ ...p, fundalHeight: val }))}
            type="number"
            mono
          />

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.sizeConsistent}</span>
            <PillGroup<'Yes' | 'No' | 'N/A'>
              ariaLabel={t.sizeConsistent}
              value={data.sizeConsistent}
              onChange={(val) => onChange((p) => ({ ...p, sizeConsistent: val }))}
              size="sm"
              options={[
                { value: 'Yes', label: t.yes },
                { value: 'No', label: t.no },
                { value: 'N/A', label: t.na },
              ]}
            />
          </div>

          <TextField
            id="fhr-bpm"
            label={t.fhrBpm}
            value={data.fhrBpm}
            onChange={(val) => onChange((p) => ({ ...p, fhrBpm: val }))}
            type="number"
            mono
          />

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.fhrMethod}</span>
            <PillGroup<'Doppler' | 'Pinard' | 'Other'>
              ariaLabel={t.fhrMethod}
              value={data.fhrMethod}
              onChange={(val) => onChange((p) => ({ ...p, fhrMethod: val }))}
              size="sm"
              options={[
                { value: 'Doppler', label: translateOption('Doppler', language) },
                { value: 'Pinard', label: translateOption('Pinard', language) },
                { value: 'Other', label: t.other },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.fetalNumber}</span>
            <PillGroup<'One' | 'Multiple'>
              ariaLabel={t.fetalNumber}
              value={data.fetalNumber}
              onChange={(val) => onChange((p) => ({ ...p, fetalNumber: val }))}
              size="sm"
              options={[
                { value: 'One', label: t.fetOne },
                { value: 'Multiple', label: t.fetMultiple },
              ]}
            />
          </div>

          <TextField
            id="fetal-lie"
            label={t.fetalLie}
            value={data.fetalLie}
            onChange={(val) => onChange((p) => ({ ...p, fetalLie: val }))}
            placeholder="Longitudinal"
          />

          <TextField
            id="fetal-pres"
            label={t.fetalPres}
            value={data.fetalPresentation}
            onChange={(val) => onChange((p) => ({ ...p, fetalPresentation: val }))}
            placeholder="Cephalic"
          />

          <TextField
            id="fetal-eng"
            label={t.fetalEng}
            value={data.fetalEngagement}
            onChange={(val) => onChange((p) => ({ ...p, fetalEngagement: val }))}
            placeholder="Not engaged (5/5)"
          />
        </div>

        <div className="flex flex-col divide-y divide-border border-t border-border">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.fetalMovement}</span>
            <PillGroup<'Present' | 'Reduced' | 'N/A'>
              ariaLabel={t.fetalMovement}
              value={data.fetalMovementObs}
              onChange={(val) => onChange((p) => ({ ...p, fetalMovementObs: val }))}
              size="sm"
              options={[
                { value: 'Present', label: t.present },
                { value: 'Reduced', label: t.movReduced },
                { value: 'N/A', label: t.na },
              ]}
            />
          </div>

          <div className="py-3 flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.contractions}</span>
            <PillGroup<'No' | 'Yes'>
              ariaLabel={t.contractions}
              value={data.contractions}
              onChange={(val) => onChange((p) => ({ ...p, contractions: val }))}
              size="sm"
              options={[
                { value: 'No', label: t.no },
                { value: 'Yes', label: t.yes },
              ]}
            />
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">{t.vaginalLoss}</span>
            <PillGroup<'None' | 'Blood' | 'Fluid' | 'Other'>
              ariaLabel={t.vaginalLoss}
              value={data.vaginalLoss}
              onChange={(val) => onChange((p) => ({ ...p, vaginalLoss: val }))}
              size="sm"
              options={[
                { value: 'None', label: t.none },
                { value: 'Blood', label: t.lossBlood },
                { value: 'Fluid', label: t.lossFluid },
                { value: 'Other', label: t.other },
              ]}
            />
          </div>

          <div className="pt-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">{t.examIndicated}</span>
              <PillGroup<'No' | 'Yes'>
                ariaLabel={t.examIndicated}
                value={data.examIndicated}
                onChange={(val) => onChange((p) => ({ ...p, examIndicated: val }))}
                size="sm"
                options={[
                  { value: 'No', label: t.no },
                  { value: 'Yes', label: t.yes },
                ]}
              />
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.examConsentObtained}
                onChange={(e) =>
                  onChange((p) => ({ ...p, examConsentObtained: e.target.checked }))
                }
                className="rounded-sm border-border text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface-muted">{t.examConsent}</span>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Card 3: 10. Investigations & Screening */}
      <SectionCard icon="biotech" title={t.s7c}>
        <div className="flex flex-col divide-y divide-border">
          {data.investigations.map((item, idx) => (
            <div
              key={item.id}
              className={`${idx === 0 ? 'pb-3' : idx === data.investigations.length - 1 ? 'pt-3' : 'py-3'} flex flex-col gap-2`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface">
                  {translateOption(item.label, language)}
                </span>
                <PillGroup<TestStatus>
                  ariaLabel={item.label}
                  value={item.status}
                  onChange={(status) => updateInvestigation(item.id, { status })}
                  size="sm"
                  options={[
                    { value: 'Done', label: t.done },
                    { value: 'Due', label: t.due },
                    { value: 'N/A', label: t.na },
                  ]}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <CalendarDatePicker
                  value={item.date}
                  onChange={(val) => updateInvestigation(item.id, { date: val })}
                  placeholder={item.id === 't12' ? t.testCustomPh : 'DD/MM/YYYY'}
                  ariaLabel={`${item.label} date`}
                  compact
                  allowFreeText={item.id === 't12'}
                />
                <input
                  type="text"
                  value={item.result}
                  onChange={(e) => updateInvestigation(item.id, { result: e.target.value })}
                  placeholder={t.testResultPh}
                  aria-label={`${item.label} result`}
                  className="w-full rounded-sm bg-surface-input border border-border px-2.5 py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
};
