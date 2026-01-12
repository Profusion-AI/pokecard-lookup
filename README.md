# PokeCard Lookup

A local React SPA for looking up Pokémon TCG card prices using the TCGdex API.

## Features

### Card Search
- **Fuzzy name matching**: Search "Mewtwo" to find "Mewtwo", "Mewtwo ex", "Team Rocket's Mewtwo ex", etc.
- **Card number filtering**: Required field to narrow results (handles leading zeros: "81" matches "081")
- **Optional set code**: Further filter by set (e.g., "sv8pt5", "base1")
- **Relevance sorting**: Exact matches appear first, then partial matches

### Search Results
- Card thumbnail images (click to view full size)
- Card details: name, set, number, rarity, type, HP, stage
- Full pricing data from TCGplayer:
  - Normal, Holofoil, Reverse Holo variants
  - Low, Mid, High, Market, and Direct prices
- Select cards with visual glow indicator

### Card Management
- **Condition tracking**: NM, LP, MP, HP, DMG with color-coded badges
- **Quantity input**: Track multiple copies (1-999)
- **Save to history**: Persist selected cards with condition and quantity

### History & Export
- **Recent Lookups**: Stored in localStorage, persists across sessions
- **Per-entry totals**: Quantity × market price for each card
- **Grand total**: Combined value of all history entries
- **CSV export**: Download history with full details and timestamp

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4 with custom CardMint design tokens
- **Storage**: localStorage
- **API**: [TCGdex REST API](https://tcgdex.dev)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app runs at `http://localhost:5173/`

## Usage

### Basic Search
1. Enter a card name (required): e.g., "Charizard"
2. Enter a card number (required): e.g., "4" or "004"
3. Optionally enter a set code: e.g., "base1"
4. Click **Search**

### Saving Cards
1. Click a card from the results to select it (green glow)
2. Choose a condition: NM, LP, MP, HP, or DMG
3. Adjust quantity if needed (default: 1)
4. Click **Save to History**

### Exporting Data
1. Add cards to your history
2. Click the **↓ CSV** button in the Recent Lookups panel
3. File downloads as `pokecard-history-YYYY-MM-DD_HH-MM-SS.csv`

### CSV Fields
| Field | Description |
|-------|-------------|
| Card Name | Pokemon name from search |
| Card Number | Number within the set |
| Set Code | Set identifier (e.g., sv8pt5) |
| Set Name | Full set name |
| Rarity | Card rarity (e.g., Ultra Rare) |
| Condition | NM, LP, MP, HP, or DMG |
| Quantity | Number of copies |
| Unit Price | Market price per card (USD) |
| Total Value | Quantity × Unit Price |
| Date Added | ISO timestamp |

## Project Structure

```
pokecard-lookup/
├── src/
│   ├── components/
│   │   ├── Header.tsx           # Logo and API status indicator
│   │   ├── SearchForm.tsx       # Card search inputs
│   │   ├── ResultsList.tsx      # Search results container
│   │   ├── CardResult.tsx       # Individual card display
│   │   ├── PricingDisplay.tsx   # TCGplayer price breakdown
│   │   ├── CardImageModal.tsx   # Full-size image viewer
│   │   ├── ConditionSelector.tsx # NM/LP/MP/HP/DMG buttons
│   │   └── SearchHistory.tsx    # Recent lookups with totals
│   ├── hooks/
│   │   ├── useCardSearch.ts     # API search state management
│   │   └── useSearchHistory.ts  # localStorage persistence
│   ├── services/
│   │   └── tcgdexApi.ts         # TCGdex API wrapper
│   ├── types/
│   │   └── card.ts              # TypeScript interfaces
│   ├── utils/
│   │   ├── formatPrice.ts       # USD currency formatting
│   │   └── exportCsv.ts         # CSV generation and download
│   ├── App.tsx                  # Main application component
│   ├── main.tsx                 # React entry point
│   └── index.css                # Tailwind + custom styles
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Design System

### Colors
| Name | Hex | Usage |
|------|-----|-------|
| Midnight Blue | #0A203F | Input backgrounds |
| Near Black | #1C1C1E | Panel backgrounds |
| Gold | #D4AF37 | Totals, MP condition |
| Sage | #98B2A6 | Secondary text, borders |
| CardMint Green | #4ADC61 | Primary accent, NM condition |
| Aquamarine | #96E3AF | LP condition, quantity |

### Condition Colors
| Condition | Color | Meaning |
|-----------|-------|---------|
| NM | Green | Near Mint - Excellent condition |
| LP | Aquamarine | Lightly Played - Minor wear |
| MP | Gold | Moderately Played - Noticeable wear |
| HP | Orange | Heavily Played - Significant wear |
| DMG | Red | Damaged - Major damage |

## API Reference

This app uses the [TCGdex API](https://tcgdex.dev) for card data and pricing.

### Endpoints Used
- `GET /v2/en/cards?name=like:*{name}*` - Fuzzy name search
- `GET /v2/en/cards/{cardId}` - Full card details with pricing

### Rate Limiting
The app includes retry logic with exponential backoff for rate-limited requests (HTTP 429).

## Security

The app includes several security protections:

- **CSV Formula Injection Prevention**: Exported CSV files prefix dangerous characters (`=`, `+`, `-`, `@`, `|`) to prevent Excel formula execution
- **ReDoS Protection**: User input is escaped before use in regular expressions
- **URL Validation**: Image URLs are validated to use only `https://` or `http://` protocols
- **localStorage Validation**: Parsed history data is validated before use to prevent data corruption attacks

## License

MIT
