import { useEffect, useRef } from 'react';

/**
 * Vishishta Studios / React Bits ClickSpark
 * Crisp tactile radial spark burst on click. On-demand rAF loop sleeps completely at idle.
 */
export default function ClickSpark({
  sparkColor = '#1d1d1f',
  accentColor = '#f26422',
  sparkSize = 9,
  sparkRadius = 22,
  sparkCount = 8,
  duration = 380,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let sparks = [];
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, window.innerWidth * dpr);
      canvas.height = Math.max(1, window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      rafId = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      sparks = sparks.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= duration) return false;
        const progress = elapsed / duration;
        const eased = 1 - Math.pow(1 - progress, 3);
        const dist = eased * sparkRadius;
        const lineLen = sparkSize * (1 - eased);

        const x1 = spark.x + dist * Math.cos(spark.angle);
        const y1 = spark.y + dist * Math.sin(spark.angle);
        const x2 = spark.x + (dist + lineLen) * Math.cos(spark.angle);
        const y2 = spark.y + (dist + lineLen) * Math.sin(spark.angle);

        ctx.strokeStyle = spark.color;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.lineWidth = 1.65;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      if (sparks.length > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerDown = (event) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target && target.closest('input, textarea, select')) return;
      const now = performance.now();
      const onDark = Boolean(target?.closest('.proc-hero-dark, .site-footer, .proc-btn-dark'));
      for (let i = 0; i < sparkCount; i += 1) {
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          angle: (2 * Math.PI * i) / sparkCount,
          startTime: now,
          color: i % 2 === 0 ? accentColor : onDark ? '#f5f5f7' : sparkColor,
        });
      }
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [sparkColor, accentColor, sparkSize, sparkRadius, sparkCount, duration]);

  return <canvas ref={canvasRef} className="rb-click-spark" aria-hidden="true" />;
}
