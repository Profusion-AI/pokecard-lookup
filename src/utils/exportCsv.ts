import type { HistoryEntry, Card } from '../types/card';

/**
 * Get the best available market price from a card's pricing data.
 */
function getMarketPrice(card?: Card): number | undefined {
  const tcgplayer = card?.pricing?.tcgplayer;
  if (!tcgplayer) return undefined;

  return (
    tcgplayer.normal?.marketPrice ??
    tcgplayer.holofoil?.marketPrice ??
    tcgplayer.reverseHolofoil?.marketPrice ??
    tcgplayer.firstEditionHolofoil?.marketPrice ??
    tcgplayer.firstEditionNormal?.marketPrice
  );
}

/**
 * Escape a value for CSV (handle commas, quotes, newlines, and formula injection).
 */
function escapeCsvValue(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  let str = String(value);

  // Prevent CSV formula injection - prefix dangerous characters with single quote
  // These characters can trigger formula execution in Excel/Sheets: = + - @ |
  if (/^[=+\-@|]/.test(str)) {
    str = "'" + str;
  }

  // If contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Format a timestamp as ISO date string.
 */
function formatDate(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

/**
 * Generate CSV content from history entries.
 */
export function generateHistoryCsv(history: HistoryEntry[]): string {
  const headers = [
    'Card Name',
    'Card Number',
    'Set Code',
    'Set Name',
    'Rarity',
    'Condition',
    'Quantity',
    'Unit Price',
    'Total Value',
    'Date Added',
  ];

  const rows = history.map((entry) => {
    const unitPrice = getMarketPrice(entry.selectedCard);
    const quantity = entry.quantity || 1;
    const totalValue = unitPrice !== undefined ? unitPrice * quantity : undefined;

    return [
      escapeCsvValue(entry.query.name),
      escapeCsvValue(entry.query.cardNumber),
      escapeCsvValue(entry.query.setCode),
      escapeCsvValue(entry.selectedCard?.set?.name),
      escapeCsvValue(entry.selectedCard?.rarity),
      escapeCsvValue(entry.condition),
      escapeCsvValue(quantity),
      escapeCsvValue(unitPrice?.toFixed(2)),
      escapeCsvValue(totalValue?.toFixed(2)),
      escapeCsvValue(formatDate(entry.timestamp)),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Trigger a CSV file download.
 */
export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export history entries to a CSV file.
 */
export function exportHistoryToCsv(history: HistoryEntry[]): void {
  const csv = generateHistoryCsv(history);
  const now = new Date();
  const timestamp = now.toISOString()
    .replace(/[:.]/g, '-')
    .replace('T', '_')
    .slice(0, 19); // 2026-01-11_15-30-45
  downloadCsv(csv, `pokecard-history-${timestamp}.csv`);
}
