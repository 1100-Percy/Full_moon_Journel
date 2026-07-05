const MIN_DISTANCE = 40;
const MAX_ATTEMPTS = 180;

const distance = (a, b, width, height) => {
  const dx = (a.x - b.x) * width;
  const dy = (a.y - b.y) * height;
  return Math.sqrt(dx * dx + dy * dy);
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const isInsideRect = (point, rect) =>
  point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;

const getMoonProtectedRect = (width, height) => {
  const moonSize = clamp(width * 0.3, 150, 310);
  const moonTop = height * 0.08 + 92;
  const moonLeft = width / 2 - moonSize / 2;
  const padding = 42;

  return {
    left: (moonLeft - padding) / width,
    right: (moonLeft + moonSize + padding) / width,
    top: (moonTop - padding) / height,
    bottom: (moonTop + moonSize + padding) / height,
  };
};

export function findOpenStarPosition(memories, width, height) {
  const bounds = {
    minX: 0.08,
    maxX: 0.92,
    minY: 0.1,
    maxY: 0.68,
  };
  const moonProtectedRect = getMoonProtectedRect(width, height);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const candidate = {
      x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
      y: bounds.minY + Math.random() * (bounds.maxY - bounds.minY),
    };

    if (isInsideRect(candidate, moonProtectedRect)) continue;

    const clear = memories.every((memory) => distance(candidate, memory, width, height) >= MIN_DISTANCE);
    if (clear) return candidate;
  }

  return { x: 0.16 + Math.random() * 0.12, y: 0.18 + Math.random() * 0.32 };
}
