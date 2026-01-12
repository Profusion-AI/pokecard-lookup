import { useEffect, useCallback } from 'react';

/**
 * Validate that a URL uses a safe protocol (https/http only).
 * Prevents javascript:, data:, and other potentially dangerous URIs.
 */
function isValidImageUrl(url: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface CardImageModalProps {
  imageUrl: string | null;
  cardName: string;
  onClose: () => void;
}

export function CardImageModal({
  imageUrl,
  cardName,
  onClose,
}: CardImageModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (imageUrl) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [imageUrl, handleKeyDown]);

  // Validate URL uses safe protocol before rendering
  if (!imageUrl || !isValidImageUrl(imageUrl)) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Full image of ${cardName}`}
    >
      <div
        className="relative max-w-md w-full animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white/70 hover:text-white transition-colors text-sm flex items-center gap-1"
          aria-label="Close modal"
        >
          <span>Close</span>
          <span className="text-xs bg-white/10 px-2 py-0.5 rounded">ESC</span>
        </button>

        <div className="bg-near-black rounded-xl p-2 border border-sage/20 shadow-2xl">
          <img
            src={imageUrl}
            alt={cardName}
            className="w-full h-auto rounded-lg"
          />
          <p className="text-center text-sm text-sage mt-2 pb-1">{cardName}</p>
        </div>
      </div>
    </div>
  );
}
