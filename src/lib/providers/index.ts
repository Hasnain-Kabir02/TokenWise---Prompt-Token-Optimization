import { GoogleGenAI } from '@google/genai';
import { AIModel, OptimizationMode, OptimizationResultData } from '../../types/index.ts';
import { optimizePromptDeterministically } from '../optimizer/optimizer.ts';
import { computePromptDiff } from '../optimizer/diff.ts';
import { calculateTokens } from '../tokens/counter.ts';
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

export interface ModelProvider {
  name: string;
  isAvailable(): boolean;
  optimizePrompt(input: ProviderOptimizationInput): Promise<OptimizationResultData>;
  generatePrompt(task: string, desiredOutput: string, model: AIModel, tokenPriority: string, context?: string): Promise<{ prompt: string; reasoning: string[] }>;
}

export class GeminiProvider implements ModelProvider {
  name = 'Google Gemini';
  private ai: GoogleGenAI | null = null;

  constructor(apiKey?: string) {
    const key = apiKey;
    if (key && key !== 'MY_GEMINI_API_KEY' && key.trim().length > 5) {
      try {
        this.ai = new GoogleGenAI({ apiKey: key });
      } catch (e) {
        console.warn('Gemini client initialization failed, falling back to rule engine:', e);
      }
    }
  }

  isAvailable(): boolean {
    return !!this.ai;
  }

  async optimizePrompt(input: ProviderOptimizationInput): Promise<OptimizationResultData> {
    if (!this.ai) {
      return optimizePromptDeterministically(input.prompt, input.targetModel, input.mode, input.options);
    }

    try {
      const systemInstruction = `You are TokenWise, an expert AI prompt and context optimization engine.
Your task: Take the user's prompt and rewrite it to minimize token usage while preserving 100% of the core instructions, constraints, required output format, and quality.
Target model: ${input.targetModel}
Optimization mode: ${input.mode} (Lean = maximum token savings, Balanced = standard high-efficiency balance, Quality First = keep maximum context and nuance).
Instructions:
- Eliminate redundant conversational filler ("Please kindly", "I would like you to", etc.)
- Streamline role assignments (e.g. "You are an incredibly experienced senior engineer" -> "Act as a senior engineer")
- Convert repeated rules into concise bullet points.
- Return a JSON object with:
  "optimizedPrompt": string,
  "reasons": array of short strings explaining the specific changes made.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: input.prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text?.trim() || '';
      const parsed = JSON.parse(responseText);

      const optimizedText = parsed.optimizedPrompt || input.prompt;
      const reasons: string[] = Array.isArray(parsed.reasons) ? parsed.reasons : ['Optimized prompt using Gemini 3.8 Flash token analysis'];

      const originalTokens = calculateTokens(input.prompt, input.targetModel).estimatedTokens;
      const optimizedTokens = calculateTokens(optimizedText, input.targetModel).estimatedTokens;
      const tokensSaved = Math.max(0, originalTokens - optimizedTokens);
      const reductionPercentage = originalTokens > 0
        ? Number(((tokensSaved / originalTokens) * 100).toFixed(1))
        : 0;

      const modelConfig = MODEL_PRICING[input.targetModel] || MODEL_PRICING.claude;
      const estimatedCostSaving = Number(
        ((tokensSaved / 1_000_000) * modelConfig.inputPricePerMillion * 1000).toFixed(4)
      );

      const scoreBreakdown = calculateQualityScores(
        input.prompt,
        optimizedText,
        reductionPercentage,
        input.mode,
        input.targetModel
      );

      const diff = computePromptDiff(input.prompt, optimizedText);

      return {
        id: 'opt_' + Math.random().toString(36).substring(2, 11),
        originalPrompt: input.prompt,
        optimizedPrompt: optimizedText,
        targetModel: input.targetModel,
        mode: input.mode,
        originalTokens,
        optimizedTokens,
        tokensSaved,
        reductionPercentage,
        estimatedCostSaving,
        qualityScore: scoreBreakdown.tokenReductionScore,
        preservationScore: scoreBreakdown.preservationScore,
        clarityScore: scoreBreakdown.clarityScore,
        modelScore: scoreBreakdown.modelScore,
        overallScore: scoreBreakdown.overallScore,
        reasoning: reasons,
        diff,
        method: 'ai',
        createdAt: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('AI optimization error, falling back to deterministic rule engine:', err);
      const fallback = optimizePromptDeterministically(input.prompt, input.targetModel, input.mode, input.options);
      return {
        ...fallback,
        method: 'demo',
      };
    }
  }

  async generatePrompt(
    task: string,
    desiredOutput: string,
    model: AIModel,
    tokenPriority: string,
    context?: string
  ): Promise<{ prompt: string; reasoning: string[] }> {
    if (!this.ai) {
      return this.generatePromptMock(task, desiredOutput, model, tokenPriority, context);
    }

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Task: ${task}\nDesired Output: ${desiredOutput}\nTarget Model: ${model}\nToken Priority: ${tokenPriority}\nContext: ${context || 'None'}`,
        config: {
          systemInstruction: 'Generate a highly token-efficient, production-grade AI prompt tailored for the specified task and target model. Return JSON with keys "prompt" and "reasoning" (array of strings explaining design decisions).',
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return {
        prompt: parsed.prompt || '',
        reasoning: parsed.reasoning || ['Generated using Gemini 3.8 Flash token architecture'],
      };
    } catch (e) {
      return this.generatePromptMock(task, desiredOutput, model, tokenPriority, context);
    }
  }

  private generatePromptMock(
    task: string,
    desiredOutput: string,
    model: AIModel,
    tokenPriority: string,
    context?: string
  ): { prompt: string; reasoning: string[] } {
    let role = 'Act as an expert.';
    const lower = task.toLowerCase();
    if (lower.includes('code') || lower.includes('bug') || lower.includes('react') || lower.includes('python')) {
      role = 'Act as a senior software engineer.';
    } else if (lower.includes('market') || lower.includes('copy') || lower.includes('sale')) {
      role = 'Act as a senior marketing strategist.';
    } else if (lower.includes('data') || lower.includes('sql') || lower.includes('analysis')) {
      role = 'Act as a principal data analyst.';
    }

    const contextBlock = context ? `\n\nContext:\n${context.trim()}` : '';
    const outputFormatInstruction = desiredOutput !== 'custom'
      ? `\n\nOutput format:\nProvide result as ${desiredOutput}. Be concise and avoid conversational filler.`
      : '';

    const prompt = `${role}\n\nTask:\n${task.trim()}${contextBlock}${outputFormatInstruction}`;
    return {
      prompt,
      reasoning: [
        'Framed prompt with direct role definition and imperative task header.',
        `Tailored output specification specifically for ${desiredOutput} without wordy boilerplate.`,
        `Optimized structure for ${model} attention allocation.`,
      ],
    };
  }
}

export function createProvider(apiKey?: string) {
  return new GeminiProvider(apiKey);
}
