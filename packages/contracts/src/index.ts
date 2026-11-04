export const LEAD_STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'] as const;
export const PIPELINE_STAGES = LEAD_STAGES;
export const LEAD_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Cold Outreach',
  'Social',
  'Event',
  'Other',
] as const;
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;
export const TASK_PRIORITIES = LEAD_PRIORITIES;
export type LeadStage = (typeof LEAD_STAGES)[number];
export type Priority = (typeof LEAD_PRIORITIES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export interface ApiResponse<T> {
  data: T;
}
export interface ListResponse<T> extends ApiResponse<T[]> {
  meta: { count: number };
}
export interface ApiErrorBody {
  error: { code: string; message: string; details?: Record<string, string[]> };
}
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'member';
  company: string;
  avatar: string;
  createdAt: string;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput extends LoginInput {
  name: string;
  company?: string;
}
export interface ProfileInput {
  name?: string;
  company?: string;
  avatar?: string;
  password?: string;
}
export interface AuthResult {
  user: User;
  token: string;
}
export interface RecordSummary {
  id: string;
  name: string;
  company: string;
}
export interface StoredRecord {
  id: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
}
export interface LeadInput {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  status?: LeadStage;
  priority?: Priority;
  source?: LeadSource;
  value?: number;
  notes?: string;
  tags?: string[];
}
export type UpdateLeadInput = Partial<LeadInput>;
export interface Lead extends StoredRecord {
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStage;
  priority: Priority;
  source: LeadSource;
  value: number;
  notes: string;
  tags: string[];
  aiSummary: string;
  aiRiskScore: number | null;
  order: number;
}
export interface LeadFilters {
  status?: LeadStage;
  priority?: Priority;
  source?: LeadSource;
  search?: string;
}
export interface ReorderItem {
  id: string;
  status: LeadStage;
  order: number;
}
export interface ReorderInput {
  updates: ReorderItem[];
}
export interface ContactInput {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  title?: string;
  tags?: string[];
  notes?: string;
  favorite?: boolean;
}
export type UpdateContactInput = Partial<ContactInput>;
export interface Contact extends StoredRecord {
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  tags: string[];
  notes: string;
  favorite: boolean;
}
export interface ContactFilters {
  search?: string;
  tag?: string;
}
export interface TaskInput {
  title: string;
  description?: string;
  dueDate?: string | null;
  status?: TaskStatus;
  priority?: Priority;
  relatedLead?: string | null;
  relatedContact?: string | null;
}
export type UpdateTaskInput = Partial<TaskInput>;
export interface Task extends StoredRecord {
  title: string;
  description: string;
  dueDate: string | null;
  status: TaskStatus;
  priority: Priority;
  relatedLead: RecordSummary | null;
  relatedContact: RecordSummary | null;
  completedAt: string | null;
}
export interface TaskFilters {
  status?: TaskStatus;
  priority?: Priority;
  relatedLead?: string;
}
export interface NoteInput {
  content: string;
  lead?: string | null;
  contact?: string | null;
  pinned?: boolean;
}
export type UpdateNoteInput = Partial<NoteInput>;
export interface Note extends StoredRecord {
  content: string;
  lead: RecordSummary | null;
  contact: RecordSummary | null;
  pinned: boolean;
}
export interface NoteFilters {
  lead?: string;
  contact?: string;
  search?: string;
}
export interface PipelineStage {
  stage: LeadStage;
  count: number;
  value: number;
}
export interface TrendPoint {
  month: string;
  leads: number;
  won: number;
}
export interface DashboardStats {
  revenueWon: number;
  pipelineValue: number;
  totalLeads: number;
  totalContacts: number;
  openTasks: number;
  conversionRate: number;
}
export type RecentLead = Pick<Lead, 'id' | 'name' | 'company' | 'status' | 'value' | 'updatedAt'>;
export interface Overview {
  stats: DashboardStats;
  pipeline: PipelineStage[];
  trend: TrendPoint[];
  recentLeads: RecentLead[];
}
export interface PipelineStats {
  totalLeads: number;
  totalPipelineValue: number;
  winRate: number;
  stages: Record<string, { count: number; value: number }>;
}
export type InlineLead = Partial<LeadInput>;
export interface LeadReference {
  leadId?: string;
  lead?: InlineLead;
}
export interface EmailInput extends LeadReference {
  purpose?: string;
  tone?: string;
}
export interface InsightsInput {
  stats?: PipelineStats;
}
export interface AiStatus {
  configured: boolean;
  model: string;
}
export interface LeadAnalysis {
  summary: string;
  riskScore: number;
  suggestedPriority: Priority;
  nextBestAction: string;
}
export interface EmailDraft {
  subject: string;
  body: string;
}
export interface SalesInsights {
  headline: string;
  insights: string[];
  recommendations: string[];
  healthScore: number;
}
