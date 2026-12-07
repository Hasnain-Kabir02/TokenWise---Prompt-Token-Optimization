import type { AIModel } from '../../types/index.ts';

export interface ModelPricingConfig {
  id: AIModel;
  displayName: string;
  provider: 'Anthropic' | 'OpenAI' | 'Google' | 'DeepSeek';
  modelIdentifier: string;
  contextWindow: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  tokensPerCharApprox: number;
  badgeColor: string;
  description: string;
  strengths: string[];
  optimizationFocus: string;
}

export const MODEL_PRICING: Record<AIModel, ModelPricingConfig> = {
  claude: {
    id: 'claude',
    displayName: 'Claude Fable 5.2',
    provider: 'Anthropic',
    modelIdentifier: 'claude-fable-5-2',
    contextWindow: 1000000,
    inputPricePerMillion: 8.00,
    outputPricePerMillion: 40.00,
    cachedInputPricePerMillion: 0.20,
    tokensPerCharApprox: 0.26, // ~3.8 chars per token
    badgeColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Anthropic Claude excels with structured markdown, direct instructions, and clean contextual XML tags.',
    strengths: ['Long-context reasoning', 'Coding & synthesis', 'Deep constraint following'],
    optimizationFocus: 'XML tag separation, structured instructions, elimination of boilerplate role fluff'
  },
  chatgpt: {
    id: 'chatgpt',
    displayName: 'GPT-6.2 Astra',
    provider: 'OpenAI',
    modelIdentifier: 'gpt-6.2-astra',
    contextWindow: 1050000,
    inputPricePerMillion: 8.00,
    outputPricePerMillion: 40.00,
    cachedInputPricePerMillion: 0.40,
    tokensPerCharApprox: 0.27, // ~3.7 chars per token
    badgeColor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'OpenAI models benefit from explicit task framing, bullet-point constraints, and strict output contracts.',
    strengths: ['Function calling', 'Fast reasoning', 'Strict formatting'],
    optimizationFocus: 'Explicit task definition, structured bullet constraints, removing meta-instructions'
  },
  gemini: {
    id: 'gemini',
    displayName: 'Gemini 4 Carbon',
    provider: 'Google',
    modelIdentifier: 'gemini-4-carbon',
    contextWindow: 1048576,
    inputPricePerMillion: 4.00,
    outputPricePerMillion: 20.00,
    tokensPerCharApprox: 0.25, // ~4 chars per token
    badgeColor: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    description: 'Google Gemini provides massive 1M context windows, performing best with token-aware structured context and clean JSON output schemas.',
    strengths: ['1M+ context window', 'Frontier reasoning', 'Structured outputs'],
    optimizationFocus: 'Token-aware context compression, structured schemas, direct instructions'
  },
  deepseek: {
    id: 'deepseek',
    displayName: 'DeepSeek V4 Pro',
    provider: 'DeepSeek',
    modelIdentifier: 'deepseek-v4-pro',
    contextWindow: 1000000,
    inputPricePerMillion: 1.32,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.044,
    tokensPerCharApprox: 0.29, // slightly higher token density
    badgeColor: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    description: 'DeepSeek optimizes heavily for prefix caching; re-using stable prompt prefixes creates up to 90% cost savings.',
    strengths: ['Extremely low price', 'Prefix caching efficiency', 'Mathematical logic'],
    optimizationFocus: 'Cache-friendly prompt prefixes, stable context first, variable parameters last'
  },
  all: {
    id: 'all',
    displayName: 'Universal (All Models)',
    provider: 'OpenAI',
    modelIdentifier: 'universal',
    contextWindow: 128000,
    inputPricePerMillion: 1.48, // average
    outputPricePerMillion: 6.67,
    tokensPerCharApprox: 0.27,
    badgeColor: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Optimizes for cross-model compatibility across Claude, ChatGPT, Gemini, and DeepSeek.',
    strengths: ['Portability', 'Universal comprehension', 'Safe compression'],
    optimizationFocus: 'Clear imperative verbs, consolidated constraints, universal markdown'
  }
};

export const PRICING_DISCLAIMER =
  'Pricing and token estimates are based on published provider rates and heuristic tokenization models. Actual billable tokens may vary based on exact model revisions and tokenizer implementations. Verify current provider pricing before making purchasing decisions.';
