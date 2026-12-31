import { Logo } from './Logo';

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-9 px-5 pb-10 pt-9 sm:px-8 sm:gap-x-10 sm:py-12 md:grid-cols-[1.4fr_1fr_1fr] md:gap-12 md:py-14">
        <div className="col-span-2 max-w-sm md:col-span-1">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mute">
            Stablecoins in, privacy coins out. One deposit address, a live quote, and every stage of the
            transfer tracked live.
          </p>
        </div>
        <div>
          <h3 className="label">Product</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li><a href="/#swap" className="text-ink/80 hover:text-ink">Swap</a></li>
            <li><a href="/#how" className="text-ink/80 hover:text-ink">How it works</a></li>
            <li><a href="/#markets" className="text-ink/80 hover:text-ink">Markets</a></li>
            <li><a href="/#track" className="text-ink/80 hover:text-ink">Track an order</a></li>
          </ul>
        </div>
        <div>
          <h3 className="label">Legal</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li><a href="/terms" className="text-ink/80 hover:text-ink">Terms of Use</a></li>
            <li><a href="/privacy" className="text-ink/80 hover:text-ink">Privacy Policy</a></li>
            <li><a href="/compliance" className="text-ink/80 hover:text-ink">Compliance Policy</a></li>
            <li><a href="/compliance#providers" className="text-ink/80 hover:text-ink">Providers</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-6 text-[12.5px] text-dim sm:px-8">
          <p>© {new Date().getFullYear()} phetch</p>
          <div className="flex items-center">
            <a
              href="https://x.com/phetchapp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="phetch on X"
              title="X (@phetchapp)"
              className="-my-4 flex h-8 w-8 items-center justify-center rounded-full text-mute transition-colors hover:bg-white/[0.06] hover:text-ink"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[15px] w-[15px]" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://discord.gg/ECndQGyhTn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="phetch on Discord"
              title="Discord"
              className="-my-4 flex h-8 w-8 items-center justify-center rounded-full text-mute transition-colors hover:bg-white/[0.06] hover:text-ink"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="currentColor">
                <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
