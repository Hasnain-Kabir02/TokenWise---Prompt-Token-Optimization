export interface ConstraintItem {
  raw: string;
  normalized: string;
  isNegative: boolean;
  priority: 'high' | 'medium';
}

export function extractAndNormalizeConstraints(text: string): {
  normalizedText: string;
  extractedConstraints: ConstraintItem[];
  reasons: string[];
} {
  const reasons: string[] = [];
  const extractedConstraints: ConstraintItem[] = [];

  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  const retainedSentences: string[] = [];

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    const isConstraint =
      lower.includes('do not ') ||
      lower.includes('never ') ||
      lower.includes('make sure that ') ||
      lower.includes('ensure that ') ||
      lower.includes('must be ') ||
      lower.includes('must not ') ||
      lower.includes('keep your answer ') ||
      lower.includes('avoid ') ||
      lower.includes('limit to ');

    if (isConstraint) {
      let normalized = sentence
        .replace(/^(?:please\s+)?(?:make\s+sure\s+that\s+|ensure\s+that\s+|ensure\s+|be\s+sure\s+to\s+)/i, '')
        .replace(/^(?:your\s+response\s+is\s+|the\s+output\s+is\s+)/i, '')
        .trim();

      // Capitalize first letter
      normalized = normalized.charAt(0).toUpperCase() + normalized.slice(1);

      extractedConstraints.push({
        raw: sentence,
        normalized,
        isNegative: lower.includes('do not') || lower.includes('never') || lower.includes('must not') || lower.includes('avoid'),
        priority: lower.includes('never') || lower.includes('must') ? 'high' : 'medium',
      });
      retainedSentences.push(normalized);
    } else {
      retainedSentences.push(sentence);
    }
  }

  if (extractedConstraints.length > 1) {
    reasons.push(`Standardized ${extractedConstraints.length} instructions into clear operational constraints.`);
  }

  return {
    normalizedText: retainedSentences.join(' '),
    extractedConstraints,
    reasons,
  };
}
