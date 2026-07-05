import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

const constellations = [
  [
    { x: 0.13, y: 0.23 },
    { x: 0.19, y: 0.18 },
    { x: 0.27, y: 0.22 },
    { x: 0.31, y: 0.31 },
  ],
  [
    { x: 0.66, y: 0.19 },
    { x: 0.72, y: 0.26 },
    { x: 0.8, y: 0.22 },
    { x: 0.86, y: 0.3 },
  ],
  [
    { x: 0.43, y: 0.42 },
    { x: 0.5, y: 0.35 },
    { x: 0.58, y: 0.43 },
  ],
  [
    { x: 0.05, y: 0.55 },
    { x: 0.09, y: 0.48 },
    { x: 0.14, y: 0.52 },
    { x: 0.11, y: 0.58 },
  ],
  [
    { x: 0.82, y: 0.52 },
    { x: 0.88, y: 0.46 },
    { x: 0.94, y: 0.5 },
    { x: 0.91, y: 0.58 },
    { x: 0.85, y: 0.6 },
  ],
];

function drawPixelStar(ctx, x, y, size, brightness, hover = false) {
  ctx.save();
  ctx.globalAlpha = brightness;
  ctx.fillStyle = hover ? '#FFE4A1' : '#E8DFC8';
  ctx.shadowColor = hover ? 'rgba(255, 228, 161, 0.8)' : 'rgba(232, 223, 200, 0.45)';
  ctx.shadowBlur = hover ? 16 : 10;

  const half = size / 2;
  ctx.fillRect(x - half, y - half, size, size);
  ctx.fillRect(x - half / 2, y - size, half, size * 2);
  ctx.fillRect(x - size, y - half / 2, size * 2, half);
  ctx.restore();
}

function drawConstellationNode(ctx, x, y, now) {
  const pulse = 0.82 + Math.sin(now / 1800) * 0.18;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#c8e4ff';
  ctx.shadowColor = 'rgba(160, 210, 255, 1)';
  ctx.shadowBlur = 22;
  const s = 1.6;
  // centre square
  ctx.fillRect(x - s, y - s, s * 2, s * 2);
  // cross arms
  ctx.shadowBlur = 8;
  ctx.fillRect(x - s * 0.4, y - s * 3, s * 0.8, s * 6);
  ctx.fillRect(x - s * 3, y - s * 0.4, s * 6, s * 0.8);
  ctx.restore();
}

function drawConstellations(ctx, width, height, now) {
  constellations.forEach((points) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.shadowColor = 'rgba(160, 210, 255, 0.5)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    points.forEach((point, index) => {
      const x = point.x * width;
      const y = point.y * height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    points.forEach((point) => {
      drawConstellationNode(ctx, point.x * width, point.y * height, now);
    });
  });
}

function drawMeteor(ctx, meteor, width, height, now) {
  if (!meteor) return;
  const elapsed = Math.min((now - meteor.startTime) / meteor.duration, 1);
  const ease = 1 - Math.pow(1 - elapsed, 3);
  const start = { x: width * 0.92, y: height * 0.08 };
  const target = { x: meteor.target.x * width, y: meteor.target.y * height };
  const curve = Math.sin(ease * Math.PI) * height * 0.16;
  const x = start.x + (target.x - start.x) * ease;
  const y = start.y + (target.y - start.y) * ease - curve;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 228, 161, 0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'square';
  ctx.shadowColor = 'rgba(255, 228, 161, 0.8)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 72 * (1 - ease), y - 30 * (1 - ease));
  ctx.stroke();
  drawPixelStar(ctx, x, y, 7, 1, true);
  ctx.restore();
}

export function SkyCanvas({ memories, meteor, onSelectMemory }) {
  const { strings } = useLanguage();
  const canvasRef = useRef(null);
  const hoveredMemoryRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frameId;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const render = (now) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      drawConstellations(ctx, width, height, now);

      memories.forEach((memory) => {
        const pulse = Math.sin(now / 900 + memory.x * 12) * 0.08;
        drawPixelStar(
          ctx,
          memory.x * width,
          memory.y * height,
          memory.size * 1.9,
          memory.brightness + pulse,
          hoveredMemoryRef.current?.id === memory.id,
        );
      });

      drawMeteor(ctx, meteor, width, height, now);
      frameId = requestAnimationFrame(render);
    };

    resize();
    frameId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [memories, meteor]);

  const findMemoryAt = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;

    return [...memories].reverse().find((memory) => {
      const dx = memory.x * width - x;
      const dy = memory.y * height - y;
      return Math.sqrt(dx * dx + dy * dy) < 20;
    });
  };

  const handlePointerMove = (event) => {
    const memory = findMemoryAt(event);
    hoveredMemoryRef.current = memory || null;
    canvasRef.current.style.cursor = memory ? 'pointer' : 'default';
  };

  const handleClick = (event) => {
    const memory = findMemoryAt(event);
    if (memory) onSelectMemory(memory);
  };

  return (
    <canvas
      ref={canvasRef}
      className="sky-canvas"
      aria-label={strings.skyAriaLabel}
      onPointerMove={handlePointerMove}
      onClick={handleClick}
    />
  );
}
