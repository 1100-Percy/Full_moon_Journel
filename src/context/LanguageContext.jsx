import { createContext, useContext, useState } from 'react';
import { t } from '../lib/i18n';

const LanguageContext = createContext({ lang: 'en', strings: t.en, toggle: () => {} });

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const toggle = () => setLang((l) => (l === 'en' ? 'zh' : 'en'));
  return (
    <LanguageContext.Provider value={{ lang, strings: t[lang], toggle }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
