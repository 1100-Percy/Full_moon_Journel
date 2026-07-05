import { X } from 'lucide-react';
import { formatMemoryDate } from '../utils/date';

export function MemoryCardModal({ memory, onClose }) {
  if (!memory) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="memory-card" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close memory">
          <X size={18} />
        </button>
        {memory.image_url ? <img className="memory-photo" src={memory.image_url} alt="Memory photo" /> : null}
        {memory.content ? <p className="memory-text">{memory.content}</p> : null}
        <time className="memory-date" dateTime={memory.created_at}>
          {formatMemoryDate(memory.created_at)}
        </time>
      </article>
    </div>
  );
}
