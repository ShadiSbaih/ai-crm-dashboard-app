import type { Lead, Overview, PipelineStats } from '@crm/contracts';
import { LEAD_STAGES } from '@crm/contracts';
import { Injectable } from '@nestjs/common';
import { ContactService } from '../contacts/contact.service.js';
import { LeadService } from '../leads/lead.service.js';
import { TaskService } from '../tasks/task.service.js';
export function pipelineStats(leads: Lead[]): PipelineStats {
  const stages: PipelineStats['stages'] = {};
  let totalPipelineValue = 0;
  for (const lead of leads) {
    const bucket = (stages[lead.status] ??= { count: 0, value: 0 });
    bucket.count++;
    bucket.value += lead.value || 0;
    totalPipelineValue += lead.value || 0;
  }
  const won = stages.Won?.count || 0;
  const closed = won + (stages.Lost?.count || 0);
  return {
    totalLeads: leads.length,
    totalPipelineValue,
    winRate: closed ? Math.round((won / closed) * 100) : 0,
    stages,
  };
}
@Injectable()
export class AnalyticsService {
  constructor(
    private readonly leads: LeadService,
    private readonly contacts: ContactService,
    private readonly tasks: TaskService,
  ) {}
  async overview(owner: string): Promise<Overview> {
    const [leads, totalContacts, openTasks] = await Promise.all([
      this.leads.list(owner),
      this.contacts.count(owner),
      this.tasks.countOpen(owner),
    ]);
    const stats = pipelineStats(leads);
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][
          date.getMonth()
        ],
        leads: 0,
        won: 0,
      };
    });
    for (const lead of leads) {
      const date = new Date(lead.createdAt);
      const point = months.find((item) => item.key === `${date.getFullYear()}-${date.getMonth()}`);
      if (point) {
        point.leads++;
        if (lead.status === 'Won') point.won += lead.value || 0;
      }
    }
    return {
      stats: {
        revenueWon: stats.stages.Won?.value || 0,
        pipelineValue: stats.totalPipelineValue,
        totalLeads: leads.length,
        totalContacts,
        openTasks,
        conversionRate: stats.winRate,
      },
      pipeline: LEAD_STAGES.map((stage) => ({
        stage,
        count: stats.stages[stage]?.count || 0,
        value: stats.stages[stage]?.value || 0,
      })),
      trend: months.map(({ month, leads, won }) => ({ month, leads, won })),
      recentLeads: [...leads]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6)
        .map(({ id, name, company, status, value, updatedAt }) => ({
          id,
          name,
          company,
          status,
          value,
          updatedAt,
        })),
    };
  }
}
