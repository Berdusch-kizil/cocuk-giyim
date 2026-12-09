import { CATEGORY_FILTERS } from '../data/products';
import type { CategoryFilter } from '../types';
import { animate, prefersReducedMotion, pressable, spring } from '../utils/motion';
import { TONE_BG } from './tones';

export function initCategoryFilter(
  root: HTMLElement,
  onChange: (category: CategoryFilter) => void,
): (active: CategoryFilter) => void {
  root.classList.add('relative');
  root.innerHTML =
    '<span class="filter-pill pointer-events-none absolute left-0 top-0 rounded-full bg-gece opacity-0" aria-hidden="true"></span>' +
    CATEGORY_FILTERS.map(({ id, label }) => {
      const dot = id === 'all' ? '' : `<span class="size-2.5 rounded-full ${TONE_BG[id]}" aria-hidden="true"></span>`;
      return `
      <button type="button" data-category="${id}" aria-pressed="false"
        class="relative flex items-center gap-2 rounded-full border border-gece/20 bg-white px-4 py-2 text-sm font-semibold transition-colors duration-300 hover:border-gece aria-pressed:border-gece aria-pressed:bg-transparent aria-pressed:text-white">
        ${dot}${label}
      </button>`;
    }).join('');

  const pill = root.querySelector<HTMLElement>('.filter-pill');
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-category]'));
  let activeButton: HTMLButtonElement | null = null;
  let placed = false;

  pressable(buttons, 0.94);

  function placePill(instant: boolean): void {
    if (!pill || !activeButton) return;
    const target = {
      x: activeButton.offsetLeft,
      y: activeButton.offsetTop,
      width: activeButton.offsetWidth,
      height: activeButton.offsetHeight,
    };

    if (instant || !placed || prefersReducedMotion()) {
      animate(pill, { ...target, opacity: 1 }, { duration: 0 });
      placed = true;
      return;
    }

    animate(pill, target, { type: spring, visualDuration: 0.45, bounce: 0.28 });
  }

  const resizeObserver = new ResizeObserver(() => placePill(true));
  resizeObserver.observe(root);
  buttons.forEach((button) => resizeObserver.observe(button));

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('[data-category]');
    if (button) {
      onChange(button.dataset.category as CategoryFilter);
    }
  });

  return (active) => {
    buttons.forEach((button) => {
      const isActive = button.dataset.category === active;
      button.setAttribute('aria-pressed', String(isActive));
      if (isActive) activeButton = button;
    });
    placePill(false);
  };
}
