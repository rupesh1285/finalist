import { useEffect } from 'react';

/** One shared tooltip for every element with data-tooltip. */
export default function useTooltip() {
  useEffect(() => {
    const tip = document.createElement('div');
    tip.className = 'tooltip'; tip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tip);
    const over = (e) => {
      const text = e.pointerType === 'mouse' && e.target.closest('[data-tooltip]')?.dataset.tooltip;
      tip.classList.toggle('on', !!text);
      if (text) tip.textContent = text;
    };
    const move = (e) => {
      if (!tip.classList.contains('on')) return;
      const half = tip.offsetWidth / 2, x = Math.max(half + 10, Math.min(window.innerWidth - half - 10, e.clientX));
      const above = e.clientY > tip.offsetHeight + 30;
      tip.style.transform = `translate(${x - half}px, ${above ? e.clientY - tip.offsetHeight - 14 : e.clientY + 22}px)`;
    };
    document.addEventListener('pointerover', over); document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointerover', over); document.removeEventListener('pointermove', move); tip.remove(); };
  }, []);
}
