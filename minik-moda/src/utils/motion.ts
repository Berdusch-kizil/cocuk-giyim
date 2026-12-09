import { animate, hover, inView, press, scroll, spring, stagger } from 'motion';
import type { AnimationOptions, AnimationPlaybackControls, DOMKeyframesDefinition, ValueTransition } from 'motion';

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export function prefersReducedMotion(): boolean {
  return reducedQuery.matches;
}

export function onReducedMotionChange(listener: (reduced: boolean) => void): void {
  reducedQuery.addEventListener('change', () => listener(reducedQuery.matches));
}

const FADE: ValueTransition = { duration: 0.35, ease: 'easeOut' };

export const SPRING_SOFT: AnimationOptions = { type: spring, visualDuration: 0.7, bounce: 0.22 };
export const SPRING_SNAPPY: AnimationOptions = { type: spring, visualDuration: 0.35, bounce: 0.3 };
export const SPRING_POP: AnimationOptions = { type: spring, visualDuration: 0.4, bounce: 0.6 };

type Targets = Element | ArrayLike<Element>;

function toArray(target: Targets): Element[] {
  return target instanceof Element ? [target] : Array.from(target);
}

function split(keyframes: DOMKeyframesDefinition): { fade: DOMKeyframesDefinition; motion: DOMKeyframesDefinition } {
  const fade: Record<string, unknown> = {};
  const motion: Record<string, unknown> = {};
  Object.entries(keyframes).forEach(([key, value]) => {
    if (key === 'opacity') fade[key] = value;
    else motion[key] = value;
  });
  return { fade: fade as DOMKeyframesDefinition, motion: motion as DOMKeyframesDefinition };
}

function finalValue(value: unknown): unknown {
  return Array.isArray(value) ? value[value.length - 1] : value;
}

export function move(
  target: Targets,
  keyframes: DOMKeyframesDefinition,
  options: AnimationOptions = SPRING_SOFT,
): AnimationPlaybackControls | null {
  const elements = toArray(target);
  if (elements.length === 0) return null;

  const { fade, motion } = split(keyframes);
  const hasFade = Object.keys(fade).length > 0;
  const hasMotion = Object.keys(motion).length > 0;

  if (prefersReducedMotion()) {
    if (hasMotion) {
      const settled = Object.fromEntries(
        Object.entries(motion).map(([key, value]) => [key, finalValue(value)]),
      ) as DOMKeyframesDefinition;
      animate(elements, settled, { duration: 0 });
    }
    return hasFade ? animate(elements, fade, { ...FADE, delay: options.delay }) : null;
  }

  if (hasFade) animate(elements, fade, { ...FADE, delay: options.delay });
  return hasMotion ? animate(elements, motion, options) : null;
}

export function riseIn(
  target: Targets,
  { distance = 28, gap = 0.08, startDelay = 0 }: { distance?: number; gap?: number; startDelay?: number } = {},
): AnimationPlaybackControls | null {
  return move(target, { opacity: [0, 1], y: [distance, 0] }, { ...SPRING_SOFT, delay: stagger(gap, { startDelay }) });
}

export function revealOnView(root: ParentNode = document): void {
  inView(
    root.querySelectorAll('[data-reveal]'),
    (element) => {
      riseIn(element, { distance: 32 });
    },
    { amount: 0.2 },
  );

  inView(
    root.querySelectorAll('[data-reveal-stagger]'),
    (element) => {
      riseIn(element.children, { distance: 24, gap: 0.12 });
    },
    { amount: 0.25 },
  );
}

export function pressable(target: Element | Element[], depth = 0.94): void {
  press(target, (element) => {
    if (prefersReducedMotion()) return;
    animate(element, { scale: depth }, SPRING_SNAPPY);
    return () => {
      animate(element, { scale: 1 }, SPRING_POP);
    };
  });
}

export function pop(element: Element, from = 0.55): void {
  if (prefersReducedMotion()) {
    animate(element, { opacity: [0.4, 1] }, FADE);
    return;
  }
  animate(element, { scale: [from, 1] }, SPRING_POP);
}

export function liftOnHover(trigger: Element, lifter: Element, frame: Element | null, image: Element | null): void {
  hover(trigger, () => {
    const reduced = prefersReducedMotion();
    if (!reduced) animate(lifter, { y: -6 }, SPRING_SNAPPY);
    if (frame) animate(frame, { boxShadow: '0 22px 40px -22px rgba(31, 37, 71, 0.45)' }, { duration: 0.35, ease: 'easeOut' });
    if (image && !reduced) animate(image, { scale: 1.06 }, { type: spring, visualDuration: 0.6, bounce: 0.1 });

    return () => {
      animate(lifter, { y: 0 }, SPRING_SNAPPY);
      if (frame) animate(frame, { boxShadow: '0 0px 0px 0px rgba(31, 37, 71, 0)' }, { duration: 0.35, ease: 'easeOut' });
      if (image) animate(image, { scale: 1 }, { type: spring, visualDuration: 0.6, bounce: 0.1 });
    };
  });
}

export function parallax(element: Element, section: Element, distance: number): VoidFunction {
  const controls = animate(element, { y: [0, distance] }, { ease: 'linear' });
  return scroll(controls, { target: section, offset: ['start start', 'end start'] });
}

export function breathe(element: Element, delay = 0): AnimationPlaybackControls {
  return animate(
    element,
    { scale: [1, 1.045] },
    { duration: 5.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror', delay },
  );
}

export { animate, inView, stagger, spring, FADE };
