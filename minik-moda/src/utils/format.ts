const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
});

export function formatPrice(amount: number): string {
  return currency.format(amount);
}