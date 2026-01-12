import type { Card, CardCondition } from '../types/card';
import { PricingDisplay } from './PricingDisplay';
import { ConditionSelector } from './ConditionSelector';

/**
 * Validate that a URL uses a safe protocol (https/http only).
 * Prevents javascript:, data:, and other potentially dangerous URIs.
 */
function isValidImageUrl(url: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface CardResultProps {
  card: Card;
  isSelected: boolean;
  onSelect: () => void;
  onImageClick: (imageUrl: string, cardName: string) => void;
  selectedCondition: CardCondition | null;
  selectedQuantity: number;
  onConditionChange: (condition: CardCondition) => void;
  onQuantityChange: (quantity: number) => void;
  onSave: () => void;
}

export function CardResult({
  card,
  isSelected,
  onSelect,
  onImageClick,
  selectedCondition,
  selectedQuantity,
  onConditionChange,
  onQuantityChange,
  onSave,
}: CardResultProps) {
  // Construct URLs and validate they use safe protocols
  const rawImageUrl = card.image ? `${card.image}/high.webp` : null;
  const rawThumbnailUrl = card.image ? `${card.image}/low.webp` : null;

  const imageUrl = isValidImageUrl(rawImageUrl) ? rawImageUrl : null;
  const thumbnailUrl = isValidImageUrl(rawThumbnailUrl) ? rawThumbnailUrl : null;

  return (
    <div
      onClick={onSelect}
      className={`panel panel-selectable flex flex-col sm:flex-row gap-4 ${
        isSelected ? 'panel-selected' : ''
      }`}
    >
      {/* Card Image */}
      <div className="flex-shrink-0">
        {thumbnailUrl ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (imageUrl) onImageClick(imageUrl, card.name);
            }}
            className="block w-32 rounded-lg overflow-hidden border border-sage/20 hover:border-cardmint-green/50 transition-colors cursor-pointer"
            aria-label={`View full image of ${card.name}`}
          >
            <img
              src={thumbnailUrl}
              alt={card.name}
              className="w-full h-auto"
              loading="lazy"
            />
          </button>
        ) : (
          <div className="w-32 h-44 bg-near-black rounded-lg border border-sage/20 flex items-center justify-center text-sage/40">
            No Image
          </div>
        )}
      </div>

      {/* Card Info */}
      <div className="flex-1 min-w-0">
        {/* Header with selection indicator */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="font-fraunces text-xl font-semibold text-white truncate leading-tight">
              {card.name}
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-sage mt-1">
              <span className="truncate max-w-[180px]">{card.set?.name || 'Unknown Set'}</span>
              <span className="text-sage/30">·</span>
              <span className="shrink-0">#{card.localId}</span>
              {card.rarity && (
                <>
                  <span className="text-sage/30">·</span>
                  <span className="text-gold shrink-0">{card.rarity}</span>
                </>
              )}
            </div>
          </div>
          {isSelected && (
            <div className="shrink-0 w-6 h-6 rounded-full bg-cardmint-green/20 border border-cardmint-green/40 flex items-center justify-center">
              <span className="text-cardmint-green text-xs">✓</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {(card.types?.length || card.hp || card.stage) && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {card.types?.map((type) => (
              <span
                key={type}
                className="px-2 py-0.5 bg-sage/8 border border-sage/15 rounded text-xs text-sage/80"
              >
                {type}
              </span>
            ))}
            {card.hp && (
              <span className="px-2 py-0.5 bg-cardmint-green/8 border border-cardmint-green/15 rounded text-xs text-cardmint-green/90">
                HP {card.hp}
              </span>
            )}
            {card.stage && (
              <span className="px-2 py-0.5 bg-gold/8 border border-gold/15 rounded text-xs text-gold/90">
                {card.stage}
              </span>
            )}
          </div>
        )}

        {/* Pricing */}
        <PricingDisplay pricing={card.pricing} />

        {/* Condition & Quantity Controls (shown when selected) */}
        <div
          className={`grid transition-all duration-300 ease-out ${
            isSelected ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="mt-4 pt-4 border-t border-sage/15">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="flex-1">
                  <div className="text-xs text-sage/60 uppercase tracking-wider mb-2">
                    Condition
                  </div>
                  <ConditionSelector
                    value={selectedCondition}
                    onChange={onConditionChange}
                  />
                </div>
                <div className="shrink-0">
                  <div className="text-xs text-sage/60 uppercase tracking-wider mb-2">
                    Quantity
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuantityChange(Math.max(1, selectedQuantity - 1))}
                      className="w-8 h-8 flex items-center justify-center rounded border border-sage/20 text-sage hover:border-cardmint-green/40 hover:text-cardmint-green transition-colors"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={selectedQuantity}
                      onChange={(e) =>
                        onQuantityChange(
                          Math.max(1, Math.min(999, parseInt(e.target.value) || 1))
                        )
                      }
                      className="w-14 h-8 text-center bg-midnight-blue/50 border border-sage/20 rounded text-white focus:outline-none focus:border-cardmint-green/50 focus:ring-1 focus:ring-cardmint-green/30"
                    />
                    <button
                      type="button"
                      onClick={() => onQuantityChange(Math.min(999, selectedQuantity + 1))}
                      className="w-8 h-8 flex items-center justify-center rounded border border-sage/20 text-sage hover:border-cardmint-green/40 hover:text-cardmint-green transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={onSave}
                disabled={!selectedCondition}
                className="mt-4 btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed w-full"
              >
                <span>📋</span>
                {selectedCondition
                  ? `Save ${selectedQuantity}x to History`
                  : 'Select Condition to Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
