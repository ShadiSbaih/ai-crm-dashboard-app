import { ConfigService } from '@nestjs/config';
import 'reflect-metadata';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GeminiService } from '../src/ai/gemini.service.js';
import { validateEnvironment } from '../src/config/environment.js';

const { generate } = vi.hoisted(() => ({ generate: vi.fn<() => Promise<{ text?: string }>>() }));
vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();
  return {
    ...actual,
    GoogleGenAI: class {
      models = { generateContent: generate };
    },
  };
});
describe('Gemini boundary', () => {
  beforeEach(() => {
    generate.mockReset();
  });
  const service = () =>
    new GeminiService(
      new ConfigService({ GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'test-model' }),
    );
  it('reports missing configuration and fails without a provider call', async () => {
    const gemini = new GeminiService(new ConfigService({ GEMINI_API_KEY: '' }));
    expect(gemini.status()).toEqual({ configured: false, model: 'gemini-2.5-flash' });
    await expect(gemini.generateLeadSummary({ name: 'Lead' })).rejects.toMatchObject({
      status: 503,
    });
    expect(generate).not.toHaveBeenCalled();
  });
  it('accepts a valid structured response', async () => {
    const result = {
      summary: 'Ready to engage',
      riskScore: 10,
      suggestedPriority: 'High',
      nextBestAction: 'Call',
    };
    generate.mockResolvedValue({ text: JSON.stringify(result) });
    await expect(service().generateLeadSummary({ name: 'Lead' })).resolves.toEqual(result);
    expect(generate).toHaveBeenCalledWith(expect.objectContaining({ model: 'test-model' }));
  });
  it.each([undefined, 'not json', '{}', '{"subject":4,"body":false}'])(
    'rejects malformed email output: %s',
    async (text) => {
      generate.mockResolvedValue({ text });
      await expect(
        service().generateEmail({
          lead: { name: 'Lead' },
          sender: { name: 'Owner', company: 'CRM' },
        }),
      ).rejects.toMatchObject({ status: 502 });
    },
  );
  it('maps provider failures to 502', async () => {
    generate.mockRejectedValue(new Error('Provider error with internal details'));
    await expect(
      service().generateSalesInsights({
        totalLeads: 0,
        totalPipelineValue: 0,
        winRate: 0,
        stages: {},
      }),
    ).rejects.toMatchObject({
      status: 502,
      message: 'AI request failed. Please try again in a moment.',
    });
  });
});
describe('Startup configuration', () => {
  it('requires a database and signing secret and validates ports/origins', () => {
    expect(() => validateEnvironment({})).toThrow('MONGO_URI');
    expect(() => validateEnvironment({ MONGO_URI: 'mongodb://localhost/test' })).toThrow(
      'JWT_SECRET',
    );
    expect(() =>
      validateEnvironment({
        MONGO_URI: 'mongodb://localhost/test',
        JWT_SECRET: 'secret',
        PORT: 'invalid',
      }),
    ).toThrow('PORT');
    expect(() =>
      validateEnvironment({
        MONGO_URI: 'mongodb://localhost/test',
        JWT_SECRET: 'secret',
        CLIENT_URL: 'file:///local',
      }),
    ).toThrow('CLIENT_URL');
    expect(
      validateEnvironment({ MONGO_URI: 'mongodb://localhost/test', JWT_SECRET: 'secret' }),
    ).toMatchObject({ PORT: 8000, CLIENT_URL: 'http://localhost:5173' });
  });
});
