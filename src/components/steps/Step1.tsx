import React, { useState } from 'react';
import { UI_STRINGS } from '../../data/translations';
import { AntenatalFormData, Language, YesNo } from '../../types/antenatal';
import { PillGroup, SectionCard, TextField } from '../FormControls';
import { CalendarDatePicker } from '../CalendarDatePicker';

interface StepProps {
  data: AntenatalFormData;
  onChange: (updater: (prev: AntenatalFormData) => AntenatalFormData) => void;
  language: Language;
}

export const Step1: React.FC<StepProps> = ({ data, onChange, language }) => {
  const [reminderOpen, setReminderOpen] = useState(true);
  const t = UI_STRINGS[language];

  const reminderItems = [t.r1, t.r2, t.r3, t.r4, t.r5, t.r6];
  const triageQuestions: { key: keyof AntenatalFormData['triage']; text: string }[] = [
    { key: 'row1', text: t.triage1 },
    { key: 'row2', text: t.triage2 },
    { key: 'row3', text: t.triage3 },
    { key: 'row4', text: t.triage4 },
  ];

  const hasUrgentSign = Object.values(data.triage).some((v) => v === 'yes');

  const updateTriage = (key: keyof AntenatalFormData['triage'], val: YesNo) => {
    onChange((prev) => ({
      ...prev,
      triage: { ...prev.triage, [key]: val },
    }));
  };

  return (
    <>
      {/* Card 1: Collapsible Reminder */}
      <section className="w-full bg-surface border border-border rounded-lg p-4 sm:p-6 shadow-sm">
        <button
          type="button"
          id="reminder-toggle-btn"
          aria-expanded={reminderOpen}
          aria-controls="reminder-body"
          onClick={() => setReminderOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-primary-soft text-on-primary-soft inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                clinical_notes
              </span>
            </span>
            <h2 className="font-title text-title-md text-on-surface">{t.s1a}</h2>
          </div>
          <span
            className="material-symbols-outlined text-on-surface-muted transition-transform duration-150"
            aria-hidden="true"
          >
            {reminderOpen ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {reminderOpen && (
          <div id="reminder-body" className="pt-4 mt-4 border-t border-border">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {reminderItems.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span
                    className="material-symbols-outlined text-body-md text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Card 2: Urgent Triage */}
      <section className="w-full bg-surface border border-border rounded-lg p-4 sm:p-6 shadow-sm flex flex-col gap-4">
        <header className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-sm bg-primary-soft text-on-primary-soft inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              emergency
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-md text-on-surface">{t.s1b}</h2>
            <p className="font-body text-body-sm text-on-surface-muted">{t.s1bSub}</p>
          </div>
        </header>

        <div className="flex flex-col divide-y divide-border border-t border-border">
          {triageQuestions.map((q, index) => (
            <div
              key={q.key}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <p className="font-body text-body-md text-on-surface text-pretty">{q.text}</p>
              <div className="shrink-0 self-end sm:self-center">
                <PillGroup<YesNo>
                  ariaLabel={`Triage item ${index + 1}`}
                  value={data.triage[q.key]}
                  onChange={(val) => updateTriage(q.key, val)}
                  options={[
                    { value: 'yes', label: t.yes, isDangerWhenActive: true },
                    { value: 'no', label: t.no },
                  ]}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Red Emergency Alert Callout Box */}
        {hasUrgentSign && (
          <div
            id="emergency-alert-box"
            role="alert"
            className="bg-alert-bg border border-alert-border rounded-sm p-4 flex items-start gap-2.5"
          >
            <span
              className="material-symbols-outlined text-title-md text-alert-border shrink-0 mt-0.5"
              aria-hidden="true"
            >
              warning
            </span>
            <p className="font-label text-label-md text-alert-text text-pretty">{t.urgentAlert}</p>
          </div>
        )}
      </section>

      {/* Card 3: Student Names */}
      <SectionCard icon="groups" title={t.s1Group}>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(data.studentGroupMembers && data.studentGroupMembers.length > 0
              ? data.studentGroupMembers
              : ['']
            ).map((member, idx, arr) => (
              <div key={idx} className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-1 rounded-sm border border-border bg-surface-input p-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`student-member-${idx}`}
                      className="font-label text-label-md font-semibold text-primary tabular-nums"
                    >
                      {t.studentLabel} {idx + 1}
                    </label>
                    {arr.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => {
                            const current =
                              p.studentGroupMembers && p.studentGroupMembers.length > 0
                                ? p.studentGroupMembers
                                : [''];
                            if (current.length <= 1) return p;
                            return {
                              ...p,
                              studentGroupMembers: current.filter((_, i) => i !== idx),
                            };
                          })
                        }
                        aria-label={`Remove student ${idx + 1}`}
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-muted hover:text-alert-text hover:bg-alert-bg transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    )}
                  </div>
                  <input
                    id={`student-member-${idx}`}
                    type="text"
                    value={member}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      onChange((p) => {
                        const current = [
                          ...(p.studentGroupMembers && p.studentGroupMembers.length > 0
                            ? p.studentGroupMembers
                            : ['']),
                        ];
                        current[idx] = nextVal;
                        return { ...p, studentGroupMembers: current };
                      });
                    }}
                    placeholder={`${t.studentNamePlaceholder} (${idx + 1})`}
                    className="w-full rounded-sm bg-surface border border-border px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>

                {idx === 0 && (
                  <button
                    type="button"
                    id="add-student-btn"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        studentGroupMembers: [
                          ...(p.studentGroupMembers && p.studentGroupMembers.length > 0
                            ? p.studentGroupMembers
                            : ['']),
                          '',
                        ],
                      }))
                    }
                    className="self-start min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-primary bg-surface text-primary font-label text-label-md font-semibold hover:bg-primary-soft transition-colors duration-150 cursor-pointer"
                  >
                    <span>{t.addStudent}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Card 4: Encounter & Patient Identification */}
      <SectionCard icon="badge" title={t.s1c}>
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={(e) => e.preventDefault()}>
          <TextField
            id="patient-name"
            label={t.fullName}
            value={data.patientName}
            onChange={(val) => onChange((p) => ({ ...p, patientName: val }))}
            placeholder={t.fullNamePh}
            colSpan2
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="education-level" className="font-label text-label-md text-on-surface">
              {t.educationLevel}
            </label>
            <select
              id="education-level"
              value={data.educationLevel}
              onChange={(e) => onChange((p) => ({ ...p, educationLevel: e.target.value }))}
              className="w-full rounded-sm bg-surface-input border border-border px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">{t.selectEducation}</option>
              <option value="none">{t.eduNone}</option>
              <option value="primary">{t.eduPrimary}</option>
              <option value="secondary">{t.eduSecondary}</option>
              <option value="institute">{t.eduInstitute}</option>
              <option value="university">{t.eduUniversity}</option>
            </select>
          </div>

          <TextField
            id="anc-number"
            label={t.ancNumber}
            value={data.ancNumber}
            onChange={(val) => onChange((p) => ({ ...p, ancNumber: val }))}
            placeholder={t.ancNumberPh}
            mono
          />

          <CalendarDatePicker
            id="encounter-date"
            label={t.dateDmy}
            value={data.encounterDate}
            onChange={(val) => onChange((p) => ({ ...p, encounterDate: val }))}
            placeholder="09/12/2026"
          />

          <TextField
            id="encounter-time"
            label={t.time}
            value={data.encounterTime}
            onChange={(val) => onChange((p) => ({ ...p, encounterTime: val }))}
            placeholder="09:45 AM"
            inputMode="numeric"
            mono
          />

          <TextField
            id="patient-age"
            label={t.ageYears}
            value={data.patientAge}
            onChange={(val) => onChange((p) => ({ ...p, patientAge: val }))}
            placeholder="27"
            type="number"
            min={12}
            max={60}
            mono
          />

          <CalendarDatePicker
            id="patient-dob"
            label={t.dobDmy}
            value={data.patientDob}
            onChange={(val) => onChange((p) => ({ ...p, patientDob: val }))}
            placeholder="14/05/1999"
            popoverAlign="end"
          />

          <TextField
            id="patient-address"
            label={t.addressLocality}
            value={data.patientAddress}
            onChange={(val) => onChange((p) => ({ ...p, patientAddress: val }))}
            placeholder={t.addressLocalityPh}
            colSpan2
          />
        </form>
      </SectionCard>
    </>
  );
};
