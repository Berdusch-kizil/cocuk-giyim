import type { CartItem, Product } from '../types';

type Listener = (items: readonly CartItem[]) => void;

let items: readonly CartItem[] = [];
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((listener) => listener(items));
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  listener(items);
  return () => {
    listeners.delete(listener);
  };
}

export function getItems(): readonly CartItem[] {
  return items;
}

export function makeKey(productId: number, size: string): string {
  return `${productId}__${size}`;
}

export function addItem(product: Product, size: string): void {
  const key = makeKey(product.id, size);
  const existing = items.find((item) => item.key === key);

  items = existing
    ? items.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item))
    : [
        ...items,
        {
          key,
          productId: product.id,
          name: product.name,
          size,
          unitPrice: product.price,
          quantity: 1,
        },
      ];
  emit();
}

export function changeQuantity(key: string, delta: number): void {
  items = items
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
  emit();
}

export function removeItem(key: string): void {
  items = items.filter((item) => item.key !== key);
  emit();
}

export function clearCart(): void {
  items = [];
  emit();
}

export function lineTotal(item: CartItem): number {
  return (Math.round(item.unitPrice * 100) * item.quantity) / 100;
}

export function getTotal(): number {
  const cents = items.reduce((sum, item) => sum + Math.round(lineTotal(item) * 100), 0);
  return cents / 100;
}

export function getCount(): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}