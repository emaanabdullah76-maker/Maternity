import React, { useEffect, useState } from 'react';
import { A4ReportModal } from './components/A4ReportModal';
import { ClinicalShell } from './components/ClinicalShell';
import { Step1 } from './components/steps/Step1';
import { Step2 } from './components/steps/Step2';
import { Step3 } from './components/steps/Step3';
import { Step4 } from './components/steps/Step4';
import { Step5 } from './components/steps/Step5';
import { Step6 } from './components/steps/Step6';
import { Step7 } from './components/steps/Step7';
import { Step8 } from './components/steps/Step8';
import { createBlankFormData, createSampleFormData } from './data/defaults';
import { LanguageProvider } from './context/LanguageContext';
import { AntenatalFormData, Language } from './types/antenatal';

const DRAFT_STORAGE_KEY = 'antenatal_nursing_active_draft_v1';

function loadInitialDraft(): AntenatalFormData {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AntenatalFormData;
    }
  } catch {
    // Fallback to default sample data
  }
  return createSampleFormData();
}

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [language, setLanguage] = useState<Language>('en');
  const [formData, setFormData] = useState<AntenatalFormData>(loadInitialDraft);
  const [takenByError, setTakenByError] = useState<string>('');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      // Ignore storage quota errors
    }
  }, [formData]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const handleFormChange = (updater: (prev: AntenatalFormData) => AntenatalFormData) => {
    setFormData((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
    if (takenByError) {
      setTakenByError('');
    }
  };

  const handleOpenPdfOverview = () => {
    setTakenByError('');
    setReportOpen(true);
  };

  const handleNewPatient = () => {
    setFormData(createBlankFormData());
    setTakenByError('');
    setReportOpen(false);
    setCurrentStep(1);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1 data={formData} onChange={handleFormChange} language={language} />;
      case 2:
        return <Step2 data={formData} onChange={handleFormChange} language={language} />;
      case 3:
        return <Step3 data={formData} onChange={handleFormChange} language={language} />;
      case 4:
        return <Step4 data={formData} onChange={handleFormChange} language={language} />;
      case 5:
        return <Step5 data={formData} onChange={handleFormChange} language={language} />;
      case 6:
        return <Step6 data={formData} onChange={handleFormChange} language={language} />;
      case 7:
        return <Step7 data={formData} onChange={handleFormChange} language={language} />;
      case 8:
        return (
          <Step8
            data={formData}
            onChange={handleFormChange}
            language={language}
            takenByError={takenByError}
          />
        );
      default:
        return <Step1 data={formData} onChange={handleFormChange} language={language} />;
    }
  };

  return (
    <LanguageProvider language={language}>
      <ClinicalShell
        currentStep={currentStep}
        language={language}
        onSetLanguage={setLanguage}
        onNewPatient={handleNewPatient}
        onPrev={currentStep > 1 ? () => setCurrentStep((s) => Math.max(1, s - 1)) : undefined}
        onNext={currentStep < 8 ? () => setCurrentStep((s) => Math.min(8, s + 1)) : undefined}
        onExportPdf={currentStep === 8 ? handleOpenPdfOverview : undefined}
      >
        {renderStep()}
      </ClinicalShell>

      <A4ReportModal
        data={formData}
        language={language}
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </LanguageProvider>
  );
}
