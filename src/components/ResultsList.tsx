import type { Card, CardCondition } from '../types/card';
import { CardResult } from './CardResult';

interface ResultsListProps {
  cards: Card[];
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
  selectedCardId: string | null;
  selectedCondition: CardCondition | null;
  selectedQuantity: number;
  onCardSelect: (cardId: string) => void;
  onImageClick: (imageUrl: string, cardName: string) => void;
  onConditionChange: (condition: CardCondition) => void;
  onQuantityChange: (quantity: number) => void;
  onSave: () => void;
}

export function ResultsList({
  cards,
  isLoading,
  error,
  hasSearched,
  selectedCardId,
  selectedCondition,
  selectedQuantity,
  onCardSelect,
  onImageClick,
  onConditionChange,
  onQuantityChange,
  onSave,
}: ResultsListProps) {
  if (isLoading) {
    return (
      <div className="panel flex flex-col items-center justify-center py-12">
        <div className="text-4xl animate-spin mb-4">⟳</div>
        <p className="text-sage">Searching for cards...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel flex flex-col items-center justify-center py-12">
        <div className="text-4xl mb-4">😕</div>
        <p className="text-red-400 text-center">{error}</p>
        <p className="text-sage/60 text-sm mt-2">
          Try adjusting your search terms
        </p>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="panel flex flex-col items-center justify-center py-12">
        <div className="text-4xl mb-4">🃏</div>
        <p className="text-sage text-center">
          Enter a card name, set code, and number to search
        </p>
        <p className="text-sage/60 text-sm mt-2">
          Results will appear here with pricing information
        </p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="panel flex flex-col items-center justify-center py-12">
        <div className="text-4xl mb-4">🔍</div>
        <p className="text-sage text-center">No cards found</p>
        <p className="text-sage/60 text-sm mt-2">
          Try a different search term or check the set code
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-fraunces text-lg font-semibold flex items-center gap-2">
          <span className="w-1 h-5 bg-cardmint-green rounded-full" />
          Results
        </h2>
        <span className="text-sm text-sage">
          {cards.length} card{cards.length !== 1 ? 's' : ''} found
          {cards.length > 1 && !selectedCardId && (
            <span className="text-gold ml-2">- Click to select</span>
          )}
        </span>
      </div>

      {/* Scrollable container - shows ~2 cards, scrolls for more */}
      <div className="max-h-[600px] overflow-y-auto space-y-4 pr-1 custom-scrollbar">
        {cards.map((card) => (
          <CardResult
            key={card.id}
            card={card}
            isSelected={selectedCardId === card.id}
            onSelect={() => onCardSelect(card.id)}
            onImageClick={onImageClick}
            selectedCondition={selectedCondition}
            selectedQuantity={selectedQuantity}
            onConditionChange={onConditionChange}
            onQuantityChange={onQuantityChange}
            onSave={onSave}
          />
        ))}
      </div>
    </div>
  );
}
