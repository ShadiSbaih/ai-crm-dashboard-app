import type { LucideIcon } from 'lucide-react';
import { LayoutGrid, Table2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../../shared/lib/utils';
import { Card } from '../../../shared/ui/index';
export function StatTile({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: LucideIcon;
  label: ReactNode;
  value: ReactNode;
  tint: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div
          className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', tint)}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-ink-soft">{label}</p>
          <p className="font-display text-lg font-bold text-ink">{value}</p>
        </div>
      </div>
    </Card>
  );
}

export function TagChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
        active
          ? 'border-transparent bg-brand-600 text-white shadow-sm'
          : 'border-line bg-surface text-ink-soft hover:text-ink hover:bg-surface-muted',
      )}
    >
      {label}
      <span
        className={cn(
          'rounded-full px-1.5 text-xs font-semibold',
          active ? 'bg-white/20 text-white' : 'bg-surface-muted text-ink-soft',
        )}
      >
        {count}
      </span>
    </button>
  );
}

export function ViewToggle({
  view,
  onChange,
}: {
  view: string;
  onChange: (value: string) => void;
}) {
  const options = [
    { value: 'grid', icon: LayoutGrid, label: 'Card view' },
    { value: 'table', icon: Table2, label: 'Table view' },
  ];
  return (
    <div className="flex items-center gap-1 rounded-full border border-line bg-surface-muted p-1">
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          title={label}
          aria-label={label}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full transition',
            view === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
