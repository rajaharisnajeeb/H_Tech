import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language } from '../types';
import { translations } from '../utils/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ur'); // Default fallback

  useEffect(() => {
    // Auto-detect region/language
    const browserLang = navigator.language.split('-')[0];
    const supportedLanguages: Language[] = ['ur', 'en', 'ar', 'es', 'fr', 'hi', 'zh', 'ru', 'ja', 'ko'];
    
    if (supportedLanguages.includes(browserLang as Language)) {
      setLanguage(browserLang as Language);
    } else {
      setLanguage('en'); // Global fallback
    }
  }, []);

  // Fallback to English translations if the specific language key is missing (safety check)
  const t = translations[language] || translations['en'];
  
  const dir = ['ur', 'ar'].includes(language) ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};