const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const startOfNextMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 1);

const getDemoDurationMs = () => {
  if (typeof window === 'undefined') return 0;
  const seconds = Number(new URLSearchParams(window.location.search).get('moonDemo'));
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 0;
};

const getDemoStartMs = () => {
  const key = 'lunar-demo-moon-start-ms';
  const existing = Number(window.sessionStorage.getItem(key));
  if (Number.isFinite(existing) && existing > 0) return existing;

  const start = Date.now();
  window.sessionStorage.setItem(key, String(start));
  return start;
};

export function getMonthCycle(now = new Date()) {
  const demoDurationMs = getDemoDurationMs();
  if (demoDurationMs > 0 && typeof window !== 'undefined') {
    const elapsed = Math.max(Date.now() - getDemoStartMs(), 0);
    const progress = Math.min(elapsed / demoDurationMs, 1);
    const currentDay = Math.min(Math.floor(progress * 30) + 1, 30);

    return {
      progress,
      currentDay,
      daysInMonth: 30,
      daysRemaining: Math.max(30 - currentDay, 0),
      isFullMoon: progress >= 1,
      monthStart: startOfMonth(now),
      nextMonthStart: startOfNextMonth(now),
      label: `${now.getFullYear()}年${now.getMonth() + 1}月`,
      isDemo: true,
    };
  }

  const monthStart = startOfMonth(now);
  const nextMonthStart = startOfNextMonth(now);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();

  return {
    progress: daysInMonth > 0 ? currentDay / daysInMonth : 0,
    currentDay,
    daysInMonth,
    daysRemaining: Math.max(daysInMonth - currentDay, 0),
    isFullMoon: currentDay === daysInMonth,
    monthStart,
    nextMonthStart,
    label: `${now.getFullYear()}年${now.getMonth() + 1}月`,
    isDemo: false,
  };
}

export function getCurrentMonthMemories(memories, now = new Date()) {
  const { monthStart, nextMonthStart } = getMonthCycle(now);
  return memories.filter((memory) => {
    const createdAt = new Date(memory.created_at);
    return createdAt >= monthStart && createdAt < nextMonthStart;
  });
}
