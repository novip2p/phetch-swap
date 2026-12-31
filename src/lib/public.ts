export type RateSource = 'live' | 'cached' | 'fallback';

export interface PublicFeeSettings {
  minAmountUsd: number;
  maxAmountUsd: number;
  serviceFeePercent: number;
  networkFeeUsd: Record<string, number>;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicFeeSettings = {
  minAmountUsd: 20,
  maxAmountUsd: 100_000,
  serviceFeePercent: 1,
  networkFeeUsd: {
    solana: 0.35,
    ethereum: 1.2,
    tron: 0.6,
    bsc: 0.25,
  },
};

export type RoutedQuote = {
  amountUsd: number;
  sourceChain: string;
  targetSymbol: string;
  outputAmount: number;
  serviceFeePercent: number;
  serviceFeeUsd: number;
  networkFeeUsd: number;
  totalFeeUsd: number;
  netUsd: number;
  priceUsd: number;
  rateSource: RateSource;
  quotedAt: string;
  quoteExpiresAt: string;
  providerId?: string;
  providerLabel?: string;
  rateType?: 'floating' | 'fixed';
};

export function isValidSourceTxHash(chain: string, raw: string): boolean {
  const value = raw.trim();
  if (chain === 'solana') return /^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(value);
  return /^(0x)?[0-9a-fA-F]{64}$/.test(value);
}
