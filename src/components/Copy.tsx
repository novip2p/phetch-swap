import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { copyText } from '@/lib/format';

export function CopyButton({
  value,
  label,
  className,
  iconClassName,
}: {
  value: string;
  label?: string;
  className?: string;
  iconClassName?: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    const ok = await copyText(value);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? 'Copied' : label ? `Copy ${label.toLowerCase()}` : 'Copy to clipboard'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg text-mute transition-colors hover:bg-white/[0.06] hover:text-ink',
        label ? 'h-9 px-3 text-[13px]' : 'h-9 w-9 justify-center',
        className,
      )}
    >
      {copied ? <Check className={cn('h-4 w-4 text-lime', iconClassName)} /> : <Copy className={cn('h-4 w-4', iconClassName)} />}
      {label ? <span>{copied ? 'Copied' : label}</span> : null}
    </button>
  );
}

export function AddressChip({
  value,
  className,
  wrap = false,
}: {
  value: string;
  className?: string;
  wrap?: boolean;
}) {
  return (
    <div className={cn('flex items-center gap-1.5 rounded-xl border border-line bg-black/30 py-1.5 pl-3.5 pr-1.5', className)}>
      <span
        className={cn(
          'min-w-0 flex-1 font-mono text-[13px] leading-relaxed text-ink/90',
          wrap ? 'break-all' : 'break-all md:truncate',
        )}
      >
        {value}
      </span>
      <CopyButton value={value} className="shrink-0" />
    </div>
  );
}
