/**
 * phetch domain catalog: source stablecoin networks and target cryptocurrencies.
 * Shared by the client (pickers, validation) and the server (validation, quoting).
 */

export const SOURCE_CHAINS = [
  { id: 'solana', name: 'Solana', ticker: 'SOL', color: '#9945FF', family: 'sol' },
  { id: 'ethereum', name: 'Ethereum', ticker: 'ETH', color: '#627EEA', family: 'evm' },
  { id: 'tron', name: 'Tron', ticker: 'TRX', color: '#EB0029', family: 'tron' },
  { id: 'bsc', name: 'BNB Chain', ticker: 'BNB', color: '#F0B90B', family: 'evm' },
] as const;

export type SourceChain = (typeof SOURCE_CHAINS)[number];
export type SourceChainId = SourceChain['id'];
export const SOURCE_CHAIN_IDS = SOURCE_CHAINS.map((c) => c.id) as [
  SourceChainId,
  ...SourceChainId[],
];

export function getSourceChain(id: string): SourceChain | undefined {
  return SOURCE_CHAINS.find((c) => c.id === id);
}

export const SOURCE_SYMBOL = 'USDT';

export type AddressFamily =
  | 'evm'
  | 'sol'
  | 'tron'
  | 'btc'
  | 'xrp'
  | 'doge'
  | 'ada'
  | 'ltc'
  | 'ton'
  | 'cosmos'
  | 'dot'
  | 'xmr'
  | 'bch'
  | 'zec'
  | 'arrr'
  | 'firo'
  | 'dash'


export interface TargetCoin {
  symbol: string;
  name: string;
  network: string;
  family: AddressFamily;
  color: string;
  /** Display / delivery decimals used to floor the output amount. */
  decimals: number;
  coingeckoId: string;
  /** Privacy-focused asset. These lead the catalog: Phetch is positioned around coins that are hard to buy. */
  privacy?: boolean;
}

/** Privacy coins come first: they are the core pitch. Everything else is secondary. */
export const TARGET_COINS: TargetCoin[] = [
  { symbol: 'XMR', name: 'Monero', network: 'Monero', family: 'xmr', color: '#FF6600', decimals: 4, coingeckoId: 'monero', privacy: true },
  { symbol: 'ARRR', name: 'Pirate Chain', network: 'Pirate Chain', family: 'arrr', color: '#BB9645', decimals: 8, coingeckoId: 'pirate-chain', privacy: true },
  { symbol: 'ZEC', name: 'Zcash', network: 'Zcash', family: 'zec', color: '#ECB244', decimals: 8, coingeckoId: 'zcash', privacy: true },
  { symbol: 'FIRO', name: 'Firo', network: 'Firo', family: 'firo', color: '#9B1C2E', decimals: 8, coingeckoId: 'zcoin', privacy: true },
  { symbol: 'DASH', name: 'Dash', network: 'Dash', family: 'dash', color: '#008CE7', decimals: 8, coingeckoId: 'dash', privacy: true },
  { symbol: 'BTC', name: 'Bitcoin', network: 'Bitcoin', family: 'btc', color: '#F7931A', decimals: 8, coingeckoId: 'bitcoin' },
  { symbol: 'ETH', name: 'Ethereum', network: 'Ethereum', family: 'evm', color: '#627EEA', decimals: 8, coingeckoId: 'ethereum' },
  { symbol: 'SOL', name: 'Solana', network: 'Solana', family: 'sol', color: '#9945FF', decimals: 6, coingeckoId: 'solana' },
  { symbol: 'BNB', name: 'BNB', network: 'BNB Chain', family: 'evm', color: '#F0B90B', decimals: 6, coingeckoId: 'binancecoin' },
  { symbol: 'USDC', name: 'USD Coin', network: 'Solana', family: 'sol', color: '#2775CA', decimals: 2, coingeckoId: 'usd-coin' },
  { symbol: 'XRP', name: 'XRP', network: 'XRP Ledger', family: 'xrp', color: '#23A6E6', decimals: 2, coingeckoId: 'ripple' },
  { symbol: 'DOGE', name: 'Dogecoin', network: 'Dogecoin', family: 'doge', color: '#C2A633', decimals: 2, coingeckoId: 'dogecoin' },
  { symbol: 'ADA', name: 'Cardano', network: 'Cardano', family: 'ada', color: '#0033AD', decimals: 2, coingeckoId: 'cardano' },
  { symbol: 'AVAX', name: 'Avalanche', network: 'Avalanche C-Chain', family: 'evm', color: '#E84142', decimals: 6, coingeckoId: 'avalanche-2' },
  { symbol: 'LTC', name: 'Litecoin', network: 'Litecoin', family: 'ltc', color: '#345D9D', decimals: 8, coingeckoId: 'litecoin' },
  { symbol: 'TRX', name: 'Tron', network: 'Tron', family: 'tron', color: '#EB0029', decimals: 2, coingeckoId: 'tron' },
  { symbol: 'GRAM', name: 'Gram', network: 'TON', family: 'ton', color: '#30A1F5', decimals: 4, coingeckoId: 'the-open-network' },
  { symbol: 'BCH', name: 'Bitcoin Cash', network: 'Bitcoin Cash', family: 'bch', color: '#8DC351', decimals: 8, coingeckoId: 'bitcoin-cash' },
  { symbol: 'LINK', name: 'Chainlink', network: 'Ethereum', family: 'evm', color: '#375BD2', decimals: 4, coingeckoId: 'chainlink' },
  { symbol: 'UNI', name: 'Uniswap', network: 'Ethereum', family: 'evm', color: '#FF007A', decimals: 4, coingeckoId: 'uniswap' },
  { symbol: 'ARB', name: 'Arbitrum', network: 'Arbitrum One', family: 'evm', color: '#28A0F0', decimals: 4, coingeckoId: 'arbitrum' },
  { symbol: 'ATOM', name: 'Cosmos', network: 'Cosmos Hub', family: 'cosmos', color: '#2E3148', decimals: 4, coingeckoId: 'cosmos' },
  { symbol: 'DOT', name: 'Polkadot', network: 'Polkadot', family: 'dot', color: '#E6007A', decimals: 4, coingeckoId: 'polkadot' },
];

export const TARGET_SYMBOLS = TARGET_COINS.map((t) => t.symbol) as [
  string,
  ...string[],
];

export function getTarget(symbol: string): TargetCoin | undefined {
  return TARGET_COINS.find((t) => t.symbol === symbol);
}

/** Baked-in USD prices used when the price API is unreachable. */
export const FALLBACK_USD_PRICES: Record<string, number> = {
  BTC: 47773,
  ETH: 1548.93,
  SOL: 59.7,
  BNB: 457.72,
  USDC: 0.9996,
  XRP: 0.7865,
  DOGE: 0.050044,
  ADA: 0.128602,
  AVAX: 5.87,
  LTC: 42.39,
  TRX: 0.285425,
  GRAM: 1.19,
  XMR: 375.99,
  ZEC: 727.22,
  ARRR: 0.160239,
  FIRO: 0.589627,
  DASH: 29.14,
  BCH: 183.16,
  LINK: 7.82,
  UNI: 4.47,
  ARB: 0.110483,
  ATOM: 0.952232,
  DOT: 0.560584,
};
