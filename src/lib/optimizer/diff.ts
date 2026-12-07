import { diffWordsWithSpace } from 'diff';
import type { DiffPart } from '../../types/index.ts';

export function computePromptDiff(original: string, optimized: string): DiffPart[] {
  const changes = diffWordsWithSpace(original, optimized);
  return changes.map(part => ({
    value: part.value,
    added: part.added,
    removed: part.removed,
  }));
}
