import { Logo } from './Logo';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-carbon/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          <a href="/#how" className="nav-link">How it works</a>
          <a href="/#markets" className="nav-link">Markets</a>
          <a href="/#track" className="nav-link">Track order</a>
        </nav>
        <a href="/#swap" className="btn-primary h-9 rounded-lg px-3.5 text-[13px]">
          Start a swap
        </a>
      </div>
    </header>
  );
}
