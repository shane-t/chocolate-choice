import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  kind: 0 | 1 | 2; // 0: 2x2 dot, 1: 3x3 cross, 2: 5x5 snowflake
  px: number;
  alpha: number;
}

interface PixelSnowProps {
  enabled: boolean;
}

export function isDecemberNow(): boolean {
  return new Date().getMonth() === 11;
}

export function PixelSnow({ enabled }: PixelSnowProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pxScale = 2; // crisp pixel art grid
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const makeFlake = (randomY: boolean): Flake => {
      const r = Math.random();
      const kind: 0 | 1 | 2 = r < 0.55 ? 0 : r < 0.85 ? 1 : 2;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -12,
        vy: 18 + Math.random() * 24 + (kind === 2 ? 6 : 0),
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.6 + Math.random() * 0.9,
        swayAmp: 6 + Math.random() * 14,
        kind,
        px: pxScale,
        alpha: kind === 0 ? 0.65 + Math.random() * 0.25 : 0.78 + Math.random() * 0.2,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      const targetCount = Math.min(48, Math.max(24, Math.floor((w * h) / 28000)));
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => makeFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(makeFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const drawFlake = (f: Flake, timeSec: number) => {
      const sx = Math.round((f.x + Math.sin(f.swayPhase + timeSec * f.swaySpeed) * f.swayAmp) / 2) * 2;
      const sy = Math.round(f.y / 2) * 2;
      const p = f.px;

      ctx.globalAlpha = f.alpha;
      // Subtle dark outline pixel shadow for visibility on both cream paper and dark brand cards
      if (f.kind === 0) {
        ctx.fillStyle = '#0c0c0c24';
        ctx.fillRect(sx + 1, sy + 1, p * 2, p * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, p * 2, p * 2);
      } else if (f.kind === 1) {
        ctx.fillStyle = '#0c0c0c28';
        ctx.fillRect(sx + p + 1, sy + 1, p, p * 3);
        ctx.fillRect(sx + 1, sy + p + 1, p * 3, p);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx + p, sy, p, p * 3);
        ctx.fillRect(sx, sy + p, p * 3, p);
      } else {
        // 5x5 pixel snowflake
        const pattern = [
          [2, 0], [0, 2], [4, 2], [2, 4],
          [1, 1], [3, 1], [1, 3], [3, 3],
          [2, 1], [1, 2], [2, 2], [3, 2], [2, 3],
        ];
        ctx.fillStyle = '#0c0c0c28';
        for (const [ox, oy] of pattern) {
          ctx.fillRect(sx + ox * p + 1, sy + oy * p + 1, p, p);
        }
        ctx.fillStyle = '#ffffff';
        for (const [ox, oy] of pattern) {
          ctx.fillRect(sx + ox * p, sy + oy * p, p, p);
        }
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      ctx.clearRect(0, 0, w, h);

      const timeSec = now / 1000;
      for (const f of flakes) {
        if (!prefersReduced) {
          f.y += f.vy * dt;
          if (f.y > h + 16) {
            f.y = -12;
            f.x = Math.random() * w;
          }
        }
        drawFlake(f, timeSec);
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    renderFrame(performance.now());

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixel-snow pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
