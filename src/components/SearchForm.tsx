import { useState, type FormEvent } from 'react';

interface SearchFormProps {
  onSearch: (query: { name: string; setCode: string; cardNumber: string }) => void;
  isLoading: boolean;
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [name, setName] = useState('');
  const [setCode, setSetCode] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch({ name, setCode, cardNumber });
  };

  const isValid = name.trim() && cardNumber.trim();

  return (
    <form onSubmit={handleSubmit} className="panel">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-sage/10">
        <div className="w-10 h-10 bg-gold/15 rounded-lg flex items-center justify-center text-xl">
          🔍
        </div>
        <div>
          <h2 className="font-fraunces text-lg font-semibold">Card Search</h2>
          <p className="text-sm text-sage">Enter card name and number to lookup pricing</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="cardName"
            className="block text-xs font-medium text-sage uppercase tracking-wider mb-2"
          >
            Card Name <span className="text-cardmint-green">*</span>
          </label>
          <input
            type="text"
            id="cardName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Charizard, Pikachu"
            className="form-input"
            disabled={isLoading}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cardNumber"
              className="block text-xs font-medium text-sage uppercase tracking-wider mb-2"
            >
              Card Number <span className="text-cardmint-green">*</span>
            </label>
            <input
              type="text"
              id="cardNumber"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="e.g., 4, 136"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div>
            <label
              htmlFor="setCode"
              className="block text-xs font-medium text-sage uppercase tracking-wider mb-2"
            >
              Set Code <span className="text-sage/40">(optional)</span>
            </label>
            <input
              type="text"
              id="setCode"
              value={setCode}
              onChange={(e) => setSetCode(e.target.value)}
              placeholder="e.g., base1, swsh3"
              className="form-input"
              disabled={isLoading}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!isValid || isLoading}
          className="btn btn-primary w-full mt-2"
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⟳</span>
              Searching...
            </>
          ) : (
            <>
              <span>🔍</span>
              Search Card
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-sage/60 mt-4 text-center">
        Tip: Add a set code (e.g., "base1", "swsh3") to narrow results
      </p>
    </form>
  );
}
