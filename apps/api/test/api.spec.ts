import type {
  ApiResponse,
  AuthResult,
  Contact,
  Lead,
  ListResponse,
  Note,
  Overview,
  Task,
  User,
} from '@crm/contracts';
import type { INestApplication } from '@nestjs/common';
import { BadGatewayException, ServiceUnavailableException } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import type { Connection } from 'mongoose';
import 'reflect-metadata';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { GeminiService } from '../src/ai/gemini.service.js';
import { configureApp } from '../src/common/http.js';

const analysis = {
  summary: 'Promising lead',
  riskScore: 20,
  suggestedPriority: 'High',
  nextBestAction: 'Arrange a call',
};
const gemini = {
  status: () => ({ configured: true, model: 'test-model' }),
  generateLeadSummary: vi.fn(async () => analysis),
  generateEmail: vi.fn(async () => ({ subject: 'Next steps', body: 'Let us arrange a call.' })),
  generateSalesInsights: vi.fn(async () => ({
    headline: 'Healthy pipeline',
    insights: ['A qualified lead'],
    recommendations: ['Follow up'],
    healthScore: 80,
  })),
};

describe('CRM API integration', () => {
  let app: INestApplication;
  let connection: Connection;
  let token: string;
  let otherToken: string;
  let lead: Lead;
  let contact: Contact;
  let task: Task;
  let note: Note;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const uri = process.env.TEST_MONGO_URI;
    if (!uri || !/\/(?:[^/?]*_)?test(?:_[^/?]*)?(?:\?.*)?$/.test(uri))
      throw new Error('Set TEST_MONGO_URI to a dedicated database whose name includes _test');
    process.env.MONGO_URI = uri.replace(/(\/[^/?]+)(\?.*)?$/, '$1_api$2');
    process.env.JWT_SECRET = 'integration-test-secret';
    process.env.NODE_ENV = 'test';
    process.env.GEMINI_API_KEY = '';
    const { AppModule } = await import('../src/app.module.js');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(GeminiService)
      .useValue(gemini)
      .compile();
    app = module.createNestApplication();
    configureApp(app, 'http://localhost:5173');
    await app.init();
    connection = app.get<Connection>(getConnectionToken());
    await connection.dropDatabase();
    await Promise.all(Object.values(connection.models).map((model) => model.syncIndexes()));
  });
  afterAll(async () => {
    if (connection) await connection.dropDatabase();
    if (app) await app.close();
  });

  it('starts and exposes a public health endpoint', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(response.body).toEqual({ data: { status: 'ok', service: 'TTP CRM API' } });
    await request(app.getHttpServer()).get('/api/leads').expect(401);
  });

  it('registers, authenticates and serializes users without password fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Test Owner',
        email: 'owner@example.test',
        password: 'password123',
        company: 'CRM',
      })
      .expect(201);
    const body: ApiResponse<AuthResult> = response.body;
    token = body.data.token;
    expect(body.data.user).toMatchObject({
      name: 'Test Owner',
      email: 'owner@example.test',
      role: 'owner',
    });
    expect(body.data.user.id).toMatch(/^[a-f0-9]{24}$/);
    expect(body.data.user).not.toHaveProperty('password');
    expect(body.data.user).not.toHaveProperty('_id');
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'owner@example.test', password: 'password123' })
      .expect(409);
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'owner@example.test', password: 'wrong' })
      .expect(401);
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'OWNER@example.test', password: 'password123' })
      .expect(200);
    const session: ApiResponse<AuthResult> = login.body;
    expect(session.data.user.id).toBe(body.data.user.id);
    const other = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other@example.test', password: 'password123' })
      .expect(201);
    const otherSession: ApiResponse<AuthResult> = other.body;
    otherToken = otherSession.data.token;
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set({ Authorization: 'Bearer invalid' })
      .expect(401);
  });

  it('rejects unknown fields and invalid values using the error contract', async () => {
    for (const input of [
      { name: 'Bad', owner: 'override' },
      { name: 'Bad', value: -1 },
      { name: 'Bad', email: null },
      { name: 'Bad', favorite: null },
      { name: 'Bad', status: 'Unknown' },
      {},
    ]) {
      const response = await request(app.getHttpServer())
        .post('/api/leads')
        .set(auth())
        .send(input)
        .expect(400);
      expect(response.body).toMatchObject({
        error: { code: 'VALIDATION_ERROR', message: expect.any(String) },
      });
      expect(response.body).not.toHaveProperty('stack');
    }
    await request(app.getHttpServer()).get('/api/leads/not-an-id').set(auth()).expect(400);
  });

  it('creates real leads, filters them and preserves fields on PATCH', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/leads')
      .set(auth())
      .send({ name: 'Acme', value: 4000, company: 'Acme Ltd', tags: ['warm'] })
      .expect(201);
    const body: ApiResponse<Lead> = response.body;
    lead = body.data;
    expect(lead).toMatchObject({
      name: 'Acme',
      status: 'New',
      priority: 'Medium',
      aiRiskScore: null,
      tags: ['warm'],
    });
    expect(lead.createdAt).toBe(new Date(lead.createdAt).toISOString());
    expect(lead).not.toHaveProperty('_id');
    expect(lead).not.toHaveProperty('__v');
    const updated = await request(app.getHttpServer())
      .patch(`/api/leads/${lead.id}`)
      .set(auth())
      .send({ priority: 'High' })
      .expect(200);
    expect(updated.body).toMatchObject({
      data: { name: 'Acme', company: 'Acme Ltd', priority: 'High' },
    });
    const list = await request(app.getHttpServer())
      .get('/api/leads?search=Acme')
      .set(auth())
      .expect(200);
    const items: ListResponse<Lead> = list.body;
    expect(items.meta.count).toBe(1);
    expect(items.data[0].id).toBe(lead.id);
  });

  it('scopes primary reads, writes and deletes to the current owner', async () => {
    const headers = { Authorization: `Bearer ${otherToken}` };
    const list = await request(app.getHttpServer()).get('/api/leads').set(headers).expect(200);
    expect(list.body).toEqual({ data: [], meta: { count: 0 } });
    await request(app.getHttpServer()).get(`/api/leads/${lead.id}`).set(headers).expect(404);
    await request(app.getHttpServer())
      .patch(`/api/leads/${lead.id}`)
      .set(headers)
      .send({ name: 'Stolen' })
      .expect(404);
    await request(app.getHttpServer()).delete(`/api/leads/${lead.id}`).set(headers).expect(404);
  });

  it('persists pipeline order and validates nested reorder input', async () => {
    await request(app.getHttpServer())
      .patch('/api/leads/reorder')
      .set(auth())
      .send({ updates: [{ id: lead.id, status: 'Won', order: 3 }] })
      .expect(200, { data: null });
    const response = await request(app.getHttpServer())
      .get(`/api/leads/${lead.id}`)
      .set(auth())
      .expect(200);
    expect(response.body).toMatchObject({ data: { status: 'Won', order: 3 } });
    await request(app.getHttpServer())
      .patch('/api/leads/reorder')
      .set(auth())
      .send({ updates: [{ id: lead.id, status: 'Invalid', order: -1 }] })
      .expect(400);
    await request(app.getHttpServer())
      .patch('/api/leads/reorder')
      .set(auth())
      .send({ updates: [{ id: lead.id, status: 'New', order: 0, owner: 'extra' }] })
      .expect(400);
  });

  it('creates and updates contacts, tasks and notes with consistent relationships', async () => {
    const contactResponse = await request(app.getHttpServer())
      .post('/api/contacts')
      .set(auth())
      .send({ name: 'Jane', company: 'Acme Ltd', favorite: true })
      .expect(201);
    const contactBody: ApiResponse<Contact> = contactResponse.body;
    contact = contactBody.data;
    const taskResponse = await request(app.getHttpServer())
      .post('/api/tasks')
      .set(auth())
      .send({
        title: 'Call Jane',
        relatedLead: lead.id,
        relatedContact: contact.id,
        dueDate: '2026-11-05',
      })
      .expect(201);
    const taskBody: ApiResponse<Task> = taskResponse.body;
    task = taskBody.data;
    expect(task.relatedLead).toEqual({ id: lead.id, name: 'Acme', company: 'Acme Ltd' });
    expect(task.relatedContact).toEqual({ id: contact.id, name: 'Jane', company: 'Acme Ltd' });
    const completed = await request(app.getHttpServer())
      .patch(`/api/tasks/${task.id}`)
      .set(auth())
      .send({ status: 'Completed' })
      .expect(200);
    expect(completed.body).toMatchObject({
      data: { relatedLead: task.relatedLead, completedAt: expect.any(String) },
    });
    const reopened = await request(app.getHttpServer())
      .patch(`/api/tasks/${task.id}`)
      .set(auth())
      .send({ status: 'Pending' })
      .expect(200);
    expect(reopened.body).toMatchObject({ data: { completedAt: null } });
    const noteResponse = await request(app.getHttpServer())
      .post('/api/notes')
      .set(auth())
      .send({ content: 'Discovery notes', lead: lead.id, contact: contact.id })
      .expect(201);
    const noteBody: ApiResponse<Note> = noteResponse.body;
    note = noteBody.data;
    expect(note.lead).toEqual(task.relatedLead);
    const pinned = await request(app.getHttpServer())
      .patch(`/api/notes/${note.id}`)
      .set(auth())
      .send({ pinned: true })
      .expect(200);
    expect(pinned.body).toMatchObject({ data: { pinned: true, contact: task.relatedContact } });
    await request(app.getHttpServer())
      .patch(`/api/contacts/${contact.id}`)
      .set(auth())
      .send({ title: 'CEO' })
      .expect(200);
    for (const [resource, id] of [
      ['contacts', contact.id],
      ['tasks', task.id],
      ['notes', note.id],
    ]) {
      await request(app.getHttpServer())
        .patch(`/api/${resource}/${id}`)
        .set({ Authorization: `Bearer ${otherToken}` })
        .send({})
        .expect(404);
      await request(app.getHttpServer())
        .delete(`/api/${resource}/${id}`)
        .set({ Authorization: `Bearer ${otherToken}` })
        .expect(404);
    }
  });

  it('returns dashboard calculations from persisted records', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/analytics/overview')
      .set(auth())
      .expect(200);
    const body: ApiResponse<Overview> = response.body;
    expect(body.data.stats).toEqual({
      revenueWon: 4000,
      pipelineValue: 4000,
      totalLeads: 1,
      totalContacts: 1,
      openTasks: 1,
      conversionRate: 100,
    });
    expect(body.data.trend).toHaveLength(6);
    expect(body.data.recentLeads[0].id).toBe(lead.id);
  });

  it('generates AI results and persists summary fields without real provider calls', async () => {
    await request(app.getHttpServer())
      .get('/api/ai/status')
      .set(auth())
      .expect(200, { data: { configured: true, model: 'test-model' } });
    await request(app.getHttpServer())
      .post('/api/ai/lead-summary')
      .set(auth())
      .send({ leadId: lead.id })
      .expect(200, { data: analysis });
    const updated = await request(app.getHttpServer())
      .get(`/api/leads/${lead.id}`)
      .set(auth())
      .expect(200);
    expect(updated.body).toMatchObject({ data: { aiSummary: analysis.summary, aiRiskScore: 20 } });
    await request(app.getHttpServer())
      .post('/api/ai/generate-email')
      .set(auth())
      .send({ lead: { name: 'Inline' }, purpose: 'Follow-up', tone: 'Friendly' })
      .expect(200, { data: { subject: 'Next steps', body: 'Let us arrange a call.' } });
    await request(app.getHttpServer())
      .post('/api/ai/sales-insights')
      .set(auth())
      .send({})
      .expect(200);
    expect(gemini.generateSalesInsights).toHaveBeenCalledWith(
      expect.objectContaining({ totalLeads: 1, winRate: 100 }),
    );
    await request(app.getHttpServer())
      .post('/api/ai/lead-summary')
      .set(auth())
      .send({})
      .expect(400);
    await request(app.getHttpServer())
      .post('/api/ai/sales-insights')
      .set(auth())
      .send({
        stats: {
          totalLeads: 1,
          totalPipelineValue: 100,
          winRate: 0,
          stages: { New: { count: 1, value: 100, extra: true } },
        },
      })
      .expect(400);
    gemini.generateLeadSummary.mockRejectedValueOnce(
      new ServiceUnavailableException('Not configured'),
    );
    const unavailable = await request(app.getHttpServer())
      .post('/api/ai/lead-summary')
      .set(auth())
      .send({ leadId: lead.id })
      .expect(503);
    expect(unavailable.body).toMatchObject({ error: { code: 'AI_NOT_CONFIGURED' } });
    gemini.generateLeadSummary.mockRejectedValueOnce(new BadGatewayException('Provider failed'));
    const failed = await request(app.getHttpServer())
      .post('/api/ai/lead-summary')
      .set(auth())
      .send({ leadId: lead.id })
      .expect(502);
    expect(failed.body).toMatchObject({ error: { code: 'AI_UPSTREAM_ERROR' } });
  });

  it('updates profiles and passwords without returning password material', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/auth/profile')
      .set(auth())
      .send({ name: 'Updated Owner', password: 'new-password' })
      .expect(200);
    const body: ApiResponse<User> = response.body;
    expect(body.data.name).toBe('Updated Owner');
    expect(body.data).not.toHaveProperty('password');
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'owner@example.test', password: 'password123' })
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'owner@example.test', password: 'new-password' })
      .expect(200);
  });

  it('deletes records with empty 204 responses', async () => {
    for (const [resource, id] of [
      ['notes', note.id],
      ['tasks', task.id],
      ['contacts', contact.id],
      ['leads', lead.id],
    ]) {
      const response = await request(app.getHttpServer())
        .delete(`/api/${resource}/${id}`)
        .set(auth())
        .expect(204);
      expect(response.text).toBe('');
      await request(app.getHttpServer()).delete(`/api/${resource}/${id}`).set(auth()).expect(404);
    }
  });

  it('preserves the 1 MB JSON limit and returns structured payload-size errors', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/notes')
      .set(auth())
      .send({ content: 'x'.repeat(150_000) })
      .expect(201);
    const body: ApiResponse<Note> = response.body;
    expect(body.data.content).toHaveLength(150_000);
    await request(app.getHttpServer()).delete(`/api/notes/${body.data.id}`).set(auth()).expect(204);
    const oversized = await request(app.getHttpServer())
      .post('/api/notes')
      .set(auth())
      .send({ content: 'x'.repeat(1_050_000) })
      .expect(413);
    expect(oversized.body).toMatchObject({ error: { code: 'HTTP_ERROR' } });
  });
});
