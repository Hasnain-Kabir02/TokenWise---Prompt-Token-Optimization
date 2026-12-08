import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { calculateTokens } from '../src/lib/tokens/counter.ts';
import { optimizePromptDeterministically } from '../src/lib/optimizer/optimizer.ts';
import { compressContext, compressConversation } from '../src/lib/optimizer/compressor.ts';
import { createProvider, ProviderError } from '../src/lib/providers/index.ts';
import { dbStore } from '../src/lib/storage/mock-db.ts';
import { SEED_TEMPLATES } from '../src/lib/storage/seed-data.ts';
import { MODEL_PRICING, PRICING_DISCLAIMER } from '../src/lib/pricing/models.ts';
import type { AIModel, ModelComparisonResult } from '../src/types/index.ts';

type Bindings = {
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GEMINI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
  APP_URL?: string;
  ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/api/*', cors({
  origin: origin => origin || '*',
  allowHeaders: ['Content-Type'],
  allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
}));

const modelSchema = z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']);
const providerModelSchema = z.enum(['claude', 'chatgpt', 'gemini', 'deepseek']);
const OptimizeSchema = z.object({
  title: z.string().max(200).optional(),
  prompt: z.string().min(1, 'Prompt cannot be empty').max(1_000_000)
    .refine(value => value.trim().length > 0, 'Prompt cannot be empty'),
  targetModel: providerModelSchema.default('claude'),
  mode: z.enum(['lean', 'balanced', 'quality']).default('balanced'),
  options: z.object({
    preserveTone: z.boolean().optional(),
    preserveExamples: z.boolean().optional(),
    preserveOutputFormat: z.boolean().optional(),
    preserveConstraints: z.boolean().optional(),
    optimizeCaching: z.boolean().optional(),
    aggressiveCompression: z.boolean().optional(),
  }).optional(),
});
const GenerateSchema = z.object({
  task: z.string().min(1, 'Task description cannot be empty').max(1_000_000)
    .refine(value => value.trim().length > 0, 'Task description cannot be empty'),
  context: z.string().max(1_000_000).optional(),
  desiredOutput: z.enum(['paragraph', 'bullets', 'table', 'json', 'code', 'email', 'report', 'custom']).default('bullets'),
  targetModel: providerModelSchema.default('claude'),
  tokenPriority: z.enum(['minimum', 'balanced', 'quality']).default('balanced'),
});
const CompressContextSchema = z.object({
  context: z.string().min(1, 'Context cannot be empty').max(1_000_000),
  targetModel: modelSchema.default('claude'),
  options: z.object({
    preserveRequirements: z.boolean().optional(),
    preserveDecisions: z.boolean().optional(),
    preserveTechnicalDetails: z.boolean().optional(),
    preserveExamples: z.boolean().optional(),
    preserveUserPreferences: z.boolean().optional(),
    compressionLevel: z.enum(['maximum', 'balanced']).optional(),
  }).optional(),
});
const CompressConversationSchema = z.object({
  conversation: z.string().min(1, 'Conversation text cannot be empty').max(1_000_000),
  targetModel: modelSchema.default('claude'),
});
const TokenCountSchema = z.object({
  text: z.string().max(1_000_000).default(''),
  model: modelSchema.default('claude'),
});
const CostCalculateSchema = z.object({
  requestsPerDay: z.number().min(1).max(1_000_000).default(100),
  avgInputTokens: z.number().min(1).max(10_000_000).default(800),
  avgOutputTokens: z.number().min(1).max(10_000_000).default(300),
  daysPerMonth: z.number().min(1).max(31).default(30),
  targetModel: modelSchema.default('claude'),
});

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message || 'Invalid input';
}

app.post('/api/optimize', async c => {
  c.header('Cache-Control', 'no-store');
  try {
    const validated = OptimizeSchema.parse(await c.req.json());
    const provider = createProvider(validated.targetModel, c.env);
    if (!provider.isAvailable()) {
      return c.json({ success: false, error: `${provider.name} API key is not configured` }, 503);
    }
    const result = await provider.optimizePrompt(validated);
    dbStore.addOptimization(result);
    return c.json({ success: true, data: result, provider: provider.name });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    if (error instanceof ProviderError) {
      console.warn('AI optimization provider failed', { provider: error.providerName, status: error.upstreamStatus });
      return c.json({ success: false, error: error.message }, 502);
    }
    console.error('Optimize error:', error);
    return c.json({ success: false, error: "We couldn't optimize this prompt right now. Your original prompt is safe. Please try again." }, 500);
  }
});

app.post('/api/generate', async c => {
  c.header('Cache-Control', 'no-store');
  try {
    const validated = GenerateSchema.parse(await c.req.json());
    const provider = createProvider(validated.targetModel, c.env);
    if (!provider.isAvailable()) {
      return c.json({ success: false, error: `${provider.name} API key is not configured` }, 503);
    }
    const generated = await provider.generatePrompt(
      validated.task, validated.desiredOutput, validated.targetModel, validated.tokenPriority, validated.context,
    );
    const tokenAnalysis = calculateTokens(generated.prompt, validated.targetModel);
    return c.json({ success: true, data: { prompt: generated.prompt, reasoning: generated.reasoning, tokens: tokenAnalysis.estimatedTokens, characterCount: tokenAnalysis.characters, targetModel: validated.targetModel }, provider: provider.name });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    if (error instanceof ProviderError) {
      console.warn('AI generation provider failed', { provider: error.providerName, status: error.upstreamStatus });
      return c.json({ success: false, error: error.message }, 502);
    }
    console.error('Generate error:', error);
    return c.json({ success: false, error: 'Failed to generate prompt. Please try again.' }, 500);
  }
});

app.post('/api/compress', async c => {
  try {
    const validated = CompressContextSchema.parse(await c.req.json());
    const originalTokens = calculateTokens(validated.context, validated.targetModel).estimatedTokens;
    const { compressedText, reasons } = compressContext(validated.context, validated.options);
    const compressedTokens = calculateTokens(compressedText, validated.targetModel).estimatedTokens;
    const tokensSaved = Math.max(0, originalTokens - compressedTokens);
    const reductionPercentage = originalTokens > 0 ? Number(((tokensSaved / originalTokens) * 100).toFixed(1)) : 0;
    return c.json({ success: true, data: { originalContext: validated.context, compressedText, originalTokens, compressedTokens, tokensSaved, reductionPercentage, reasons } });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    console.error('Context compression error:', error);
    return c.json({ success: false, error: 'Context compression error.' }, 500);
  }
});

app.post('/api/compress-conversation', async c => {
  try {
    const validated = CompressConversationSchema.parse(await c.req.json());
    const originalTokens = calculateTokens(validated.conversation, validated.targetModel).estimatedTokens;
    const { compressedText, reasons } = compressConversation(validated.conversation);
    const compressedTokens = calculateTokens(compressedText, validated.targetModel).estimatedTokens;
    const tokensSaved = Math.max(0, originalTokens - compressedTokens);
    const reductionPercentage = originalTokens > 0 ? Number(((tokensSaved / originalTokens) * 100).toFixed(1)) : 0;
    return c.json({ success: true, data: { originalConversation: validated.conversation, compressedText, originalTokens, compressedTokens, tokensSaved, reductionPercentage, reasons } });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    console.error('Conversation compression error:', error);
    return c.json({ success: false, error: 'Conversation compression error.' }, 500);
  }
});

app.post('/api/compare', async c => {
  try {
    const body = z.object({ prompt: z.string().min(1).max(1_000_000), model: modelSchema.default('claude') }).parse(await c.req.json());
    const originalTokens = calculateTokens(body.prompt, body.model).estimatedTokens;
    const results = [
      ['original', 'Original', body.prompt, null],
      ['lean', 'Lean', null, optimizePromptDeterministically(body.prompt, body.model, 'lean', { aggressiveCompression: true })],
      ['balanced', 'Balanced', null, optimizePromptDeterministically(body.prompt, body.model, 'balanced')],
      ['quality', 'Quality First', null, optimizePromptDeterministically(body.prompt, body.model, 'quality')],
    ] as const;
    const config = MODEL_PRICING[body.model as AIModel] || MODEL_PRICING.claude;
    const versions: ModelComparisonResult[] = results.map(([version, label, original, result]) => {
      const tokens = version === 'original' ? originalTokens : result!.optimizedTokens;
      return {
        version, label, model: body.model, tokens,
        tokensSaved: version === 'original' ? 0 : result!.tokensSaved,
        reductionPercentage: version === 'original' ? 0 : result!.reductionPercentage,
        qualityScore: version === 'original' ? 91 : result!.qualityScore,
        preservationScore: version === 'original' ? 100 : result!.preservationScore,
        costPer1kRuns: Number(((tokens * 1000 / 1_000_000) * config.inputPricePerMillion).toFixed(3)),
        prompt: original || result!.optimizedPrompt,
        ...(version === 'balanced' ? { isRecommended: true } : {}),
      };
    });
    return c.json({ success: true, data: { originalTokens, versions } });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    console.error('Comparison error:', error);
    return c.json({ success: false, error: 'Comparison error' }, 500);
  }
});

app.post('/api/tokens/count', async c => {
  try {
    const validated = TokenCountSchema.parse(await c.req.json());
    return c.json({ success: true, data: calculateTokens(validated.text, validated.model) });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    console.error('Token count error:', error);
    return c.json({ success: false, error: 'Token counting failed.' }, 400);
  }
});

app.post('/api/cost/calculate', async c => {
  try {
    const validated = CostCalculateSchema.parse(await c.req.json());
    const models: AIModel[] = ['claude', 'chatgpt', 'gemini', 'deepseek'];
    const totalRequestsMonth = validated.requestsPerDay * validated.daysPerMonth;
    const monthlyInputTokens = totalRequestsMonth * validated.avgInputTokens;
    const monthlyOutputTokens = totalRequestsMonth * validated.avgOutputTokens;
    const monthlyTotalTokens = monthlyInputTokens + monthlyOutputTokens;
    const allModels = models.map(model => {
      const cfg = MODEL_PRICING[model];
      const monthlyInputCost = (monthlyInputTokens / 1_000_000) * cfg.inputPricePerMillion;
      const monthlyOutputCost = (monthlyOutputTokens / 1_000_000) * cfg.outputPricePerMillion;
      const monthlyTotalCost = Number((monthlyInputCost + monthlyOutputCost).toFixed(2));
      const costPerRequest = Number((monthlyTotalCost / totalRequestsMonth).toFixed(4));
      const optimizedInputCost = (monthlyInputTokens * 0.55 / 1_000_000) * cfg.inputPricePerMillion;
      const optimizedMonthlyCost = Number((optimizedInputCost + monthlyOutputCost).toFixed(2));
      return {
        model, modelName: cfg.displayName, monthlyInputTokens, monthlyOutputTokens, monthlyTotalTokens,
        monthlyInputCost: Number(monthlyInputCost.toFixed(2)), monthlyOutputCost: Number(monthlyOutputCost.toFixed(2)),
        monthlyTotalCost, costPerRequest, optimizedMonthlyCost,
        monthlySavings: Number((monthlyTotalCost - optimizedMonthlyCost).toFixed(2)),
      };
    });
    return c.json({ success: true, data: { request: validated, selectedModelBreakdown: allModels.find(item => item.model === validated.targetModel) || allModels[0], allModels, disclaimer: PRICING_DISCLAIMER } });
  } catch (error) {
    if (error instanceof z.ZodError) return c.json({ success: false, error: firstIssue(error) }, 400);
    console.error('Cost calculation error:', error);
    return c.json({ success: false, error: 'Cost calculation failed.' }, 400);
  }
});

app.get('/api/templates', c => {
  const category = c.req.query('category');
  const search = (c.req.query('search') || '').toLowerCase();
  let filtered = [...SEED_TEMPLATES];
  if (category && category !== 'All') filtered = filtered.filter(template => template.category.toLowerCase() === category.toLowerCase());
  if (search) filtered = filtered.filter(template => template.title.toLowerCase().includes(search) || template.description.toLowerCase().includes(search) || template.tags.some(tag => tag.toLowerCase().includes(search)));
  return c.json({ success: true, data: filtered });
});

app.get('/api/prompts', c => c.json({ success: true, data: { savedPrompts: dbStore.savedPrompts, recentHistory: dbStore.history } }));

app.post('/api/prompts', async c => {
  const body = z.object({ title: z.string().max(200).optional(), content: z.string().min(1).max(1_000_000), model: modelSchema.optional(), tokens: z.number().int().min(0).optional(), tags: z.array(z.string().max(50)).max(20).optional() }).safeParse(await c.req.json());
  if (!body.success) return c.json({ success: false, error: firstIssue(body.error) }, 400);
  const saved = { id: `saved_${crypto.randomUUID().slice(0, 8)}`, title: body.data.title || 'Untitled Optimized Prompt', content: body.data.content, model: body.data.model || 'claude', tokens: body.data.tokens || calculateTokens(body.data.content, body.data.model || 'claude').estimatedTokens, createdAt: new Date().toISOString(), tags: body.data.tags || [] };
  dbStore.addSavedPrompt(saved);
  return c.json({ success: true, data: saved });
});

app.delete('/api/prompts/:id', c => {
  dbStore.deleteSavedPrompt(c.req.param('id'));
  return c.json({ success: true });
});

app.post('/api/history/clear', c => {
  dbStore.clearHistory();
  return c.json({ success: true });
});

app.get('/api/analytics', c => c.json({ success: true, data: dbStore.getAnalytics() }));
app.get('/api/settings', c => c.json({ success: true, data: {
  ...dbStore.userSettings,
  hasGeminiApiKey: Boolean(c.env.GEMINI_API_KEY),
  hasOpenAIApiKey: Boolean(c.env.OPENAI_API_KEY),
  hasAnthropicApiKey: Boolean(c.env.ANTHROPIC_API_KEY),
  hasDeepSeekApiKey: Boolean(c.env.DEEPSEEK_API_KEY),
  hasAIProviderKey: Boolean(c.env.GEMINI_API_KEY || c.env.OPENAI_API_KEY || c.env.ANTHROPIC_API_KEY || c.env.DEEPSEEK_API_KEY),
} }));
app.post('/api/settings', async c => {
  const body = z.record(z.string(), z.unknown()).parse(await c.req.json());
  dbStore.userSettings = { ...dbStore.userSettings, ...body };
  return c.json({ success: true, data: dbStore.userSettings });
});
app.get('/api/health', c => c.json({ status: 'ok', timestamp: new Date().toISOString(), aiProviderAvailable: Boolean(c.env.GEMINI_API_KEY || c.env.OPENAI_API_KEY || c.env.ANTHROPIC_API_KEY || c.env.DEEPSEEK_API_KEY) }));

app.all('/api/*', c => c.json({ success: false, error: 'API route not found' }, 404));

export default {
  async fetch(request: Request, env: Bindings, ctx: ExecutionContext) {
    if (new URL(request.url).pathname.startsWith('/api/')) return app.fetch(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Bindings>;
