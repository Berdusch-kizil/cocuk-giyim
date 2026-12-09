import type { Category, CategoryFilter, Product } from '../types';

const CHILD_SIZES = ['2-3 Yaş', '4-5 Yaş', '6-7 Yaş', '8-9 Yaş'] as const;
const BABY_SIZES = ['0-3 Ay', '3-6 Ay', '6-9 Ay', '9-12 Ay'] as const;

export const PRODUCTS: readonly Product[] = [
  { id: 1, name: 'Çiçek Desenli Elbise', category: 'kiz', price: 349.9, sizes: CHILD_SIZES, emoji: '👗' },
  { id: 2, name: 'Tüllü Pembe Etek', category: 'kiz', price: 229.9, sizes: CHILD_SIZES, emoji: '🩰' },
  { id: 3, name: 'Kapüşonlu Sweatshirt', category: 'kiz', price: 299.9, sizes: CHILD_SIZES, emoji: '👚' },
  { id: 4, name: 'Yıldızlı Pijama Takımı', category: 'kiz', price: 259.9, sizes: CHILD_SIZES, emoji: '🌙' },

  { id: 5, name: 'Dinozor Baskılı Tişört', category: 'erkek', price: 149.9, sizes: CHILD_SIZES, emoji: '🦖' },
  { id: 6, name: 'Kot Pantolon', category: 'erkek', price: 329.9, sizes: CHILD_SIZES, emoji: '👖' },
  { id: 7, name: 'Kışlık Mont', category: 'erkek', price: 649.9, sizes: CHILD_SIZES, emoji: '🧥' },
  { id: 8, name: 'Eşofman Takımı', category: 'erkek', price: 449.9, sizes: CHILD_SIZES, emoji: '🏃' },

  { id: 9, name: "Pamuklu Body (3'lü)", category: 'bebek', price: 179.9, sizes: BABY_SIZES, emoji: '🍼' },
  { id: 10, name: 'Patikli Tulum', category: 'bebek', price: 249.9, sizes: BABY_SIZES, emoji: '🐻' },
  { id: 11, name: 'Zıbın Set (5 Parça)', category: 'bebek', price: 399.9, sizes: BABY_SIZES, emoji: '👶' },
  { id: 12, name: 'Örgü Bere ve Patik Seti', category: 'bebek', price: 139.9, sizes: BABY_SIZES, emoji: '🧶' },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  kiz: 'Kız Çocuk',
  erkek: 'Erkek Çocuk',
  bebek: 'Bebek',
};

export const CATEGORY_FILTERS: readonly { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'kiz', label: CATEGORY_LABELS.kiz },
  { id: 'erkek', label: CATEGORY_LABELS.erkek },
  { id: 'bebek', label: CATEGORY_LABELS.bebek },
];

export function findProductById(id: number): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}