import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/cn';

export function TrackForm({ className }: { className?: string }) {
  const [, navigate] = useLocation();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const id = value.trim().toUpperCase();
    if (!/^(?:FCH|PHC)-[0-9A-Z]{4,18}$/.test(id)) {
      setError('Order IDs look like PHC-XXXXXXXXXX.');
      return;
    }
    setError(null);
    navigate(`/order/${id}`);
  };

  return (
    <form onSubmit={submit} className={cn('w-full', className)} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="track-id" className="sr-only">
          Order ID
        </label>
        <input
          id="track-id"
          className="field-mono h-12 flex-1"
          placeholder="PHC-7QK2M9XA4B"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="characters"
        />
        <button type="submit" className="btn-ghost h-12 shrink-0 px-5">
          <Search className="h-4 w-4" />
          Track order
        </button>
      </div>
      {error ? <p className="mt-2 text-[13px] text-danger">{error}</p> : null}
    </form>
  );
}
