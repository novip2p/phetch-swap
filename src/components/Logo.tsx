import { cn } from '@/lib/cn';

/** Pixel-bone mark: the owner's artwork on a dark tile with a lime hairline. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-lime/30 bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]',
        className,
      )}
      aria-hidden="true"
    >
      <img
        src="/phetch-mark.png"
        alt=""
        width={256}
        height={147}
        className="w-[74%] [image-rendering:pixelated]"
        draggable={false}
      />
    </span>
  );
}

export function Logo({ className, href = '/', suffix }: { className?: string; href?: string; suffix?: string }) {
  return (
    <a href={href} className={cn('inline-flex items-center gap-2.5', className)} aria-label="phetch home">
      <LogoMark />
      <span className="font-display text-[21px] font-semibold lowercase leading-none tracking-tight">phetch</span>
      {suffix ? (
        <span className="rounded-md border border-line bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-mute">
          {suffix}
        </span>
      ) : null}
    </a>
  );
}
