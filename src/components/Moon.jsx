import moonCutout from '../assets/moon-cutout.png';
import { useLanguage } from '../context/LanguageContext';

export function Moon({ progress, daysRemaining, currentDay, daysInMonth, isFullMoon, celebrating, onReview }) {
  const { strings } = useLanguage();
  const maskWidth = `${Math.max(0, 100 - progress * 100)}%`;

  return (
    <section className={`moon-stage ${celebrating ? 'moon-stage--celebrate' : ''}`} aria-label={strings.moonAriaSection}>
      <div className="moon-count">
        {isFullMoon ? (
          <span>{strings.fullMoon}</span>
        ) : (
          <span>{strings.daysRemaining(daysRemaining)}</span>
        )}
        <small>{currentDay}/{daysInMonth}</small>
      </div>
      <button
        className="moon moon-button"
        type="button"
        onContextMenu={onReview}
        aria-label={isFullMoon ? strings.moonAriaFull : strings.moonAriaWait}
      >
        <img className="moon-image" src={moonCutout} alt="" aria-hidden="true" />
        <div className="moon-mask" style={{ width: maskWidth }} />
      </button>
    </section>
  );
}
