import { useEffect } from 'react';

export function useMagnetic(ref, strength = 28) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const target = () => node.querySelector('a, button') || node;
    const enter = () => target().classList.add('is-magnetic');
    const leave = () => {
      const el = target();
      el.classList.remove('is-magnetic');
      el.style.transform = '';
    };
    const move = (event) => {
      const el = target();
      const box = el.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      el.style.transform = `translate3d(${(dx / box.width) * strength}px, ${(dy / box.height) * strength}px, 0)`;
    };

    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointerleave', leave);
    node.addEventListener('pointermove', move);
    return () => {
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('pointermove', move);
      target().style.transform = '';
    };
  }, [ref, strength]);
}
