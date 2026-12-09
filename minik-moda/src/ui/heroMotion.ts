import {
  animate,
  breathe,
  move,
  onReducedMotionChange,
  parallax,
  prefersReducedMotion,
  pressable,
  riseIn,
  SPRING_SOFT,
  stagger,
} from '../utils/motion';
import type { AnimationPlaybackControls } from 'motion';

export function initHeroMotion(hero: HTMLElement): void {
  const copy = hero.querySelector('[data-hero-copy]');
  const arches = hero.querySelector('[data-hero-arches]');
  const lines = hero.querySelectorAll('[data-hero]');
  const archButtons = hero.querySelectorAll('[data-hero-arch]');

  riseIn(lines, { distance: 32, gap: 0.11, startDelay: 0.05 });
  move(
    archButtons,
    { opacity: [0, 1], y: [72, 0] },
    { ...SPRING_SOFT, visualDuration: 0.9, bounce: 0.25, delay: stagger(0.13, { startDelay: 0.3 }) },
  );

  pressable(Array.from(hero.querySelectorAll('[data-hero-cta]')), 0.95);
  pressable(Array.from(archButtons), 0.97);

  let cleanups: VoidFunction[] = [];
  let loops: AnimationPlaybackControls[] = [];

  function enableAmbient(): void {
    if (copy) cleanups.push(parallax(copy, hero, -40));
    if (arches) cleanups.push(parallax(arches, hero, 70));
    loops = Array.from(hero.querySelectorAll('[data-hero-arch] [data-photo]')).map((image, index) =>
      breathe(image, 1.2 + index * 0.9),
    );
  }

  function disableAmbient(): void {
    cleanups.forEach((cleanup) => cleanup());
    loops.forEach((loop) => loop.stop());
    cleanups = [];
    loops = [];
    [copy, arches].forEach((element) => {
      if (element) animate(element, { y: 0 }, { duration: 0 });
    });
  }

  if (!prefersReducedMotion()) enableAmbient();
  onReducedMotionChange((reduced) => {
    disableAmbient();
    if (!reduced) enableAmbient();
  });
}
