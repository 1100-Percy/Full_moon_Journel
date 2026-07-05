import { useLanguage } from '../context/LanguageContext';

export function Header() {
  const { strings, toggle } = useLanguage();

  return (
    <header className="app-header">
      <div className="brand-mark" aria-hidden="true" />
      <div>
        <p>FULL MOON</p>
        <span>{strings.headerSubtitle}</span>
      </div>
      <button className="lang-toggle" type="button" onClick={toggle}>
        {strings.langToggle}
      </button>
    </header>
  );
}
