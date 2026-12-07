import type { AIModel, OptimizationMode, OptimizationResultData } from '../../types/index.ts';
import { calculateTokens } from '../tokens/counter.ts';
import { computePromptDiff } from '../optimizer/diff.ts';
import { calculateQualityScores } from '../optimizer/scorer.ts';
import { MODEL_PRICING } from '../pricing/models.ts';

export interface ProviderOptimizationInput {
  prompt: string;
  targetModel: AIModel;
  mode: OptimizationMode;
  options?: {
    preserveTone?: boolean;
    preserveExamples?: boolean;
    preserveOutputFormat?: boolean;
    preserveConstraints?: boolean;
    optimizeCaching?: boolean;
    aggressiveCompression?: boolean;
  };
}

export interface ProviderBindings {
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GEMINI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
}

type SupportedModel = Exclude<AIModel, 'all'>;
type ProviderProtocol = 'chat-completions' | 'anthropic-messages' | 'gemini-content';

const PROVIDER_CONFIG: Record<SupportedModel, {
  name: string;
  apiKey: keyof ProviderBindings;
  endpoint: string;
  protocol: ProviderProtocol;
}> = {
  claude: {
    name: 'Anthropic',
    apiKey: 'ANTHROPIC_API_KEY',
    endpoint: 'https://api.anthropic.com/v1/messages',
    protocol: 'anthropic-messages',
  },
  chatgpt: {
    name: 'OpenAI',
    apiKey: 'OPENAI_API_KEY',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    protocol: 'chat-completions',
  },
  gemini: {
    name: 'Google Gemini',
    apiKey: 'GEMINI_API_KEY',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    protocol: 'gemini-content',
  },
  deepseek: {
    name: 'DeepSeek',
    apiKey: 'DEEPSEEK_API_KEY',
    endpoint: 'https://api.deepseek.com/chat/completions',
    protocol: 'chat-completions',
  },
};

const JSON_OUTPUT_INSTRUCTIONS = `Return only a JSON object with the exact requested keys. Do not wrap it in Markdown fences.`;

export class ProviderError extends Error {
  readonly providerName: string;
  readonly upstreamStatus?: number;

  constructor(
    message: string,
    providerName: string,
    upstreamStatus?: number,
  ) {
    super(message);
    this.name = 'ProviderError';
    this.providerName = providerName;
    this.upstreamStatus = upstreamStatus;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readProviderText(payload: unknown, protocol: ProviderProtocol, name: string): string {
  if (!isRecord(payload)) throw new ProviderError('Provider returned an invalid response', name);

  if (protocol === 'gemini-content') {
    const candidates = payload.candidates;
    const candidate = Array.isArray(candidates) ? candidates[0] : undefined;
    const content = isRecord(candidate) && isRecord(candidate.content) ? candidate.content : undefined;
    const parts = content?.parts;
    if (Array.isArray(parts)) {
      const text = parts
        .filter(isRecord)
        .filter(part => part.thought !== true)
        .map(part => part.text)
        .filter((part): part is string => typeof part === 'string')
        .join('');
      if (text) return text;
    }
  } else if (protocol === 'anthropic-messages') {
    const content = payload.content;
    if (Array.isArray(content)) {
      const text = content
        .filter(isRecord)
        .map(part => part.text)
        .filter((part): part is string => typeof part === 'string')
        .join('');
      if (text) return text;
    }
  } else {
    const choices = payload.choices;
    const choice = Array.isArray(choices) ? choices[0] : undefined;
    const message = isRecord(choice) && isRecord(choice.message) ? choice.message : undefined;
    if (typeof message?.content === 'string' && message.content) return message.content;
  }

  throw new ProviderError('Provider returned no generated text', name);
}

function parseJsonResponse(text: string, providerName: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(text);
    if (isRecord(value)) return value;
  } catch {
    // The response is rejected below so callers never mistake malformed output for success.
  }
  throw new ProviderError('Provider returned invalid JSON', providerName);
}

function requireStringArray(value: unknown, field: string, providerName: string): string[] {
  if (!Array.isArray(value) || value.length === 0 || !value.every(item => typeof item === 'string' && item.trim())) {
    throw new ProviderError(`Provider returned invalid ${field}`, providerName);
  }
  return value;
}

function normalizePrompt(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

function optimizationInstructions(input: ProviderOptimizationInput): string {
  return `You are TokenWise, an expert prompt optimization engine.

Rewrite the user's actual prompt into a directly usable, more effective prompt for ${input.targetModel}.
Understand its specific intent, task, objectives, audience, and constraints before rewriting.
Improve clarity, structure, specificity, and instruction-following. Preserve every important detail and constraint.
Expand vague requirements only where it clarifies the user's intent; never invent features, facts, requirements, or constraints.
Tailor the result to the concrete subject matter and requested outcome. Avoid generic templates that would fit unrelated tasks.
Do not return the original unchanged. Do not use prior requests, conversation history, or any previous result; each request is independent.
Optimization mode: ${input.mode}.
Options: ${JSON.stringify(input.options || {})}.

${JSON_OUTPUT_INSTRUCTIONS}
The object must contain:
- "optimizedPrompt": a non-empty, meaningfully revised prompt tailored to this input
- "reasons": an array of concise, input-specific improvements`;
}

function generationInstructions(
  model: AIModel,
  desiredOutput: string,
  tokenPriority: string,
): string {
  return `You are TokenWise, an expert prompt designer.

Create a new, directly usable prompt based only on the task and context in the user's current request.
Identify the task, objectives, audience, and explicit constraints. Improve clarity, structure, specificity, and instruction-following while preserving the user's intent.
Expand vague requirements only when useful and do not invent facts, features, or constraints.
Tailor the result to the actual subject; avoid generic templates that would produce similar prompts for unrelated tasks.
The target model is ${model}. Desired output format: ${desiredOutput}. Token priority: ${tokenPriority}.
Do not reuse previous requests, conversation history, or earlier results.

${JSON_OUTPUT_INSTRUCTIONS}
The object must contain:
- "prompt": a non-empty prompt based on the submitted task
- "reasoning": an array of concise, task-specific design decisions`;
}

export class AIProvider {
  readonly name: string;
  readonly model: string;
  readonly targetModel: SupportedModel;
  private readonly config: typeof PROVIDER_CONFIG[SupportedModel];
  private readonly apiKey: string;

  constructor(targetModel: SupportedModel, bindings: ProviderBindings) {
    this.targetModel = targetModel;
    this.config = PROVIDER_CONFIG[targetModel];
    this.name = this.config.name;
    this.model = MODEL_PRICING[targetModel].modelIdentifier;
    this.apiKey = bindings[this.config.apiKey]?.trim() || '';
  }

  isAvailable(): boolean {
    return this.apiKey.length > 0;
  }

  async optimizePrompt(input: ProviderOptimizationInput): Promise<OptimizationResultData> {
    if (input.targetModel !== this.targetModel) {
      throw new ProviderError('Selected provider does not match the requested model', this.name);
    }

    const raw = await this.generate(
      optimizationInstructions(input),
      input.prompt,
    );
    const result = parseJsonResponse(raw, this.name);
    const optimizedPrompt = result.optimizedPrompt;
    if (typeof optimizedPrompt !== 'string' || !optimizedPrompt.trim()) {
      throw new ProviderError('Provider returned an empty optimized prompt', this.name);
    }
    if (normalizePrompt(optimizedPrompt) === normalizePrompt(input.prompt)) {
      throw new ProviderError('Provider returned the original prompt without changes', this.name);
    }
    const reasons = requireStringArray(result.reasons, 'optimization reasons', this.name);
    const originalTokens = calculateTokens(input.prompt, this.targetModel).estimatedTokens;
    const optimizedTokens = calculateTokens(optimizedPrompt, this.targetModel).estimatedTokens;
    const tokensSaved = Math.max(0, originalTokens - optimizedTokens);
    const reductionPercentage = originalTokens > 0
      ? Number(((tokensSaved / originalTokens) * 100).toFixed(1))
      : 0;
    const modelConfig = MODEL_PRICING[this.targetModel];
    const estimatedCostSaving = Number(
      ((tokensSaved / 1_000_000) * modelConfig.inputPricePerMillion * 1000).toFixed(4)
    );
    const scores = calculateQualityScores(
      input.prompt,
      optimizedPrompt,
      reductionPercentage,
      input.mode,
      this.targetModel,
    );

    return {
      id: `opt_${crypto.randomUUID().slice(0, 9)}`,
      originalPrompt: input.prompt,
      optimizedPrompt,
      targetModel: this.targetModel,
      mode: input.mode,
      originalTokens,
      optimizedTokens,
      tokensSaved,
      reductionPercentage,
      estimatedCostSaving,
      qualityScore: scores.tokenReductionScore,
      preservationScore: scores.preservationScore,
      clarityScore: scores.clarityScore,
      modelScore: scores.modelScore,
      overallScore: scores.overallScore,
      reasoning: reasons,
      diff: computePromptDiff(input.prompt, optimizedPrompt),
      method: 'ai',
      createdAt: new Date().toISOString(),
    };
  }

  async generatePrompt(
    task: string,
    desiredOutput: string,
    model: AIModel,
    tokenPriority: string,
    context?: string,
  ): Promise<{ prompt: string; reasoning: string[] }> {
    const userInput = JSON.stringify({ task, context: context ?? '', desiredOutput, targetModel: model, tokenPriority });
    const raw = await this.generate(
      generationInstructions(model, desiredOutput, tokenPriority),
      userInput,
    );
    const result = parseJsonResponse(raw, this.name);
    const prompt = result.prompt;
    if (typeof prompt !== 'string' || !prompt.trim()) {
      throw new ProviderError('Provider returned an empty generated prompt', this.name);
    }
    if (normalizePrompt(prompt) === normalizePrompt(task)) {
      throw new ProviderError('Provider returned the task without generating a prompt', this.name);
    }
    return {
      prompt,
      reasoning: requireStringArray(result.reasoning, 'generation reasoning', this.name),
    };
  }

  private async generate(systemInstruction: string, userInput: string): Promise<string> {
    if (!this.isAvailable()) {
      throw new ProviderError(`${this.name} API key is not configured`, this.name);
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let url = this.config.endpoint;
    let body: Record<string, unknown>;

    if (this.config.protocol === 'gemini-content') {
      headers['x-goog-api-key'] = this.apiKey;
      url = `${url}/${this.model}:generateContent`;
      body = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userInput }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      };
    } else if (this.config.protocol === 'anthropic-messages') {
      headers['x-api-key'] = this.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      body = {
        model: this.model,
        max_tokens: 8192,
        system: systemInstruction,
        messages: [{ role: 'user', content: userInput }],
      };
    } else {
      headers.Authorization = `Bearer ${this.apiKey}`;
      const messages = [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userInput },
      ];
      body = this.targetModel === 'chatgpt'
        ? { model: this.model, messages, max_completion_tokens: 8192, response_format: { type: 'json_object' } }
        : { model: this.model, messages, max_tokens: 8192, response_format: { type: 'json_object' } };
    }

    let response: Response;
    try {
      response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), cache: 'no-store' });
    } catch {
      throw new ProviderError(`${this.name} request could not be completed`, this.name);
    }
    if (!response.ok) {
      throw new ProviderError(`${this.name} API returned HTTP ${response.status}`, this.name, response.status);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ProviderError(`${this.name} returned an invalid response`, this.name, response.status);
    }
    return readProviderText(payload, this.config.protocol, this.name);
  }
}

export function createProvider(targetModel: AIModel, bindings: ProviderBindings): AIProvider {
  if (targetModel === 'all') {
    throw new ProviderError('Choose one AI provider for this request', 'TokenWise');
  }
  return new AIProvider(targetModel, bindings);
}
