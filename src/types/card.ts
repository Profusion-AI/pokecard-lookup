export interface TCGPlayerPricing {
  lowPrice?: number;
  midPrice?: number;
  highPrice?: number;
  marketPrice?: number;
  directLowPrice?: number;
}

export interface CardmarketPricing {
  averageSellPrice?: number;
  lowPrice?: number;
  trendPrice?: number;
  avg1?: number;
  avg7?: number;
  avg30?: number;
}

export interface CardPricing {
  tcgplayer?: {
    normal?: TCGPlayerPricing;
    holofoil?: TCGPlayerPricing;
    reverseHolofoil?: TCGPlayerPricing;
    firstEditionNormal?: TCGPlayerPricing;
    firstEditionHolofoil?: TCGPlayerPricing;
  };
  cardmarket?: {
    normal?: CardmarketPricing;
    holofoil?: CardmarketPricing;
    reverseHolofoil?: CardmarketPricing;
    firstEditionNormal?: CardmarketPricing;
    firstEditionHolofoil?: CardmarketPricing;
  };
}

export interface CardSet {
  id: string;
  name: string;
  logo?: string;
  symbol?: string;
  cardCount?: {
    total: number;
    official: number;
  };
}

export interface Card {
  id: string;
  name: string;
  localId: string;
  image?: string;
  set?: CardSet;
  rarity?: string;
  category?: string;
  hp?: number;
  types?: string[];
  stage?: string;
  suffix?: string;
  pricing?: CardPricing;
}

export interface SearchResult {
  cards: Card[];
  query: {
    name: string;
    setCode: string;
    cardNumber: string;
  };
  timestamp: number;
}

export type CardCondition = 'NM' | 'LP' | 'MP' | 'HP' | 'DMG';

export const CARD_CONDITIONS: { value: CardCondition; label: string; description: string }[] = [
  { value: 'NM', label: 'Near Mint', description: 'Excellent condition, minimal wear' },
  { value: 'LP', label: 'Lightly Played', description: 'Minor edge wear or small scratches' },
  { value: 'MP', label: 'Moderately Played', description: 'Noticeable wear, creases, or whitening' },
  { value: 'HP', label: 'Heavily Played', description: 'Significant wear, creases, or damage' },
  { value: 'DMG', label: 'Damaged', description: 'Major damage affecting card integrity' },
];

export interface HistoryEntry {
  id: string;
  query: {
    name: string;
    setCode: string;
    cardNumber: string;
  };
  selectedCard?: Card;
  condition?: CardCondition;
  quantity?: number;
  timestamp: number;
}
