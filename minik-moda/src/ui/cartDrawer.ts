import { findProductById } from '../data/products';
import {
  changeQuantity,
  clearCart,
  getCount,
  getTotal,
  lineTotal,
  removeItem,
  subscribe,
} from '../store/cart';
import type { CartItem } from '../types';
import { getEl } from '../utils/dom';
import { formatPrice } from '../utils/format';
import { FADE, animate, move, pop, prefersReducedMotion, pressable, spring, stagger } from '../utils/motion';
import { productPhotoUrl, watchPhotos } from '../utils/photos';
import { TONE_BG } from './tones';

function itemRow(item: CartItem): string {
  const product = findProductById(item.productId);
  const tone = product ? TONE_BG[product.category] : 'bg-gece/10';

  return `
    <li class="flex gap-4 border-b border-gece/10 py-5" data-key="${item.key}">
      <div class="relative h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-t-full ${tone}">
        <span data-fallback class="absolute inset-0 grid place-items-center text-3xl" aria-hidden="true">${product?.emoji ?? ''}</span>
        <img data-photo src="${productPhotoUrl(item.productId)}" alt="" class="absolute inset-0 size-full object-cover" />
      </div>
      <div class="flex flex-1 flex-col">
        <p class="font-display font-bold leading-snug">${item.name}</p>
        <p class="text-sm text-gece/70">Beden: ${item.size}</p>
        <p class="text-sm text-gece/70">${formatPrice(item.unitPrice)} x ${item.quantity}</p>
        <div class="mt-auto inline-flex w-fit items-center rounded-full border border-gece/20 bg-white">
          <button type="button" data-action="dec" aria-label="Adedi azalt" class="rounded-full px-3 py-1 text-lg leading-none transition hover:bg-gece/10">−</button>
          <span class="min-w-8 text-center text-sm font-semibold">${item.quantity}</span>
          <button type="button" data-action="inc" aria-label="Adedi artır" class="rounded-full px-3 py-1 text-lg leading-none transition hover:bg-gece/10">+</button>
        </div>
      </div>
      <div class="flex flex-col items-end justify-between">
        <p class="font-display font-bold">${formatPrice(lineTotal(item))}</p>
        <button type="button" data-action="remove" class="text-sm text-cilek-koyu underline-offset-2 hover:underline">Kaldır</button>
      </div>
    </li>`;
}

export function initCartDrawer(onCheckout: () => void): void {
  const drawer = getEl('cart-drawer');
  const overlay = getEl('cart-overlay');
  const list = getEl('cart-items');
  const emptyMessage = getEl('cart-empty');
  const totalEl = getEl('cart-total');
  const badge = getEl('cart-badge');
  const checkoutBtn = getEl<HTMLButtonElement>('checkout-btn');
  const clearBtn = getEl<HTMLButtonElement>('cart-clear');

  watchPhotos(list);

  let isOpen = false;
  let lastCount = 0;

  animate(drawer, { x: '100%' }, { duration: 0 });
  animate(overlay, { opacity: 0, backdropFilter: 'blur(0px)' }, { duration: 0 });
  pressable(getEl('cart-open'), 0.94);

  function setOpen(open: boolean): void {
    if (open === isOpen) return;
    isOpen = open;
    overlay.dataset.open = String(open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('overflow-hidden', open);

    const reduced = prefersReducedMotion();
    animate(
      overlay,
      { opacity: open ? 1 : 0, backdropFilter: open ? 'blur(6px)' : 'blur(0px)' },
      { duration: open ? 0.4 : 0.3, ease: 'easeOut' },
    );

    if (open) {
      drawer.dataset.open = 'true';
      if (reduced) {
        animate(drawer, { x: '0%' }, { duration: 0 });
        animate(drawer, { opacity: [0, 1] }, FADE);
      } else {
        animate(drawer, { x: '0%', opacity: 1 }, { type: spring, visualDuration: 0.5, bounce: 0.12 });
        move(list.children, { opacity: [0, 1], x: [24, 0] }, { type: spring, visualDuration: 0.5, bounce: 0.2, delay: stagger(0.05, { startDelay: 0.12 }) });
      }
      return;
    }

    const closing = reduced
      ? animate(drawer, { opacity: 0 }, { duration: 0.2 })
      : animate(drawer, { x: '100%' }, { type: spring, visualDuration: 0.4, bounce: 0 });
    closing.then(() => {
      if (isOpen) return;
      drawer.dataset.open = 'false';
      animate(drawer, { x: '100%', opacity: 1 }, { duration: 0 });
    });
  }

  getEl('cart-open').addEventListener('click', () => setOpen(true));
  getEl('cart-close').addEventListener('click', () => setOpen(false));
  overlay.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  list.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-action]');
    const key = button?.closest<HTMLElement>('[data-key]')?.dataset.key;
    if (!button || !key) return;

    switch (button.dataset.action) {
      case 'inc':
        changeQuantity(key, 1);
        break;
      case 'dec':
        changeQuantity(key, -1);
        break;
      case 'remove':
        removeItem(key);
        break;
    }
  });

  clearBtn.addEventListener('click', clearCart);
  checkoutBtn.addEventListener('click', onCheckout);

  subscribe((items) => {
    list.innerHTML = items.map(itemRow).join('');
    emptyMessage.classList.toggle('hidden', items.length > 0);
    totalEl.textContent = formatPrice(getTotal());

    const count = getCount();
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
    if (count > lastCount) pop(badge, 0.4);
    lastCount = count;

    checkoutBtn.disabled = items.length === 0;
    clearBtn.disabled = items.length === 0;
  });
}