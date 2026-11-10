import { Bell, Plus, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

/** Reminder time pill with a remove button (Inputs: TimeChip). */
export function TimeChip({
  time,
  removeLabel,
  onRemove,
}: {
  time: string;
  removeLabel: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex h-tap flex-none items-center gap-1.5 rounded-full border border-border bg-surface pr-1.5 pl-3 text-sm font-medium text-ink tabular-nums">
      <Bell size={16} strokeWidth={1.75} aria-hidden="true" className="text-ink-2" />
      {time}
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className="inline-flex size-8 items-center justify-center rounded-full text-ink-2 hover:bg-sunken focus-visible:outline-2 focus-visible:outline-primary"
      >
        <X size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </span>
  );
}

/** Dashed "+ Add time" chip. */
export function AddTimeChip({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-tap flex-none items-center gap-1.5 rounded-full border border-dashed border-border px-3.5 text-sm font-medium text-primary-text hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary',
        className,
      )}
    >
      <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
      {label}
    </button>
  );
}
