import { format } from 'date-fns';
import { ArrowUpRight, CalendarRange, CheckCircle2, CreditCard, Plus, Target } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { currency } from '../../shared/lib/format';
import { Badge, Card, SectionHeading, Tabs } from '../../shared/ui/index';
import { AiInsightsCard } from '../ai/components/AiInsightsCard';
import { useAuth } from '../auth/AuthContext';
import { useContactsQuery } from '../contacts/hooks';
import { useLeadsQuery } from '../leads/hooks';
import { useTasksQuery } from '../tasks/hooks';
import { BalanceChart, EngagementChart } from './components/Charts';
import {
  ActivityTable,
  DashboardSkeleton,
  LeadsBySource,
  PipelineByStage,
  TopContactsCard,
  TopDeals,
  UpcomingTasks,
} from './components/DashboardCards';
import { HeroCard } from './components/HeroCard';
import { useOverviewQuery } from './hooks';

export default function Dashboard() {
  const { user } = useAuth();
  const overview = useOverviewQuery();
  const data = overview.data;
  const { data: contacts = [] } = useContactsQuery();
  const { data: leads = [] } = useLeadsQuery();
  const { data: tasks = [] } = useTasksQuery();
  const [range, setRange] = useState('monthly');

  if (overview.isPending) return <DashboardSkeleton />;
  const stats = data?.stats ?? {
    pipelineValue: 0,
    revenueWon: 0,
    totalLeads: 0,
    totalContacts: 0,
    openTasks: 0,
    conversionRate: 0,
  };

  // A friendly trailing date-range label for the header pill.
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
  const rangeLabel = `${format(start, 'dd MMM')} – ${format(today, 'dd MMM, yyyy')}`;

  return (
    <div className="space-y-6">
      {/* Title row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.5rem]">
          Welcome Back, <span className="text-ink-soft">{user?.name?.split(' ')[0]}</span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft shadow-[var(--shadow-soft)] sm:flex">
            <CalendarRange className="h-4 w-4" />
            {rangeLabel}
          </div>
          <Link
            to="/leads"
            className="brand-gradient brand-gradient-hover inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-sm transition"
          >
            <Plus className="h-4 w-4" /> Add New Lead
          </Link>
        </div>
      </div>

      {/* Balanced 3-column composition — cards distributed so the columns end
          at roughly the same height, leaving no large vertical gaps. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* ── Left column ───────────────────────────────── */}
        <div className="space-y-5 lg:col-span-3">
          <HeroCard value={stats.pipelineValue} />

          <Card className="p-5">
            <p className="text-sm text-ink-soft">Weekly Revenue</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="font-display text-2xl font-bold text-ink">
                {currency(stats.revenueWon, { compact: true })}
              </p>
              <Badge className="bg-brand-50 text-brand-700">
                <ArrowUpRight className="h-3 w-3" /> 12.8%
              </Badge>
            </div>
          </Card>

          {/* Conversion stat */}
          <Card className="p-6">
            <SectionHeading icon={Target} title="Conversion" subtitle="Win rate" />
            <div className="mt-4 flex items-end gap-2">
              <p className="font-display text-3xl font-bold text-ink">
                {stats.conversionRate ?? 0}
                <span className="text-xl text-ink-soft">%</span>
              </p>
              <Badge className="mb-1 bg-brand-50 text-brand-700">
                <ArrowUpRight className="h-3 w-3" /> 4.1%
              </Badge>
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              {stats.totalLeads ?? 0} leads · {stats.openTasks ?? 0} open tasks
            </p>
          </Card>

          <UpcomingTasks tasks={tasks} />
          <TopContactsCard contacts={contacts} />
        </div>

        {/* ── Center column ─────────────────────────────── */}
        <div className="space-y-5 lg:col-span-6">
          <Card className="p-6">
            <SectionHeading
              icon={CreditCard}
              title="Pipeline Engagement"
              subtitle="New leads per month"
              action={
                <Tabs
                  value={range}
                  onChange={setRange}
                  tabs={[
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'annually', label: 'Annually' },
                  ]}
                />
              }
            />
            <div className="mt-4">
              <EngagementChart trend={data?.trend || []} />
            </div>
          </Card>

          <Card className="p-6">
            <SectionHeading title="Lead Activity" subtitle="Recent lead movements" to="/leads" />
            <div className="mt-4">
              <ActivityTable leads={data?.recentLeads || []} />
            </div>
          </Card>

          <PipelineByStage pipeline={data?.pipeline || []} />
        </div>

        {/* ── Right column ──────────────────────────────── */}
        <div className="space-y-5 lg:col-span-3">
          {/* Revenue / balance card */}
          <Card className="p-6">
            <SectionHeading title="Revenue Goal" subtitle="Closed-won total" to="/pipeline" />
            <p className="mt-4 text-center text-sm text-ink-soft">Total Won</p>
            <p className="text-center font-display text-3xl font-bold tracking-tight text-ink">
              {currency(stats.revenueWon)}
            </p>
            <BalanceChart trend={data?.trend || []} />
            <div className="mt-4 flex items-center gap-2">
              <Link
                to="/leads"
                className="brand-gradient brand-gradient-hover inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-white transition"
              >
                <Plus className="h-4 w-4" /> Add Lead
              </Link>
              <Link
                to="/tasks"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-line text-sm font-medium text-ink transition hover:bg-surface-muted"
              >
                <CheckCircle2 className="h-4 w-4" /> Task
              </Link>
            </div>
          </Card>

          <AiInsightsCard />
          <LeadsBySource leads={leads} />
          <TopDeals leads={leads} />
        </div>
      </div>
    </div>
  );
}
