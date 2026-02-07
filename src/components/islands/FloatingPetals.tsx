import { useEffect, useMemo, useRef } from 'react';

type Petal = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  rot: number;
  vrot: number;
  hue: number;
  alpha: number;
};

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  // Parametric-ish heart
  ctx.moveTo(0, r * 0.3);
  ctx.bezierCurveTo(r * 0.8, -r * 0.4, r * 1.4, r * 0.6, 0, r * 1.4);
  ctx.bezierCurveTo(-r * 1.4, r * 0.6, -r * 0.8, -r * 0.4, 0, r * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function FloatingPetals() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const reduceMotion = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches : false),
    [],
  );

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    const petals: Petal[] = [];

    const resize = () => {
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (n: number) => {
      for (let i = 0; i < n; i += 1) {
        petals.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 6 + Math.random() * 10,
          vy: 0.35 + Math.random() * 0.9,
          vx: -0.25 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (-0.015 + Math.random() * 0.03) * 0.8,
          hue: 265 + Math.random() * 18, // purple-ish
          alpha: 0.14 + Math.random() * 0.18,
        });
      }
    };

    resize();
    spawn(Math.max(14, Math.floor(w / 70)));

    const loop = () => {
      ctx.clearRect(0, 0, w, h);

      // gentle vignette
      const g = ctx.createRadialGradient(w * 0.5, h * 0.3, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      g.addColorStop(0, 'rgba(255,255,255,0.03)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const p of petals) {
        p.x += p.vx + Math.sin((p.y + p.x) * 0.002) * 0.15;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y - 40 > h) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.x < -40) p.x = w + 40;
        if (p.x > w + 40) p.x = -40;

        ctx.fillStyle = `hsla(${p.hue}, 90%, 76%, ${p.alpha})`;
        drawHeart(ctx, p.x, p.y, p.r, p.rot);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

