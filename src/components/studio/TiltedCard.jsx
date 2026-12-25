import { useRef } from 'react';

/**
 * Vishishta Studios / React Bits TiltedCard
 * Tactile 3D spring perspective tilt on desktop hover (0 React re-renders).
 */
export default function TiltedCard({
  children,
  className = '',
  maxTilt = 6,
  scaleOnHover = 1.018,
  style,
  ...rest
}) {
  const ref = useRef(null);
  const rectRef = useRef(null);

  const handleEnter = (event) => {
    if (event.pointerType === 'touch') return;
    if (ref.current) rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMove = (event) => {
    if (event.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = rectRef.current || el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transition = 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `perspective(960px) rotateX(${(-py * maxTilt * 2).toFixed(2)}deg) rotateY(${(px * maxTilt * 2).toFixed(2)}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, 1)`;
  };

  const handleLeave = () => {
    rectRef.current = null;
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <div
      ref={ref}
      className={`rb-tilted-card ${className}`.trim()}
      style={style}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </div>
  );
}
