import { useEffect } from 'react';

export function useMagnetic(ref, strength = 28) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let box = null;
    const target = () => node.querySelector('a, button') || node;
    const enter = () => {
      const el = target();
      box = el.getBoundingClientRect();
      el.classList.add('is-magnetic');
    };
    const leave = () => {
      box = null;
      const el = target();
      el.classList.remove('is-magnetic');
      el.style.transform = '';
    };
    const move = (event) => {
      const el = target();
      const rect = box || el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(dx / rect.width) * strength}px, ${(dy / rect.height) * strength}px, 0)`;
    };

    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointerleave', leave);
    node.addEventListener('pointermove', move, { passive: true });
    return () => {
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('pointermove', move);
      target().style.transform = '';
    };
  }, [ref, strength]);
}
