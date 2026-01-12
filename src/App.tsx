import { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { ResultsList } from './components/ResultsList';
import { SearchHistory } from './components/SearchHistory';
import { CardImageModal } from './components/CardImageModal';
import { useCardSearch } from './hooks/useCardSearch';
import { useSearchHistory } from './hooks/useSearchHistory';
import type { CardCondition } from './types/card';

function App() {
  const { cards, isLoading, error, hasSearched, search } = useCardSearch();
  const { history, addEntry, removeEntry, clearHistory } = useSearchHistory();

  const [modalImage, setModalImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [selectedCondition, setSelectedCondition] = useState<CardCondition | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);

  const handleSearch = useCallback(
    async (query: { name: string; setCode: string; cardNumber: string }) => {
      setSelectedCardId(null); // Clear selection on new search
      setSelectedCondition(null); // Clear condition on new search
      setSelectedQuantity(1); // Reset quantity on new search
      await search(query);
    },
    [search]
  );

  const handleCardSelect = useCallback((cardId: string) => {
    setSelectedCardId((prev) => (prev === cardId ? null : cardId));
  }, []);

  const handleConditionChange = useCallback((condition: CardCondition) => {
    setSelectedCondition(condition);
  }, []);

  const handleImageClick = useCallback((url: string, name: string) => {
    setModalImage({ url, name });
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalImage(null);
  }, []);

  const handleHistorySelect = useCallback(
    (query: { name: string; setCode: string; cardNumber: string }) => {
      handleSearch(query);
    },
    [handleSearch]
  );

  // Save selected card to history with condition and quantity
  const handleSaveToHistory = useCallback(() => {
    const selectedCard = cards.find((card) => card.id === selectedCardId);
    if (selectedCard && selectedCondition) {
      addEntry(
        {
          name: selectedCard.name,
          setCode: selectedCard.set?.id || '',
          cardNumber: selectedCard.localId,
        },
        selectedCard,
        selectedCondition,
        selectedQuantity
      );
      // Reset selection after saving
      setSelectedCardId(null);
      setSelectedCondition(null);
      setSelectedQuantity(1);
    }
  }, [cards, selectedCardId, selectedCondition, selectedQuantity, addEntry]);

  return (
    <>
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Search form and history */}
          <div className="space-y-6">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
            <SearchHistory
              history={history}
              onSelect={handleHistorySelect}
              onRemove={removeEntry}
              onClear={clearHistory}
            />
          </div>

          {/* Right column: Results */}
          <div className="lg:col-span-2">
            <ResultsList
              cards={cards}
              isLoading={isLoading}
              error={error}
              hasSearched={hasSearched}
              selectedCardId={selectedCardId}
              selectedCondition={selectedCondition}
              selectedQuantity={selectedQuantity}
              onCardSelect={handleCardSelect}
              onImageClick={handleImageClick}
              onConditionChange={handleConditionChange}
              onQuantityChange={setSelectedQuantity}
              onSave={handleSaveToHistory}
            />

          </div>
        </div>
      </main>

      <footer className="px-6 py-4 border-t border-sage/10 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-sage/60">
        <span>© 2026 PokeCard Lookup</span>
        <span>
          Powered by{' '}
          <a
            href="https://tcgdex.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cardmint-green hover:underline"
          >
            TCGdex API
          </a>
        </span>
      </footer>

      <CardImageModal
        imageUrl={modalImage?.url || null}
        cardName={modalImage?.name || ''}
        onClose={handleCloseModal}
      />
    </>
  );
}

export default App;
