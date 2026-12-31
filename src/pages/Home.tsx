import { ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { SOURCE_CHAINS, TARGET_COINS } from '@shared/catalog';
import { PIPELINE_STAGES } from '@shared/status';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SwapConsole } from '@/components/SwapConsole';
import { TrackForm } from '@/components/TrackForm';
import { CoinIcon } from '@/components/CoinIcon';
import { trpc } from '@/lib/trpc';
import { formatPrice, formatUsd } from '@/lib/format';
import { DEFAULT_PUBLIC_SETTINGS } from '@/lib/public';

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="font-mono text-xl font-medium tnum">{value}</dd>
      <dd className="mt-1 text-[12.5px] text-mute">{label}</dd>
    </div>
  );
}

const STEPS = [
  {
    title: 'Quote a route',
    body: 'Pick the USDT network you’re sending from, the amount and the asset you want. The estimate updates live, fees included.',
  },
  {
    title: 'Send one deposit',
    body: 'Phetch generates a deposit address and QR code for your network. Send the exact amount within the 20-minute window.',
  },
  {
    title: 'Track it to delivery',
    body: 'Detecting, bridging and sending update in real time until the funds land in the recipient wallet.',
  },
];

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="dotgrid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-[1200px] gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pb-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16 lg:pt-12">
        <div className="animate-fade-up flex max-w-xl flex-col items-center text-center max-lg:mx-auto lg:block lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />
            Stablecoins in · privacy coins out
          </div>
          <h1 className="mt-7 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[56px] lg:text-[62px]">
            fetch the coins
            <br />
            <span className="text-lime">that are hard to buy.</span>
          </h1>
          <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-mute max-lg:mx-auto">
            Monero, Zcash and other privacy coins, bought cleanly with USDT
            from Solana, Ethereum, Tron or BNB Chain. Pick a route, send one deposit, and track it until
            it lands.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2 max-lg:justify-center lg:justify-start">
            {SOURCE_CHAINS.map((c) => (
              <li key={c.id} className="chip">
                <CoinIcon symbol={c.ticker} color={c.color} size={16} />
                USDT on {c.name}
              </li>
            ))}
          </ul>
          <dl className="mt-8 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6 sm:mt-10 max-lg:w-full max-lg:text-center">
            <Stat value="4" label="source chains" />
            <Stat value={String(TARGET_COINS.length)} label="target assets" />
            <Stat value="20 min" label="deposit window" />
          </dl>
        </div>
        <div className="animate-fade-up min-w-0 [animation-delay:120ms]">
          <SwapConsole />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="label">How it works</span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
              One deposit. Three tracked stages.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mute">
            No accounts and no order books. Choose a route and Phetch hands you a single address with a
            live quote.
          </p>
        </div>
        <ol className="mt-9 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-lime/40 bg-lime/10 font-mono text-[13px] text-lime">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {i < STEPS.length - 1 ? (
                  <span className="hidden h-px flex-1 bg-gradient-to-r from-line-strong to-transparent md:block" aria-hidden="true" />
                ) : null}
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-mute">{s.body}</p>
              {i === STEPS.length - 1 ? (
                <div className="mt-5 flex flex-wrap items-center gap-1.5 font-mono text-[12px] text-mute">
                  {PIPELINE_STAGES.map((stage, idx) => (
                    <span key={stage.status} className="flex items-center gap-1.5">
                      <span className="rounded-md border border-line bg-white/[0.03] px-2 py-1">{stage.label}</span>
                      {idx < PIPELINE_STAGES.length - 1 ? <span className="text-dim">→</span> : null}
                    </span>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Markets() {
  const [, navigate] = useLocation();
  const assets = trpc.swap.assets.useQuery(undefined, { staleTime: 30_000, refetchInterval: 60_000 });
  const targets = assets.data?.targets ?? TARGET_COINS.map((t) => ({ ...t, priceUsd: undefined as number | undefined }));

  const choose = (symbol: string) => {
    navigate(`/?to=${symbol}`);
    window.setTimeout(() => {
      const el = document.getElementById('swap');
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }, 30);
  };

  return (
    <section id="markets" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="label">Markets</span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">Privacy coins, then the rest</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mute">
            Privacy coins first, the ones exchanges delist. USD reference prices from CoinGecko; every
            asset can be delivered from any of the four source chains.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {targets.map((t) => (
            <button
              type="button"
              key={t.symbol}
              onClick={() => choose(t.symbol)}
              aria-label={`Phetch ${t.symbol}`}
              className="panel-flat group flex w-full items-center gap-3.5 p-4 text-left transition-colors hover:border-line-strong active:border-line-strong"
            >
              <CoinIcon symbol={t.symbol} color={t.color} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-semibold">
                  {t.symbol}
                  {t.privacy ? (
                    <span className="rounded border border-lime/30 px-1 py-px font-mono text-[9.5px] font-normal tracking-wider text-lime/80">
                      PRIVATE
                    </span>
                  ) : null}
                </div>
                <div className="truncate text-[12.5px] text-mute">
                  {t.network === t.name ? t.name : `${t.name} · ${t.network}`}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[13.5px] tnum">
                  {assets.isLoading ? <span className="skeleton inline-block h-4 w-16" /> : t.priceUsd ? formatPrice(t.priceUsd) : '-'}
                </div>
                <span className="mt-1 inline-flex items-center gap-1 text-[12px] text-mute transition-colors group-hover:text-lime group-active:text-lime">
                  Phetch <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>
          ))}
        </div>
        <p className="mt-6 text-[12px] text-dim">
          {assets.data?.rateSource === 'live'
            ? 'Prices live, updated every minute.'
            : assets.data
              ? 'Using the most recent available prices.'
              : 'Loading prices…'}
        </p>
      </div>
    </section>
  );
}

function TrackSection() {
  const assets = trpc.swap.assets.useQuery(undefined, { staleTime: 30_000 });
  const settings = assets.data?.settings ?? DEFAULT_PUBLIC_SETTINGS;

  return (
    <section id="track" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
        <div className="panel grid gap-8 p-6 sm:gap-10 sm:p-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="label">Track an order</span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em]">Already sent your USDT?</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-mute">
              Enter your order ID to watch detection, bridging and delivery in real time. Every order ID
              appears on its deposit screen.
            </p>
          </div>
          <div>
            <TrackForm />
            <p className="mt-5 text-[12.5px] leading-relaxed text-mute">
              Fees: a small service fee plus the network fee, shown on every rate. Minimum{' '}
              {formatUsd(settings.minAmountUsd, true).replace('.00', '')}, maximum{' '}
              {formatUsd(settings.maxAmountUsd, true).replace('.00', '')} per order.
            </p>
            {assets.data && !assets.data.live ? (
              <p className="mt-2 text-[12px] leading-relaxed text-dim">
                Prototype build: settlement is simulated and deposit addresses are generated for
                demonstration. Do not send real funds.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Markets />
        <TrackSection />
      </main>
      <SiteFooter />
    </div>
  );
}
