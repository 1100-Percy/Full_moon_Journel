import { X } from 'lucide-react';
import { formatMemoryDate } from '../utils/date';
import { useLanguage } from '../context/LanguageContext';

export function MoonSummaryPanel({ open, memories, loading, summary, error, onClose }) {
  const { strings } = useLanguage();
  if (!open) return null;

  return (
    <div className="summary-backdrop">
      <section className="summary-panel" aria-live="polite">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close full moon review">
          <X size={18} />
        </button>
        <h2>{strings.summaryTitle}</h2>

        <div className="summary-body">
          {loading ? <p className="summary-loading">{strings.summaryLoading}</p> : null}
          {error ? <p className="summary-error">{error}</p> : null}
          {summary ? <p className="summary-text">{summary}</p> : null}
          {!loading && !error && !summary ? <p className="summary-loading">{strings.summaryEmpty}</p> : null}
        </div>

        <ol className="summary-timeline">
          {memories.map((memory) => (
            <li key={memory.id}>
              <time>{formatMemoryDate(memory.created_at)}</time>
              <p>{memory.content || strings.photoOnly}</p>
              {memory.image_url ? <img src={memory.image_url} alt="Timeline memory" /> : null}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
