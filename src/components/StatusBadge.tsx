import { STATUS_META, type OrderStatus } from '@shared/status';
import { cn } from '@/lib/cn';

const TONE: Record<string, string> = {
  idle: 'border-line-strong bg-white/[0.04] text-ink/80',
  active: 'border-lime/30 bg-lime/10 text-lime',
  success: 'border-lime/40 bg-lime/15 text-lime',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  muted: 'border-line-strong bg-white/[0.04] text-mute',
};

const DOT: Record<string, string> = {
  idle: 'bg-mute',
  active: 'bg-lime animate-pulse',
  success: 'bg-lime',
  danger: 'bg-danger',
  muted: 'bg-mute',
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-medium',
        TONE[meta.tone],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT[meta.tone])} />
      {meta.label}
    </span>
  );
}
