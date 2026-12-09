import { PRODUCT_PHOTO_EXTENSION } from '../config';

export function productPhotoUrl(productId: number): string {
  return `/images/products/${productId}.${PRODUCT_PHOTO_EXTENSION}`;
}

export function watchPhotos(root: HTMLElement): void {
  root.addEventListener(
    'load',
    (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement && img.dataset.photo !== undefined) {
        img.parentElement?.querySelector('[data-fallback]')?.remove();
      }
    },
    true,
  );

  root.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement && img.dataset.photo !== undefined) {
        img.remove();
      }
    },
    true,
  );
}