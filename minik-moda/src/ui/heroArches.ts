import { CATEGORY_LABELS, findProductById } from '../data/products';
import type { Category, CategoryFilter } from '../types';
import { prefersReducedMotion } from '../utils/motion';
import { productPhotoUrl, watchPhotos } from '../utils/photos';
import { TONE_BG } from './tones';

interface Arch {
  category: Category;
  productId: number;
  height: string;
}

const ARCHES: readonly Arch[] = [
  { category: 'kiz', productId: 1, height: 'h-48 md:h-64' },
  { category: 'erkek', productId: 5, height: 'h-60 md:h-80' },
  { category: 'bebek', productId: 9, height: 'h-40 md:h-52' },
];

function archButton(arch: Arch): string {
  const label = CATEGORY_LABELS[arch.category];
  const emoji = findProductById(arch.productId)?.emoji ?? '🧸';

  return `
    <button type="button" data-hero-category="${arch.category}" aria-label="${label} ürünlerini göster" data-hero-arch
      class="relative flex-1 overflow-hidden rounded-t-full ${TONE_BG[arch.category]} ${arch.height}">
      <span data-fallback class="absolute inset-0 grid place-items-center pb-10 text-5xl" aria-hidden="true">${emoji}</span>
      <img data-photo src="${productPhotoUrl(arch.productId)}" alt="" class="absolute inset-0 size-full object-cover" />
      <span class="absolute inset-x-0 bottom-3 mx-auto w-fit whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-gece md:px-3 md:text-sm">${label}</span>
    </button>`;
}

export function initHeroArches(root: HTMLElement, onPick: (category: CategoryFilter) => void): void {
  watchPhotos(root);
  root.innerHTML = ARCHES.map(archButton).join('');

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('[data-hero-category]');
    if (!button) return;

    onPick(button.dataset.heroCategory as Category);

    document.getElementById('koleksiyon')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });
}