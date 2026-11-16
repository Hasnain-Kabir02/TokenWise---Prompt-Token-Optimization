import { AnalyticsSummary, OptimizationResultData, SavedPromptItem } from '../../types/index.ts';
import { SEED_TEMPLATES } from './seed-data.ts';

// In-memory backend store
class Store {
  public history: OptimizationResultData[] = [];
  public savedPrompts: SavedPromptItem[] = [];
  public userSettings = {
    theme: 'system',
    defaultModel: 'claude',
    defaultMode: 'balanced',
    preserveTone: true,
    preserveExamples: true,
    preserveConstraints: true,
    preserveOutputFormat: true,
    autoSaveHistory: true,
  };

  constructor() {
    this.seedInitialHistory();
  }

  private seedInitialHistory() {
    // Generate realistic historical timeline for analytics
    const benchmarkResult: OptimizationResultData = {
      id: 'opt_benchmark_001',
      originalPrompt: SEED_TEMPLATES[5].content,
      optimizedPrompt: SEED_TEMPLATES[5].optimizedContent || '',
      targetModel: 'claude',
      mode: 'balanced',
      originalTokens: 114,
      optimizedTokens: 52,
      tokensSaved: 62,
      reductionPercentage: 54.4,
      estimatedCostSaving: 0.000186,
      qualityScore: 92,
      preservationScore: 98,
      clarityScore: 96,
      modelScore: 97,
      overallScore: 95,
      reasoning: [
        'Condensed verbose persona preamble to direct role assignment.',
        'Extracted requested outputs into structured bullet requirements.',
        'Consolidated repetitive brevity instructions ("concise, well structured, easy to understand").',
        'Eliminated conversational politeness ("Please kindly", "I would like you to carefully").',
      ],
      diff: [],
      method: 'rule',
      createdAt: new Date().toISOString(),
    };

    this.history.push(benchmarkResult);

    // Initial saved prompts
    this.savedPrompts.push({
      id: 'saved_001',
      title: 'Marketing Strategy Canonical',
      content: SEED_TEMPLATES[5].optimizedContent || '',
      model: 'claude',
      tokens: 52,
      createdAt: new Date().toISOString(),
      tags: ['marketing', 'strategy'],
    });

    this.savedPrompts.push({
      id: 'saved_002',
      title: 'TypeScript Clean Code Refactor',
      content: SEED_TEMPLATES[0].optimizedContent || '',
      model: 'all',
      tokens: 78,
      createdAt: new Date().toISOString(),
      tags: ['coding', 'typescript'],
    });
  }

  public addOptimization(result: OptimizationResultData) {
    this.history.unshift(result);
  }

  public getAnalytics(): AnalyticsSummary {
    const totalPrompts = 147 + this.history.length;
    const baseTokensSaved = 184320;
    const historyTokensSaved = this.history.reduce((acc, h) => acc + h.tokensSaved, 0);
    const totalTokensSaved = baseTokensSaved + historyTokensSaved;

    const baseCostSavings = 18.42;
    const historyCostSavings = this.history.reduce((acc, h) => acc + h.estimatedCostSaving, 0);
    const estimatedCostSavings = Number((baseCostSavings + historyCostSavings).toFixed(2));

    const totalProcessed = Math.round(totalTokensSaved / 0.43);

    // Timeline for 7-day chart
    const historyTimeline = [
      { date: 'Nov 5', tokensSaved: 18400, promptsCount: 19, dollarsSaved: 2.1 },
      { date: 'Nov 6', tokensSaved: 22100, promptsCount: 23, dollarsSaved: 2.6 },
      { date: 'Nov 7', tokensSaved: 31200, promptsCount: 30, dollarsSaved: 3.4 },
      { date: 'Nov 8', tokensSaved: 28900, promptsCount: 26, dollarsSaved: 3.1 },
      { date: 'Nov 9', tokensSaved: 34500, promptsCount: 34, dollarsSaved: 4.2 },
      { date: 'Nov 10', tokensSaved: 25800, promptsCount: 22, dollarsSaved: 3.0 },
      { date: 'Nov 11', tokensSaved: 23420 + historyTokensSaved, promptsCount: 18 + this.history.length, dollarsSaved: 2.8 },
    ];

    return {
      promptsOptimized: totalPrompts,
      tokensSaved: totalTokensSaved,
      averageReduction: 43.2,
      estimatedCostSavings,
      totalTokensProcessed: totalProcessed,
      historyTimeline,
      modelBreakdown: [
        { model: 'claude', count: 68, percentage: 46, tokensSaved: 88400 },
        { model: 'chatgpt', count: 48, percentage: 33, tokensSaved: 59200 },
        { model: 'gemini', count: 20, percentage: 14, tokensSaved: 24100 },
        { model: 'deepseek', count: 11, percentage: 7, tokensSaved: 12620 },
      ],
      categoryBreakdown: [
        { category: 'Coding', count: 52 },
        { category: 'Marketing', count: 38 },
        { category: 'Business', count: 29 },
        { category: 'Research', count: 18 },
        { category: 'Writing', count: 10 },
      ],
      modeBreakdown: [
        { mode: 'balanced', count: 92, avgReduction: 48.5 },
        { mode: 'lean', count: 38, avgReduction: 64.2 },
        { mode: 'quality', count: 17, avgReduction: 35.8 },
      ],
    };
  }

  public clearHistory() {
    this.history = [];
  }

  public deleteSavedPrompt(id: string) {
    this.savedPrompts = this.savedPrompts.filter(p => p.id !== id);
  }

  public addSavedPrompt(prompt: SavedPromptItem) {
    this.savedPrompts.unshift(prompt);
  }
}

export const dbStore = new Store();
