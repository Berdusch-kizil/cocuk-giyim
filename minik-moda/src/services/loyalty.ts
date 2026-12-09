import { LOYALTY_STORAGE_KEY } from '../config';

export function markAsReturningCustomer(): void {
  try {
    localStorage.setItem(LOYALTY_STORAGE_KEY, 'true');
  } catch {
  }
}

export function isReturningCustomer(): boolean {
  try {
    return localStorage.getItem(LOYALTY_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}