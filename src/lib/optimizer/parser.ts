export interface ParsedPromptBlocks {
  role?: string;
  task?: string;
  instructions: string[];
  constraints: string[];
  outputFormat?: string;
  context: string[];
  examples: string[];
  fluff: string[];
  rawText: string;
}

export function parsePrompt(rawText: string): ParsedPromptBlocks {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const blocks: ParsedPromptBlocks = {
    instructions: [],
    constraints: [],
    context: [],
    examples: [],
    fluff: [],
    rawText,
  };

  const sentences = rawText
    .replace(/([.!?])\s+(?=[A-Z])/g, '$1|')
    .split('|')
    .map(s => s.trim())
    .filter(Boolean);

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();

    // Politeness & Fluff detection
    if (
      lower.startsWith('please kindly') ||
      lower.startsWith('i would really appreciate') ||
      lower.startsWith('i was wondering if') ||
      lower.startsWith('could you please be so kind') ||
      lower.startsWith('hello there') ||
      lower.startsWith('hope you are doing well') ||
      lower.includes('in today\'s fast-paced world') ||
      lower.includes('needless to say') ||
      lower.includes('as an ai language model')
    ) {
      blocks.fluff.push(sentence);
      continue;
    }

    // Role detection
    if (
      lower.startsWith('you are an ') ||
      lower.startsWith('you are a ') ||
      lower.startsWith('act as an ') ||
      lower.startsWith('act as a ') ||
      lower.startsWith('assume the role of')
    ) {
      blocks.role = sentence;
      continue;
    }

    // Output format detection
    if (
      lower.includes('format your response as') ||
      lower.includes('output format:') ||
      lower.includes('provide the response in json') ||
      lower.includes('return only json') ||
      lower.includes('as a markdown table') ||
      lower.includes('as bullet points') ||
      lower.includes('in the form of')
    ) {
      blocks.outputFormat = sentence;
      continue;
    }

    // Constraint detection
    if (
      lower.includes('do not ') ||
      lower.includes('never ') ||
      lower.includes('make sure that ') ||
      lower.includes('ensure that ') ||
      lower.includes('must not ') ||
      lower.includes('must be ') ||
      lower.includes('keep your answer ') ||
      lower.includes('keep the response ') ||
      lower.includes('avoid ') ||
      lower.includes('limit to ') ||
      lower.includes('no more than ') ||
      lower.includes('under ') && (lower.includes('words') || lower.includes('tokens'))
    ) {
      blocks.constraints.push(sentence);
      continue;
    }

    // Example detection
    if (lower.startsWith('for example') || lower.startsWith('example:') || lower.startsWith('e.g.')) {
      blocks.examples.push(sentence);
      continue;
    }

    // Context detection
    if (lower.startsWith('context:') || lower.startsWith('background:') || lower.includes('the following data')) {
      blocks.context.push(sentence);
      continue;
    }

    // Default to task / instruction
    if (!blocks.task && (lower.startsWith('i want you to') || lower.startsWith('i would like you to') || lower.startsWith('analyze') || lower.startsWith('write') || lower.startsWith('generate') || lower.startsWith('create') || lower.startsWith('summarize') || lower.startsWith('help me'))) {
      blocks.task = sentence;
    } else {
      blocks.instructions.push(sentence);
    }
  }

  return blocks;
}
