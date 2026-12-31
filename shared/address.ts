import type { AddressFamily, TargetCoin } from './catalog';

const BASE58 = '[1-9A-HJ-NP-Za-km-z]';
/** Bech32 / Bech32m data alphabet (excludes 1, b, i, o). */
const BECH32 = '[02-9ac-hj-np-z]';

// BIP-173 (bech32, constant 1) and BIP-350 (bech32m, constant 0x2bc830a3) checksums, used by
// Zcash Sapling (zs1, bech32), TEX (tex1, bech32m) and Unified Addresses (u1/zu1/tu1, bech32m).
const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const BECH32_CONST = 1;
const BECH32M_CONST = 0x2bc830a3;
const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

function bech32Polymod(values: number[]): number {
  let chk = 1;
  for (const value of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ value;
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= BECH32_GEN[i];
  }
  return chk >>> 0;
}

function bech32ChecksumOk(address: string, constant: number): boolean {
  const sep = address.lastIndexOf('1');
  if (sep < 1) return false;
  const hrp = address.slice(0, sep);
  const values: number[] = [];
  for (const c of hrp) values.push(c.charCodeAt(0) >>> 5);
  values.push(0);
  for (const c of hrp) values.push(c.charCodeAt(0) & 31);
  for (const c of address.slice(sep + 1)) {
    const v = BECH32_CHARSET.indexOf(c);
    if (v < 0) return false;
    values.push(v);
  }
  return bech32Polymod(values) === constant;
}

const ZEC_BECH32_TYPES: Array<[RegExp, number]> = [
  [/^(?:tex1)/, BECH32M_CONST],
  [/^zs1/, BECH32_CONST],
  [/^(?:zu|tu|u)1/, BECH32M_CONST],
];

const ADDRESS_RULES: Record<
  AddressFamily,
  {
    pattern: RegExp;
    hint: string;
    /** Optional pre-normalisation before matching (e.g. all-uppercase bech32 forms). */
    normalize?: (address: string) => string;
    /** Optional extra check after the pattern matches (e.g. bech32 checksums). */
    check?: (address: string) => { ok: true } | { ok: false; error: string };
  }
> = {
  evm: {
    pattern: /^0x[a-fA-F0-9]{40}$/,
    hint: 'Expected a 0x… address with 40 hex characters.',
  },
  sol: {
    pattern: new RegExp(`^${BASE58}{32,44}$`),
    hint: 'Expected a base58 Solana address of 32–44 characters.',
  },
  tron: {
    pattern: new RegExp(`^T${BASE58}{33}$`),
    hint: 'Expected a Tron address starting with “T” (34 characters).',
  },
  btc: {
    pattern: /^(bc1[a-z0-9]{25,62}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/,
    hint: 'Expected a Bitcoin address starting with bc1, 1 or 3.',
  },
  xrp: {
    pattern: new RegExp(`^r${BASE58}{24,34}$`),
    hint: 'Expected an XRP Ledger address starting with “r”.',
  },
  doge: {
    pattern: new RegExp(`^[DA9]${BASE58}{33}$`),
    hint: 'Expected a Dogecoin address starting with “D”.',
  },
  ada: {
    pattern: /^addr1[0-9a-z]{50,98}$/,
    hint: 'Expected a Cardano address starting with “addr1”.',
  },
  ltc: {
    pattern: /^(ltc1[a-z0-9]{25,62}|[LM][1-9A-HJ-NP-Za-km-z]{26,33}|[123][1-9A-HJ-NP-Za-km-z]{26,34})$/,
    hint: 'Expected a Litecoin address starting with L, M, 3 or ltc1.',
  },
  ton: {
    pattern: /^((EQ|UQ|Ef|Uf|kQ|0Q)[A-Za-z0-9_-]{46}|[0-9a-fA-F]{64})$/,
    hint: 'Expected a TON address starting with EQ/UQ (48 characters) or a 64-character raw address.',
  },
  xmr: {
    // Standard (4…) / subaddress (8…): 95 chars, second char follows the community [0-9AB] convention.
    // Integrated (with 8-byte payment ID): 106 chars; the payment ID randomises the second char
    // (official example 4LL9oSLm…), so only the first char (4/8) is fixed.
    pattern: new RegExp(`^(?:[48][0-9AB]${BASE58}{93}|[48]${BASE58}{105})$`),
    hint: 'Expected a 95-character Monero address starting with 4 (standard) or 8 (subaddress), or a 106-character integrated address. Testnet addresses are not accepted.',
  },
  zec: {
    // Mainnet only. Transparent t1/t3 (35), TEX tex1 (42), Sapling zs1 (78), legacy Sprout zc (95),
    // Unified u1 / zu1 / tu1 (bech32m; payload ≥ 38 bytes → ≥ 69 chars for u1, variable length).
    pattern: new RegExp(
      `^(?:` +
        `(?:t1|t3)${BASE58}{33}` +
        `|tex1${BECH32}{38}` +
        `|zs1${BECH32}{75}` +
        `|zc${BASE58}{93}` +
        `|(?:u|zu|tu)1${BECH32}{67,500}` +
        `)$`,
    ),
    // ZIP 173 / ZIP 316: an all-uppercase bech32 address (e.g. from a QR code) is valid; mixed case is not.
    normalize: (a) => (/^(TEX1|ZS1|(ZU|TU|U)1)/.test(a) && a === a.toUpperCase() ? a.toLowerCase() : a),
    // Format-only regexes cannot catch a typo or truncation inside a variable-length UA, so the checksum decides.
    check: (a) => {
      const type = ZEC_BECH32_TYPES.find(([re]) => re.test(a));
      if (!type || bech32ChecksumOk(a, type[1])) return { ok: true };
      return {
        ok: false,
        error: 'The checksum of this Zcash address failed, so a character was probably mistyped or missing. Double-check it.',
      };
    },
    hint: 'Expected a Zcash mainnet address: transparent t1…/t3…, TEX tex1…, Sapling zs1…, Sprout zc…, or a Unified Address u1…/zu1…/tu1…. Testnet addresses are not accepted.',
  },
  arrr: {
    pattern: /^(R[1-9A-HJ-NP-Za-km-z]{33}|zs[0-9a-z]{76}|zc[0-9a-z]{93}|pirate1[02-9ac-hj-np-z]{50,120})$/,
    hint: 'Expected a Pirate Chain address starting with “R” (transparent), “zs” (Sapling), “zc” (Sprout) or “pirate1” (Ironwood).',
  },
  firo: {
    pattern: /^(a[1-9A-HJ-NP-Za-km-z]{33}|4[1-9A-HJ-NP-Za-km-z]{33}|EX[1-9A-HJ-NP-Za-km-z]{34,36}|st1[0-9a-z]{138,142})$/,
    hint: 'Expected a Firo address starting with “a” (transparent), “4”, “EX” (exchange) or “st1” (Spark private). Spark names (@name) are not accepted.',
  },
  dash: {
    // Mainnet only. P2PKH starts with X, older P2SH-style addresses with 7. Testnet addresses start with y and are not accepted.
    pattern: new RegExp(`^[X7]${BASE58}{33}$`),
    hint: 'Expected a Dash address starting with “X” (34 characters). Testnet addresses are not accepted.',
  },
  bch: {
    pattern: /^((bitcoincash:)?[qp][0-9a-z]{41}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/,
    hint: 'Expected a Bitcoin Cash cashaddr (q…/bitcoincash:q…) or a legacy 1…/3… address.',
  },
  cosmos: {
    pattern: /^cosmos1[02-9ac-hj-np-z]{38,58}$/,
    hint: 'Expected a Cosmos Hub address starting with “cosmos1”.',
  },
  dot: {
    pattern: new RegExp(`^1${BASE58}{46,47}$`),
    hint: 'Expected a Polkadot SS58 address starting with “1” (47–48 characters).',
  },
};

export type AddressCheck = { ok: true } | { ok: false; error: string };

export function validateRecipient(target: Pick<TargetCoin, 'network' | 'family'>, raw: string): AddressCheck {
  if (!raw.trim()) {
    return { ok: false, error: 'Paste the recipient wallet address.' };
  }
  return validateAddressForFamily(target.family, raw, target.network);
}

/** Same checks as validateRecipient, for any address family (e.g. a USDT refund address on a source chain). */
export function validateAddressForFamily(family: AddressFamily, raw: string, networkLabel: string): AddressCheck {
  const rule = ADDRESS_RULES[family];
  const trimmed = raw.trim();
  const address = rule.normalize ? rule.normalize(trimmed) : trimmed;
  if (!address) {
    return { ok: false, error: 'Paste the wallet address.' };
  }
  if (!rule.pattern.test(address)) {
    return { ok: false, error: `This doesn’t look like a ${networkLabel} address. ${rule.hint}` };
  }
  if (rule.check) {
    const extra = rule.check(address);
    if (!extra.ok) return { ok: false, error: extra.error };
  }
  return { ok: true };
}

export function normalizeRecipient(family: AddressFamily, raw: string): string {
  // Stored as pasted (trimmed); EVM checksum casing is irrelevant for sending.
  void family;
  return raw.trim();
}
