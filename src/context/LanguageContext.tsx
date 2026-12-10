import React, { createContext, useContext } from 'react';
import { Language } from '../types/antenatal';

export const LanguageContext = createContext<Language>('en');

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

export const LanguageProvider: React.FC<{ language: Language; children: React.ReactNode }> = ({
  language,
  children,
}) => <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
