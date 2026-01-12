export function formatPrice(price: number | undefined): string {
  if (price === undefined || price === null) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatPriceCompact(price: number | undefined): string {
  if (price === undefined || price === null) {
    return '-';
  }
  if (price >= 1000) {
    return `$${(price / 1000).toFixed(1)}k`;
  }
  return `$${price.toFixed(2)}`;
}
