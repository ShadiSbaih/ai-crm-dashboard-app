import type { LeadStage, ReorderItem } from '@crm/contracts';
import type { DragEndEvent, DragOverEvent, UniqueIdentifier } from '@dnd-kit/core';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { DollarSign, Layers, Target, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../shared/common/PageHeader';
import { PIPELINE_STAGES } from '../../shared/lib/constants';
import { currency } from '../../shared/lib/format';
import { Spinner } from '../../shared/ui/index';
import { useLeadMutations, useLeadsQuery } from '../leads/hooks';
import { Column, LeadCard } from './components/BoardColumn';
import { StatTile } from './components/StatTile';
import { Board, toBoard } from './model';

export default function Pipeline() {
  const leadMutations = useLeadMutations();
  const query = useLeadsQuery();
  const [workingBoard, setBoard] = useState<Board | null>(null);
  const board = workingBoard ?? (query.isPending ? null : toBoard(query.data ?? []));
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  if (!board) return <Spinner />;

  const findContainer = (id: UniqueIdentifier): LeadStage | undefined => {
    if (PIPELINE_STAGES.some((stage) => stage === id))
      return PIPELINE_STAGES.find((stage) => stage === id);
    return PIPELINE_STAGES.find((s) => board[s].some((l) => l.id === id));
  };

  const activeLead = activeId
    ? Object.values(board)
        .flat()
        .find((l) => l.id === activeId)
    : null;

  /* Move cards between columns live as the user drags over them. */
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const from = findContainer(active.id);
    const to = findContainer(over.id);
    if (!from || !to || from === to) return;

    setBoard((previous) => {
      const prev = previous ?? board;
      const fromItems = [...prev[from]];
      const toItems = [...prev[to]];
      const idx = fromItems.findIndex((l) => l.id === active.id);
      if (idx === -1) return prev;
      const moved = { ...fromItems.splice(idx, 1)[0], status: to };
      // Insert near the hovered card (or append if hovering the column).
      const overIdx = toItems.findIndex((l) => l.id === over.id);
      toItems.splice(overIdx === -1 ? toItems.length : overIdx, 0, moved);
      return { ...prev, [from]: fromItems, [to]: toItems };
    });
  };

  /* Persist the final ordering + stage to the backend. */
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const container = findContainer(over.id);
    if (!container) return;

    const prev = board;
    const items = [...prev[container]];
    const oldIdx = items.findIndex((l) => l.id === active.id);
    const newIdx = items.findIndex((l) => l.id === over.id);
    const reordered = oldIdx !== -1 && newIdx !== -1 ? arrayMove(items, oldIdx, newIdx) : items;
    const next = { ...prev, [container]: reordered };

    setBoard(next);
    // Build the persistence payload across all affected columns.
    const updates: ReorderItem[] = [];
    PIPELINE_STAGES.forEach((stage) => {
      next[stage].forEach((l, order) => updates.push({ id: l.id, status: stage, order }));
    });
    leadMutations.reorder.mutateAsync(updates).catch(() => toast.error('Could not save pipeline'));
  };

  /* ── KPI computations ─────────────────────────────────────────────── */
  const allLeads = Object.values(board).flat();
  const totalValue = allLeads.reduce((s, l) => s + (l.value || 0), 0);
  const openDeals = allLeads.filter((l) => l.status !== 'Won' && l.status !== 'Lost');
  const wonLeads = allLeads.filter((l) => l.status === 'Won');
  const wonValue = wonLeads.reduce((s, l) => s + (l.value || 0), 0);
  const closedCount = wonLeads.length + (board.Lost?.length || 0);
  const winRate = closedCount > 0 ? Math.round((wonLeads.length / closedCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline"
        subtitle={`${allLeads.length} leads · ${currency(totalValue, { compact: true })} in play`}
      />

      {/* KPI summary strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={DollarSign}
          tint="bg-brand-50 text-brand-600"
          label="Total pipeline"
          value={currency(totalValue, { compact: true })}
        />
        <StatTile
          icon={Layers}
          tint="bg-sky-50 text-sky-600"
          label="Open deals"
          value={openDeals.length}
        />
        <StatTile
          icon={Target}
          tint="bg-emerald-50 text-emerald-600"
          label="Won value"
          value={currency(wonValue, { compact: true })}
        />
        <StatTile
          icon={TrendingUp}
          tint="bg-violet-50 text-violet-600"
          label="Win rate"
          value={`${winRate}%`}
        />
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={({ active }) => setActiveId(active.id)}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map((stage) => (
            <Column key={stage} stage={stage} leads={board[stage]} />
          ))}
        </div>

        <DragOverlay>{activeLead ? <LeadCard lead={activeLead} overlay /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}
