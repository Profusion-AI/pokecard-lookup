import type { CardCondition } from '../types/card';
import { CARD_CONDITIONS } from '../types/card';

interface ConditionSelectorProps {
  value: CardCondition | null;
  onChange: (condition: CardCondition) => void;
  disabled?: boolean;
}

const conditionColors: Record<CardCondition, string> = {
  NM: 'bg-cardmint-green/15 border-cardmint-green/30 text-cardmint-green',
  LP: 'bg-aquamarine/15 border-aquamarine/30 text-aquamarine',
  MP: 'bg-gold/15 border-gold/30 text-gold',
  HP: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
  DMG: 'bg-red-500/15 border-red-500/30 text-red-400',
};

const conditionColorsSelected: Record<CardCondition, string> = {
  NM: 'bg-cardmint-green/25 border-cardmint-green/50 text-cardmint-green',
  LP: 'bg-aquamarine/25 border-aquamarine/50 text-aquamarine',
  MP: 'bg-gold/25 border-gold/50 text-gold',
  HP: 'bg-orange-500/25 border-orange-500/50 text-orange-400',
  DMG: 'bg-red-500/25 border-red-500/50 text-red-400',
};

export function ConditionSelector({ value, onChange, disabled }: ConditionSelectorProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CARD_CONDITIONS.map((condition) => {
        const isSelected = value === condition.value;
        return (
          <button
            key={condition.value}
            type="button"
            onClick={() => onChange(condition.value)}
            disabled={disabled}
            title={condition.description}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-all ${
              isSelected
                ? conditionColorsSelected[condition.value]
                : conditionColors[condition.value]
            } ${
              disabled
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:opacity-80 cursor-pointer'
            } ${isSelected ? 'ring-1 ring-white/20' : ''}`}
          >
            {condition.value}
          </button>
        );
      })}
    </div>
  );
}
