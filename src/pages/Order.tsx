import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'wouter';
import { ArrowDown, ArrowLeft, Ban, Clock3, Info, Loader2, RefreshCw, Send, TriangleAlert } from 'lucide-react';
import { getSourceChain, getTarget } from '@shared/catalog';
import { isTerminalStatus, STATUS_META, type OrderStatus } from '@shared/status';
import { trpc, type PublicOrder } from '@/lib/trpc';
import { cn } from '@/lib/cn';
import { formatAmount, formatDateTime, formatDuration, formatPrice, formatUsd, shortAddress, useCountdown } from '@/lib/format';
import { isValidSourceTxHash } from '@/lib/public';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { StatusBadge } from '@/components/StatusBadge';
import { AddressChip, CopyButton } from '@/components/Copy';
import { QrCode } from '@/components/QrCode';
import { OrderPipeline } from '@/components/OrderPipeline';
import { CoinIcon } from '@/components/CoinIcon';
import { TrackForm } from '@/components/TrackForm';
import NotFound from './NotFound';

const USDT_COLOR = '#26A17B';
const ID_PATTERN = /^(?:FCH|PHC)-[0-9A-Z]{4,18}$/;

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-mute">{label}</dt>
      <dd className="text-right font-mono tnum text-ink/90">{children}</dd>
    </div>
  );
}

function StatusHero({ order }: { order: PublicOrder }) {
  const chain = getSourceChain(order.sourceChain);
  const target = getTarget(order.targetSymbol);
  const output = formatAmount(order.outputAmount, target?.decimals ?? 8);

  const content: Record<OrderStatus, { title: string; body: ReactNode }> = {
    awaiting_deposit: {
      title: `Send ${formatAmount(order.depositAmount, 2)} USDT`,
      body: order.live ? (
        <>
          to the {chain?.name} deposit address below. You’ll receive about{' '}
          <span className="font-mono text-ink">{output} {order.targetSymbol}</span>. The final rate is set when your
          deposit is confirmed.
        </>
      ) : (
        <>
          to the {chain?.name} deposit address below. Your quote is locked: you’ll receive{' '}
          <span className="font-mono text-ink">{output} {order.targetSymbol}</span> once the deposit is confirmed.
        </>
      ),
    },
    detecting: {
      title: 'Detecting your deposit',
      body: order.live
        ? `We’re watching the ${chain?.name} network for your USDT transfer. ${order.providerLabel ?? 'The swap provider'} credits it after a few network confirmations.`
        : `We’re scanning the ${chain?.name} chain for your USDT transfer. This usually takes a few seconds.`,
    },
    bridging: {
      title: 'Bridging & swapping',
      body: order.live
        ? `Swapping your USDT into ${order.targetSymbol} through our liquidity partner.`
        : `Converting your USDT into ${order.targetSymbol} at ${formatPrice(order.rateUsd)}.`,
    },
    sending: {
      title: 'Sending to recipient',
      body: (
        <>
          Delivering {output} {order.targetSymbol} to{' '}
          <span className="whitespace-nowrap">{shortAddress(order.recipientAddress)}</span>.
        </>
      ),
    },
    completed: {
      title: 'Phetch complete',
      body: (
        <>
          {output} {order.targetSymbol} was delivered to{' '}
          <span className="whitespace-nowrap">{shortAddress(order.recipientAddress)}</span> on {order.targetNetwork}.
        </>
      ),
    },
    expired: {
      title: 'Deposit window closed',
      body:
        order.live && order.depositTxHash
          ? order.refundAddress
            ? (
                <>
                  The full amount didn’t arrive in time. Any USDT received is being returned automatically to{' '}
                  <span className="whitespace-nowrap">{shortAddress(order.refundAddress)}</span> on {chain?.name}.
                </>
              )
            : 'The full amount didn’t arrive in time. Contact support with your order ID about the partial deposit.'
          : 'No deposit was detected in time and nothing was charged. Create a new quote to try again.',
    },
    cancelled: {
      title: 'Order cancelled',
      body: 'This order was cancelled before a deposit arrived.',
    },
    failed: {
      title: order.live ? 'Swap failed' : 'Conversion failed',
      body: order.failMessage ?? 'Something went wrong with this conversion. Create a new quote to try again.',
    },
    refunded: {
      title: 'Deposit refunded',
      body: order.refundAddress
        ? `The swap couldn’t be completed, so your USDT was sent back to ${shortAddress(order.refundAddress)} on ${chain?.name}. Check your wallet.`
        : 'The swap couldn’t be completed and your deposit was returned to the sending address.',
    },
  };

  const { title, body } = content[order.status];
  const active = order.status === 'detecting' || order.status === 'bridging' || order.status === 'sending';
  const done = order.status === 'completed';

  return (
    <section className="panel relative overflow-hidden p-6 sm:p-8">
      <div
        className={cn(
          'pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl',
          done || active ? 'bg-lime/[0.12]' : 'bg-white/[0.03]',
        )}
        aria-hidden="true"
      />
      <div className="relative flex flex-wrap items-center gap-3">
        <StatusBadge status={order.status} />
        <span className="font-mono text-[12px] text-mute">
          {chain?.name} → {order.targetNetwork}
        </span>
      </div>
      <h1 className="relative mt-4 font-display text-[32px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
        {title}
      </h1>
      <p className="relative mt-3 max-w-xl text-[15px] leading-relaxed text-mute">{body}</p>
      {done || order.status === 'expired' || order.status === 'cancelled' || order.status === 'failed' ? (
        <div className="relative mt-6">
          <Link href="/" className={done ? 'btn-ghost' : 'btn-primary'}>
            {done || order.status === 'refunded' ? 'Swap again' : 'Create a new quote'}
          </Link>
        </div>
      ) : null}
      {order.status === 'refunded' ? (
        <div className="relative mt-6">
          <Link href="/" className="btn-ghost">Swap again</Link>
        </div>
      ) : null}
    </section>
  );
}

function DepositCard({
  order,
  onSent,
  onCancel,
  sentPending,
  cancelPending,
  refreshCooldownSec,
}: {
  order: PublicOrder;
  onSent: (txHash?: string) => void;
  onCancel: () => void;
  sentPending: boolean;
  cancelPending: boolean;
  refreshCooldownSec: number;
}) {
  const chain = getSourceChain(order.sourceChain);
  const remaining = useCountdown(order.expiresAt);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [txHash, setTxHash] = useState('');
  const urgent = remaining < 5 * 60_000;
  const live = order.live;
  const txHashValid = !txHash.trim() || isValidSourceTxHash(order.sourceChain, txHash);

  return (
    <section className="panel p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Deposit</span>
        <span className={cn('chip', urgent && 'border-warn/30 text-warn')}>
          <Clock3 className="h-3.5 w-3.5" />
          {remaining > 0 ? (
            <>
              Expires in <span className="font-mono tnum">{formatDuration(remaining)}</span>
            </>
          ) : (
            'Window closed'
          )}
        </span>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 space-y-6">
          <div>
            <div className="label">Amount to send</div>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <CoinIcon symbol="USDT" color={USDT_COLOR} size={28} />
              <span className="font-mono text-[30px] font-medium tracking-tight tnum">{formatAmount(order.depositAmount, 2)}</span>
              <span className="text-lg text-mute">USDT</span>
              <CopyButton value={order.depositAmount.toFixed(2)} />
            </div>
          </div>

          <div className="min-w-0">
            <div className="label">Deposit address · {chain?.name}</div>
            <AddressChip value={order.depositAddress} wrap className="mt-2 py-2.5" />
          </div>

          {order.refundAddress ? (
            <div className="min-w-0">
              <div className="label">Refund address · {chain?.name}</div>
              <AddressChip value={order.refundAddress} wrap className="mt-2" />
              <p className="mt-1.5 text-[12px] text-mute">Used automatically if the swap can’t complete.</p>
            </div>
          ) : null}

          <div className="flex items-start gap-2.5 rounded-xl border border-line-strong bg-white/[0.02] px-4 py-3 text-[13px] leading-relaxed text-mute">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-ink/70" />
            <span>
              Send only <strong className="font-medium text-ink">USDT</strong> via{' '}
              <strong className="font-medium text-ink">{chain?.name}</strong> to this address. Deposits from
              other networks or assets cannot be recovered.
            </span>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-[12.5px] leading-relaxed text-mute">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            {live ? (
              <span>
                We watch this address automatically; it usually credits after a few network confirmations. Sending
                from an exchange may take longer.
              </span>
            ) : (
              <span>
                Prototype build: this address is generated for demonstration and is not a real wallet. Do not send
                real funds. Press “I’ve sent the transfer” below to simulate your deposit.
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 md:items-end">
          <QrCode value={order.depositAddress} />
          <span className="text-xs text-mute">Scan in your wallet app</span>
        </div>
      </div>

      {live ? (
        <div className="mt-8 border-t border-line pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="swap-txhash" className="label">Transaction hash (optional)</label>
              <input
                id="swap-txhash"
                className="field-mono mt-2 h-12"
                placeholder={order.sourceChain === 'solana' ? 'Signature from your wallet' : '0x…'}
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                aria-invalid={txHashValid ? undefined : true}
              />
              {txHashValid ? null : <p className="mt-2 text-[13px] text-danger">That doesn’t look like a transaction hash.</p>}
            </div>
            <button
              type="button"
              onClick={() => onSent(txHash.trim() || undefined)}
              disabled={sentPending || !txHashValid || (!txHash.trim() && refreshCooldownSec > 0)}
              className="btn-primary h-12 sm:px-6"
            >
              {sentPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              I’ve sent it
            </button>
            <button
              type="button"
              onClick={() => onSent()}
              disabled={sentPending || refreshCooldownSec > 0}
              className="btn-ghost h-12"
            >
              <RefreshCw className={cn('h-4 w-4', sentPending && 'animate-spin')} />
              {refreshCooldownSec > 0 ? `Wait ${refreshCooldownSec}s` : 'Refresh status'}
            </button>
          </div>
          <p className="mt-3 text-[12px] text-dim">
            Adding the hash helps find your transfer faster. Status updates automatically either way.
          </p>
        </div>
      ) : (
      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" onClick={() => onSent()} disabled={sentPending || cancelPending} className="btn-primary h-12 sm:px-6">
          {sentPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          I’ve sent the transfer
        </button>
        {confirmCancel ? (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onCancel} disabled={cancelPending} className="btn-danger h-12">
              {cancelPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
              Confirm cancel
            </button>
            <button type="button" onClick={() => setConfirmCancel(false)} className="btn-ghost h-12">
              Keep order
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmCancel(true)} className="btn-ghost h-12" disabled={sentPending}>
            Cancel order
          </button>
        )}
        <span className="text-[12px] text-dim sm:ml-auto">Detection starts the moment you confirm.</span>
      </div>
      )}
    </section>
  );
}

function CompactDeposit({ order }: { order: PublicOrder }) {
  const chain = getSourceChain(order.sourceChain);
  return (
    <section className="panel-flat flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="min-w-0 flex-1">
        <div className="label">Deposit received on {chain?.name}</div>
        <AddressChip value={order.depositAddress} className="mt-1.5" />
      </div>
      <div className="shrink-0">
        <div className="label">Amount</div>
        <div className="mt-1.5 font-mono text-sm tnum">{formatAmount(order.depositAmount, 2)} USDT</div>
      </div>
    </section>
  );
}

function OrderSummary({ order }: { order: PublicOrder }) {
  const chain = getSourceChain(order.sourceChain);
  const target = getTarget(order.targetSymbol);
  const rateLabel = order.rateSource === 'live' ? 'Live' : order.rateSource === 'cached' ? 'Cached' : 'Backup';

  return (
    <div className="panel p-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Summary</h2>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-black/25 p-4">
        <div className="flex items-center gap-3">
          <CoinIcon symbol="USDT" color={USDT_COLOR} size={32} />
          <div className="min-w-0">
            <div className="text-[12px] text-mute">You send</div>
            <div className="font-mono text-[17px] tnum">
              {formatAmount(order.depositAmount, 2)} <span className="text-mute">USDT</span>
            </div>
            <div className="text-[12px] text-mute">on {chain?.name}</div>
          </div>
        </div>
        <div className="my-3 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          <ArrowDown className="h-4 w-4 text-lime" />
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="flex items-center gap-3">
          {target ? <CoinIcon symbol={target.symbol} color={target.color} size={32} /> : null}
          <div className="min-w-0">
            <div className="text-[12px] text-mute">You receive</div>
            <div className="font-mono text-[17px] tnum">
              {formatAmount(order.outputAmount, target?.decimals ?? 8)} <span className="text-mute">{order.targetSymbol}</span>
            </div>
            <div className="text-[12px] text-mute">on {order.targetNetwork}</div>
          </div>
        </div>
      </div>

      <dl className="mt-5 space-y-2.5 text-[13px]">
        <SummaryRow label="Rate">
          1 {order.targetSymbol} = {formatPrice(order.rateUsd)}
        </SummaryRow>
        <SummaryRow label="Service fee">{formatUsd(order.serviceFeeUsd)}</SummaryRow>
        <SummaryRow label="Network fee">{formatUsd(order.networkFeeUsd)}</SummaryRow>
        <SummaryRow label="Total fees">{formatUsd(order.totalFeeUsd)}</SummaryRow>
        <div className="h-px bg-line" />
        <div>
          <dt className="label">Recipient</dt>
          <dd className="mt-1.5">
            <AddressChip value={order.recipientAddress} />
          </dd>
        </div>
        {order.refundAddress ? (
          <div>
            <dt className="label">Refund address</dt>
            <dd className="mt-1.5">
              <AddressChip value={order.refundAddress} />
            </dd>
          </div>
        ) : null}
        {order.live ? <SummaryRow label="Settled via">{order.providerLabel ?? 'StealthEX'}</SummaryRow> : null}
        <SummaryRow label="Rate">{rateLabel} at quote</SummaryRow>
        <SummaryRow label="Created">{formatDateTime(order.createdAt)}</SummaryRow>
      </dl>

      <Link href="/" className="btn-ghost mt-6 w-full">
        Create new quote
      </Link>
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-10 pt-8 sm:px-8">
      <div className="skeleton h-5 w-28" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="panel space-y-4 p-8">
            <div className="skeleton h-6 w-40" />
            <div className="skeleton h-10 w-3/4" />
            <div className="skeleton h-4 w-2/3" />
          </div>
          <div className="panel p-8">
            <div className="skeleton h-48 w-full" />
          </div>
        </div>
        <div className="panel space-y-4 p-6">
          <div className="skeleton h-6 w-28" />
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

export default function Order() {
  const params = useParams<{ id: string }>();
  const id = (params.id ?? '').toUpperCase();
  const validId = ID_PATTERN.test(id);
  const utils = trpc.useUtils();
  const [actionError, setActionError] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const refreshCooldownSec = cooldownUntil > nowMs ? Math.ceil((cooldownUntil - nowMs) / 1000) : 0;

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    setNowMs(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= cooldownUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [cooldownUntil]);

  const startCooldown = (ms: number) => {
    const target = Date.now() + Math.max(1_000, ms);
    setCooldownUntil((prev) => Math.max(prev, target));
    setNowMs(Date.now());
  };

  const query = trpc.orders.get.useQuery(
    { id },
    {
      enabled: validId,
      refetchInterval: (q) => {
        const data = q.state.data;
        if (!data) return false;
        if (!isTerminalStatus(data.status)) return 2500;
        // Live failed/expired orders that received a deposit keep polling gently for up to 24h so late refunds appear automatically.
        const refundPending =
          data.live
          && (data.status === 'failed' || data.status === 'expired')
          && Boolean(data.depositTxHash)
          && Date.now() - new Date(data.createdAt).getTime() < 24 * 3_600_000;
        return refundPending ? 15_000 : false;
      },
      retry: (count, error) => {
        const code = (error as { data?: { code?: string } })?.data?.code;
        if (code === 'NOT_FOUND' || code === 'BAD_REQUEST' || code === 'TOO_MANY_REQUESTS') return false;
        return count < 2;
      },
    },
  );

  const markSent = trpc.orders.markSent.useMutation({
    onSuccess: (res) => {
      setActionError(null);
      startCooldown(res.retryAfterMs ?? 5_000);
      utils.orders.get.invalidate({ id });
    },
    onError: (e) => {
      setActionError(e.message);
      const match = e.message.match(/(\d+)s/);
      const waitMs = match ? Number(match[1]) * 1000 : e.data?.code === 'TOO_MANY_REQUESTS' ? 5_000 : 0;
      if (waitMs > 0) startCooldown(waitMs);
      if (e.data?.code !== 'TOO_MANY_REQUESTS') {
        utils.orders.get.invalidate({ id });
      }
    },
  });
  // A new server state replaces any stale action error (e.g. a refresh that raced with completion).
  const currentStatus = query.data?.status;
  useEffect(() => {
    setActionError(null);
  }, [currentStatus]);

  const cancel = trpc.orders.cancel.useMutation({
    onSuccess: () => {
      setActionError(null);
      utils.orders.get.invalidate({ id });
    },
    onError: (e) => {
      setActionError(e.message);
      utils.orders.get.invalidate({ id });
    },
  });

  // When the countdown hits zero, ask the server to confirm expiry once.
  const remaining = useCountdown(query.data?.expiresAt ?? new Date(Date.now() + 86_400_000).toISOString());
  const refreshedAtZero = useRef(false);
  useEffect(() => {
    if (remaining > 0) {
      refreshedAtZero.current = false;
      return;
    }
    if (query.data?.status === 'awaiting_deposit' && !refreshedAtZero.current) {
      refreshedAtZero.current = true;
      utils.orders.get.invalidate({ id });
    }
  }, [remaining, query.data?.status, id, utils]);

  if (!validId) {
    return (
      <Page>
        <div className="mx-auto max-w-xl px-5 py-24 sm:px-8">
          <div className="panel p-8">
            <h1 className="font-display text-2xl font-semibold">That order ID doesn’t look right</h1>
            <p className="mt-2 text-sm text-mute">Order IDs look like PHC-7QK2M9XA4B. Paste yours to continue.</p>
            <TrackForm className="mt-6" />
            <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-mute hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> Back to swap
            </Link>
          </div>
        </div>
      </Page>
    );
  }

  if (query.isLoading) {
    return (
      <Page>
        <OrderSkeleton />
      </Page>
    );
  }

  if (query.error) {
    if (query.error.data?.code === 'NOT_FOUND') return <NotFound />;
    return (
      <Page>
        <div className="mx-auto max-w-xl px-5 py-24 sm:px-8">
          <div className="panel p-8">
            <h1 className="font-display text-2xl font-semibold">Couldn’t load this order</h1>
            <p className="mt-2 text-sm text-mute">{query.error.message}</p>
            <button type="button" className="btn-ghost mt-6" onClick={() => query.refetch()}>
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </div>
        </div>
      </Page>
    );
  }

  const order = query.data;
  if (!order) return <OrderSkeleton />;

  const terminal = isTerminalStatus(order.status);
  const waitingForRefund =
    order.live
    && (order.status === 'failed' || order.status === 'expired')
    && Boolean(order.depositTxHash)
    && Date.now() - new Date(order.createdAt).getTime() < 24 * 3_600_000;
  const showDeposit = order.status === 'awaiting_deposit';
  const showCompactDeposit = Boolean(order.detectedAt);

  return (
    <Page>
      <div className="mx-auto max-w-[1100px] px-5 pb-10 pt-8 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-mute transition-colors hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> New quote
          </Link>
          <div className="flex items-center gap-1">
            <span className="font-mono text-[12.5px] text-mute">{order.id}</span>
            <CopyButton value={order.id} className="h-8 w-8" />
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6">
            <StatusHero order={order} />

            {actionError && !isTerminalStatus(order.status) ? (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            ) : null}

            {showDeposit ? (
              <DepositCard
                order={order}
                sentPending={markSent.isPending}
                cancelPending={cancel.isPending}
                refreshCooldownSec={refreshCooldownSec}
                onSent={(txHash) => markSent.mutate({ id: order.id, txHash })}
                onCancel={() => cancel.mutate({ id: order.id })}
              />
            ) : showCompactDeposit ? (
              <CompactDeposit order={order} />
            ) : null}

            <section className="panel p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold">Status tracker</h2>
                <span className="flex items-center gap-1.5 text-[12px] text-mute">
                  {order.syncDelayed && (!terminal || waitingForRefund) ? (
                    <>
                      <Clock3 className="h-3.5 w-3.5 text-mute" />
                      <span className="text-mute">Status check delayed</span>
                      {order.lastSyncedAt ? (
                        <span className="text-dim">· last update {formatClock(order.lastSyncedAt)}</span>
                      ) : null}
                    </>
                  ) : waitingForRefund ? (
                    <><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mute" /> Checking for refund, updates automatically</>
                  ) : terminal ? 'Final' : <><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" /> Live · updates every few seconds</>}
                </span>
              </div>
              <div className="mt-6">
                <OrderPipeline
                  status={order.status}
                  timestamps={{
                    detecting: order.detectedAt,
                    bridging: order.bridgingAt,
                    sending: order.sendingAt,
                  }}
                  hashes={{
                    detecting: order.depositTxHash,
                    bridging: order.swapTxHash,
                    sending: order.sendTxHash,
                  }}
                />
              </div>
            </section>

            <section className="panel p-6 sm:p-7">
              <h2 className="font-display text-lg font-semibold">Activity</h2>
              <ol className="mt-5">
                {order.events.map((event, i) => (
                  <li key={`${event.status}-${i}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', eventDotTone(event.status))} />
                      {i < order.events.length - 1 ? <span className="my-1 w-px flex-1 bg-line" /> : null}
                    </div>
                    <div className="flex-1 pb-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-medium">{STATUS_META[event.status].label}</span>
                        <span className="font-mono text-[11.5px] text-dim">{formatDateTime(event.at)}</span>
                      </div>
                      {event.note ? <p className="mt-0.5 text-[13px] text-mute">{event.note}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="min-w-0">
            <OrderSummary order={order} />
          </aside>
        </div>
        {order.syncDelayed && !terminal ? (
          <p className="mt-6 text-[12.5px] text-dim">
            We couldn’t reach the swap provider for the latest status. Your order is still being watched and this page
            keeps retrying; nothing has changed about your funds.
          </p>
        ) : null}
      </div>
    </Page>
  );
}

function eventDotTone(status: OrderStatus): string {
  if (status === 'failed') return 'bg-danger';
  if (status === 'refunded' || status === 'expired' || status === 'cancelled') return 'bg-white/35';
  return 'bg-lime/70';
}

function formatClock(iso: string | Date): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
