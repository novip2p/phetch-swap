import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { cn } from '@/lib/cn';

export function QrCode({ value, size = 168, className }: { value: string; size?: number; className?: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setDataUrl(null);
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: '#07080A', light: '#FFFFFF' },
    })
      .then((result) => {
        if (alive) setDataUrl(result);
      })
      .catch(() => {
        if (alive) setDataUrl(null);
      });
    return () => {
      alive = false;
    };
  }, [value, size]);

  return (
    <div
      className={cn('rounded-2xl bg-white p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]', className)}
      style={{ width: size + 24, height: size + 24 }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="QR code of the deposit address"
          width={size}
          height={size}
          className="h-full w-full select-none"
          draggable={false}
        />
      ) : (
        <div className="skeleton h-full w-full" role="img" aria-label="Loading deposit address QR code" />
      )}
    </div>
  );
}
