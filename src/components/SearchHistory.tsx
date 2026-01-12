import type { HistoryEntry, CardCondition, Card } from '../types/card';
import { formatPrice } from '../utils/formatPrice';
import { exportHistoryToCsv } from '../utils/exportCsv';

const conditionColors: Record<CardCondition, string> = {
  NM: 'text-cardmint-green',
  LP: 'text-aquamarine',
  MP: 'text-gold',
  HP: 'text-orange-400',
  DMG: 'text-red-400',
};

interface SearchHistoryProps {
  history: HistoryEntry[];
  onSelect: (query: { name: string; setCode: string; cardNumber: string }) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

/**
 * Get the best available market price from a card's pricing data.
 * Checks normal, holofoil, reverseHolofoil, etc. in order of preference.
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
 * Calculate total value for a history entry (quantity × market price).
 */
function calculateEntryTotal(entry: HistoryEntry): number | undefined {
  const price = getMarketPrice(entry.selectedCard);
  if (price === undefined) return undefined;
  return price * (entry.quantity || 1);
}

/**
 * Calculate grand total for all history entries.
 */
function calculateGrandTotal(history: HistoryEntry[]): number {
  return history.reduce((total, entry) => {
    const entryTotal = calculateEntryTotal(entry);
    return total + (entryTotal || 0);
  }, 0);
}

export function SearchHistory({
  history,
  onSelect,
  onRemove,
  onClear,
}: SearchHistoryProps) {
  const grandTotal = calculateGrandTotal(history);

  if (history.length === 0) {
    return (
      <div className="panel">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">📋</span>
          <h2 className="font-fraunces text-lg font-semibold">Recent Lookups</h2>
        </div>
        <p className="text-sm text-sage/60 text-center py-4">
          Your search history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">📋</span>
          <h2 className="font-fraunces text-lg font-semibold">Recent Lookups</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => exportHistoryToCsv(history)}
            className="text-xs text-cardmint-green hover:text-cardmint-green/80 transition-colors flex items-center gap-1"
            title="Export to CSV"
          >
            <span>↓</span>
            CSV
          </button>
          <button
            onClick={onClear}
            className="text-xs text-sage/60 hover:text-red-400 transition-colors"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="space-y-1 max-h-72 overflow-y-auto custom-scrollbar">
        {history.map((entry) => {
          const marketPrice = getMarketPrice(entry.selectedCard);
          const entryTotal = calculateEntryTotal(entry);
          const quantity = entry.quantity || 1;

          return (
            <div
              key={entry.id}
              className="group flex items-center gap-2 p-2 rounded-lg hover:bg-sage/5 transition-colors"
            >
              <button
                onClick={() => onSelect(entry.query)}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center gap-2">
                  {quantity > 1 && (
                    <span className="text-aquamarine font-medium shrink-0">
                      {quantity}x
                    </span>
                  )}
                  <span className="text-white font-medium truncate">
                    {entry.query.name}
                  </span>
                  <span className="text-sage/50 text-sm shrink-0">
                    #{entry.query.cardNumber}
                  </span>
                  {entryTotal !== undefined && (
                    <span className="text-gold font-medium shrink-0 ml-auto">
                      {formatPrice(entryTotal)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-sage/50 mt-0.5">
                  {entry.condition && (
                    <>
                      <span className={`font-medium ${conditionColors[entry.condition]}`}>
                        {entry.condition}
                      </span>
                      <span className="text-sage/30">·</span>
                    </>
                  )}
                  {entry.query.setCode && (
                    <>
                      <span className="text-sage/70">{entry.query.setCode}</span>
                      <span className="text-sage/30">·</span>
                    </>
                  )}
                  {marketPrice !== undefined && (
                    <>
                      <span className="text-sage/70">
                        {formatPrice(marketPrice)}{quantity > 1 ? ' ea' : ''}
                      </span>
                      <span className="text-sage/30">·</span>
                    </>
                  )}
                  <span>{formatTimeAgo(entry.timestamp)}</span>
                </div>
              </button>

              <button
                onClick={() => onRemove(entry.id)}
                className="p-1 text-sage/40 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                aria-label="Remove from history"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      {/* Grand Total */}
      {grandTotal > 0 && (
        <div className="mt-3 pt-3 border-t border-sage/10 flex items-center justify-between">
          <span className="text-sm text-sage/70">Total Value</span>
          <span className="text-lg font-fraunces font-semibold text-gold">
            {formatPrice(grandTotal)}
          </span>
        </div>
      )}
    </div>
  );
}
