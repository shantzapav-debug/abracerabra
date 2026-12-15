import { useEffect, useRef } from 'react';

export default function SiteCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return undefined;

    document.documentElement.classList.add('has-site-cursor');
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let hovering = false;
    let frame = 0;

    const move = (event) => {
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const over = (event) => {
      const target = event.target instanceof Element
        ? event.target.closest('a, button, .film-shot, .runway-links a, .btn, .magnetic')
        : null;
      hovering = Boolean(target);
      document.documentElement.classList.toggle('cursor-hover', hovering);
    };

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      const scale = hovering ? 2.4 : 1;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale})`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.documentElement.classList.remove('has-site-cursor', 'cursor-hover');
    };
  }, []);

  return (
    <div className="site-cursor" aria-hidden="true">
      <span className="site-cursor-dot" ref={dotRef} />
      <span className="site-cursor-ring" ref={ringRef} />
    </div>
  );
}
