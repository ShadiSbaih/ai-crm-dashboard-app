const EMPTY_LEADS: Lead[] = [];
import type { Lead } from '@crm/contracts';
import {
  ChevronRight,
  Coins,
  Download,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '../../shared/common/ConfirmDialog';
import { EmptyState } from '../../shared/common/EmptyState';
import { PageHeader } from '../../shared/common/PageHeader';
import {
  LEAD_PRIORITIES,
  LEAD_SOURCES,
  LEAD_STAGES,
  PRIORITY_STYLES,
  STAGE_STYLES,
} from '../../shared/lib/constants';
import { currency, relative } from '../../shared/lib/format';
import { cn } from '../../shared/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dropdown,
  DropdownItem,
  Spinner,
} from '../../shared/ui/index';
import { Filter, SortTh, StageChip, StatTile, ViewToggle } from './components/LeadControls';
import { LeadDrawer } from './components/LeadDrawer';
import { LeadFormDialog } from './components/LeadFormDialog';
import { LeadGridCard } from './components/LeadGridCard';
import { useLeadMutations, useLeadsQuery } from './hooks';

export default function Leads() {
  const leadMutations = useLeadMutations();
  const query = useLeadsQuery();
  const leads = query.isPending ? null : (query.data ?? EMPTY_LEADS);
  const [filters, setFilters] = useState({ status: '', priority: '', source: '', search: '' });
  const [sort, setSort] = useState({ key: 'updatedAt', dir: 'desc' });
  const [selected, setSelected] = useState(() => new Set<string>());
  const [view, setView] = useState('table'); // "table" | "grid"

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [toDelete, setToDelete] = useState<Lead | null>(null); // single lead
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    void query.refetch();
    setSelected(new Set<string>());
  };

  /* ── Derived data ─────────────────────────────────────────────────── */
  // Counts per stage drive the quick-filter chips (independent of the active
  // stage filter so the numbers stay stable).
  const stageCounts = useMemo(() => {
    const c: Record<string, number> = { All: leads?.length || 0 };
    LEAD_STAGES.forEach((s) => (c[s] = 0));
    (leads || []).forEach((l) => (c[l.status] = (c[l.status] || 0) + 1));
    return c;
  }, [leads]);

  const kpis = useMemo(() => {
    const list = leads || [];
    const open = list.filter((l) => l.status !== 'Won' && l.status !== 'Lost');
    const openValue = open.reduce((s, l) => s + (l.value || 0), 0);
    const wonValue = list.filter((l) => l.status === 'Won').reduce((s, l) => s + (l.value || 0), 0);
    const total = list.reduce((s, l) => s + (l.value || 0), 0);
    return {
      count: list.length,
      openValue,
      wonValue,
      avg: list.length ? Math.round(total / list.length) : 0,
    };
  }, [leads]);

  const filtered = useMemo(() => {
    if (!leads) return [];
    return leads.filter((l) => {
      if (filters.status && l.status !== filters.status) return false;
      if (filters.priority && l.priority !== filters.priority) return false;
      if (filters.source && l.source !== filters.source) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        return (
          l.name?.toLowerCase().includes(q) ||
          l.company?.toLowerCase().includes(q) ||
          l.email?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [leads, filters]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const { key, dir } = sort;
    arr.sort((a, b) => {
      let av, bv;
      if (key === 'name') {
        av = a.name?.toLowerCase() || '';
        bv = b.name?.toLowerCase() || '';
      } else if (key === 'value') {
        av = a.value || 0;
        bv = b.value || 0;
      } else {
        av = new Date(a.updatedAt).getTime();
        bv = new Date(b.updatedAt).getTime();
      }
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [filtered, sort]);

  const filtersActive = filters.status || filters.priority || filters.source || filters.search;

  /* ── Handlers ─────────────────────────────────────────────────────── */
  const toggleSort = (key: string) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'name' ? 'asc' : 'desc' },
    );

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (lead: Lead) => {
    setDrawerLead(null);
    setEditing(lead);
    setFormOpen(true);
  };

  const toggleRow = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allVisibleSelected = sorted.length > 0 && sorted.every((l) => selected.has(l.id));
  const toggleAll = () =>
    setSelected(allVisibleSelected ? new Set() : new Set(sorted.map((l) => l.id)));

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await leadMutations.remove.mutateAsync(toDelete.id);
      toast.success('Lead deleted');
      setToDelete(null);
      setDrawerLead(null);
      load();
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    setDeleting(true);
    try {
      await Promise.all([...selected].map((id) => leadMutations.remove.mutateAsync(id)));
      toast.success(`${selected.size} leads deleted`);
      setBulkOpen(false);
      load();
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  /* Export to CSV. If rows are checked, export just those; otherwise export
     the current filtered + sorted view. */
  const exportCSV = () => {
    const rows = selected.size > 0 ? sorted.filter((l) => selected.has(l.id)) : sorted;
    if (!rows.length) {
      toast.error('Nothing to export');
      return;
    }
    const headers = [
      'Name',
      'Company',
      'Email',
      'Phone',
      'Stage',
      'Priority',
      'Source',
      'Value',
      'Created',
      'Updated',
    ];
    // Escape values containing commas, quotes or newlines per RFC 4180.
    const esc = (v: string | number) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const day = (d: string) => (d ? new Date(d).toISOString().slice(0, 10) : '');
    const lines = [headers.join(',')];
    rows.forEach((l) =>
      lines.push(
        [
          l.name,
          l.company,
          l.email,
          l.phone,
          l.status,
          l.priority,
          l.source,
          l.value,
          day(l.createdAt),
          day(l.updatedAt),
        ]
          .map(esc)
          .join(','),
      ),
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} ${rows.length === 1 ? 'lead' : 'leads'}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Leads" subtitle="Track and qualify every opportunity.">
        <Button variant="outline" onClick={exportCSV}>
          <Download className="h-4 w-4" /> Export
        </Button>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Add lead
        </Button>
      </PageHeader>

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={Users}
          tint="bg-brand-50 text-brand-600"
          label="Total leads"
          value={kpis.count}
        />
        <StatTile
          icon={TrendingUp}
          tint="bg-sky-50 text-sky-600"
          label="Open pipeline"
          value={currency(kpis.openValue, { compact: true })}
        />
        <StatTile
          icon={Trophy}
          tint="bg-emerald-50 text-emerald-600"
          label="Won value"
          value={currency(kpis.wonValue, { compact: true })}
        />
        <StatTile
          icon={Coins}
          tint="bg-violet-50 text-violet-600"
          label="Avg deal size"
          value={currency(kpis.avg, { compact: true })}
        />
      </div>

      {/* Toolbar */}
      <Card className="space-y-4 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search by name, company or email…"
              className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:flex">
            <Filter
              value={filters.priority}
              onChange={(v) => setFilters({ ...filters, priority: v })}
              all="All priority"
              options={LEAD_PRIORITIES}
            />
            <Filter
              value={filters.source}
              onChange={(v) => setFilters({ ...filters, source: v })}
              all="All sources"
              options={LEAD_SOURCES}
            />
          </div>
        </div>

        {/* Stage quick-filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          <StageChip
            label="All"
            count={stageCounts.All}
            active={!filters.status}
            onClick={() => setFilters({ ...filters, status: '' })}
          />
          {LEAD_STAGES.map((s) => (
            <StageChip
              key={s}
              label={s}
              count={stageCounts[s]}
              dot={STAGE_STYLES[s]?.dot}
              active={filters.status === s}
              onClick={() => setFilters({ ...filters, status: s })}
            />
          ))}

          <div className="ml-auto flex items-center gap-3">
            {filtersActive && (
              <button
                onClick={() => setFilters({ status: '', priority: '', source: '', search: '' })}
                className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft transition hover:text-ink"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
            <span className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">{sorted.length}</span> of{' '}
              {leads?.length ?? 0}
            </span>
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>
      </Card>

      {/* Results — table or card grid */}
      {leads === null ? (
        <Card>
          <Spinner />
        </Card>
      ) : sorted.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No leads found"
            description={
              filtersActive ? 'Try adjusting your filters.' : 'Add your first lead to get started.'
            }
            action={
              <Button onClick={openNew}>
                <Plus className="h-4 w-4" /> Add lead
              </Button>
            }
          />
        </Card>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((l) => (
            <LeadGridCard
              key={l.id}
              lead={l}
              selected={selected.has(l.id)}
              onToggle={() => toggleRow(l.id)}
              onOpen={() => setDrawerLead(l)}
              onEdit={openEdit}
              onDelete={setToDelete}
            />
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/40">
                <tr className="text-left text-xs uppercase tracking-wide text-ink-soft">
                  <th className="w-12 pl-6">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                      className="h-4 w-4 rounded border-line accent-brand-600"
                      aria-label="Select all"
                    />
                  </th>
                  <SortTh label="Lead" k="name" sort={sort} onSort={toggleSort} />
                  <th className="px-6 py-3.5 font-medium">Stage</th>
                  <th className="px-6 py-3.5 font-medium">Priority</th>
                  <th className="px-6 py-3.5 font-medium">Source</th>
                  <SortTh label="Value" k="value" sort={sort} onSort={toggleSort} align="right" />
                  <SortTh label="Updated" k="updatedAt" sort={sort} onSort={toggleSort} />
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((l) => {
                  const stage = STAGE_STYLES[l.status] || STAGE_STYLES.New;
                  const isSel = selected.has(l.id);
                  return (
                    <tr
                      key={l.id}
                      onClick={() => setDrawerLead(l)}
                      className={cn(
                        'group cursor-pointer border-b border-line last:border-0 transition',
                        isSel ? 'bg-brand-50/50' : 'hover:bg-surface-muted/50',
                      )}
                    >
                      <td className="pl-6" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSel}
                          onChange={() => toggleRow(l.id)}
                          className="h-4 w-4 rounded border-line accent-brand-600"
                          aria-label={`Select ${l.name}`}
                        />
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={l.name} size="sm" />
                          <div>
                            <p className="font-medium text-ink">{l.name}</p>
                            <p className="text-xs text-ink-soft">{l.company || l.email || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge className={stage.badge} dot={stage.dot}>
                          {l.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge className={PRIORITY_STYLES[l.priority]}>{l.priority}</Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-soft">
                          {l.source}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-ink">
                        {currency(l.value)}
                      </td>
                      <td className="px-6 py-3.5 text-ink-soft">{relative(l.updatedAt)}</td>
                      <td className="px-6 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <ChevronRight className="h-4 w-4 text-ink-soft/0 transition group-hover:text-ink-soft/60" />
                          <Dropdown
                            trigger={
                              <button
                                aria-label="Lead actions"
                                className="rounded-lg p-1.5 text-ink-soft transition hover:bg-surface-muted"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </button>
                            }
                          >
                            <DropdownItem onClick={() => openEdit(l)}>
                              <Pencil className="h-4 w-4" /> Edit
                            </DropdownItem>
                            <DropdownItem danger onClick={() => setToDelete(l)}>
                              <Trash2 className="h-4 w-4" /> Delete
                            </DropdownItem>
                          </Dropdown>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Floating bulk action bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-line bg-surface px-3 py-2 shadow-[var(--shadow-pop)] animate-fade-up">
          <span className="pl-2 text-sm font-medium text-ink">{selected.size} selected</span>
          <button
            onClick={() => setSelected(new Set())}
            className="text-sm text-ink-soft transition hover:text-ink"
          >
            Clear
          </button>
          <Button size="sm" variant="danger" onClick={() => setBulkOpen(true)}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      )}

      {/* Dialogs / drawer */}
      <LeadFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        lead={editing}
        onSaved={load}
      />
      <LeadDrawer
        open={Boolean(drawerLead)}
        onClose={() => setDrawerLead(null)}
        lead={drawerLead}
        onEdit={openEdit}
        onDelete={setToDelete}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this lead?"
        description={`"${toDelete?.name}" will be permanently removed.`}
      />
      <ConfirmDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onConfirm={confirmBulkDelete}
        loading={deleting}
        title={`Delete ${selected.size} leads?`}
        description="These leads will be permanently removed. This can't be undone."
      />
    </div>
  );
}
