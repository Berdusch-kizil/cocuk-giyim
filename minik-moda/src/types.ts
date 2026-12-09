export type Category = 'kiz' | 'erkek' | 'bebek';

export type CategoryFilter = Category | 'all';

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  sizes: readonly string[];
  emoji: string;
}

export interface CartItem {
  key: string;
  productId: number;
  name: string;
  size: string;
  unitPrice: number;
  quantity: number;
}