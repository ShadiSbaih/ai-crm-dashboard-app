import type { Lead, LeadStage } from '@crm/contracts';
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Building2, GripVertical, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PRIORITY_STYLES, STAGE_STYLES } from '../../../shared/lib/constants';
import { currency } from '../../../shared/lib/format';
import { cn } from '../../../shared/lib/utils';
import { Avatar, Badge } from '../../../shared/ui/index';
import { useAiMutations } from '../../ai/hooks';
export function Column({ stage, leads }: { stage: LeadStage; leads: Lead[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const style = STAGE_STYLES[stage];
  const value = leads.reduce((s, l) => s + (l.value || 0), 0);

  return (
    <div data-testid={`pipeline-stage-${stage}`} className="flex w-80 shrink-0 flex-col">
      {/* Colored top accent bar */}
      <div className={cn('mb-2 h-1 w-full rounded-full', style.bar)} />

      {/* Column header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn('h-2.5 w-2.5 rounded-full', style.dot)} />
          <h3 className="text-sm font-semibold text-ink">{stage}</h3>
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-ink-soft shadow-sm border border-line">
            {leads.length}
          </span>
        </div>
        <span className="text-xs font-medium text-ink-soft">
          {currency(value, { compact: true })}
        </span>
      </div>

      {/* Droppable column body */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[60vh] flex-1 flex-col gap-3 rounded-3xl border-2 border-dashed border-transparent bg-surface-muted/60 p-3 transition',
          isOver && 'border-brand-300 bg-brand-50/60',
        )}
      >
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <SortableCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <p className="mt-6 text-center text-xs text-ink-soft">Drop leads here</p>
        )}
      </div>
    </div>
  );
}

export function SortableCard({ lead }: { lead: Lead }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(isDragging && 'opacity-40')}
    >
      <LeadCard lead={lead} dragHandle={{ attributes, listeners }} />
    </div>
  );
}

export function LeadCard({
  lead,
  dragHandle,
  overlay,
}: {
  lead: Lead;
  dragHandle?: { attributes: DraggableAttributes; listeners?: DraggableSyntheticListeners };
  overlay?: boolean;
}) {
  const aiMutations = useAiMutations();
  const [suggesting, setSuggesting] = useState(false);

  // AI: suggest the next best action / priority for this lead.
  const suggest = async (e: import('react').MouseEvent) => {
    e.stopPropagation();
    setSuggesting(true);
    try {
      const res = await aiMutations.leadSummary.mutateAsync({ leadId: lead.id });
      toast(`AI suggestion for ${lead.name}`, {
        description: `${res.nextBestAction} (suggested priority: ${res.suggestedPriority})`,
        duration: 7000,
      });
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err.message || 'AI unavailable');
    } finally {
      setSuggesting(false);
    }
  };

  return (
    <div
      className={cn(
        'group rounded-2xl bg-surface p-3.5 shadow-[var(--shadow-soft)] transition border border-line/60',
        overlay ? 'shadow-[var(--shadow-pop)] rotate-2' : 'hover:shadow-[var(--shadow-card)]',
      )}
    >
      {/* Name / company row + drag handle */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Avatar name={lead.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{lead.name}</p>
            <p className="flex items-center gap-1 truncate text-xs text-ink-soft">
              <Building2 className="h-3 w-3 shrink-0" />
              {lead.company || '—'}
            </p>
          </div>
        </div>
        {dragHandle && (
          <button
            {...dragHandle.attributes}
            {...dragHandle.listeners}
            className="cursor-grab text-ink-soft/50 transition hover:text-ink-soft active:cursor-grabbing"
            aria-label="Drag"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Value + priority */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-bold text-ink">{currency(lead.value)}</span>
        <Badge className={PRIORITY_STYLES[lead.priority]}>{lead.priority}</Badge>
      </div>

      {/* AI suggest button — appears on hover, hidden in DragOverlay */}
      {!overlay && (
        <button
          onClick={suggest}
          disabled={suggesting}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 py-1.5 text-xs font-medium text-brand-700 opacity-0 transition group-hover:opacity-100 hover:bg-brand-100 disabled:opacity-60"
        >
          <Sparkles className={cn('h-3.5 w-3.5', suggesting && 'animate-pulse')} />
          {suggesting ? 'Thinking…' : 'AI suggest next step'}
        </button>
      )}
    </div>
  );
}
