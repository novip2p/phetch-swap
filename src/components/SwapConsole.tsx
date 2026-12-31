import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowDownUp, Bone, ChevronDown, Loader2, TriangleAlert } from 'lucide-react';
import { useLocation, useSearch } from 'wouter';
import { SOURCE_CHAINS, TARGET_COINS, type SourceChainId } from '@shared/catalog';
import { validateAddressForFamily, validateRecipient } from '@shared/address';
import { sanitizeAmount } from '@shared/amount';
import { trpc } from '@/lib/trpc';
import { cn } from '@/lib/cn';
import { formatAmount, formatFeePercent, formatPrice, formatUsd } from '@/lib/format';
import { DEFAULT_PUBLIC_SETTINGS, type RateSource } from '@/lib/public';
import { CoinIcon } from './CoinIcon';

const USDT_COLOR = '#26A17B';
const QUICK_AMOUNTS = [100, 500, 2000];

function RateSourceTag({ source, loading }: { source?: RateSource; loading: boolean }) {
  if (loading || !source) {
    return <span className="inline-flex h-[26px] items-center rounded-full bg-white/[0.05] px-3"><span className="skeleton h-3 w-20" /></span>;
  }
  const live = source === 'live';
  return (
    <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/[0.05] px-3 text-[12px] font-medium text-ink/80" title={live ? 'Prices fetched from CoinGecko in the last minute' : 'Using the most recent available prices'}>
      <span className={cn('h-1.5 w-1.5 rounded-full', live ? 'bg-lime animate-pulse' : 'bg-mute')} />
      {live ? 'Live rates' : source === 'cached' ? 'Cached rates' : 'Backup rates'}
    </span>
  );
}

type TargetOption = (typeof TARGET_COINS)[number] & { priceUsd?: number; available?: boolean };

function matchesQuery(t: TargetOption, q: string) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return t.symbol.toLowerCase().includes(needle) || t.name.toLowerCase().includes(needle) || t.network.toLowerCase().includes(needle);
}

function AssetSelect({
  value,
  onChange,
  targets,
}: {
  value: string;
  onChange: (symbol: string) => void;
  targets: TargetOption[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const current = targets.find((t) => t.symbol === value) ?? TARGET_COINS.find((t) => t.symbol === value)!;
  const results = useMemo(() => targets.filter((t) => matchesQuery(t, query.trim())), [targets, query]);
  const showGroups = !query.trim();

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 0);
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  // Keep the popover inside the viewport on narrow screens.
  const dropRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  useEffect(() => {
    if (!open) return;
    const clamp = () => {
      const root = rootRef.current;
      const drop = dropRef.current;
      if (!root || !drop) return;
      const over = root.getBoundingClientRect().left - 8 + drop.offsetWidth + 12 - window.innerWidth;
      setShift(Math.min(0, -over));
    };
    clamp();
    window.addEventListener('resize', clamp);
    return () => window.removeEventListener('resize', clamp);
  }, [open]);

  const choose = (symbol: string) => {
    onChange(symbol);
    setOpen(false);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = results[active] ?? results[0];
      if (pick) choose(pick.symbol);
    }
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Receive asset: ${current.symbol}. Change asset`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        className="-ml-1 flex h-10 shrink-0 items-center gap-2 rounded-full bg-white/[0.06] pl-1.5 pr-2.5 text-left transition-colors hover:bg-white/[0.1]"
      >
        <CoinIcon symbol={current.symbol} color={current.color} size={28} />
        <div className="min-w-0 whitespace-nowrap leading-[1.15]">
          <div className="text-[15px] font-bold">{current.symbol}</div>
          <div className="text-[11px] font-medium text-mute">{current.name}</div>
        </div>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-mute transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          ref={dropRef}
          className="animate-fade-up absolute left-[-8px] top-full z-30 mt-2 max-h-[320px] w-[min(310px,calc(100vw-3rem))] overflow-auto rounded-3xl border border-white/[0.07] bg-[#1d1d20] p-1.5 shadow-2xl shadow-black/70"
          style={{ left: -8 + shift }}
        >
          <div className="sticky top-0 z-10 -mx-1.5 -mt-1.5 mb-1 rounded-t-3xl bg-[#1d1d20] px-1.5 pb-2 pt-1.5">
            <label className="sr-only" htmlFor="receive-asset-search">Search assets</label>
            <input
              id="receive-asset-search"
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
              placeholder="Type a ticker, e.g. XMR"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="h-10 w-full rounded-full bg-black/40 px-4 text-[13px] font-medium uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal placeholder:text-dim focus:bg-black/55 focus:outline-none"
            />
          </div>
          <div role="listbox" aria-label="Receive asset">
          {results.map((t, i) => {
            const startsGroup = showGroups && (i === 0 || Boolean(results[i - 1].privacy) !== Boolean(t.privacy));
            return (
              <Fragment key={t.symbol}>
                {startsGroup ? (
                  <div className="px-3.5 pb-1 pt-2.5 text-[11px] font-medium text-dim">
                    {t.privacy ? 'Privacy coins' : 'Everything else'}
                  </div>
                ) : null}
                <button
                  type="button"
                  role="option"
                  aria-selected={t.symbol === value}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(t.symbol)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]',
                    (t.symbol === value || i === active) && 'bg-white/[0.07]',
                  )}
                >
                  <CoinIcon symbol={t.symbol} color={t.color} size={28} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[14px] font-semibold">
                      {t.symbol}
                      {t.privacy ? (
                        <span className="rounded-full bg-lime/10 px-1.5 py-px text-[10px] font-semibold text-lime/90">
                          PRIVATE
                        </span>
                      ) : null}
                      {t.available === false ? (
                        <span className="rounded-full bg-white/[0.07] px-1.5 py-px text-[10px] font-semibold text-mute">
                          SOON
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate text-[12px] text-mute">{t.network}</div>
                  </div>
                  {t.priceUsd ? <div className="text-[12px] font-medium tabular-nums text-mute">{formatPrice(t.priceUsd)}</div> : null}
                </button>
              </Fragment>
            );
          })}
          {results.length === 0 ? (
            <p className="px-3 py-4 text-sm text-mute">
              No asset matches “{query.trim().toUpperCase()}”. We add new coins regularly.
            </p>
          ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FeeRow({ label, value, strong }: { label: ReactNode; value: string; strong?: boolean }) {
  return (
    <div className="flex min-h-[28px] items-center justify-between gap-3">
      <span className={cn('text-[12px] text-mute', strong && 'text-ink/90')}>{label}</span>
      <span className={cn('whitespace-nowrap text-[12px] font-semibold tabular-nums text-ink/90', strong && 'text-ink')}>{value}</span>
    </div>
  );
}

export function SwapConsole() {
  const [, navigate] = useLocation();
  const search = useSearch();

  const assets = trpc.swap.assets.useQuery(undefined, { staleTime: 30_000, refetchInterval: 60_000 });

  const [chain, setChain] = useState<SourceChainId>('solana');
  const [amount, setAmount] = useState('');
  const [targetSymbol, setTargetSymbol] = useState('XMR');
  const [recipient, setRecipient] = useState('');
  const [recipientTouched, setRecipientTouched] = useState(false);
  // Don't flash red errors mid-typing: wait for a short pause (or blur / paste / submit).
  const [typingPaused, setTypingPaused] = useState(true);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (typingTimer.current) clearTimeout(typingTimer.current); }, []);
  const [serverError, setServerError] = useState<string | null>(null);
  const [retryUntil, setRetryUntil] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const retryCooldownSec = retryUntil > nowMs ? Math.ceil((retryUntil - nowMs) / 1000) : 0;

  useEffect(() => {
    if (retryUntil <= Date.now()) return;
    setNowMs(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= retryUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [retryUntil]);
  const recipientRef = useRef<HTMLInputElement>(null);

  // Refund address: USDT on the source chain, used by the swap provider if a swap can't complete.
  const [refund, setRefund] = useState('');
  const [refundTouched, setRefundTouched] = useState(false);
  const [refundTypingPaused, setRefundTypingPaused] = useState(true);
  const refundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (refundTimer.current) clearTimeout(refundTimer.current); }, []);
  const refundRef = useRef<HTMLInputElement>(null);

  // ?to=SOL preselects the receive asset (used by the markets grid).
  useEffect(() => {
    const to = new URLSearchParams(search).get('to')?.toUpperCase();
    if (to && TARGET_COINS.some((t) => t.symbol === to)) setTargetSymbol(to);
  }, [search]);

  const amountNum = amount === '' || amount === '.' ? null : Number(amount);
  const amountError =
    amount !== '' && (amountNum === null || !Number.isFinite(amountNum) || amount.endsWith('.'))
      ? 'Enter a valid amount.'
      : null;
  const amountValid = amountNum !== null && amountNum > 0 && !amountError;

  const targets: TargetOption[] = useMemo(
    () =>
      assets.data
        ? assets.data.targets
        : TARGET_COINS.map((t) => ({ ...t, priceUsd: undefined })),
    [assets.data],
  );
  const target = targets.find((t) => t.symbol === targetSymbol) ?? targets[0];
  const settings = assets.data?.settings ?? DEFAULT_PUBLIC_SETTINGS;
  const chainMeta = SOURCE_CHAINS.find((c) => c.id === chain)!;

  const recipientCheck = recipient.trim() ? validateRecipient(target, recipient) : null;
  const live = assets.data?.live ?? false;
  const targetAvailable = target.available !== false;
  const refundCheck = refund.trim() ? validateAddressForFamily(chainMeta.family, refund, chainMeta.name) : null;

  const quote = trpc.swap.quote.useQuery(
    { sourceChain: chain, amountUsd: amountNum ?? 0, targetSymbol },
    {
      enabled: amountValid,
      staleTime: 10_000,
      refetchInterval: 15_000,
      retry: false,
      placeholderData: (prev) => prev,
    },
  );

  const shown = quote.data ?? null;
  const quoteError = amountValid && quote.error ? quote.error.message : null;

  const create = trpc.orders.create.useMutation({
    onSuccess: ({ id }) => navigate(`/order/${id}`),
    onError: (e) => {
      setServerError(e.message);
      if (e.data?.code === 'TOO_MANY_REQUESTS') {
        const match = e.message.match(/(\d+)s/);
        const waitMs = match ? Math.min(60, Number(match[1])) * 1000 : 10_000;
        setRetryUntil(Date.now() + waitMs);
        setNowMs(Date.now());
      }
    },
  });

  const clearError = () => {
    if (serverError) setServerError(null);
  };

  const submit = () => {
    setServerError(null);
    if (!amountValid || amountNum === null) return;
    if (!recipientCheck?.ok) {
      if (typingTimer.current) clearTimeout(typingTimer.current);
      setTypingPaused(true);
      setRecipientTouched(true);
      recipientRef.current?.focus();
      return;
    }
    if (live && !refund.trim()) {
      setRefundTouched(true);
      refundRef.current?.focus();
      return;
    }
    if (refundCheck && !refundCheck.ok) {
      if (refundTimer.current) clearTimeout(refundTimer.current);
      setRefundTypingPaused(true);
      setRefundTouched(true);
      refundRef.current?.focus();
      return;
    }
    create.mutate({
      sourceChain: chain,
      amountUsd: amountNum,
      targetSymbol: target.symbol,
      recipientAddress: recipient.trim(),
      refundAddress: refund.trim() || undefined,
      // Pin the provider from the quote the visitor saw; the server re-routes there or asks them to refresh.
      providerId: shown?.providerId,
    });
  };

  const min = settings.minAmountUsd;
  const max = settings.maxAmountUsd;

  let buttonLabel = `Phetch ${target.symbol}`;
  if (create.isPending) buttonLabel = 'Creating your order…';
  else if (retryCooldownSec > 0) buttonLabel = `Try again in ${retryCooldownSec}s`;
  else if (assets.data && !targetAvailable) buttonLabel = `${target.symbol} isn’t available yet`;
  else if (!amount) buttonLabel = 'Enter an amount';
  else if (amountError) buttonLabel = 'Check the amount';
  else if (amountValid && quoteError) buttonLabel = 'Adjust the amount';
  else if (!recipient.trim()) buttonLabel = `Paste a ${target.symbol} address`;
  else if (recipientCheck && !recipientCheck.ok) buttonLabel = `Check the ${target.network} address`;
  else if (live && !refund.trim()) buttonLabel = `Add a ${chainMeta.name} refund address`;
  else if (refundCheck && !refundCheck.ok) buttonLabel = 'Check the refund address';

  const canFetch =
    amountValid &&
    !quoteError &&
    targetAvailable &&
    Boolean(recipientCheck?.ok) &&
    (refundCheck ? refundCheck.ok : !live) &&
    !create.isPending &&
    retryCooldownSec === 0;

  const totalFees = shown ? shown.totalFeeUsd : null;

  return (
    <div id="swap" className="panel relative min-w-0 scroll-mt-24 rounded-[28px] p-4 sm:p-5">
      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-lime/[0.07] blur-3xl" aria-hidden="true" />

      <div className="relative mb-3.5 flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold tracking-tight">Swap console</h2>
        <RateSourceTag source={assets.data?.rateSource} loading={assets.isLoading} />
      </div>

      <div className="relative space-y-2.5">
        {/* You send */}
        <div>
          <div className="rounded-3xl bg-white/[0.035] p-2.5 transition-colors focus-within:bg-white/[0.05] sm:p-3">
            <div className="flex items-center gap-2.5">
              <span className="-ml-1 flex h-10 shrink-0 items-center gap-2 rounded-full bg-white/[0.06] pl-1.5 pr-3.5">
                <CoinIcon symbol="USDT" color={USDT_COLOR} size={28} />
                <span className="min-w-0 whitespace-nowrap leading-[1.15]">
                  <span className="block text-[15px] font-bold">USDT</span>
                  <span className="block text-[11px] font-medium text-mute">Tether USD</span>
                </span>
              </span>
              <label htmlFor="swap-amount" className="sr-only">Amount in USDT</label>
              <input
                id="swap-amount"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(sanitizeAmount(e.target.value));
                  clearError();
                }}
                className="ml-auto h-9 w-full min-w-0 max-w-[210px] bg-transparent text-right text-[28px] font-bold leading-none tabular-nums tracking-tight placeholder:text-dim focus:outline-none"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <div className="-ml-1 flex flex-wrap gap-0.5 rounded-2xl bg-black/30 p-0.5 sm:rounded-full" role="group" aria-label="USDT network">
                {SOURCE_CHAINS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setChain(c.id);
                      clearError();
                    }}
                    aria-pressed={chain === c.id}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold text-mute transition-colors hover:text-ink',
                      chain === c.id && 'bg-white/[0.09] text-ink',
                    )}
                  >
                    <CoinIcon symbol={c.ticker} color={c.color} size={14} />
                    {c.name}
                  </button>
                ))}
              </div>
              <span className="hidden whitespace-nowrap text-[11px] tabular-nums text-dim sm:inline">
                {formatUsd(min, true).replace('.00', '')} – {formatUsd(max, true).replace('.00', '')}
              </span>
            </div>
          </div>

          {amountError ? (
            <p className="mt-1.5 text-[12.5px] text-danger">{amountError}</p>
          ) : quoteError ? (
            <p className="mt-1.5 text-[12.5px] text-danger">{quoteError}</p>
          ) : (
            <div className="mt-1.5 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <p className="min-w-0 text-[11.5px] leading-snug text-dim">
                <span className="whitespace-nowrap">Min {formatUsd(min, true).replace('.00', '')}</span>
                {' · '}
                <span className="whitespace-nowrap">fee {formatUsd(settings.networkFees[chain])}</span>
                <span className="hidden whitespace-nowrap sm:inline"> on {chainMeta.name}</span>
              </p>
              <div className="-ml-1.5 flex shrink-0 gap-1 sm:ml-0">
                {QUICK_AMOUNTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setAmount(String(q));
                      clearError();
                    }}
                    className="relative rounded-full px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-mute transition-colors after:absolute after:-inset-y-[9px] after:inset-x-0 after:content-[''] hover:bg-white/[0.06] hover:text-ink"
                  >
                    ${q >= 1000 ? `${q / 1000}k` : q}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setAmount(String(max));
                    clearError();
                  }}
                  className="relative rounded-full px-2 py-0.5 text-[11.5px] font-semibold text-mute transition-colors after:absolute after:-inset-y-[9px] after:inset-x-0 after:content-[''] hover:bg-white/[0.06] hover:text-ink"
                >
                  Max
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Swap marker */}
        <div className="relative z-10 -my-3 flex h-[40.609375px] items-center justify-center sm:h-[31.359375px]" aria-hidden="true">
          <span className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-[#2a2a2e] text-lime shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9)] ring-4 ring-[#0e1014]">
            <ArrowDownUp className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
        </div>

        {/* You receive */}
        <div className="rounded-3xl bg-white/[0.035] p-2.5 sm:p-3">
          <div className="flex items-center gap-2.5">
            <AssetSelect value={target.symbol} onChange={(s) => { setTargetSymbol(s); clearError(); }} targets={targets} />
            <div className="ml-auto min-w-0 text-right">
              {shown ? (
                <div className="truncate text-[28px] font-bold leading-[1.05] tabular-nums tracking-tight" title={formatAmount(shown.outputAmount, target.decimals)}>
                  {formatAmount(shown.outputAmount, target.decimals)}
                </div>
              ) : quote.isFetching && amountValid ? (
                <span className="skeleton inline-block h-8 w-28 align-middle" />
              ) : (
                <div className="text-[28px] font-bold leading-[1.05] tabular-nums tracking-tight text-dim">0</div>
              )}
              <div className="mt-1 whitespace-nowrap text-[12px] font-medium tabular-nums text-mute">
                {shown ? `≈ ${formatUsd(shown.netUsd)}` : 'Estimated output'}
              </div>
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
          <div className="min-w-0">
            <label htmlFor="swap-recipient" className="text-[12px] font-medium text-mute">
              Recipient {target.symbol} address
            </label>
            <input
              id="swap-recipient"
              ref={recipientRef}
              className="mt-1.5 h-11 w-full rounded-2xl bg-black/30 px-3.5 text-[13.5px] text-ink placeholder:text-dim transition-colors focus:bg-black/45 focus:outline-none focus:ring-1 focus:ring-lime/40"
              placeholder={`Paste ${target.symbol} address`}
              value={recipient}
              onChange={(e) => {
                const value = e.target.value;
                const pasted = value.length - recipient.length > 2;
                setRecipient(value);
                clearError();
                if (typingTimer.current) clearTimeout(typingTimer.current);
                if (pasted) {
                  setTypingPaused(true);
                  setRecipientTouched(true);
                } else {
                  setTypingPaused(false);
                  typingTimer.current = setTimeout(() => {
                    setTypingPaused(true);
                    setRecipientTouched(true);
                  }, 700);
                }
              }}
              onBlur={() => {
                if (typingTimer.current) clearTimeout(typingTimer.current);
                setTypingPaused(true);
                setRecipientTouched(true);
              }}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              aria-invalid={recipientTouched && typingPaused && recipientCheck ? !recipientCheck.ok : undefined}
            />
            {recipientTouched && typingPaused && recipientCheck && !recipientCheck.ok ? (
              <p className="mt-1.5 text-[12px] text-danger">{recipientCheck.error}</p>
            ) : null}
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="swap-refund" className="text-[12px] font-medium text-mute">Refund address</label>
              <span className="whitespace-nowrap text-[12px] text-dim">
                {live ? 'Required' : 'Optional'} · {chainMeta.name}
              </span>
            </div>
            <input
              id="swap-refund"
              ref={refundRef}
              className="mt-1.5 h-11 w-full rounded-2xl bg-black/30 px-3.5 text-[13.5px] text-ink placeholder:text-dim transition-colors focus:bg-black/45 focus:outline-none focus:ring-1 focus:ring-lime/40"
              placeholder="Paste address"
              title={`If your swap can’t complete, your USDT is sent back to this ${chainMeta.name} address.`}
              value={refund}
              onChange={(e) => {
                const value = e.target.value;
                const pasted = value.length - refund.length > 2;
                setRefund(value);
                clearError();
                if (refundTimer.current) clearTimeout(refundTimer.current);
                if (pasted) {
                  setRefundTypingPaused(true);
                  setRefundTouched(true);
                } else {
                  setRefundTypingPaused(false);
                  refundTimer.current = setTimeout(() => {
                    setRefundTypingPaused(true);
                    setRefundTouched(true);
                  }, 700);
                }
              }}
              onBlur={() => {
                if (refundTimer.current) clearTimeout(refundTimer.current);
                setRefundTypingPaused(true);
                setRefundTouched(true);
              }}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              aria-invalid={refundTouched && refundTypingPaused && refundCheck ? !refundCheck.ok : undefined}
            />
            {refundTouched && refundTypingPaused && refundCheck && !refundCheck.ok ? (
              <p className="mt-1.5 text-[12px] text-danger">{refundCheck.error}</p>
            ) : null}
          </div>
        </div>

        {/* Fees */}
        <div className="rounded-3xl bg-white/[0.035] px-4 py-1">
          <FeeRow
            label={
              <span className="flex items-center gap-2">
                Rate
                <span className="inline-flex items-center gap-1 rounded-full bg-lime/10 px-2 py-0.5 text-[10.5px] font-semibold text-lime/90">
                  <span className="h-1 w-1 rounded-full bg-lime" />
                  Fresh rate
                </span>
              </span>
            }
            value={shown ? `1 ${target.symbol} = ${formatPrice(shown.priceUsd)}` : '-'}
          />
          <div className="h-px bg-white/[0.06]" />
          <div className="flex min-h-[28px] items-center justify-between gap-3">
            <span className="truncate text-[12px] text-mute">
              Fees{' '}
              {shown ? (
                <span className="tabular-nums text-ink/70">{formatFeePercent(shown.serviceFeePercent)} · </span>
              ) : null}
              <span className="tabular-nums text-ink/70">{shown ? formatUsd(shown.serviceFeeUsd) : formatUsd(amountValid && amountNum ? amountNum * settings.serviceFeePercent / 100 : 0)}</span>
              {' + '}
              <span className="tabular-nums text-ink/70">{formatUsd(settings.networkFees[chain])}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-[12px] font-semibold tabular-nums text-ink">Total {totalFees !== null ? formatUsd(totalFees) : '-'}</span>
          </div>
        </div>

        {serverError ? (
          <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-danger/10 px-4 py-2.5 text-[12.5px] text-danger">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={submit}
          disabled={!canFetch}
          className="btn-primary h-12 w-full rounded-3xl text-base font-bold disabled:bg-lime/50 disabled:text-carbon/75 disabled:opacity-100 disabled:shadow-none"
        >
          {create.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bone className="h-[20px] w-[20px]" strokeWidth={2.3} />}
          {buttonLabel}
        </button>
        <p className="text-center text-[11.5px] leading-relaxed text-dim">
          {live
            ? `Rates refresh every 15 s · settled by ${shown?.providerLabel ?? 'StealthEX'} · no account needed. `
            : 'Rates refresh every 15 s · deposit window 20 min · no account needed. '}
          By fetching you agree to our{' '}
          <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-ink">Terms</a>,{' '}
          <a href="/privacy" className="underline decoration-line underline-offset-4 hover:text-ink">Privacy Policy</a>{' '}
          and{' '}
          <a href="/compliance" className="underline decoration-line underline-offset-4 hover:text-ink">Compliance Policy</a>.
        </p>
      </div>
    </div>
  );
}
