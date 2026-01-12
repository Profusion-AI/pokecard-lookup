import { useState, useEffect } from 'react';
import { checkApiConnection } from '../services/tcgdexApi';

export function Header() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    const checkConnection = async () => {
      const connected = await checkApiConnection();
      setIsConnected(connected);
    };

    checkConnection();

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="px-4 sm:px-6 py-4 flex items-center justify-between border-b border-sage/10">
      <div className="flex items-center gap-2">
        <span className="font-fraunces text-xl sm:text-2xl font-semibold text-cardmint-green">
          Poke<span className="text-white">Card</span>
        </span>
        <span className="text-lg sm:text-xl sparkle">✦</span>
      </div>

      <div className="flex items-center gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-cardmint-green/8 border border-cardmint-green/20 rounded-lg text-xs sm:text-sm text-cardmint-green">
        <span
          className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
            isConnected === null
              ? 'bg-gold'
              : isConnected
                ? 'bg-cardmint-green status-dot'
                : 'bg-red-500'
          }`}
        />
        <span className="hidden sm:inline">
          {isConnected === null
            ? 'Connecting...'
            : isConnected
              ? 'API Connected'
              : 'API Offline'}
        </span>
        <span className="sm:hidden">
          {isConnected === null
            ? '...'
            : isConnected
              ? 'Online'
              : 'Offline'}
        </span>
      </div>
    </header>
  );
}
