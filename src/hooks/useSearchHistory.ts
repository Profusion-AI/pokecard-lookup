import { useState, useEffect, useCallback } from 'react';
import type { HistoryEntry, Card, CardCondition } from '../types/card';

const STORAGE_KEY = 'pokecard-lookup-history';
const MAX_HISTORY_ITEMS = 20;

/**
 * Validate that a parsed object is a valid HistoryEntry.
 * Prevents prototype pollution and ensures data integrity.
 */
function isValidHistoryEntry(entry: unknown): entry is HistoryEntry {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return false;
  }

  const obj = entry as Record<string, unknown>;

  // Check required fields
  if (typeof obj.id !== 'string' || !obj.id) return false;
  if (typeof obj.timestamp !== 'number') return false;

  // Validate query object
  if (!obj.query || typeof obj.query !== 'object' || Array.isArray(obj.query)) {
    return false;
  }

  const query = obj.query as Record<string, unknown>;
  if (typeof query.name !== 'string') return false;
  if (typeof query.setCode !== 'string') return false;
  if (typeof query.cardNumber !== 'string') return false;

  // Optional fields validation
  if (obj.condition !== undefined && typeof obj.condition !== 'string') {
    return false;
  }
  if (obj.quantity !== undefined && typeof obj.quantity !== 'number') {
    return false;
  }

  return true;
}

function loadHistory(): HistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

      // Validate parsed data is an array
      if (!Array.isArray(parsed)) {
        console.warn('Invalid history format, resetting');
        return [];
      }

      // Filter and validate each entry
      return parsed.filter(isValidHistoryEntry);
    }
  } catch (error) {
    console.error('Failed to load search history:', error);
  }
  return [];
}

function saveHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save search history:', error);
  }
}

export function useSearchHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const addEntry = useCallback(
    (
      query: { name: string; setCode: string; cardNumber: string },
      selectedCard?: Card,
      condition?: CardCondition,
      quantity?: number
    ) => {
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        query,
        selectedCard,
        condition,
        quantity,
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        // Remove duplicate queries
        const filtered = prev.filter(
          (item) =>
            item.query.name.toLowerCase() !== query.name.toLowerCase() ||
            item.query.setCode.toLowerCase() !== query.setCode.toLowerCase() ||
            item.query.cardNumber !== query.cardNumber
        );

        // Add new entry at the beginning and limit size
        return [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      });
    },
    []
  );

  const removeEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    history,
    addEntry,
    removeEntry,
    clearHistory,
  };
}
