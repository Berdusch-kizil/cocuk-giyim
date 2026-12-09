import { STORE_NAME, WHATSAPP_PHONE } from '../config';
import { lineTotal } from '../store/cart';
import type { CartItem } from '../types';
import { formatPrice } from '../utils/format';

export function buildOrderMessage(items: readonly CartItem[], total: number): string {
  const lines = items.map(
    (item, index) =>
      `${index + 1}) ${item.name}\n` +
      `    Beden: ${item.size}\n` +
      `    Adet: ${item.quantity} x ${formatPrice(item.unitPrice)} = ${formatPrice(lineTotal(item))}`,
  );

  return [
    `Merhaba ${STORE_NAME}, aşağıdaki siparişi vermek istiyorum:`,
    '',
    '*Sipariş Özeti*',
    ...lines,
    '',
    `*Toplam: ${formatPrice(total)}*`,
  ].join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}