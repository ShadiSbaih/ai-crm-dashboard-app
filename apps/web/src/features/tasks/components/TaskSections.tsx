import { cn } from '../../../shared/lib/utils';
import { Card } from '../../../shared/ui/index';
export function GroupHeader({
  label,
  count,
  labelClass,
  countClass,
}: {
  label: string;
  count: number;
  labelClass: string;
  countClass: string;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-line bg-surface-muted/30 px-5 py-2">
      <span className={cn('text-xs font-semibold uppercase tracking-wide', labelClass)}>
        {label}
      </span>
      <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', countClass)}>
        {count}
      </span>
    </div>
  );
}

export function ProgressCard({ completed, total }: { completed: number; total: number }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <Card className="px-5 py-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-ink">
          {completed} of {total} tasks done
        </span>
        <span className="text-sm font-semibold text-brand-700">{pct}%</span>
      </div>
      {/* Track */}
      <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
        {/* Fill — inline style for dynamic width, class for gradient */}
        <div
          className="h-full rounded-full bg-linear-to-r from-brand-400 to-brand-600 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </Card>
  );
}
