import type { Card } from '../types/card';

const API_BASE = 'https://api.tcgdex.net/v2/en';

export class TCGdexError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'TCGdexError';
    this.status = status;
  }
}

async function fetchWithRetry<T>(
  url: string,
  retries = 2,
  delay = 1000
): Promise<T> {
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await fetch(url);

      if (response.status === 429) {
        if (i < retries) {
          await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
          continue;
        }
        throw new TCGdexError('Rate limited. Please try again later.', 429);
      }

      if (response.status === 404) {
        throw new TCGdexError('Card not found', 404);
      }

      if (!response.ok) {
        throw new TCGdexError(`API error: ${response.statusText}`, response.status);
      }

      return response.json();
    } catch (error) {
      if (error instanceof TCGdexError) throw error;
      if (i === retries) {
        throw new TCGdexError('Network error. Please check your connection.');
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new TCGdexError('Request failed after retries');
}

export async function getCardBySetAndNumber(
  setCode: string,
  cardNumber: string
): Promise<Card | null> {
  try {
    const cleanNumber = cardNumber.replace(/^0+/, '') || cardNumber;
    const card = await fetchWithRetry<Card>(
      `${API_BASE}/sets/${setCode}/${cleanNumber}`
    );
    return card;
  } catch (error) {
    if (error instanceof TCGdexError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Search cards by name using fuzzy/contains matching.
 * "Mewtwo" will match "Mewtwo", "Mewtwo ex", "Team Rocket's Mewtwo ex", etc.
 */
export async function searchCardsByName(name: string): Promise<Card[]> {
  try {
    // Use like operator with wildcards for fuzzy matching
    // This allows "Mewtwo" to match "Team Rocket's Mewtwo ex"
    const cards = await fetchWithRetry<Card[]>(
      `${API_BASE}/cards?name=like:*${encodeURIComponent(name)}*`
    );
    return cards || [];
  } catch (error) {
    if (error instanceof TCGdexError && error.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function getCardDetails(cardId: string): Promise<Card> {
  return fetchWithRetry<Card>(`${API_BASE}/cards/${cardId}`);
}

/**
 * Escape special regex characters to prevent ReDoS attacks.
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Calculate relevance score for sorting results.
 * Higher score = more relevant match.
 */
function calculateRelevanceScore(cardName: string, searchName: string): number {
  const cardNameLower = cardName.toLowerCase();
  const searchNameLower = searchName.toLowerCase();

  // Exact match (highest priority)
  if (cardNameLower === searchNameLower) {
    return 100;
  }

  // Card name starts with search term (e.g., "Mewtwo ex" for "Mewtwo")
  if (cardNameLower.startsWith(searchNameLower)) {
    return 80;
  }

  // Search term is a standalone word in the card name
  // e.g., "Team Rocket's Mewtwo ex" contains "Mewtwo" as a word
  const escapedSearch = escapeRegex(searchNameLower);
  const wordBoundaryRegex = new RegExp(`\\b${escapedSearch}\\b`, 'i');
  if (wordBoundaryRegex.test(cardName)) {
    return 60;
  }

  // Card name contains search term anywhere
  if (cardNameLower.includes(searchNameLower)) {
    return 40;
  }

  // Fallback (shouldn't reach here if API works correctly)
  return 10;
}

export async function searchCards(
  name: string,
  setCode: string,
  cardNumber: string
): Promise<Card[]> {
  // Search by name using fuzzy matching
  const nameResults = await searchCardsByName(name);

  if (nameResults.length === 0) {
    return [];
  }

  // Filter by card number (required)
  // Normalize numbers: "81" matches "081", "81", etc.
  const cleanSearchNumber = cardNumber.replace(/^0+/, '') || cardNumber;
  const numberFiltered = nameResults.filter((card) => {
    const cleanCardNumber = card.localId?.replace(/^0+/, '') || card.localId;
    return cleanCardNumber === cleanSearchNumber;
  });

  if (numberFiltered.length === 0) {
    return [];
  }

  // Optionally filter by set code if provided
  const finalFiltered = setCode.trim()
    ? numberFiltered.filter(
        (card) => card.set?.id?.toLowerCase() === setCode.toLowerCase()
      )
    : numberFiltered;

  // Use the set-filtered results if any match, otherwise show all number matches
  const cardsToFetch = finalFiltered.length > 0 ? finalFiltered : numberFiltered;

  // Sort by relevance - exact name matches first, then partial matches
  const sortedCards = [...cardsToFetch].sort((a, b) => {
    const scoreA = calculateRelevanceScore(a.name || '', name);
    const scoreB = calculateRelevanceScore(b.name || '', name);
    return scoreB - scoreA; // Higher score first
  });

  // Get full details for ALL matching cards (with pricing)
  // Limit to 50 max results
  const detailedCards = await Promise.all(
    sortedCards.slice(0, 50).map(async (card) => {
      try {
        return await getCardDetails(card.id);
      } catch {
        return card;
      }
    })
  );

  return detailedCards;
}

export async function checkApiConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/cards?name=eq:Pikachu`, {
      method: 'HEAD',
    });
    return response.ok;
  } catch {
    return false;
  }
}
