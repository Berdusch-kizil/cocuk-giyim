import { CATEGORY_LABELS, findProductById } from '../data/products';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import {
  FADE,
  inView,
  SPRING_POP,
  SPRING_SOFT,
  animate,
  liftOnHover,
  move,
  prefersReducedMotion,
  pressable,
  stagger,
} from '../utils/motion';
import { productPhotoUrl, watchPhotos } from '../utils/photos';
import { TONE_BG } from './tones';

function sizeButton(size: string): string {
  return `
    <button type="button" data-size="${size}" aria-pressed="false"
      class="size-btn rounded-full border border-gece/25 px-3 py-1 text-sm font-medium transition-colors hover:border-gece aria-pressed:border-gece aria-pressed:bg-gece aria-pressed:text-white">
      ${size}
    </button>`;
}

function productCard(product: Product): string {
  const tone = TONE_BG[product.category];

  return `
    <article class="product-card flex flex-col" data-product-id="${product.id}">
      <div class="card-lift flex flex-1 flex-col">
        <div class="card-frame relative aspect-4/5 overflow-hidden rounded-t-full ${tone}">
          <span data-fallback class="absolute inset-0 grid place-items-center text-7xl" aria-hidden="true">${product.emoji}</span>
          <img data-photo src="${productPhotoUrl(product.id)}" alt="${product.name}" loading="lazy" class="absolute inset-0 size-full object-cover" />
        </div>
        <div class="mt-4 flex flex-1 flex-col gap-4">
          <div>
            <p class="flex items-center gap-2 text-sm text-gece/70">
              <span class="size-2 rounded-full ${tone}" aria-hidden="true"></span>${CATEGORY_LABELS[product.category]}
            </p>
            <h3 class="mt-1 font-display text-lg font-bold leading-snug">${product.name}</h3>
            <p class="mt-1 font-semibold">${formatPrice(product.price)}</p>
          </div>
          <div>
            <p class="mb-2 text-sm font-medium text-gece/70">Beden / Yaş</p>
            <div class="size-group flex flex-wrap gap-2 rounded-2xl p-1 data-[error=true]:ring-2 data-[error=true]:ring-cilek" role="group" aria-label="Beden seçimi">
              ${product.sizes.map(sizeButton).join('')}
            </div>
            <p class="size-error mt-2 hidden text-sm font-medium text-cilek-koyu" role="alert">Lütfen sepete eklemeden önce bir beden/yaş seçin.</p>
          </div>
          <button type="button" class="add-btn relative mt-auto overflow-hidden rounded-full bg-gece px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-gece/85">
            <span class="add-label inline-block">Sepete Ekle</span>
            <span class="add-ok pointer-events-none absolute inset-0 grid place-items-center opacity-0" aria-hidden="true">
              <span class="grid size-7 place-items-center rounded-full bg-tereyagi text-gece">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
            </span>
          </button>
        </div>
      </div>
    </article>`;
}

function createCard(product: Product): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = productCard(product).trim();
  const card = template.content.firstElementChild as HTMLElement;
  enhanceCard(card);
  return card;
}

function enhanceCard(card: HTMLElement): void {
  const lifter = card.querySelector('.card-lift');
  if (lifter) {
    liftOnHover(card, lifter, card.querySelector('.card-frame'), card.querySelector('[data-photo]'));
  }
  pressable(Array.from(card.querySelectorAll('.size-btn')), 0.9);
  pressable(Array.from(card.querySelectorAll('.add-btn')), 0.96);
}

function cardsIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(':scope > .product-card:not([data-leaving])'));
}

let firstRender = true;
const pendingReveals: VoidFunction[] = [];

function revealInitial(cards: HTMLElement[]): void {
  cards.forEach((card) => {
    card.style.opacity = '0';
  });
  cards.forEach((card, index) => {
    const stop = inView(
      card,
      () => {
        move(card, { opacity: [0, 1], y: [36, 0] }, { ...SPRING_SOFT, delay: (index % 4) * 0.07 });
        stop();
      },
      { amount: 0.15 },
    );
    pendingReveals.push(stop);
  });
}

function fadeOutAndRemove(root: HTMLElement, card: HTMLElement): void {
  card.dataset.leaving = 'true';
  card.style.position = 'absolute';
  card.style.left = `${card.offsetLeft}px`;
  card.style.top = `${card.offsetTop}px`;
  card.style.width = `${card.offsetWidth}px`;
  card.style.pointerEvents = 'none';
  card.setAttribute('aria-hidden', 'true');

  const keyframes = prefersReducedMotion() ? { opacity: 0 } : { opacity: 0, scale: 0.9 };
  animate(card, keyframes, { duration: 0.28, ease: 'easeIn' }).then(() => {
    if (card.parentElement === root) card.remove();
  });
}

export function renderProducts(root: HTMLElement, list: readonly Product[]): void {
  root.classList.add('relative');

  if (firstRender) {
    firstRender = false;
    const cards = list.map(createCard);
    root.replaceChildren(...cards);
    revealInitial(cards);
    return;
  }

  pendingReveals.splice(0).forEach((stop) => stop());

  const rootRect = root.getBoundingClientRect();
  const current = new Map<number, { card: HTMLElement; x: number; y: number }>();
  cardsIn(root).forEach((card) => {
    const rect = card.getBoundingClientRect();
    current.set(Number(card.dataset.productId), {
      card,
      x: rect.left + rect.width / 2 - rootRect.left,
      y: rect.top + rect.height / 2 - rootRect.top,
    });
  });

  const wanted = new Set(list.map((product) => product.id));
  current.forEach(({ card }, id) => {
    if (!wanted.has(id)) fadeOutAndRemove(root, card);
  });

  const entering: HTMLElement[] = [];
  const ordered = list.map((product) => {
    const existing = current.get(product.id);
    if (existing) return existing.card;
    const card = createCard(product);
    card.style.opacity = '0';
    entering.push(card);
    return card;
  });

  const leaving = Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-leaving]'));
  root.replaceChildren(...ordered, ...leaving);

  const reduced = prefersReducedMotion();
  current.forEach(({ card, x, y }, id) => {
    if (!wanted.has(id)) return;
    const dx = x - (card.offsetLeft + card.offsetWidth / 2);
    const dy = y - (card.offsetTop + card.offsetHeight / 2);
    if (reduced) {
      animate(card, { x: 0, y: 0, scale: 1 }, { duration: 0 });
      animate(card, { opacity: 1 }, FADE);
      return;
    }
    animate(card, { x: [dx, 0], y: [dy, 0], scale: 1, opacity: 1 }, { ...SPRING_SOFT, opacity: FADE });
  });

  if (entering.length > 0) {
    move(
      entering,
      { opacity: [0, 1], y: [24, 0], scale: [0.96, 1] },
      { ...SPRING_SOFT, delay: stagger(0.06, { startDelay: 0.12 }) },
    );
  }
}

function showSizeError(card: HTMLElement): void {
  const group = card.querySelector<HTMLElement>('.size-group');
  const message = card.querySelector<HTMLElement>('.size-error');
  message?.classList.remove('hidden');
  if (group) {
    group.dataset.error = 'true';
    group.classList.remove('shake');
    void group.offsetWidth;
    group.classList.add('shake');
  }
}

function clearSizeError(card: HTMLElement): void {
  card.querySelector('.size-error')?.classList.add('hidden');
  const group = card.querySelector<HTMLElement>('.size-group');
  if (group) {
    group.dataset.error = 'false';
    group.classList.remove('shake');
  }
}

function selectSize(card: HTMLElement, chosen: HTMLButtonElement): void {
  card.querySelectorAll<HTMLButtonElement>('.size-btn').forEach((button) => {
    button.setAttribute('aria-pressed', String(button === chosen));
  });
  card.dataset.selectedSize = chosen.dataset.size;
  clearSizeError(card);
}

function resetSelection(card: HTMLElement): void {
  delete card.dataset.selectedSize;
  card.querySelectorAll('.size-btn').forEach((button) => button.setAttribute('aria-pressed', 'false'));
}

const confirmTimers = new WeakMap<HTMLElement, number>();

function confirmAdded(button: HTMLElement): void {
  const label = button.querySelector('.add-label');
  const ok = button.querySelector('.add-ok');
  const badge = ok?.firstElementChild;
  if (!label || !ok || !badge) return;

  const reduced = prefersReducedMotion();
  window.clearTimeout(confirmTimers.get(button));

  animate(label, reduced ? { opacity: 0 } : { opacity: 0, y: -14 }, { duration: 0.18, ease: 'easeOut' });
  animate(ok, { opacity: 1 }, { duration: 0.15 });
  if (!reduced) animate(badge, { scale: [0.3, 1], rotate: [-25, 0] }, SPRING_POP);

  confirmTimers.set(
    button,
    window.setTimeout(() => {
      animate(ok, { opacity: 0 }, { duration: 0.2 });
      animate(label, reduced ? { opacity: 1 } : { opacity: [0, 1], y: [14, 0] }, { ...SPRING_SOFT, opacity: FADE });
    }, 1100),
  );
}

export function bindProductGrid(root: HTMLElement, onAdd: (product: Product, size: string) => void): void {
  watchPhotos(root);

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const card = event.target.closest<HTMLElement>('.product-card');
    if (!card || card.dataset.leaving) return;

    const sizeBtn = event.target.closest<HTMLButtonElement>('.size-btn');
    if (sizeBtn) {
      selectSize(card, sizeBtn);
      return;
    }

    const addBtn = event.target.closest<HTMLElement>('.add-btn');
    if (addBtn) {
      const size = card.dataset.selectedSize;
      if (!size) {
        showSizeError(card);
        return;
      }
      const product = findProductById(Number(card.dataset.productId));
      if (!product) return;

      onAdd(product, size);
      resetSelection(card);
      confirmAdded(addBtn);
    }
  });
}
