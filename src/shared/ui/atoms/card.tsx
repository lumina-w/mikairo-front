import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

/** Surface container: `bg-surface border rounded-card`, padding 16 (12 when compact). */
export function Card({
  compact = false,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { compact?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-card border border-border bg-surface',
        compact ? 'p-3' : 'p-4',
        className,
      )}
      {...props}
    />
  );
}
