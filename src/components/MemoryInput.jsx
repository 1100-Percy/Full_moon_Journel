import { useRef, useState } from 'react';
import { Camera, Send, X, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const tipPool = {
  en: [
    'What made you smile today?',
    'A small thing you noticed...',
    'Something you want to remember',
    'How did the light look?',
    'A moment of quiet',
    'What surprised you?',
    'A sound, a smell, a feeling...',
    'What are you grateful for?',
    'Something left unsaid',
    'The smallest beautiful detail',
    'Where were you, exactly?',
    'What did the air smell like?',
  ],
  zh: [
    '今天让你微笑的一件小事',
    '想要记住的某个瞬间',
    '今天的光线是什么样的？',
    '一个静谧的时刻',
    '让你感到意外的事',
    '一种气味、声音或感觉',
    '今天感谢的一件事',
    '一句想说却没说出口的话',
    '最微小却最美的细节',
    '你当时在哪里，具体在哪里？',
    '空气里有什么味道？',
    '脑海中转过的一个念头',
  ],
};

function pickTips(lang, count = 3) {
  const pool = [...tipPool[lang]];
  const result = [];
  while (result.length < count && pool.length > 0) {
    const i = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(i, 1)[0]);
  }
  return result;
}

export function MemoryInput({ onSubmit, disabled }) {
  const { strings, lang } = useLanguage();
  const fileRef = useRef(null);
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [activeTips, setActiveTips] = useState([]);
  const [showTips, setShowTips] = useState(false);

  const handleFocus = () => {
    if (!content) {
      setActiveTips(pickTips(lang));
      setShowTips(true);
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowTips(false), 160);
  };

  const applyTip = (tip) => {
    setContent(tip);
    setShowTips(false);
  };

  const handleFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setError(strings.errorImageOnly);
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setError('');
  };

  const clearFile = () => {
    setFile(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed && !file) {
      setError(strings.errorEmpty);
      return;
    }
    setError('');
    try {
      await onSubmit({ content: trimmed, file });
      setContent('');
      clearFile();
    } catch (submitError) {
      setError(submitError.message || strings.errorSave);
    }
  };

  return (
    <form className="memory-input" onSubmit={handleSubmit}>
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="Memory preview" />
          <button type="button" onClick={clearFile} aria-label="Remove image">
            <X size={16} />
          </button>
        </div>
      ) : null}

      {showTips && activeTips.length > 0 ? (
        <div className="tip-chips">
          <Sparkles size={13} className="tip-icon" />
          {activeTips.map((tip) => (
            <button key={tip} type="button" className="tip-chip" onMouseDown={() => applyTip(tip)}>
              {tip}
            </button>
          ))}
        </div>
      ) : null}

      <div className="memory-input-row">
        <button type="button" className="icon-button" onClick={() => fileRef.current?.click()} aria-label="Upload photo">
          <Camera size={18} />
        </button>
        <input
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            if (event.target.value) setShowTips(false);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={strings.placeholder}
          disabled={disabled}
        />
        <button type="submit" className="send-button" disabled={disabled} aria-label="Save memory">
          <Send size={18} />
          <span>{disabled ? strings.saving : strings.save}</span>
        </button>
      </div>

      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} hidden />
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
