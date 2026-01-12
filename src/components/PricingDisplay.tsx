import type { CardPricing, TCGPlayerPricing } from '../types/card';
import { formatPrice } from '../utils/formatPrice';

interface PricingDisplayProps {
  pricing?: CardPricing;
}

interface PriceRowProps {
  label: string;
  prices: TCGPlayerPricing | undefined;
}

function PriceRow({ label, prices }: PriceRowProps) {
  if (!prices) return null;

  const hasAnyPrice =
    prices.lowPrice !== undefined ||
    prices.midPrice !== undefined ||
    prices.highPrice !== undefined ||
    prices.marketPrice !== undefined;

  if (!hasAnyPrice) return null;

  return (
    <div className="py-2 border-b border-sage/8 last:border-b-0">
      <div className="text-[10px] text-gold/80 font-medium uppercase tracking-wider mb-1.5">
        {label}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1 text-sm">
        {prices.lowPrice !== undefined && (
          <div className="flex items-baseline gap-1">
            <span className="text-sage/50 text-xs">Low</span>
            <span className="text-white/90">{formatPrice(prices.lowPrice)}</span>
          </div>
        )}
        {prices.midPrice !== undefined && (
          <div className="flex items-baseline gap-1">
            <span className="text-sage/50 text-xs">Mid</span>
            <span className="text-white/90">{formatPrice(prices.midPrice)}</span>
          </div>
        )}
        {prices.highPrice !== undefined && (
          <div className="flex items-baseline gap-1">
            <span className="text-sage/50 text-xs">High</span>
            <span className="text-white/90">{formatPrice(prices.highPrice)}</span>
          </div>
        )}
        {prices.marketPrice !== undefined && (
          <div className="flex items-baseline gap-1">
            <span className="text-sage/50 text-xs">Mkt</span>
            <span className="text-cardmint-green font-medium">
              {formatPrice(prices.marketPrice)}
            </span>
          </div>
        )}
      </div>
      {prices.directLowPrice !== undefined && (
        <div className="mt-1.5 flex items-baseline gap-1 text-sm">
          <span className="text-sage/50 text-xs">Direct</span>
          <span className="text-aquamarine">{formatPrice(prices.directLowPrice)}</span>
        </div>
      )}
    </div>
  );
}

export function PricingDisplay({ pricing }: PricingDisplayProps) {
  if (!pricing?.tcgplayer) {
    return (
      <div className="text-sm text-sage/60 italic py-2">
        No pricing data available
      </div>
    );
  }

  const { tcgplayer } = pricing;
  const hasAnyPricing =
    tcgplayer.normal ||
    tcgplayer.holofoil ||
    tcgplayer.reverseHolofoil ||
    tcgplayer.firstEditionNormal ||
    tcgplayer.firstEditionHolofoil;

  if (!hasAnyPricing) {
    return (
      <div className="text-sm text-sage/60 italic py-2">
        No pricing data available
      </div>
    );
  }

  return (
    <div className="mt-1 pt-3 border-t border-sage/10">
      <div className="text-[10px] text-sage/60 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <span className="text-sm opacity-70">💰</span>
        <span>TCGplayer Prices</span>
      </div>
      <div className="space-y-0">
        <PriceRow label="Normal" prices={tcgplayer.normal} />
        <PriceRow label="Holofoil" prices={tcgplayer.holofoil} />
        <PriceRow label="Reverse Holo" prices={tcgplayer.reverseHolofoil} />
        <PriceRow label="1st Edition" prices={tcgplayer.firstEditionNormal} />
        <PriceRow label="1st Ed. Holo" prices={tcgplayer.firstEditionHolofoil} />
      </div>
    </div>
  );
}
