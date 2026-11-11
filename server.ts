import express, { Request, Response } from 'express';
import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { calculateTokens } from './src/lib/tokens/counter.ts';
import { optimizePromptDeterministically } from './src/lib/optimizer/optimizer.ts';
import { compressContext, compressConversation } from './src/lib/optimizer/compressor.ts';
import { providerInstance } from './src/lib/providers/index.ts';
import { dbStore } from './src/lib/storage/mock-db.ts';
import { SEED_TEMPLATES } from './src/lib/storage/seed-data.ts';
import { MODEL_PRICING, PRICING_DISCLAIMER } from './src/lib/pricing/models.ts';
import { AIModel, OptimizationMode, ModelComparisonResult } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

// --- ZOD SCHEMAS FOR VALIDATION (Section 23) ---
const OptimizeSchema = z.object({
  title: z.string().optional(),
  prompt: z.string().min(1, 'Prompt cannot be empty'),
  targetModel: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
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
  task: z.string().min(1, 'Task description cannot be empty'),
  context: z.string().optional(),
  desiredOutput: z.enum(['paragraph', 'bullets', 'table', 'json', 'code', 'email', 'report', 'custom']).default('bullets'),
  targetModel: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
  tokenPriority: z.enum(['minimum', 'balanced', 'quality']).default('balanced'),
});

const CompressContextSchema = z.object({
  context: z.string().min(1, 'Context cannot be empty'),
  targetModel: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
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
  conversation: z.string().min(1, 'Conversation text cannot be empty'),
  targetModel: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
});

const TokenCountSchema = z.object({
  text: z.string().default(''),
  model: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
});

const CostCalculateSchema = z.object({
  requestsPerDay: z.number().min(1).default(100),
  avgInputTokens: z.number().min(1).default(800),
  avgOutputTokens: z.number().min(1).default(300),
  daysPerMonth: z.number().min(1).max(31).default(30),
  targetModel: z.enum(['claude', 'chatgpt', 'gemini', 'deepseek', 'all']).default('claude'),
});

// --- API ROUTES ---

// 1. POST /api/optimize
app.post('/api/optimize', async (req: Request, res: Response) => {
  try {
    const validated = OptimizeSchema.parse(req.body);

    let result;
    if (providerInstance.isAvailable()) {
      result = await providerInstance.optimizePrompt({
        prompt: validated.prompt,
        targetModel: validated.targetModel,
        mode: validated.mode,
        options: validated.options,
      });
    } else {
      // High-precision deterministic rule engine
      result = optimizePromptDeterministically(
        validated.prompt,
        validated.targetModel,
        validated.mode,
        validated.options
      );
    }

    // Persist to store history
    dbStore.addOptimization(result);

    return res.json({
      success: true,
      data: result,
      provider: providerInstance.isAvailable() ? 'Google Gemini' : 'Deterministic Rule Engine (Demo Mode)',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: (error as any).issues?.[0]?.message || (error as any).errors?.[0]?.message || 'Invalid input' });
    }
    console.error('Optimize error:', error);
    return res.status(500).json({
      success: false,
      error: "We couldn't optimize this prompt right now. Your original prompt is safe. Please try again.",
    });
  }
});

// 2. POST /api/generate
app.post('/api/generate', async (req: Request, res: Response) => {
  try {
    const validated = GenerateSchema.parse(req.body);

    const generated = await providerInstance.generatePrompt(
      validated.task,
      validated.desiredOutput,
      validated.targetModel,
      validated.tokenPriority,
      validated.context
    );

    const tokenAnalysis = calculateTokens(generated.prompt, validated.targetModel);

    return res.json({
      success: true,
      data: {
        prompt: generated.prompt,
        reasoning: generated.reasoning,
        tokens: tokenAnalysis.estimatedTokens,
        characterCount: tokenAnalysis.characters,
        targetModel: validated.targetModel,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: (error as any).issues?.[0]?.message || (error as any).errors?.[0]?.message || 'Invalid input' });
    }
    return res.status(500).json({
      success: false,
      error: 'Failed to generate prompt. Please try again.',
    });
  }
});

// 3. POST /api/compress (Context Compressor)
app.post('/api/compress', (req: Request, res: Response) => {
  try {
    const validated = CompressContextSchema.parse(req.body);

    const originalTokens = calculateTokens(validated.context, validated.targetModel).estimatedTokens;
    const { compressedText, reasons } = compressContext(validated.context, validated.options);
    const compressedTokens = calculateTokens(compressedText, validated.targetModel).estimatedTokens;

    const tokensSaved = Math.max(0, originalTokens - compressedTokens);
    const reductionPercentage = originalTokens > 0
      ? Number(((tokensSaved / originalTokens) * 100).toFixed(1))
      : 0;

    return res.json({
      success: true,
      data: {
        originalContext: validated.context,
        compressedText,
        originalTokens,
        compressedTokens,
        tokensSaved,
        reductionPercentage,
        reasons,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: (error as any).issues?.[0]?.message || (error as any).errors?.[0]?.message || 'Invalid input' });
    }
    return res.status(500).json({ success: false, error: 'Context compression error.' });
  }
});

// 4. POST /api/compress-conversation (Conversation Compressor)
app.post('/api/compress-conversation', (req: Request, res: Response) => {
  try {
    const validated = CompressConversationSchema.parse(req.body);

    const originalTokens = calculateTokens(validated.conversation, validated.targetModel).estimatedTokens;
    const { compressedText, reasons } = compressConversation(validated.conversation);
    const compressedTokens = calculateTokens(compressedText, validated.targetModel).estimatedTokens;

    const tokensSaved = Math.max(0, originalTokens - compressedTokens);
    const reductionPercentage = originalTokens > 0
      ? Number(((tokensSaved / originalTokens) * 100).toFixed(1))
      : 0;

    return res.json({
      success: true,
      data: {
        originalConversation: validated.conversation,
        compressedText,
        originalTokens,
        compressedTokens,
        tokensSaved,
        reductionPercentage,
        reasons,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: (error as any).issues?.[0]?.message || (error as any).errors?.[0]?.message || 'Invalid input' });
    }
    return res.status(500).json({ success: false, error: 'Conversation compression error.' });
  }
});

// 5. POST /api/compare (Compare across modes and models)
app.post('/api/compare', (req: Request, res: Response) => {
  try {
    const { prompt, model = 'claude' } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    const originalTokens = calculateTokens(prompt, model).estimatedTokens;

    // Generate Lean, Balanced, Quality First versions
    const leanResult = optimizePromptDeterministically(prompt, model, 'lean', { aggressiveCompression: true });
    const balancedResult = optimizePromptDeterministically(prompt, model, 'balanced');
    const qualityResult = optimizePromptDeterministically(prompt, model, 'quality');

    const config = MODEL_PRICING[model as AIModel] || MODEL_PRICING.claude;

    const versions: ModelComparisonResult[] = [
      {
        version: 'original',
        label: 'Original',
        model: model as AIModel,
        tokens: originalTokens,
        tokensSaved: 0,
        reductionPercentage: 0,
        qualityScore: 91,
        preservationScore: 100,
        costPer1kRuns: Number(((originalTokens * 1000 / 1_000_000) * config.inputPricePerMillion).toFixed(3)),
        prompt: prompt,
      },
      {
        version: 'lean',
        label: 'Lean',
        model: model as AIModel,
        tokens: leanResult.optimizedTokens,
        tokensSaved: leanResult.tokensSaved,
        reductionPercentage: leanResult.reductionPercentage,
        qualityScore: leanResult.qualityScore,
        preservationScore: leanResult.preservationScore,
        costPer1kRuns: Number(((leanResult.optimizedTokens * 1000 / 1_000_000) * config.inputPricePerMillion).toFixed(3)),
        prompt: leanResult.optimizedPrompt,
      },
      {
        version: 'balanced',
        label: 'Balanced',
        model: model as AIModel,
        tokens: balancedResult.optimizedTokens,
        tokensSaved: balancedResult.tokensSaved,
        reductionPercentage: balancedResult.reductionPercentage,
        qualityScore: balancedResult.qualityScore,
        preservationScore: balancedResult.preservationScore,
        costPer1kRuns: Number(((balancedResult.optimizedTokens * 1000 / 1_000_000) * config.inputPricePerMillion).toFixed(3)),
        prompt: balancedResult.optimizedPrompt,
        isRecommended: true,
      },
      {
        version: 'quality',
        label: 'Quality First',
        model: model as AIModel,
        tokens: qualityResult.optimizedTokens,
        tokensSaved: qualityResult.tokensSaved,
        reductionPercentage: qualityResult.reductionPercentage,
        qualityScore: qualityResult.qualityScore,
        preservationScore: qualityResult.preservationScore,
        costPer1kRuns: Number(((qualityResult.optimizedTokens * 1000 / 1_000_000) * config.inputPricePerMillion).toFixed(3)),
        prompt: qualityResult.optimizedPrompt,
      },
    ];

    return res.json({ success: true, data: { originalTokens, versions } });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Comparison error' });
  }
});

// 6. POST /api/tokens/count
app.post('/api/tokens/count', (req: Request, res: Response) => {
  try {
    const validated = TokenCountSchema.parse(req.body);
    const result = calculateTokens(validated.text, validated.model);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

// 7. POST /api/cost/calculate
app.post('/api/cost/calculate', (req: Request, res: Response) => {
  try {
    const validated = CostCalculateSchema.parse(req.body);

    const models: AIModel[] = ['claude', 'chatgpt', 'gemini', 'deepseek'];
    const totalRequestsMonth = validated.requestsPerDay * validated.daysPerMonth;
    const monthlyInputTokens = totalRequestsMonth * validated.avgInputTokens;
    const monthlyOutputTokens = totalRequestsMonth * validated.avgOutputTokens;
    const monthlyTotalTokens = monthlyInputTokens + monthlyOutputTokens;

    const allModels = models.map(m => {
      const cfg = MODEL_PRICING[m];
      const monthlyInputCost = (monthlyInputTokens / 1_000_000) * cfg.inputPricePerMillion;
      const monthlyOutputCost = (monthlyOutputTokens / 1_000_000) * cfg.outputPricePerMillion;
      const monthlyTotalCost = Number((monthlyInputCost + monthlyOutputCost).toFixed(2));
      const costPerRequest = Number((monthlyTotalCost / totalRequestsMonth).toFixed(4));

      // With ~45% optimization reduction on input tokens:
      const optimizedInputTokens = monthlyInputTokens * 0.55;
      const optimizedInputCost = (optimizedInputTokens / 1_000_000) * cfg.inputPricePerMillion;
      const optimizedMonthlyCost = Number((optimizedInputCost + monthlyOutputCost).toFixed(2));
      const monthlySavings = Number((monthlyTotalCost - optimizedMonthlyCost).toFixed(2));

      return {
        model: m,
        modelName: cfg.displayName,
        monthlyInputTokens,
        monthlyOutputTokens,
        monthlyTotalTokens,
        monthlyInputCost: Number(monthlyInputCost.toFixed(2)),
        monthlyOutputCost: Number(monthlyOutputCost.toFixed(2)),
        monthlyTotalCost,
        costPerRequest,
        optimizedMonthlyCost,
        monthlySavings,
      };
    });

    const selectedModelBreakdown = allModels.find(m => m.model === validated.targetModel) || allModels[0];

    return res.json({
      success: true,
      data: {
        request: validated,
        selectedModelBreakdown,
        allModels,
        disclaimer: PRICING_DISCLAIMER,
      },
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

// 8. GET /api/templates (Prompt Library)
app.get('/api/templates', (req: Request, res: Response) => {
  const category = req.query.category as string;
  const search = (req.query.search as string || '').toLowerCase();

  let filtered = [...SEED_TEMPLATES];
  if (category && category !== 'All') {
    filtered = filtered.filter(t => t.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    filtered = filtered.filter(
      t =>
        t.title.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search) ||
        t.tags.some(tag => tag.toLowerCase().includes(search))
    );
  }

  return res.json({ success: true, data: filtered });
});

// 9. GET /api/prompts (Saved Prompts & History)
app.get('/api/prompts', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    data: {
      savedPrompts: dbStore.savedPrompts,
      recentHistory: dbStore.history,
    },
  });
});

// 10. POST /api/prompts (Save a prompt)
app.post('/api/prompts', (req: Request, res: Response) => {
  const { title, content, model, tokens, tags } = req.body;
  if (!content) {
    return res.status(400).json({ success: false, error: 'Content is required' });
  }

  const saved = {
    id: 'saved_' + Math.random().toString(36).substring(2, 10),
    title: title || 'Untitled Optimized Prompt',
    content,
    model: model || 'claude',
    tokens: tokens || calculateTokens(content, model || 'claude').estimatedTokens,
    createdAt: new Date().toISOString(),
    tags: tags || [],
  };

  dbStore.addSavedPrompt(saved);
  return res.json({ success: true, data: saved });
});

// 11. DELETE /api/prompts/:id
app.delete('/api/prompts/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  dbStore.deleteSavedPrompt(id);
  return res.json({ success: true });
});

// 12. POST /api/history/clear (Privacy compliance)
app.post('/api/history/clear', (_req: Request, res: Response) => {
  dbStore.clearHistory();
  return res.json({ success: true });
});

// 13. GET /api/analytics
app.get('/api/analytics', (_req: Request, res: Response) => {
  return res.json({ success: true, data: dbStore.getAnalytics() });
});

// 14. GET /api/settings
app.get('/api/settings', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    data: {
      ...dbStore.userSettings,
      hasGeminiApiKey: providerInstance.isAvailable(),
    },
  });
});

// 15. POST /api/settings
app.post('/api/settings', (req: Request, res: Response) => {
  dbStore.userSettings = {
    ...dbStore.userSettings,
    ...req.body,
  };
  return res.json({ success: true, data: dbStore.userSettings });
});

// 16. Health check
app.get('/api/health', (_req: Request, res: Response) => {
  return res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    aiProviderAvailable: providerInstance.isAvailable(),
  });
});

// --- VITE MIDDLEWARE INTEGRATION (Dev) or STATIC FILES (Prod) ---
async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV === 'production') {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Vite Dev Server middleware mode
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TokenWise server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
