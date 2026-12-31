import { useState } from 'react';
import { cn } from '@/lib/cn';

/** Coin symbols that ship with real logo assets in /public/crypto (svg + png). */
const LOGO_SYMBOLS = new Set([
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'USDT',
  'USDC',
  'XRP',
  'DOGE',
  'ADA',
  'AVAX',
  'LTC',
  'TRX',
  'GRAM',
  'XMR',
  'ZEC',
  'ARRR',
  'FIRO',
  'DASH',
  'BCH',
  'LINK',
  'UNI',
  'ARB',
  'ATOM',
  'DOT',
]);

const GLYPHS: Record<string, string> = {
  USDT: '₮',
  BTC: '₿',
  ETH: 'Ξ',
  SOL: 'S',
  BNB: 'B',
  USDC: '$',
  XRP: 'X',
  DOGE: 'Ð',
  ADA: '₳',
  AVAX: 'A',
  LTC: 'Ł',
  TRX: 'T',
  GRAM: 'G',
  // Legacy orders stored before the Toncoin -> Gram rename.
  TON: 'G',
  ARRR: 'P',
  FIRO: 'F',
  DASH: 'D',
};

/**
 * Coin logo badge. Renders the real brand logo (SVG first, PNG fallback),
 * and degrades to a branded letter glyph if no logo asset exists or fails.
 */
export function CoinIcon({
  symbol,
  color,
  size = 28,
  className,
}: {
  symbol: string;
  color: string;
  size?: number;
  className?: string;
}) {
  const sym = symbol.toUpperCase() === 'TON' ? 'GRAM' : symbol.toUpperCase();
  const key = sym.toLowerCase();
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const showLogo = LOGO_SYMBOLS.has(sym) && failedKey !== key;

  if (showLogo) {
    const inset = Math.round(size * 0.92);
    return (
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-white/[0.04] ring-1 ring-white/15',
          className,
        )}
        style={{ width: size, height: size }}
      >
        <picture className="contents">
          <source srcSet={`/crypto/svg/${key}.svg`} type="image/svg+xml" />
          <img
            src={`/crypto/png/${key}.png`}
            alt=""
            width={inset}
            height={inset}
            decoding="async"
            draggable={false}
            className="block shrink-0 rounded-full object-contain"
            style={{ width: inset, height: inset }}
            onError={() => setFailedKey(key)}
          />
        </picture>
      </span>
    );
  }

  const glyph = GLYPHS[symbol] ?? symbol.slice(0, 1);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold leading-none text-white ring-1 ring-white/15',
        className,
      )}
      style={{ width: size, height: size, background: color, fontSize: Math.max(9, size * 0.42) }}
    >
      {glyph}
    </span>
  );
}
