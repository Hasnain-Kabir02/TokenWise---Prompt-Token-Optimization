export interface RedundancyResult {
  text: string;
  reasons: string[];
  removedPhrasesCount: number;
}

export function cleanRedundantPhrases(rawText: string): RedundancyResult {
  let cleaned = rawText;
  const reasons: string[] = [];
  let count = 0;

  // 1. Role simplification
  const roleMatch = cleaned.match(
    /(?:you are|act as|assume the role of)\s+(?:an?\s+)?(?:highly\s+|incredibly\s+|extremely\s+|world-class\s+)?(?:experienced\s+|talented\s+|professional\s+)*([a-zA-Z\s]+?)(?:with\s+(?:many|years|decades)\s+of\s+experience[^.!?]*|\.|\band\b|$)/i
  );
  if (roleMatch && roleMatch[1]) {
    const coreRole = roleMatch[1].trim().replace(/\s+/g, ' ');
    if (coreRole.length > 2 && coreRole.length < 50) {
      const originalRoleSentence = roleMatch[0];
      const simplifiedRole = `Act as a ${coreRole}.`;
      if (originalRoleSentence.length > simplifiedRole.length + 15) {
        cleaned = cleaned.replace(originalRoleSentence, simplifiedRole);
        reasons.push(`Condensed verbose role description to direct persona ("Act as a ${coreRole}").`);
        count++;
      }
    }
  }

  // 2. Politeness / preamble reduction
  const politenessPatterns: { regex: RegExp; replacement: string; label: string }[] = [
    {
      regex: /\b(?:please\s+kindly\s+|kindly\s+|please\s+be\s+so\s+kind\s+as\s+to\s+)/gi,
      replacement: '',
      label: 'Removed conversational politeness tokens ("please kindly").',
    },
    {
      regex: /\b(?:i\s+would\s+like\s+you\s+to\s+|i\s+want\s+you\s+to\s+|i\s+need\s+you\s+to\s+)(carefully\s+|thoroughly\s+)?/gi,
      replacement: '',
      label: 'Converted indirect request framing to direct imperative commands.',
    },
    {
      regex: /\b(?:in\s+order\s+to\s+achieve\s+this|in\s+order\s+to)\b/gi,
      replacement: 'to',
      label: 'Simplified "in order to" to "to".',
    },
    {
      regex: /\b(?:at\s+the\s+present\s+moment|at\s+this\s+point\s+in\s+time)\b/gi,
      replacement: 'currently',
      label: 'Condensed verbose temporal phrasing ("at this point in time").',
    },
    {
      regex: /\b(?:due\s+to\s+the\s+fact\s+that)\b/gi,
      replacement: 'because',
      label: 'Replaced "due to the fact that" with "because".',
    },
    {
      regex: /\b(?:it\s+is\s+important\s+to\s+note\s+that|it\s+should\s+be\s+noted\s+that)\b/gi,
      replacement: 'Note:',
      label: 'Compressed passive preamble into direct notice prefix.',
    },
    {
      regex: /\b(?:feel\s+free\s+to|if\s+possible,\s*please)\b/gi,
      replacement: '',
      label: 'Removed tentative conversational qualifiers.',
    },
  ];

  for (const p of politenessPatterns) {
    if (p.regex.test(cleaned)) {
      cleaned = cleaned.replace(p.regex, p.replacement);
      reasons.push(p.label);
      count++;
    }
  }

  // 3. Repeated / redundant conciseness instructions
  const concisenessRegex =
    /(?:(?:be\s+concise|keep\s+it\s+short|avoid\s+unnecessary\s+details|do\s+not\s+be\s+verbose|keep\s+your\s+answer\s+brief|no\s+fluff|straight\s+to\s+the\s+point)[.,;!\s]*){2,}/gi;
  if (concisenessRegex.test(cleaned)) {
    cleaned = cleaned.replace(concisenessRegex, 'Be concise. ');
    reasons.push('Consolidated redundant brevity instructions into a single command ("Be concise").');
    count++;
  }

  // 4. Double spaces and trailing punctuation cleanup
  cleaned = cleaned.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  return {
    text: cleaned,
    reasons,
    removedPhrasesCount: count,
  };
}
