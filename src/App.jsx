import { useEffect, useMemo, useState } from 'react';
import { summarizeMemories } from './lib/aiSummary';
import { useMemoryStore } from './store/useMemoryStore';
import { findOpenStarPosition } from './utils/starLayout';
import { getCurrentMonthMemories, getMonthCycle } from './utils/monthCycle';
import { useLanguage } from './context/LanguageContext';
import { Header } from './components/Header.jsx';
import { SkyCanvas } from './components/SkyCanvas.jsx';
import { Moon } from './components/Moon.jsx';
import { MemoryInput } from './components/MemoryInput.jsx';
import { MemoryCardModal } from './components/MemoryCardModal.jsx';
import { MoonSummaryPanel } from './components/MoonSummaryPanel.jsx';

const meteorDuration = 1500;

export default function App() {
  const memories = useMemoryStore((state) => state.memories);
  const error = useMemoryStore((state) => state.error);
  const fetchMemories = useMemoryStore((state) => state.fetchMemories);
  const subscribeToMemories = useMemoryStore((state) => state.subscribeToMemories);
  const createMemory = useMemoryStore((state) => state.createMemory);
  const { lang } = useLanguage();

  const [selectedMemory, setSelectedMemory] = useState(null);
  const [meteor, setMeteor] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMoonCelebrating, setIsMoonCelebrating] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [summaryError, setSummaryError] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryMemories, setSummaryMemories] = useState([]);
  const [monthCycle, setMonthCycle] = useState(() => getMonthCycle());

  useEffect(() => {
    fetchMemories();
    const unsubscribe = subscribeToMemories();
    return unsubscribe;
  }, [fetchMemories, subscribeToMemories]);

  const currentMonthMemories = useMemo(() => getCurrentMonthMemories(memories), [memories]);

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setMonthCycle(getMonthCycle());
    }, 60 * 1000);

    return () => window.clearInterval(timerId);
  }, []);

  const runFullMoonReview = async (roundMemories) => {
    setIsMoonCelebrating(true);
    setSummaryOpen(true);
    setSummaryError('');
    setSummaryText('');
    setSummaryMemories(roundMemories);

    window.setTimeout(() => setIsMoonCelebrating(false), 2000);

    if (roundMemories.length === 0) {
      setSummaryLoading(false);
      return;
    }

    setSummaryLoading(true);

    try {
      const result = await summarizeMemories(roundMemories, lang);
      setSummaryText(result);
    } catch (apiError) {
      setSummaryError(apiError.message);
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    if (!monthCycle.isFullMoon || currentMonthMemories.length === 0) return;

    const reviewKey = `lunar-full-moon-review-${monthCycle.label}`;
    if (window.localStorage.getItem(reviewKey)) return;

    window.localStorage.setItem(reviewKey, 'shown');
    runFullMoonReview(currentMonthMemories);
  }, [monthCycle.isFullMoon, monthCycle.label, currentMonthMemories]);

  const handleCreateMemory = async ({ content, file }) => {
    setIsSubmitting(true);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const position = findOpenStarPosition(memories, width, height);

    setMeteor({
      id: crypto.randomUUID(),
      startTime: performance.now(),
      duration: meteorDuration,
      target: position,
    });

    await new Promise((resolve) => window.setTimeout(resolve, meteorDuration));

    try {
      await createMemory({ content, file, position });
    } finally {
      setMeteor(null);
      setIsSubmitting(false);
    }
  };

  const handleOpenMonthlyReview = (event) => {
    event.preventDefault();
    if (!monthCycle.isFullMoon) return;
    runFullMoonReview(currentMonthMemories);
  };

  return (
    <main className="lunar-shell" aria-label="Lunar shared memory sky journal">
      <SkyCanvas memories={memories} meteor={meteor} onSelectMemory={setSelectedMemory} />
      <Moon
        progress={monthCycle.progress}
        daysRemaining={monthCycle.daysRemaining}
        currentDay={monthCycle.currentDay}
        daysInMonth={monthCycle.daysInMonth}
        isFullMoon={monthCycle.isFullMoon}
        celebrating={isMoonCelebrating}
        onReview={handleOpenMonthlyReview}
      />
      <div className="sky-horizon" aria-hidden="true" />
      <Header />

      {error ? <div className="config-banner">{error}</div> : null}

      <MemoryInput onSubmit={handleCreateMemory} disabled={isSubmitting} />

      <MemoryCardModal memory={selectedMemory} onClose={() => setSelectedMemory(null)} />
      <MoonSummaryPanel
        open={summaryOpen}
        memories={summaryMemories}
        loading={summaryLoading}
        summary={summaryText}
        error={summaryError}
        onClose={() => setSummaryOpen(false)}
      />
    </main>
  );
}
