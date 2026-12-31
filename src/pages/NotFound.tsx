import { useEffect } from 'react';
import { Link } from 'wouter';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { TrackForm } from '@/components/TrackForm';

export default function NotFound() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Not found | phetch';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    if (window.location.pathname !== '/404') {
      window.location.replace('/404');
    }
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-xl px-5 py-28 sm:px-8">
          <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-lime">404</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em]">This page fetched nothing.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            The link may be wrong, or the order doesn’t exist. Start a new quote or track an order by its ID.
          </p>
          <div className="mt-8">
            <Link href="/" className="btn-primary">
              Start a swap
            </Link>
          </div>
          <div className="mt-10">
            <span className="label">Track an order</span>
            <TrackForm className="mt-3" />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
