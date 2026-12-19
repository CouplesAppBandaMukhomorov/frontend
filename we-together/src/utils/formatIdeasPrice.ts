import type { IdeasCardCurrency } from '../api/ideas';

const formatters = new Map<IdeasCardCurrency, Intl.NumberFormat>();

export function formatIdeasPrice(amount: number, currency: IdeasCardCurrency): string {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    formatters.set(currency, formatter);
  }
  return formatter.format(amount);
}
