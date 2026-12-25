import { useRef } from 'react';

/**
 * Vishishta Studios / React Bits SpotlightCard
 * Dynamic radial cursor spotlight sheen driven purely by CSS variables (0 React re-renders).
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(242, 100, 34, 0.14)',
  style,
  ...rest
}) {
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--rb-mouse-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--rb-mouse-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      className={`rb-spotlight-card ${className}`.trim()}
      style={{
        ...style,
        '--rb-spotlight': spotlightColor,
      }}
      onPointerMove={handlePointerMove}
      {...rest}
    >
      {children}
    </div>
  );
}
