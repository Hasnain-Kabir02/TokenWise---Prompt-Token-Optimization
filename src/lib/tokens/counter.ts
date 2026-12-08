import type { AIModel, TokenCountResult } from '../../types/index.ts';
import { MODEL_PRICING } from '../pricing/models.ts';

export interface TokenCounter {
  count(text: string, model: AIModel): TokenCountResult;
}

/**
 * Token counting engine with model-aware subword heuristic analysis.
 * Models character-to-token distribution:
 * - English plain prose: ~4.0 chars/token (ratio 0.25)
 * - Punctuation & symbols: higher token density
 * - Code blocks & indentation: whitespace tokenization variations
 * - Chinese / non-Latin tokens: 1-2 chars per token
 */
export function calculateTokens(text: string, model: AIModel = 'claude'): TokenCountResult {
  if (!text || text.trim().length === 0) {
    const config = MODEL_PRICING[model] || MODEL_PRICING.claude;
    return {
      text: '',
      model,
      characters: 0,
      words: 0,
      sentences: 0,
      estimatedTokens: 0,
      inputCostEstimate: 0,
      outputCostEstimate: 0,
      counterType: 'estimated',
      modelDetails: {
        name: config.displayName,
        contextWindow: config.contextWindow,
        inputPricePerMillion: config.inputPricePerMillion,
        outputPricePerMillion: config.outputPricePerMillion,
      },
    };
  }

  const characters = text.length;
  // Word count with regex splitting
  const words = (text.trim().match(/\S+/g) || []).length;
  const sentences = (text.match(/[^.!?]+[.!?]+/g) || []).length || 1;

  // Analysis of code blocks, json symbols, and special characters
  const codeBlockChars = (text.match(/```[\s\S]*?```/g) || []).reduce((acc, b) => acc + b.length, 0);
  const punctuationCount = (text.match(/[{}()[\]:;,"'<>=+\-*/\\|!@#$%^&~`]/g) || []).length;
  const numbersCount = (text.match(/\b\d+\b/g) || []).length;

  const config = MODEL_PRICING[model] || MODEL_PRICING.all;
  const baseRatio = config.tokensPerCharApprox;

  // Refined subword estimate:
  // Words * 1.33 gives standard BPE approximation, adjusted for punctuation & code blocks
  let estimatedTokens = Math.round(words * 1.3 + punctuationCount * 0.45 + numbersCount * 0.35);

  // Blend with character-based estimation to prevent word-boundary edge cases
  const charBasedTokens = Math.round(characters * baseRatio);
  estimatedTokens = Math.max(1, Math.round(estimatedTokens * 0.65 + charBasedTokens * 0.35));

  // If there's dense code, increase slightly
  if (codeBlockChars > 0) {
    estimatedTokens = Math.round(estimatedTokens * 1.05);
  }

  // Cost estimates (per million)
  const inputCostEstimate = Number(((estimatedTokens / 1_000_000) * config.inputPricePerMillion).toFixed(6));
  // Presumed 1:1 or typical output ratio for single run reference
  const outputCostEstimate = Number(((estimatedTokens / 1_000_000) * config.outputPricePerMillion).toFixed(6));

  return {
    text,
    model,
    characters,
    words,
    sentences,
    estimatedTokens,
    inputCostEstimate,
    outputCostEstimate,
    counterType: 'estimated',
    modelDetails: {
      name: config.displayName,
      contextWindow: config.contextWindow,
      inputPricePerMillion: config.inputPricePerMillion,
      outputPricePerMillion: config.outputPricePerMillion,
    },
  };
}
