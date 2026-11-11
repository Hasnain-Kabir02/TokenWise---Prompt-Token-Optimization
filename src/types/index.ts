export type AIModel = 'claude' | 'chatgpt' | 'gemini' | 'deepseek' | 'all';

export type OptimizationMode = 'lean' | 'balanced' | 'quality';

export interface OptimizationOptions {
  preserveTone: boolean;
  preserveExamples: boolean;
  preserveOutputFormat: boolean;
  preserveConstraints: boolean;
  optimizeCaching: boolean;
  aggressiveCompression: boolean;
}

export interface DiffPart {
  value: string;
  added?: boolean;
  removed?: boolean;
}

export interface OptimizationResultData {
  id: string;
  originalPrompt: string;
  optimizedPrompt: string;
  targetModel: AIModel;
  mode: OptimizationMode;
  originalTokens: number;
  optimizedTokens: number;
  tokensSaved: number;
  reductionPercentage: number;
  estimatedCostSaving: number;
  qualityScore: number;
  preservationScore: number;
  clarityScore: number;
  modelScore: number;
  overallScore: number;
  reasoning: string[];
  diff: DiffPart[];
  method: 'rule' | 'ai' | 'demo';
  createdAt: string;
}

export interface OptimizeRequest {
  title?: string;
  prompt: string;
  targetModel: AIModel;
  mode: OptimizationMode;
  options?: Partial<OptimizationOptions>;
}

export interface GeneratePromptRequest {
  task: string;
  context?: string;
  desiredOutput: 'paragraph' | 'bullets' | 'table' | 'json' | 'code' | 'email' | 'report' | 'custom';
  targetModel: AIModel;
  tokenPriority: 'minimum' | 'balanced' | 'quality';
  customOutputFormat?: string;
}

export interface CompressContextRequest {
  context: string;
  targetModel?: AIModel;
  options?: {
    preserveRequirements?: boolean;
    preserveDecisions?: boolean;
    preserveTechnicalDetails?: boolean;
    preserveExamples?: boolean;
    preserveUserPreferences?: boolean;
    compressionLevel?: 'maximum' | 'balanced';
  };
}

export interface CompressConversationRequest {
  conversation: string;
  targetModel?: AIModel;
}

export interface ModelComparisonResult {
  version: string;
  label: string;
  model: AIModel;
  tokens: number;
  tokensSaved: number;
  reductionPercentage: number;
  qualityScore: number;
  preservationScore: number;
  costPer1kRuns: number;
  prompt: string;
  isRecommended?: boolean;
}

export interface TokenCountResult {
  text: string;
  model: AIModel;
  characters: number;
  words: number;
  sentences: number;
  estimatedTokens: number;
  inputCostEstimate: number;
  outputCostEstimate: number;
  counterType: 'exact' | 'estimated' | 'demo';
  modelDetails: {
    name: string;
    contextWindow: number;
    inputPricePerMillion: number;
    outputPricePerMillion: number;
  };
}

export interface CostCalculationRequest {
  requestsPerDay: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  daysPerMonth: number;
  targetModel: AIModel;
}

export interface ModelCostBreakdown {
  model: AIModel;
  modelName: string;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyTotalTokens: number;
  monthlyInputCost: number;
  monthlyOutputCost: number;
  monthlyTotalCost: number;
  costPerRequest: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
}

export interface CostCalculationResult {
  request: CostCalculationRequest;
  selectedModelBreakdown: ModelCostBreakdown;
  allModels: ModelCostBreakdown[];
  disclaimer: string;
}

export interface PromptTemplateItem {
  id: string;
  title: string;
  description: string;
  category: string;
  content: string;
  optimizedContent?: string;
  supportedModels: AIModel[];
  tokenCount: number;
  optimizedTokens: number;
  efficiencyScore: number;
  tags: string[];
}

export interface AnalyticsSummary {
  promptsOptimized: number;
  tokensSaved: number;
  averageReduction: number;
  estimatedCostSavings: number;
  totalTokensProcessed: number;
  historyTimeline: {
    date: string;
    tokensSaved: number;
    promptsCount: number;
    dollarsSaved: number;
  }[];
  modelBreakdown: {
    model: AIModel;
    count: number;
    percentage: number;
    tokensSaved: number;
  }[];
  categoryBreakdown: {
    category: string;
    count: number;
  }[];
  modeBreakdown: {
    mode: OptimizationMode;
    count: number;
    avgReduction: number;
  }[];
}

export interface SavedPromptItem {
  id: string;
  title: string;
  content: string;
  model: AIModel;
  tokens: number;
  createdAt: string;
  tags?: string[];
}
