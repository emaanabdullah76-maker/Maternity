import React, { useRef, useState } from 'react';
import { COUNSELLING_TOPICS } from '../../data/defaults';
import { UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, CarePlanRow, Language } from '../../types/antenatal';
import { CheckboxChipGrid, PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface Step8Props {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
  takenByError?: string;
}

export const Step8: React.FC<Step8Props> = ({ data, onChange, language, takenByError }) => {
  const t = UI_STRINGS[language];
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const lastVariantRef = useRef<number | undefined>(undefined);

  const hasGeneratedHistory = Boolean(data.aiPatientHistory?.trim());

  const handleGenerateHistory = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setGenerateError(null);

    try {
      const response = await fetch('/api/generate-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data,
          avoidVariant: lastVariantRef.current,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not generate patient history.');
      }

      if (typeof payload?.variantIndex === 'number') {
        lastVariantRef.current = payload.variantIndex;
      }

      if (typeof payload?.history === 'string' && payload.history.trim()) {
        onChange((p) => ({ ...p, aiPatientHistory: payload.history.trim() }));
      } else {
        throw new Error('No patient history text was returned.');
      }
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Unable to generate patient history right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const addCarePlan = () => {
    onChange((p) => ({
      ...p,
      carePlans: [
        ...p.carePlans,
        {
          id: 'cp-' + Date.now(),
          assessmentFindings: '',
          relatedTo: '',
          asEvidencedBy: '',
          interventions: ['', '', '', ''],
          evaluation: '',
        },
      ],
    }));
  };

  const removeCarePlan = (id: string) => {
    onChange((p) =>
      p.carePlans.length <= 1
        ? p
        : { ...p, carePlans: p.carePlans.filter((cp) => cp.id !== id) }
    );
  };

  const updateCarePlanField = (
    id: string,
    field: Exclude<keyof CarePlanRow, 'id' | 'interventions'>,
    val: string
  ) => {
    onChange((p) => ({
      ...p,
      carePlans: p.carePlans.map((cp) => (cp.id === id ? { ...cp, [field]: val } : cp)),
    }));
  };

  const updateIntervention = (id: string, idx: 0 | 1 | 2 | 3, val: string) => {
    onChange((p) => ({
      ...p,
      carePlans: p.carePlans.map((cp) => {
        if (cp.id !== id) return cp;
        const next: [string, string, string, string] = [...cp.interventions] as [
          string,
          string,
          string,
          string
        ];
        next[idx] = val;
        return { ...cp, interventions: next };
      }),
    }));
  };

  const toggleTopic = (topic: string) => {
    onChange((p) => ({
      ...p,
      counsellingTopics: p.counsellingTopics.includes(topic)
        ? p.counsellingTopics.filter((item) => item !== topic)
        : [...p.counsellingTopics, topic],
    }));
  };

  return (
    <>
      {/* Card 1: 11. Nursing Care Plan */}
      <SectionCard
        icon="assignment"
        title={t.s8a}
        action={
          <button
            type="button"
            id="add-careplan-btn"
            onClick={addCarePlan}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md font-semibold hover:bg-primary-soft transition-colors duration-150 cursor-pointer"
          >
            <span>{t.addCarePlan}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-4">
          {data.carePlans.map((cp, idx) => (
            <article
              key={cp.id}
              className="rounded-md border border-border bg-surface-input p-4 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-label text-label-md font-semibold text-primary tabular-nums">
                  {t.carePlanNum}
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeCarePlan(cp.id)}
                  disabled={data.carePlans.length <= 1}
                  aria-label="Remove care plan"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md text-on-surface">
                  {t.assessmentFindings}
                </label>
                <textarea
                  rows={2}
                  value={cp.assessmentFindings}
                  onChange={(e) =>
                    updateCarePlanField(cp.id, 'assessmentFindings', e.target.value)
                  }
                  placeholder={t.assessmentFindingsPh}
                  className="w-full rounded-sm bg-surface border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5 rounded-sm border border-border bg-surface p-3.5">
                <span className="font-label text-label-md font-semibold text-primary">
                  {t.nursingDiagnosis}
                </span>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface">{t.relatedTo}</label>
                  <input
                    type="text"
                    value={cp.relatedTo}
                    onChange={(e) => updateCarePlanField(cp.id, 'relatedTo', e.target.value)}
                    placeholder={t.relatedToPh}
                    className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface">
                    {t.asEvidencedBy}
                  </label>
                  <input
                    type="text"
                    value={cp.asEvidencedBy}
                    onChange={(e) => updateCarePlanField(cp.id, 'asEvidencedBy', e.target.value)}
                    placeholder={t.asEvidencedByPh}
                    className="w-full rounded-sm bg-surface-input border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">
                  {t.nursingInterventions}
                </span>
                <div className="flex flex-col gap-2">
                  {([0, 1, 2, 3] as const).map((iIdx) => (
                    <div key={iIdx} className="flex items-center gap-2">
                      <span className="font-mono text-label-sm font-semibold text-primary w-5 shrink-0 tabular-nums">
                        {iIdx + 1}.
                      </span>
                      <input
                        type="text"
                        value={cp.interventions[iIdx]}
                        onChange={(e) => updateIntervention(cp.id, iIdx, e.target.value)}
                        placeholder={`${t.interventionPh} ${iIdx + 1}...`}
                        className="w-full rounded-sm bg-surface border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md text-on-surface">{t.evaluation}</label>
                <textarea
                  rows={2}
                  value={cp.evaluation}
                  onChange={(e) => updateCarePlanField(cp.id, 'evaluation', e.target.value)}
                  placeholder={t.evaluationPh}
                  className="w-full rounded-sm bg-surface border border-border px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      {/* Card 2: Counselling Topics Reviewed */}
      <SectionCard icon="forum" title={t.s8b}>
        <CheckboxChipGrid
          options={COUNSELLING_TOPICS}
          selected={data.counsellingTopics}
          onToggle={toggleTopic}
        />
      </SectionCard>

      {/* Card 3: Patient History Summary (Optional AI Draft) */}
      <section className="rounded-lg bg-surface border border-[#0369A1]/30 shadow-xs overflow-hidden">
        <div className="bg-[#0369A1] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
              clinical_notes
            </span>
            <h2 className="font-title text-title-md font-semibold leading-snug">
              {t.aiCardTitle}
            </h2>
          </div>

          <button
            type="button"
            id="generate-history-btn"
            onClick={handleGenerateHistory}
            disabled={isGenerating}
            className="min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#0369A1] font-label text-label-md font-semibold hover:bg-sky-50 disabled:opacity-90 transition-colors cursor-pointer shrink-0 shadow-xs"
          >
            {isGenerating ? (
              <>
                <span
                  className="material-symbols-outlined text-[18px] animate-spin"
                  aria-hidden="true"
                >
                  progress_activity
                </span>
                <span className="animate-pulse">{t.aiGeneratingBtn}</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {hasGeneratedHistory ? 'refresh' : 'auto_awesome'}
                </span>
                <span>{hasGeneratedHistory ? t.aiRegenerateBtn : t.aiGenerateBtn}</span>
              </>
            )}
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <p className="font-body text-body-sm text-on-surface-muted">{t.aiHelperText}</p>

          {generateError && (
            <div className="rounded-sm bg-alert-bg border border-alert-border px-3.5 py-2.5 font-body text-body-sm text-alert-text">
              {generateError}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ai-patient-history"
              className="font-label text-label-md font-semibold text-[#0369A1]"
            >
              {t.aiTextareaLabel}
            </label>
            <textarea
              id="ai-patient-history"
              rows={7}
              value={data.aiPatientHistory ?? ''}
              onChange={(e) => onChange((p) => ({ ...p, aiPatientHistory: e.target.value }))}
              placeholder={t.aiTextareaPh}
              className="w-full rounded-sm bg-surface-input border border-[#0369A1]/25 px-3.5 py-3 font-body text-body-md leading-relaxed text-on-surface placeholder:text-on-surface-muted focus:border-[#0369A1] focus:ring-1 focus:ring-[#0369A1] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Card 4: 12. Documentation & Sign-Off */}
      <SectionCard icon="draw" title={t.s8c}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="history-taken-by"
            label={t.historyTakenBy}
            value={data.historyTakenBy}
            onChange={(val) => onChange((p) => ({ ...p, historyTakenBy: val }))}
            placeholder={t.historyTakenByPh}
            colSpan2
            required
            error={takenByError}
          />

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.role}</span>
            <PillGroup<AntenatalFormData['takerRole']>
              ariaLabel={t.role}
              value={data.takerRole}
              onChange={(val) => onChange((p) => ({ ...p, takerRole: val }))}
              options={[
                { value: 'Student nurse', label: t.roleStudent },
                { value: 'Nurse', label: t.roleNurse },
                { value: 'Midwife', label: t.roleMidwife },
                { value: 'Other', label: t.other },
              ]}
            />
          </div>

          <TextField
            id="taker-signature"
            label={t.signature}
            value={data.takerSignature}
            onChange={(val) => onChange((p) => ({ ...p, takerSignature: val }))}
            placeholder={t.signaturePh}
          />

          <CalendarDatePicker
            id="signoff-datetime"
            label={t.dateTime}
            value={data.signOffDateTime}
            onChange={(val) => onChange((p) => ({ ...p, signOffDateTime: val }))}
            placeholder="09/12/2026 · 10:15 AM"
            includeTime
            popoverAlign="end"
          />

          <TextField
            id="supervising-clinician"
            label={t.supervisingClinician}
            value={data.supervisingClinician}
            onChange={(val) => onChange((p) => ({ ...p, supervisingClinician: val }))}
            placeholder={t.supervisingClinicianPh}
          />

          <TextField
            id="clinician-signature"
            label={t.clinicianSignature}
            value={data.clinicianSignature}
            onChange={(val) => onChange((p) => ({ ...p, clinicianSignature: val }))}
            placeholder={t.clinicianSignaturePh}
          />

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="additional-notes" className="font-label text-label-md text-on-surface">
              {t.additionalNotes}
            </label>
            <textarea
              id="additional-notes"
              rows={2}
              value={data.additionalNotes}
              onChange={(e) => onChange((p) => ({ ...p, additionalNotes: e.target.value }))}
              placeholder={t.additionalNotesPh}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>
      </SectionCard>
    </>
  );
};
