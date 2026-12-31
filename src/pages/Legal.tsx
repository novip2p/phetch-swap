import { useEffect, type ReactNode } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const LEGAL_PAGES = [
  { href: '/terms', title: 'Terms of Use' },
  { href: '/privacy', title: 'Privacy Policy' },
  { href: '/compliance', title: 'Compliance Policy' },
] as const;

export const RESTRICTED_PLACES =
  'Cuba, Iran, North Korea, Crimea, Donetsk, Luhansk, Kherson or Zaporizhzhia';

const EFFECTIVE = '24 December 2026';
const SUPPORT = 'support@phetch.app';
const COMPLIANCE = 'compliance@phetch.app';

function LegalShell({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · phetch`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-5 py-20 sm:px-8 sm:py-28">
          <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-lime">Legal</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em]">{title}</h1>
          <p className="mt-2 font-mono text-[12.5px] text-dim">Effective {EFFECTIVE}</p>
          <nav aria-label="Policies" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px]">
            {LEGAL_PAGES.map((page) => (
              <a key={page.href} href={page.href} className="text-ink/80 underline decoration-line underline-offset-4 hover:text-ink">
                {page.title}
              </a>
            ))}
          </nav>
          <div className="mt-8 text-[15px] leading-relaxed text-mute">{intro}</div>
          <div className="mt-4 space-y-8">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-mute">{children}</div>
    </section>
  );
}

function Mail({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
      {address}
    </a>
  );
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
      {children}
    </a>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
    >
      {children}
    </a>
  );
}

export function Terms() {
  return (
    <LegalShell
      title="Terms of Use"
      intro={
        <p>
          These Terms apply to every swap you create on phetch and work together with our{' '}
          <A href="/compliance">Compliance Policy</A> and <A href="/privacy">Privacy Policy</A>.
        </p>
      }
    >
      <Section title="Who may use phetch">
        <p>
          You may use phetch only if you are at least 18 years old, you act for yourself and not on
          behalf of anyone else, you are not a person or entity subject to sanctions, and you are not
          located, resident or acting from a Restricted Territory: {RESTRICTED_PLACES}.
        </p>
      </Section>
      <Section title="Accepting these Terms">
        <p>
          By using phetch, and in particular by sending funds to a deposit address phetch shows you,
          you accept these Terms, the Compliance Policy and the Privacy Policy. If you do not accept
          them, do not send funds.
        </p>
      </Section>
      <Section title="The service">
        <p>
          phetch is a front end for crypto to crypto swaps. You choose a USDT network, an amount and
          the address that receives your coins. phetch then creates the swap with one of our swap
          partners and shows you their deposit address and QR code. Settlement is carried out by the
          partner. phetch does not hold your funds.
        </p>
        <p>
          Send the exact amount shown, on the network shown, within the deposit window. Funds sent on
          the wrong network, to the wrong amount, or after the window may not be swapped and are
          handled under the partner's refund process. phetch sells crypto for crypto only and does not
          accept fiat payment.
        </p>
      </Section>
      <Section title="Quotes">
        <p>
          A quote is an estimate based on live rates and is not a promise of a fixed price. Floating
          rates follow the market until your deposit is confirmed. The final amount you receive
          depends on the partner and the market at execution and can differ from the quote, usually by
          very little.
        </p>
      </Section>
      <Section title="Compliance checks">
        <p>
          Our swap partners apply their own anti-money laundering, sanctions and fraud checks to each
          order. If a partner flags an order, it may ask for information or identity verification
          before it swaps or refunds, or it may decline the swap. phetch cannot override a partner's
          decision. Funds linked to sanctioned persons or addresses are not returned but blocked and
          reported as the law requires, as described in the <A href="/compliance">Compliance Policy</A>.
        </p>
      </Section>
      <Section title="Refunds">
        <p>
          If a swap cannot complete, the partner returns your funds to the refund address you gave. If
          you did not give one, the order page asks you for one. Keep your order link: it is how you
          follow the order and supply a refund address.
        </p>
      </Section>
      <Section title="Prohibited uses">
        <p>
          You may not use phetch to launder money, finance terrorism, commit fraud or evade
          sanctions, to buy from illegal markets, to trade on behalf of a sanctioned person, or to get
          around the restrictions on Restricted Territories, for example with a VPN or proxy.
        </p>
      </Section>
      <Section title="Fees">
        <p>
          The service fee and network fee for each swap are shown before you confirm, and the output
          estimate already reflects them. The network fee of your own deposit transaction is paid by
          you on your side.
        </p>
      </Section>
      <Section title="Completed swaps are final">
        <p>
          Blockchain transfers cannot be reversed. Once your coins have been sent to the address you
          gave, phetch and its partners cannot reverse the swap or recover funds sent to a wrong
          address. Check the receiving address before you send.
        </p>
      </Section>
      <Section title="No advice">
        <p>
          Nothing on phetch is financial, investment, tax or legal advice. Crypto prices are volatile
          and you can lose value. Only swap what you can afford to hold.
        </p>
      </Section>
      <Section title="Availability and liability">
        <p>
          phetch is provided as is and may change, pause or stop at any time. To the extent the law
          allows, phetch is not liable for losses caused by market movements, by delays or failures
          of blockchains, wallets or third-party services including our swap partners, or by an
          address, network or amount you entered. phetch's total liability for an order never exceeds
          the amount deposited for that order.
        </p>
      </Section>
      <Section title="Changes to these Terms">
        <p>
          We may update these Terms. The version published on this page when you send a deposit
          applies to that order.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          Questions about these Terms go to <Mail address={SUPPORT} />. Questions about compliance or
          legal requests go to <Mail address={COMPLIANCE} />.
        </p>
      </Section>
    </LegalShell>
  );
}

export function Privacy() {
  return (
    <LegalShell
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what phetch collects when you use phetch.app and why. It works
          together with our <A href="/terms">Terms of Use</A> and <A href="/compliance">Compliance
          Policy</A>.
        </p>
      }
    >
      <Section title="What we collect">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>For each order: the receiving address, the refund address if you give one, the network and amount, and the order's status and transaction hashes.</li>
          <li>Like any website, our servers receive your IP address and basic browser details when you load a page or create an order.</li>
          <li>Aggregate, anonymous visit statistics about how the site is used.</li>
        </ul>
        <p>phetch does not ask for your name, email or an account, and does not collect payment card data.</p>
      </Section>
      <Section title="Why we use it">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To create, run and let you track your swaps.</li>
          <li>To meet anti-money laundering, sanctions and other legal obligations, and to block access from Restricted Territories.</li>
          <li>To prevent abuse, fraud and attacks on the service.</li>
        </ul>
      </Section>
      <Section title="Who receives it">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>The swap partner that settles your order. It receives the addresses, amounts and your IP address for its own compliance checks.</li>
          <li>The service that hosts and protects the site.</li>
          <li>Authorities, on valid legal process, and others where the law requires disclosure.</li>
          <li>A geolocation service that maps IP addresses to a country so we can block Restricted Territories.</li>
        </ul>
        <p>We do not sell your data and do not use it for advertising.</p>
      </Section>
      <Section title="How long we keep it">
        <p>
          Order records are kept for as long as needed to run refunds and disputes and to meet legal
          record-keeping duties, then deleted or anonymised. IP addresses used for geolocation are
          held in memory briefly and are not stored with your order.
        </p>
      </Section>
      <Section title="Public blockchains">
        <p>
          Deposits and payouts are blockchain transactions. What a public chain records is public, and
          phetch cannot change or delete it.
        </p>
      </Section>
      <Section title="Your choices">
        <p>
          You can ask what we hold about an order and ask us to correct or delete it, except where we
          must keep it by law. Write to <Mail address={COMPLIANCE} />.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          Privacy questions go to <Mail address={COMPLIANCE} />.
        </p>
      </Section>
    </LegalShell>
  );
}

export function Compliance() {
  return (
    <LegalShell
      title="Compliance Policy"
      intro={
        <p>
          This page summarises phetch's Compliance Policy in plain English. phetch complies with
          anti-money laundering, counter-terrorist financing and sanctions law. If this summary and
          the full policy differ, the full policy applies. It works together with our{' '}
          <A href="/terms">Terms of Use</A> and <A href="/privacy">Privacy Policy</A>.
        </p>
      }
    >
      <Section title="Where phetch is not available">
        <p>
          phetch is not available in {RESTRICTED_PLACES}, or to sanctioned persons anywhere. Access
          from these places is blocked. Using a VPN or any other means to get around these
          restrictions is a breach of the Compliance Policy. If you are one of these people, do not
          use phetch or send funds.
        </p>
      </Section>
      <Section title="Who we do not serve">
        <p>
          phetch does not knowingly serve anyone who is under 18, anyone on a sanctions list
          (including OFAC, the United Nations, the European Union and the United Kingdom), anyone
          acting on their behalf, or anyone who is the subject of a law enforcement request to
          restrict access.
        </p>
      </Section>
      <Section title="Every order is checked">
        <p>
          Settlement is carried out by our swap partners, and each of them applies its own
          anti-money laundering, sanctions and fraud screening before it swaps or refunds an order.
          A partner may ask you for information or identity verification if an order is flagged, and
          may decline it. If an order fails a check, it is normally returned to your refund address
          once you provide one. Where sanctions law or a legal order requires it, funds are blocked
          and reported instead of refunded.
        </p>
      </Section>
      <Section title="Swap providers" id="providers">
        <p>
          phetch does not swap coins itself. Each order is settled by one of our swap partners:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>StealthEX (<Ext href="https://stealthex.io">stealthex.io</Ext>)</li>
          <li>SimpleSwap (<Ext href="https://simpleswap.io">simpleswap.io</Ext>)</li>
        </ul>
        <p>
          We may add or remove partners over time. The order page always shows which partner is
          settling your swap, and that partner's own terms, privacy policy and compliance checks
          apply to it.
        </p>
      </Section>
      <Section title="Prohibited transactions">
        <p>You may not use phetch to:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>launder money or move the proceeds of crime;</li>
          <li>finance terrorism or any organisation subject to sanctions;</li>
          <li>commit fraud, scams or ransomware payments;</li>
          <li>buy from darknet markets or other illegal markets;</li>
          <li>trade for, or on behalf of, a sanctioned person;</li>
          <li>evade the restrictions on Restricted Territories, for example with a VPN.</li>
        </ul>
      </Section>
      <Section title="Legal requests">
        <p>
          phetch cooperates with law enforcement and regulators where the law requires it, keeps the
          records the law requires, and reports suspicious activity where it must. Requests and
          orders from authorities go to <Mail address={COMPLIANCE} />. Urgent requests about an
          active theft are handled with priority.
        </p>
      </Section>
      <Section title="Questions">
        <p>
          Questions about this policy, or about a swap that was held or refused, go to{' '}
          <Mail address={COMPLIANCE} />.
        </p>
      </Section>
    </LegalShell>
  );
}
