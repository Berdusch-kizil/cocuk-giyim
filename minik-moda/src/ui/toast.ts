import { getEl } from '../utils/dom';

export function showToast(message: string): void {
  const root = getEl('toast-root');

  const toast = document.createElement('div');
  toast.className = 'toast-in rounded-full bg-gece px-5 py-2.5 text-sm font-medium text-white shadow-lg ring-1 ring-white/25';
  toast.setAttribute('role', 'status');
  toast.textContent = message;

  root.append(toast);
  window.setTimeout(() => toast.remove(), 2200);
}