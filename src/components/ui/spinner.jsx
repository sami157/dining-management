import { cn } from '@/lib/utils';

export function Spinner({ className, label = 'Loading' }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-block animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em]', className)}
    />
  );
}
