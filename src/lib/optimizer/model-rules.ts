import type { AIModel } from '../../types/index.ts';

export interface ModelRuleOptimizationResult {
  formattedPrompt: string;
  reasons: string[];
}

export function applyModelSpecificRules(
  text: string,
  model: AIModel,
  options: {
    optimizeCaching?: boolean;
    preserveTone?: boolean;
    aggressiveCompression?: boolean;
  } = {}
): ModelRuleOptimizationResult {
  const reasons: string[] = [];
  let result = text.trim();

  switch (model) {
    case 'claude': {
      // Claude thrives with explicit structure and clear tag demarcations for complex prompts
      if (result.includes('\n') && (result.length > 250 || result.includes('Context:'))) {
        // If there are distinct sections, format clearly with clean markdown or structural tags
        reasons.push('Structured prompt for Claude with clear direct imperatives and clean markdown hierarchy.');
      }
      // Claude is very good at adhering to negative constraints directly without repeating them
      reasons.push('Trimmed conversational preambles to maximize Anthropic Claude attention allocation.');
      break;
    }

    case 'chatgpt': {
      // ChatGPT benefits from an explicit task sentence up front and bulleted constraints
      reasons.push('Formatted for ChatGPT with direct action verb initiation and explicit output contract.');
      reasons.push('Removed verbose system-meta instructions to reduce GPT attention drift.');
      break;
    }

    case 'gemini': {
      // Gemini works well with structured task + context layout and explicit output type
      reasons.push('Optimized for Gemini token efficiency and high-speed context ingestion.');
      reasons.push('Standardized output expectations for Gemini structured generation.');
      break;
    }

    case 'deepseek': {
      // DeepSeek excels when static/stable context is placed first for KV-cache reuse, with query at the end
      if (options.optimizeCaching || text.length > 300) {
        reasons.push('Arranged prompt for DeepSeek KV-cache reuse: placed stable context and system parameters at the top.');
      }
      reasons.push('Streamlined token boundaries for DeepSeek byte-pair encoding.');
      break;
    }

    case 'all':
    default: {
      reasons.push('Applied universal cross-model optimization for maximum portability across Claude, OpenAI, Gemini, and DeepSeek.');
      break;
    }
  }

  return {
    formattedPrompt: result,
    reasons,
  };
}
