import type { LucideIcon } from 'lucide-react';
import { ChevronDown, ChevronUp, LayoutGrid, Table2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../../shared/lib/utils';
import { Card, Select } from '../../../shared/ui/index';
export function ViewToggle({
  view,
  onChange,
}: {
  view: string;
  onChange: (value: string) => void;
}) {
  const options = [
    { value: 'table', icon: Table2, label: 'Table view' },
    { value: 'grid', icon: LayoutGrid, label: 'Card view' },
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

export function StageChip({
  label,
  count,
  dot,
  active,
  onClick,
}: {
  label: string;
  count: number;
  dot?: string;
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
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-white' : dot)} />}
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

export function SortTh({
  label,
  k,
  sort,
  onSort,
  align = 'left',
}: {
  label: string;
  k: string;
  sort: { key: string; dir: string };
  onSort: (key: string) => void;
  align?: 'left' | 'right';
}) {
  const active = sort.key === k;
  return (
    <th className={cn('px-6 py-3.5 font-medium', align === 'right' && 'text-right')}>
      <button
        onClick={() => onSort(k)}
        className={cn(
          'inline-flex items-center gap-1 transition hover:text-ink',
          active && 'text-ink',
        )}
      >
        {label}
        <span className="text-ink-soft">
          {active ? (
            sort.dir === 'asc' ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )
          ) : (
            <ChevronDown className="h-3.5 w-3.5 opacity-30" />
          )}
        </span>
      </button>
    </th>
  );
}

export function Filter({
  value,
  onChange,
  all,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  all: string;
  options: readonly string[];
}) {
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} className="lg:w-40">
      <option value="">{all}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </Select>
  );
}
