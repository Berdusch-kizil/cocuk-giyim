import { COUPON_CODE, DISCOUNT_PERCENT } from '../config';
import { animate, move, pop, SPRING_SOFT } from '../utils/motion';

export function renderLoyaltyBanner(root: HTMLElement): void {
  root.innerHTML = `
    <div class="overflow-hidden">
      <div class="bg-tereyagi text-gece" role="status">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 text-sm font-medium">
          <p>%${DISCOUNT_PERCENT} İndirim Kazandınız (Kod: <strong data-coupon class="inline-block rounded-md bg-gece px-2 py-0.5 font-bold tracking-wider text-white">${COUPON_CODE}</strong>)</p>
          <button type="button" id="banner-close" aria-label="Banner'ı kapat" class="rounded-full px-2 py-1 transition-colors hover:bg-gece/10">✕</button>
        </div>
      </div>
    </div>`;

  const shell = root.firstElementChild;
  const bar = shell?.firstElementChild;
  if (shell && bar) {
    animate(shell, { height: [0, shell.scrollHeight] }, { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }).then(() => {
      (shell as HTMLElement).style.height = '';
    });
    move(bar, { opacity: [0, 1], y: [-12, 0] }, { ...SPRING_SOFT, delay: 0.1 });
    const coupon = root.querySelector('[data-coupon]');
    if (coupon) window.setTimeout(() => pop(coupon, 0.7), 450);
  }

  root.querySelector('#banner-close')?.addEventListener('click', () => {
    if (!shell) {
      root.innerHTML = '';
      return;
    }
    animate(shell, { height: [shell.scrollHeight, 0], opacity: 0 }, { duration: 0.3, ease: 'easeIn' }).then(() => {
      root.innerHTML = '';
    });
  });
}
