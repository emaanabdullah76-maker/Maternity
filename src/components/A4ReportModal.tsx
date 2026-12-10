import React, { useState } from 'react';
import { translateList, translateOption, UI_STRINGS } from '../data/translations';
import { AntenatalFormData, Language } from '../types/antenatal';
import { exportAntenatalPdf } from '../utils/exportAntenatalPdf';
import { computeBmi } from './steps/Step7';

interface A4ReportModalProps {
  data: AntenatalFormData;
  language: Language;
  isOpen: boolean;
  onClose: () => void;
}

const FieldRow: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-[11px] font-label font-semibold text-on-surface-muted">{label}</span>
    <span className="text-[13px] font-body text-on-surface">{value?.trim() || '—'}</span>
  </div>
);

export const A4ReportModal: React.FC<A4ReportModalProps> = ({
  data,
  language,
  isOpen,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = UI_STRINGS[language];
  const isRtl = language === 'ku';
  const hasUrgentTriage = Object.values(data.triage).some((v) => v === 'yes');
  const bmi = computeBmi(data.currentWeight, data.heightCm);
  const hasAiHistory = Boolean(data.aiPatientHistory?.trim());

  const handleDownloadPdf = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadError(null);
    try {
      await exportAntenatalPdf(data, language);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : 'Unable to generate A4 PDF file.'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm overflow-y-auto p-3 sm:p-6 flex justify-center items-start print:p-0 print:bg-white print:static print:overflow-visible"
    >
      <div className="w-full max-w-[210mm] bg-white rounded-lg border border-border shadow-xl overflow-hidden print:overflow-visible print-only-sheet">
        {/* Minimal PDF Overview Toolbar (hidden when printing) */}
        <div className="sticky top-0 z-10 bg-surface/95 backdrop-blur-md border-b border-border px-4 sm:px-5 py-3 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">
              picture_as_pdf
            </span>
            <h2 className="font-title text-title-md font-semibold text-on-surface truncate">
              {t.pdfOverviewTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="download-a4-pdf-file-btn"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md font-semibold hover:bg-primary-hover disabled:opacity-80 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  isDownloading ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              >
                {isDownloading ? 'progress_activity' : 'download'}
              </span>
              <span>{isDownloading ? t.pdfDownloading : t.pdfDownloadBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close A4 PDF overview"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-on-surface-muted hover:text-on-surface hover:bg-background transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {downloadError && (
          <div className="mx-6 mt-4 rounded-sm bg-alert-bg border border-alert-border px-3.5 py-2.5 text-body-sm text-alert-text no-print">
            {downloadError}
          </div>
        )}

        {/* Printable A4 Content */}
        <div className="p-6 sm:p-8 flex flex-col gap-5 text-on-surface bg-white">
          {/* Formal Maternity Form Header */}
          <header className="rounded-md border border-[#0369A1]/30 overflow-hidden bg-white">
            <div className="bg-[#0369A1] text-white px-5 py-4 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-label font-semibold text-sky-100">
                <span>{t.pdfUniversity}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white">
                  {t.pdfClinic}
                </span>
              </div>
              <h1 className="font-display text-[18px] sm:text-[20px] font-bold leading-snug text-white">
                {t.pdfFormTitle}
              </h1>
            </div>

            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#0369A1]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[10px] font-label font-semibold uppercase tracking-wider text-on-surface-muted">
                  {t.fullName}
                </span>
                <span className="font-display text-title-md font-bold text-on-surface">
                  {data.patientName.trim() || t.pdfPatientNotSpec}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono text-mono-sm text-on-surface-muted tabular-nums">
                <div>
                  <span className="font-label font-semibold text-primary">{t.pdfAncNum}:</span>{' '}
                  {data.ancNumber || '—'}
                </div>
                <div>
                  {data.encounterDate || '—'} {data.encounterTime ? `· ${data.encounterTime}` : ''}
                </div>
              </div>
            </div>

            {/* Students Information directly alongside Patient Identity */}
            <div className="px-5 py-2.5 bg-white border-t border-[#0369A1]/15 flex flex-col gap-1.5">
              <span className="text-[10px] font-label font-bold uppercase tracking-wider text-primary">
                {t.s1Group}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {((data.studentGroupMembers ?? []).some((m) => m.trim())
                  ? (data.studentGroupMembers ?? []).filter((m) => m.trim())
                  : ['']
                ).map((member, idx) => (
                  <FieldRow key={idx} label={`${t.studentLabel} ${idx + 1}`} value={member} />
                ))}
              </div>
            </div>
          </header>

          {/* Triage Banner */}
          {hasUrgentTriage ? (
            <div className="bg-alert-bg border border-alert-border rounded-sm p-3 text-alert-text font-label text-label-md font-semibold">
              {t.pdfUrgentBanner}
            </div>
          ) : (
            <div className="bg-primary-soft/60 border border-primary/25 rounded-sm p-2.5 text-on-primary-soft font-label text-label-sm font-semibold">
              {t.pdfClearBanner}
            </div>
          )}

          {/* 1. Patient & Presenting Concern */}
          <section className="flex flex-col gap-2 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec1}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FieldRow
                label={t.ageYears}
                value={data.patientAge ? `${data.patientAge}` : ''}
              />
              <FieldRow label={t.dobDmy} value={data.patientDob} />
              <FieldRow
                label={t.educationLevel}
                value={data.educationLevel ? translateOption(data.educationLevel, language) : ''}
              />
              <FieldRow label={t.addressLocality} value={data.patientAddress} />
              <FieldRow label={t.visitReason} value={data.visitReason} />
              <FieldRow
                label={t.source}
                value={translateOption(data.visitSource, language)}
              />
              <FieldRow label={t.onsetDuration} value={data.onsetDuration} />
              <FieldRow label={t.priorCare} value={data.priorCare} />
            </div>
            <FieldRow label={t.mainConcernLabel} value={data.mainConcern} />
          </section>

          {/* 2. Pregnancy Dating & Danger Signs */}
          <section className="flex flex-col gap-2 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec2}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FieldRow label={t.lmpLabel} value={data.lmpDate} />
              <FieldRow label={t.eddLabel} value={data.eddDate} />
              <FieldRow
                label={t.usDateLabel}
                value={
                  data.usDate || data.scanWeeks
                    ? `${data.usDate || '—'} (${data.scanWeeks || '0'}${isRtl ? ' هـ ' : 'w'}${
                        data.scanDays || '0'
                      }${isRtl ? ' ڕ' : 'd'})`
                    : ''
                }
              />
              <FieldRow
                label={`${t.datingBasis} / ${t.fetuses}`}
                value={`${translateOption(data.datingBasis, language)} · ${translateOption(
                  data.fetuses,
                  language
                )}`}
              />
              <FieldRow
                label={t.pregnancyIntention}
                value={translateOption(data.pregnancyIntention, language)}
              />
              <FieldRow
                label={t.conception}
                value={translateOption(data.conception, language)}
              />
              <FieldRow
                label={t.quickeningLabel}
                value={`${translateOption(data.quickeningFelt, language)}${
                  data.quickeningDate ? ` (${data.quickeningDate})` : ''
                }`}
              />
              <FieldRow
                label={t.movementNow}
                value={translateOption(data.movementNow, language)}
              />
            </div>
            <FieldRow
              label={t.s2c}
              value={
                data.noDangerReported
                  ? t.noDangerSign
                  : translateList(data.dangerSymptoms, language) || data.otherConcern
              }
            />
          </section>

          {/* 3. Obstetric Summary */}
          <section className="flex flex-col gap-2 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec3}</h3>
            <div className="font-mono text-mono-sm text-on-surface tabular-nums">
              {t.cntGravida}: {data.counters.gravida || '0'} · {t.cntPara}:{' '}
              {data.counters.para || '0'} · {t.cntTerm}: {data.counters.term || '0'} ·{' '}
              {t.cntPreterm}: {data.counters.preterm || '0'} · {t.cntAbortions}:{' '}
              {data.counters.abortions || '0'} · {t.cntLiving}: {data.counters.living || '0'} ·{' '}
              {t.cntCesarean}: {data.counters.cesarean || '0'} · {t.transfusionHistory}:{' '}
              {translateOption(data.transfusionHistory, language)}
            </div>
            {data.pastPregnancies.some((p) => p.year || p.outcome) && (
              <div className="flex flex-col gap-1.5 mt-1">
                {data.pastPregnancies.map((p, i) => (
                  <div
                    key={p.id}
                    className="text-[12px] bg-surface-input border border-border rounded-sm px-2.5 py-1.5"
                  >
                    <strong>
                      #{i + 1} ({p.year || '—'}):
                    </strong>{' '}
                    {p.gestation || '—'}, {p.outcome || '—'}, {p.sex || '—'},{' '}
                    {p.modeAndPlace || '—'}, {t.birthWeight}: {p.birthWeight || '—'} ·{' '}
                    {t.maternalComplications}: {p.maternalComplications || t.none} ·{' '}
                    {t.babyComplications}: {p.babyComplications || '—'}
                  </div>
                ))}
              </div>
            )}
            {data.previousRisks.length > 0 && (
              <FieldRow
                label={t.s3c}
                value={translateList(data.previousRisks, language)}
              />
            )}
          </section>

          {/* 4. Medical, Allergies & Medications */}
          <section className="flex flex-col gap-2 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec4}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FieldRow
                label={t.s4a}
                value={translateList(data.medicalConditions, language) || t.pdfNoneChecked}
              />
              <FieldRow
                label={t.currentSpecialist}
                value={data.otherMedicalDetails || data.currentSpecialist}
              />
              <FieldRow
                label={t.s4b}
                value={
                  data.allergies
                    .filter((a) => a.substance)
                    .map(
                      (a) =>
                        `${a.substance} (${a.reaction || '—'}, ${a.severity || '—'})`
                    )
                    .join('; ') || t.pdfNoneRecorded
                }
              />
              <FieldRow
                label={t.s4c}
                value={
                  data.medications
                    .filter((m) => m.name)
                    .map((m) => `${m.name} ${m.dose} ${m.route} ${m.frequency}`.trim())
                    .join('; ') || t.pdfNoneRecorded
                }
              />
              <FieldRow
                label={t.s4d}
                value={
                  data.surgeries
                    .filter((s) => s.procedure)
                    .map((s) => `${s.procedure} (${s.dateYear || '—'})`)
                    .join('; ') || t.pdfNoneRecorded
                }
              />
              <FieldRow
                label={t.s5b}
                value={translateList(data.familyHistory, language) || t.pdfNoneChecked}
              />
            </div>
          </section>

          {/* 5. Clinical Vitals, Obstetric Exam & Investigations */}
          <section className="flex flex-col gap-2 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec5}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FieldRow
                label={t.bpMmhg}
                value={`${data.bpSystolic || '—'}/${data.bpDiastolic || '—'}`}
              />
              <FieldRow
                label={`${t.tempC} / ${t.pulseBpm} / ${t.respRate} / ${t.spo2Pct}`}
                value={`${data.temperature || '—'}°C · ${data.pulse || '—'} bpm · ${
                  data.respRate || '—'
                }/m · ${data.spo2 || '—'}%`}
              />
              <FieldRow
                label={`${t.curWeight} / ${t.heightCm} / ${t.autoBmi}`}
                value={`${data.currentWeight || '—'} kg · ${data.heightCm || '—'} cm · ${bmi}`}
              />
              <FieldRow
                label={`${t.fundalHeight} / ${t.fhrBpm}`}
                value={`${data.fundalHeight || '—'} cm · ${
                  data.fhrBpm || '—'
                } bpm (${translateOption(data.fhrMethod, language)})`}
              />
              <FieldRow
                label={`${t.fetalLie} / ${t.fetalPres}`}
                value={`${data.fetalLie || '—'} · ${data.fetalPresentation || '—'}`}
              />
              <FieldRow label={t.fetalEng} value={data.fetalEngagement} />
              <FieldRow
                label={`${t.oedema} / ${t.pallor}`}
                value={`${t.oedema}: ${translateOption(data.oedema, language)} · ${
                  t.pallor
                }: ${translateOption(data.pallor, language)}`}
              />
              <FieldRow
                label={`${t.fetalMovement} / ${t.vaginalLoss}`}
                value={`${translateOption(data.fetalMovementObs, language)} · ${translateOption(
                  data.vaginalLoss,
                  language
                )}`}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-1">
              {data.investigations
                .filter((i) => i.status !== 'N/A' || i.result)
                .map((item) => (
                  <div
                    key={item.id}
                    className="text-[11px] bg-surface-input border border-border rounded-sm px-2 py-1"
                  >
                    <span className="font-semibold">
                      {translateOption(item.label, language)}:
                    </span>{' '}
                    <span>
                      [{translateOption(item.status, language)}]{' '}
                      {item.result || item.date || t.pdfPending}
                    </span>
                  </div>
                ))}
            </div>
          </section>

          {/* 6. Nursing Care Plan & Counselling */}
          <section className="flex flex-col gap-2.5 border-b border-border pb-4">
            <h3 className="font-title text-label-lg font-bold text-primary">{t.pdfSec6}</h3>
            {data.carePlans.map((cp, idx) => (
              <div
                key={cp.id}
                className="text-[12px] bg-surface-input border border-border rounded-sm p-3 flex flex-col gap-1"
              >
                <div className="font-semibold text-primary">
                  {t.carePlanNum}
                  {idx + 1}
                </div>
                <div>
                  <strong>{t.assessmentFindings}:</strong> {cp.assessmentFindings || '—'}
                </div>
                <div>
                  <strong>{t.nursingDiagnosis}:</strong> {t.relatedTo} {cp.relatedTo || '—'} ·{' '}
                  {t.asEvidencedBy} {cp.asEvidencedBy || '—'}
                </div>
                <div>
                  <strong>{t.nursingInterventions}:</strong>{' '}
                  {cp.interventions.filter(Boolean).join(' | ') || '—'}
                </div>
                <div>
                  <strong>{t.evaluation}:</strong> {cp.evaluation || '—'}
                </div>
              </div>
            ))}

            <FieldRow
              label={t.s8b}
              value={translateList(data.counsellingTopics, language) || t.pdfNoneSelected}
            />
          </section>

          {/* 7. Antenatal Patient History Summary (AI Draft) */}
          {hasAiHistory && (
            <section className="flex flex-col gap-2 border-b border-border pb-4 bg-[#FFFFFF]">
              <h3 className="font-title text-label-lg font-bold text-[#0369A1]">
                {isRtl ? '٧.' : '7.'} {t.pdfSec7History}
              </h3>
              <div
                dir="ltr"
                className="bg-[#FFFFFF] border border-[#0369A1]/25 rounded-sm p-3.5 text-[13px] font-body leading-relaxed text-on-surface whitespace-pre-line break-words text-left"
              >
                {data.aiPatientHistory!.trim()}
              </div>
            </section>
          )}

          {/* Documentation & Sign-Off */}
          <section className="flex flex-col gap-2.5 bg-[#FFFFFF]">
            <h3 className="font-title text-label-lg font-bold text-primary">
              {hasAiHistory ? (isRtl ? '٨.' : '8.') : isRtl ? '٧.' : '7.'} {t.pdfSecSignOff}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FieldRow label={t.historyTakenBy} value={data.historyTakenBy} />
              <FieldRow
                label={`${t.role} & ${t.signature}`}
                value={`${translateOption(data.takerRole, language)} · ${data.takerSignature}`}
              />
              <FieldRow label={t.dateTime} value={data.signOffDateTime} />
              <FieldRow
                label={t.supervisingClinician}
                value={`${data.supervisingClinician || '—'} ${
                  data.clinicianSignature ? `(${data.clinicianSignature})` : ''
                }`}
              />
            </div>
            {data.additionalNotes?.trim() && (
              <FieldRow label={t.additionalNotes} value={data.additionalNotes} />
            )}
          </section>

          {/* Report Developer Attribution Footer */}
          <footer
            dir="ltr"
            className="mt-2 pt-2 pb-3 h-auto overflow-visible border-t border-border bg-[#FFFFFF] flex flex-col items-center justify-center text-center gap-1"
          >
            <p className="text-[12px] italic text-[#475569] leading-normal">
              Built with faith, crafted with precision, in service of healing.
            </p>
            <p className="text-[12px] font-medium text-[#334155] leading-normal">
              Developed by Ab Emaan · College of Engineering
            </p>
            <a
              href="https://www.facebook.com/share/153thXjanYV/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] font-medium text-[#0369A1] hover:underline leading-normal"
            >
              Facebook: Ab Emaan
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
};
