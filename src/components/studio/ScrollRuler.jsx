import { useEffect, useRef } from 'react';

/**
 * Vishishta Studios interactive right-edge Gaussian-wave scroll ruler.
 * Renders on-demand only while scrolling or scrubbing (0% idle CPU).
 */
export default function ScrollRuler({ accentColor = '#f26422' }) {
  const canvasRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let width = 20;
    let height = window.innerHeight;

    const drawFrame = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      const diff = targetProgress - currentProgress;
      currentProgress += diff * 0.18;
      const count = Math.floor(height / 10);
      const activeY = 28 + currentProgress * (height - 56);

      for (let i = 0; i <= count; i += 1) {
        const y = (i / count) * height;
        const dist = Math.abs(y - activeY);
        const wave = Math.exp(-(dist * dist) / (2 * 44 * 44));
        const major = i % 10 === 0;
        const len = (major ? 9 : 5) + wave * 11;
        const alpha = (major ? 0.36 : 0.2) + wave * 0.65;

        ctx.strokeStyle =
          wave > 0.72
            ? accentColor
            : `rgba(110, 110, 115, ${alpha})`;
        ctx.lineWidth = wave > 0.72 ? 1.7 : 1;
        ctx.beginPath();
        ctx.moveTo(width, Math.round(y) + 0.5);
        ctx.lineTo(width - len, Math.round(y) + 0.5);
        ctx.stroke();
      }

      if (Math.abs(diff) > 0.0005) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleDraw = () => {
      if (!rafId) rafId = requestAnimationFrame(drawFrame);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 20;
      height = rect.height || window.innerHeight;
      canvas.width = Math.max(1, width * dpr);
      canvas.height = Math.max(1, height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    };

    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      targetProgress = docHeight > 0 ? window.scrollY / docHeight : 0;
      scheduleDraw();
    };

    resize();
    updateProgress();

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', updateProgress, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateProgress);
    };
  }, [accentColor]);

  const scrub = (clientY) => {
    const ratio = Math.max(0, Math.min(1, clientY / window.innerHeight));
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
  };

  return (
    <canvas
      ref={canvasRef}
      className="rb-scroll-ruler"
      aria-label="Scroll progress ruler"
      onPointerDown={(event) => {
        draggingRef.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event.clientY);
      }}
      onPointerMove={(event) => {
        if (draggingRef.current) scrub(event.clientY);
      }}
      onPointerUp={(event) => {
        draggingRef.current = false;
        event.currentTarget.releasePointerCapture(event.pointerId);
      }}
    />
  );
}
