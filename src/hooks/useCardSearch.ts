import { useState, useCallback } from 'react';
import type { Card } from '../types/card';
import { searchCards, TCGdexError } from '../services/tcgdexApi';

interface SearchState {
  cards: Card[];
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

interface SearchQuery {
  name: string;
  setCode: string;
  cardNumber: string;
}

export function useCardSearch() {
  const [state, setState] = useState<SearchState>({
    cards: [],
    isLoading: false,
    error: null,
    hasSearched: false,
  });

  const search = useCallback(async (query: SearchQuery) => {
    const { name, setCode, cardNumber } = query;

    // Validation - only name and cardNumber are required
    if (!name.trim()) {
      setState((prev) => ({
        ...prev,
        error: 'Card name is required',
        hasSearched: true,
      }));
      return;
    }

    if (!cardNumber.trim()) {
      setState((prev) => ({
        ...prev,
        error: 'Card number is required',
        hasSearched: true,
      }));
      return;
    }

    setState({
      cards: [],
      isLoading: true,
      error: null,
      hasSearched: true,
    });

    try {
      const results = await searchCards(
        name.trim(),
        setCode.trim().toLowerCase(),
        cardNumber.trim()
      );

      setState({
        cards: results,
        isLoading: false,
        error: results.length === 0 ? 'No cards found matching your search' : null,
        hasSearched: true,
      });
    } catch (error) {
      const message =
        error instanceof TCGdexError
          ? error.message
          : 'An unexpected error occurred';

      setState({
        cards: [],
        isLoading: false,
        error: message,
        hasSearched: true,
      });
    }
  }, []);

  const clearResults = useCallback(() => {
    setState({
      cards: [],
      isLoading: false,
      error: null,
      hasSearched: false,
    });
  }, []);

  return {
    ...state,
    search,
    clearResults,
  };
}
