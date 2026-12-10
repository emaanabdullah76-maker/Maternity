import React from 'react';
import { DANGER_SYMPTOM_OPTIONS } from '../../data/defaults';
import { UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, Language } from '../../types/antenatal';
import { CheckboxChipGrid, PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

function calculateEddFromLmp(lmp: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(lmp.trim());
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1;
  const year = parseInt(match[3], 10);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  date.setDate(date.getDate() + 280);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export const Step2: React.FC<StepProps> = ({ data, onChange, language }) => {
  const t = UI_STRINGS[language];

  const handleLmpChange = (val: string) => {
    const computedEdd = calculateEddFromLmp(val);
    onChange((prev) => ({
      ...prev,
      lmpDate: val,
      eddDate: computedEdd && (!prev.eddDate || prev.datingBasis === 'LMP') ? computedEdd : prev.eddDate,
    }));
  };

  const toggleSymptom = (symptom: string) => {
    onChange((prev) => {
      const exists = prev.dangerSymptoms.includes(symptom);
      const nextList = exists
        ? prev.dangerSymptoms.filter((s) => s !== symptom)
        : [...prev.dangerSymptoms, symptom];
      return {
        ...prev,
        dangerSymptoms: nextList,
        noDangerReported: nextList.length === 0,
      };
    });
  };

  const toggleNoDanger = () => {
    onChange((prev) => {
      const next = !prev.noDangerReported;
      return {
        ...prev,
        noDangerReported: next,
        dangerSymptoms: next ? [] : prev.dangerSymptoms,
      };
    });
  };

  return (
    <>
      {/* Card 1: Presenting Concern */}
      <SectionCard icon="chat" title={t.s2a}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="visit-reason"
            label={t.visitReason}
            value={data.visitReason}
            onChange={(val) => onChange((p) => ({ ...p, visitReason: val }))}
            placeholder={t.visitReasonPh}
          />

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.source}</span>
            <PillGroup<AntenatalFormData['visitSource']>
              ariaLabel={t.source}
              value={data.visitSource}
              onChange={(val) => onChange((p) => ({ ...p, visitSource: val }))}
              options={[
                { value: 'Self', label: t.srcSelf },
                { value: 'Referral', label: t.srcReferral },
                { value: 'Transfer', label: t.srcTransfer },
              ]}
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1">
            <label htmlFor="main-concern" className="font-label text-label-md text-on-surface">
              {t.mainConcernLabel}
            </label>
            <textarea
              id="main-concern"
              rows={3}
              value={data.mainConcern}
              onChange={(e) => onChange((p) => ({ ...p, mainConcern: e.target.value }))}
              placeholder={t.mainConcernPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <TextField
            id="onset-duration"
            label={t.onsetDuration}
            value={data.onsetDuration}
            onChange={(val) => onChange((p) => ({ ...p, onsetDuration: val }))}
            placeholder={t.onsetDurationPh}
          />

          <TextField
            id="associated-symptoms"
            label={t.associatedSymptoms}
            value={data.associatedSymptoms}
            onChange={(val) => onChange((p) => ({ ...p, associatedSymptoms: val }))}
            placeholder={t.associatedSymptomsPh}
          />

          <TextField
            id="prior-care"
            label={t.priorCare}
            value={data.priorCare}
            onChange={(val) => onChange((p) => ({ ...p, priorCare: val }))}
            placeholder={t.priorCarePh}
            colSpan2
          />
        </div>
      </SectionCard>

      {/* Card 2: Pregnancy Dating & Context */}
      <SectionCard icon="calendar_month" title={t.s2b}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CalendarDatePicker
            id="lmp-date"
            label={t.lmpLabel}
            value={data.lmpDate}
            onChange={handleLmpChange}
            placeholder="DD/MM/YYYY"
          />

          <CalendarDatePicker
            id="edd-date"
            label={t.eddLabel}
            value={data.eddDate}
            onChange={(val) => onChange((p) => ({ ...p, eddDate: val }))}
            placeholder="DD/MM/YYYY"
            popoverAlign="end"
          />

          <CalendarDatePicker
            id="us-date"
            label={t.usDateLabel}
            value={data.usDate}
            onChange={(val) => onChange((p) => ({ ...p, usDate: val }))}
            placeholder="DD/MM/YYYY"
          />

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.gestationScan}</span>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  id="scan-weeks"
                  type="number"
                  min={0}
                  max={42}
                  value={data.scanWeeks}
                  onChange={(e) => onChange((p) => ({ ...p, scanWeeks: e.target.value }))}
                  placeholder="12"
                  aria-label="Gestation weeks"
                  className="w-full rounded-sm bg-surface-input border border-border px-3 py-2.5 pe-12 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-muted tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <span className="font-label text-label-sm text-on-surface-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  {t.wks}
                </span>
              </div>
              <div className="relative">
                <input
                  id="scan-days"
                  type="number"
                  min={0}
                  max={6}
                  value={data.scanDays}
                  onChange={(e) => onChange((p) => ({ ...p, scanDays: e.target.value }))}
                  placeholder="4"
                  aria-label="Gestation days"
                  className="w-full rounded-sm bg-surface-input border border-border px-3 py-2.5 pe-12 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-muted tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <span className="font-label text-label-sm text-on-surface-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  {t.days}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.datingBasis}</span>
            <PillGroup<AntenatalFormData['datingBasis']>
              ariaLabel={t.datingBasis}
              value={data.datingBasis}
              onChange={(val) => onChange((p) => ({ ...p, datingBasis: val }))}
              size="sm"
              options={[
                { value: 'LMP', label: t.basisLmp },
                { value: 'Ultrasound', label: t.basisUs },
                { value: 'Other', label: t.other },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.pregnancyIntention}</span>
            <PillGroup<AntenatalFormData['pregnancyIntention']>
              ariaLabel={t.pregnancyIntention}
              value={data.pregnancyIntention}
              onChange={(val) => onChange((p) => ({ ...p, pregnancyIntention: val }))}
              size="sm"
              options={[
                { value: 'Planned', label: t.intPlanned },
                { value: 'Unplanned', label: t.intUnplanned },
                { value: 'Unsure', label: t.intUnsure },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.conception}</span>
            <PillGroup<AntenatalFormData['conception']>
              ariaLabel={t.conception}
              value={data.conception}
              onChange={(val) => onChange((p) => ({ ...p, conception: val }))}
              size="sm"
              options={[
                { value: 'Spontaneous', label: t.concSpontaneous },
                { value: 'Assisted', label: t.concAssisted },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.fetuses}</span>
            <PillGroup<AntenatalFormData['fetuses']>
              ariaLabel={t.fetuses}
              value={data.fetuses}
              onChange={(val) => onChange((p) => ({ ...p, fetuses: val }))}
              size="sm"
              options={[
                { value: 'One', label: t.fetOne },
                { value: 'Multiple', label: t.fetMultiple },
                { value: 'Not confirmed', label: t.fetNotConfirmed },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.quickeningLabel}</span>
            <div className="flex items-center gap-2">
              <div className="shrink-0">
                <PillGroup<'Yes' | 'No'>
                  ariaLabel={t.quickeningLabel}
                  value={data.quickeningFelt}
                  onChange={(val) => onChange((p) => ({ ...p, quickeningFelt: val }))}
                  size="sm"
                  options={[
                    { value: 'Yes', label: t.yes },
                    { value: 'No', label: t.no },
                  ]}
                />
              </div>
              <div className="flex-1 min-w-0">
                <CalendarDatePicker
                  id="quickening-date"
                  ariaLabel={t.quickeningLabel}
                  value={data.quickeningDate}
                  onChange={(val) => onChange((p) => ({ ...p, quickeningDate: val }))}
                  placeholder="DD/MM/YYYY"
                  popoverAlign="end"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t.movementNow}</span>
            <PillGroup<AntenatalFormData['movementNow']>
              ariaLabel={t.movementNow}
              value={data.movementNow}
              onChange={(val) => onChange((p) => ({ ...p, movementNow: val }))}
              size="sm"
              options={[
                { value: 'Usual', label: t.movUsual },
                { value: 'Reduced', label: t.movReduced },
                { value: 'Not applicable', label: t.movNa },
              ]}
            />
          </div>
        </div>
      </SectionCard>

      {/* Card 3: Current Symptoms & Danger Signs */}
      <SectionCard icon="health_and_safety" title={t.s2c}>
        <button
          type="button"
          id="no-danger-toggle"
          aria-pressed={data.noDangerReported}
          onClick={toggleNoDanger}
          className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-sm border font-label text-label-md transition-colors duration-150 cursor-pointer ${
            data.noDangerReported
              ? 'border-primary bg-primary-soft text-on-primary-soft'
              : 'border-border bg-surface-input text-on-surface hover:border-primary'
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              verified_user
            </span>
            <span>{t.noDangerSign}</span>
          </span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {data.noDangerReported ? 'check_circle' : 'radio_button_unchecked'}
          </span>
        </button>

        <CheckboxChipGrid
          options={DANGER_SYMPTOM_OPTIONS}
          selected={data.dangerSymptoms}
          onToggle={toggleSymptom}
          highlightVariant="alert"
        />

        <TextField
          id="other-concern"
          label={t.otherConcern}
          value={data.otherConcern}
          onChange={(val) => onChange((p) => ({ ...p, otherConcern: val }))}
          placeholder={t.otherConcernPh}
        />
      </SectionCard>
    </>
  );
};
