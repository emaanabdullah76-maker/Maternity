import React, { useEffect, useRef, useState } from 'react';
import { STEPS_META } from '../data/defaults';
import { UI_STRINGS } from '../data/translations';
import { Language } from '../types/antenatal';

interface ClinicalShellProps {
  currentStep: number; // 1..8
  language: Language;
  onSetLanguage: (lang: Language) => void;
  onNewPatient: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onExportPdf?: () => void;
  children: React.ReactNode;
}

export const ClinicalShell: React.FC<ClinicalShellProps> = ({
  currentStep,
  language,
  onSetLanguage,
  onNewPatient,
  onPrev,
  onNext,
  onExportPdf,
  children,
}) => {
  const swipeStartXRef = useRef<number | null>(null);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const t = UI_STRINGS[language];
  const meta = STEPS_META[Math.min(7, Math.max(0, currentStep - 1))];
  const isRtl = language === 'ku';
  const progressPercent = Math.round((currentStep / STEPS_META.length) * 100);

  useEffect(() => {
    if (!devModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDevModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [devModalOpen]);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen w-full overflow-x-hidden medical-pattern-bg flex flex-col justify-between no-print"
    >
      {/* Sticky Frosted-White Top Header */}
      <header className="sticky top-0 z-30 w-full bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-3 flex flex-col gap-2.5">
          {/* Top Row: Clinic Identity + Language Switch & New Patient */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="min-w-0">
              <h1 className="font-title text-[20px] sm:text-[22px] font-bold text-on-surface leading-tight tracking-tight truncate">
                {isRtl ? 'کلینیکی پەرستاری منداڵبوون' : 'Maternity Nursing Clinic'}
              </h1>
              <p className="font-body text-body-sm text-on-surface-muted truncate mt-0.5">
                {isRtl
                  ? 'زانکۆی ڕاپەڕین • کۆلێژی پەرستاری'
                  : 'University of Raparin • College of Nursing'}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              {/* Segmented EN / کوردی Pill Toggle (supports click/tap + left/right swipe) */}
              <div
                id="lang-toggle-btn"
                role="switch"
                tabIndex={0}
                dir="ltr"
                aria-checked={language === 'ku'}
                aria-label="Language switch: left for English, right for Kurdish"
                onPointerDown={(e) => {
                  swipeStartXRef.current = e.clientX;
                }}
                onPointerMove={(e) => {
                  if (swipeStartXRef.current === null) return;
                  const dx = e.clientX - swipeStartXRef.current;
                  if (Math.abs(dx) > 16) {
                    onSetLanguage(dx > 0 ? 'ku' : 'en');
                    swipeStartXRef.current = null;
                  }
                }}
                onPointerUp={() => {
                  swipeStartXRef.current = null;
                }}
                onPointerCancel={() => {
                  swipeStartXRef.current = null;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    onSetLanguage('ku');
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    onSetLanguage('en');
                  } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSetLanguage(language === 'en' ? 'ku' : 'en');
                  }
                }}
                className="inline-flex items-center rounded-full border border-border bg-surface p-1 select-none cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <button
                  type="button"
                  id="lang-en-btn"
                  tabIndex={-1}
                  onClick={() => onSetLanguage('en')}
                  className={`px-3 py-1 rounded-full font-mono text-[13px] font-semibold transition-all duration-200 cursor-pointer ${
                    language === 'en'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  id="lang-ku-btn"
                  tabIndex={-1}
                  onClick={() => onSetLanguage('ku')}
                  className={`px-3 py-1 rounded-full font-body text-[13px] font-semibold transition-all duration-200 cursor-pointer ${
                    language === 'ku'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  کوردی
                </button>
              </div>

              {/* New Patient Pill Button */}
              <button
                type="button"
                onClick={onNewPatient}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-primary-soft border border-primary/25 text-primary font-label text-label-md font-semibold hover:bg-primary/15 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  refresh
                </span>
                <span>{isRtl ? 'نەخۆشی نوێ' : 'New Patient'}</span>
              </button>
            </div>
          </div>

          {/* Step Status Row */}
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <span className="font-label text-[13px] sm:text-[14px] font-semibold text-primary truncate min-w-0">
              {t.stepOf} {meta.step} {t.of8} • {isRtl ? meta.kuTitle : meta.title}
            </span>
            <span className="font-mono text-[13px] sm:text-[14px] font-medium text-on-surface-muted tabular-nums shrink-0">
              {meta.step} / 8
            </span>
          </div>

          {/* Horizontal Progress Line */}
          <div
            className="w-full h-2 rounded-full bg-border/70 overflow-hidden"
            role="progressbar"
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={8}
            aria-label={`Step ${currentStep} of 8`}
          >
            <div
              className="h-full bg-primary rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col gap-4">
        {children}

        {/* Developer Attribution Footer */}
        <div
          dir="ltr"
          className="pt-2 pb-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center no-print"
        >
          <span className="text-xs text-[#475569]">
            Developed by Ab Emaan • College of Engineering
          </span>
          <button
            type="button"
            id="developer-contact-btn"
            onClick={() => setDevModalOpen(true)}
            className="px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#475569] hover:text-[#0369A1] hover:border-[#0369A1]/40 transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            Developer Contact
          </button>
        </div>
      </main>

      {/* Sticky Frosted-White Bottom Bar */}
      <footer className="sticky bottom-0 z-30 w-full bg-surface/90 backdrop-blur-md border-t border-border">
        <div
          className={`w-full max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 ${
            currentStep === 1 ? 'justify-end' : 'justify-between'
          }`}
        >
          {currentStep > 1 && onPrev && (
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-md bg-surface text-on-surface border border-border font-label text-label-lg hover:bg-surface-input focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isRtl ? 'arrow_forward' : 'arrow_back'}
              </span>
              <span>{t.previous}</span>
            </button>
          )}

          {currentStep < 8 && onNext && (
            <button
              type="button"
              id="next-step-btn"
              onClick={onNext}
              className={`${
                currentStep === 1 ? 'w-full sm:w-auto' : 'flex-1 sm:flex-initial'
              } inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 cursor-pointer whitespace-nowrap`}
            >
              <span>{isRtl ? meta.kuNextLabel : meta.nextLabel}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isRtl ? 'arrow_back' : 'arrow_forward'}
              </span>
            </button>
          )}

          {currentStep === 8 && onExportPdf && (
            <button
              type="button"
              id="export-pdf-btn"
              onClick={onExportPdf}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                download
              </span>
              <span>{isRtl ? meta.kuNextLabel : meta.nextLabel}</span>
            </button>
          )}
        </div>
      </footer>

      {/* Developer Contact Modal */}
      {devModalOpen && (
        <div
          dir="ltr"
          role="dialog"
          aria-modal="true"
          aria-labelledby="developer-contact-title"
          onClick={() => setDevModalOpen(false)}
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[20px] bg-white border border-[#E2E8F0] shadow-xl p-6 flex flex-col items-center text-center gap-4 relative"
          >
            <button
              type="button"
              onClick={() => setDevModalOpen(false)}
              aria-label="Close Developer Contact"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>

            <div className="w-11 h-11 rounded-full bg-[#E0F2FE] text-[#0369A1] inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                engineering
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h2
                id="developer-contact-title"
                className="font-title text-[17px] font-bold text-[#0F172A]"
              >
                Developer Contact
              </h2>
              <p className="font-body text-[14px] text-[#475569]">
                Ab Emaan — College of Engineering
              </p>
            </div>

            <a
              href="https://www.facebook.com/share/153thXjanYV/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0369A1] text-white font-label text-[14px] font-semibold hover:bg-[#0284C7] transition-colors shadow-xs"
            >
              <span>Facebook — Ab Emaan</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_new
              </span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
