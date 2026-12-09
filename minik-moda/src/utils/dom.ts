export function getEl<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`#${id} elemanı index.html içinde bulunamadı`);
  }
  return element as T;
}