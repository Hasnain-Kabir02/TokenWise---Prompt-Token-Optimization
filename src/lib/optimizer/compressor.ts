export interface CompressedContextResult {
  compressedText: string;
  originalTokens: number;
  compressedTokens: number;
  tokensSaved: number;
  reductionPercentage: number;
  extractedSections: {
    project?: string;
    requirements?: string[];
    constraints?: string[];
    decisions?: string[];
    currentState?: string;
    nextTask?: string;
  };
  reasons: string[];
}

/**
 * Context compressor: extracts requirements, decisions, constraints, project state, and next task
 * from arbitrary large text blocks or code/architecture summaries.
 */
export function compressContext(
  rawContext: string,
  options: {
    preserveRequirements?: boolean;
    preserveDecisions?: boolean;
    preserveTechnicalDetails?: boolean;
    preserveExamples?: boolean;
    compressionLevel?: 'maximum' | 'balanced';
  } = {}
): { compressedText: string; reasons: string[] } {
  const lines = rawContext.split('\n').map(l => l.trim()).filter(Boolean);
  const reasons: string[] = [];

  const requirements: string[] = [];
  const constraints: string[] = [];
  const decisions: string[] = [];
  const stateItems: string[] = [];
  const generalContext: string[] = [];
  let nextTask = '';

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Remove trivial banter, greetings, acknowledgements
    if (
      lower.startsWith('sure,') ||
      lower.startsWith('certainly!') ||
      lower.startsWith('here is') ||
      lower.startsWith('i hope this helps') ||
      lower.startsWith('let me know if') ||
      lower.startsWith('thank you') ||
      lower.startsWith('thanks') ||
      lower.startsWith('great job') ||
      lower.includes('in the previous response')
    ) {
      continue;
    }

    if (lower.includes('must') || lower.includes('require') || lower.includes('need to') || lower.includes('goal:')) {
      requirements.push(line.replace(/^[-*•\d.]+\s*/, ''));
    } else if (lower.includes('never') || lower.includes('do not') || lower.includes('cannot') || lower.includes('avoid') || lower.includes('limit to')) {
      constraints.push(line.replace(/^[-*•\d.]+\s*/, ''));
    } else if (lower.includes('decided') || lower.includes('agreed') || lower.includes('chosen') || lower.includes('we will use') || lower.includes('selected')) {
      decisions.push(line.replace(/^[-*•\d.]+\s*/, ''));
    } else if (lower.includes('next:') || lower.includes('next step') || lower.includes('todo:') || lower.includes('pending:')) {
      nextTask = line.replace(/^[-*•\d.]+\s*/, '');
    } else if (lower.includes('status:') || lower.includes('currently') || lower.includes('completed') || lower.includes('version')) {
      stateItems.push(line.replace(/^[-*•\d.]+\s*/, ''));
    } else {
      // General item: condense
      if (line.length > 5) {
        generalContext.push(line);
      }
    }
  }

  reasons.push('Eliminated conversational filler, redundant greetings, and repeated updates.');
  reasons.push('Categorized information into high-signal operational sections.');

  const sections: string[] = [];

  // Project summary
  if (generalContext.length > 0) {
    const summaryLines = generalContext.slice(0, 4).map(l => `- ${l}`).join('\n');
    sections.push(`PROJECT\n${summaryLines}`);
  }

  if (requirements.length > 0) {
    const reqList = requirements.slice(0, 6).map(r => `- ${r}`).join('\n');
    sections.push(`REQUIREMENTS\n${reqList}`);
  }

  if (constraints.length > 0) {
    const constList = constraints.slice(0, 5).map(c => `- ${c}`).join('\n');
    sections.push(`CONSTRAINTS\n${constList}`);
  }

  if (decisions.length > 0) {
    const decList = decisions.slice(0, 4).map(d => `- ${d}`).join('\n');
    sections.push(`IMPORTANT DECISIONS\n${decList}`);
  }

  if (stateItems.length > 0) {
    const stateList = stateItems.slice(0, 3).map(s => `- ${s}`).join('\n');
    sections.push(`CURRENT STATE\n${stateList}`);
  }

  if (nextTask) {
    sections.push(`NEXT TASK\n${nextTask}`);
  } else if (requirements.length > 0) {
    sections.push(`NEXT TASK\nProceed with implementing requirements above according to constraints.`);
  }

  const compressedText = sections.length > 0 ? sections.join('\n\n') : rawContext;
  return { compressedText, reasons };
}

/**
 * Conversation Compressor (Section 15):
 * Parses multi-turn dialogue (e.g., "User: ... Assistant: ...")
 * and extracts project facts, decisions, and immediate next objectives.
 */
export function compressConversation(conversationText: string): { compressedText: string; reasons: string[] } {
  // Strip repeated turn banners and role indicators
  const normalized = conversationText
    .replace(/(?:User|Human|Assistant|AI|System):/gi, '')
    .replace(/```markdown/gi, '```')
    .trim();

  const { compressedText, reasons } = compressContext(normalized, {
    compressionLevel: 'maximum',
  });

  reasons.unshift('Distilled multi-turn dialogue history into dense context memory.');
  return {
    compressedText: `## COMPACT CONTEXT SNAPSHOT\n\n${compressedText}`,
    reasons,
  };
}
