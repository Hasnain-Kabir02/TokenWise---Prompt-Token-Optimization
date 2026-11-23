import React, { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { AIModel, ModelComparisonResult } from '../../types/index.ts';
import { useToast } from '../ui/Toast.tsx';
import {
  PageHeader,
  Button,
  TableSkeleton,
  OutputSkeleton,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

interface ComparePageProps {
  initialPrompt?: string;
  initialModel?: AIModel;
}

export const ComparePage: React.FC<ComparePageProps> = ({
  initialPrompt,
  initialModel = 'claude',
}) => {
  const { toast } = useToast();

  const [prompt, setPrompt] = useState(
    initialPrompt ||
      `You are a highly experienced professional marketing strategist with many years of experience helping businesses develop effective marketing strategies. I would like you to carefully analyze the following product and help me create a comprehensive but concise marketing strategy. Please make sure that your response is well structured, easy to understand, and does not contain unnecessary information. Please provide the target audience, value proposition, three marketing channels, three potential weaknesses, and three recommendations.`
  );
  const [model, setModel] = useState<AIModel>(initialModel);
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState<{
    originalTokens: number;
    versions: ModelComparisonResult[];
  } | null>(null);

  const [selectedVersion, setSelectedVersion] = useState<string>('balanced');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    handleCompare();
  }, [model]);

  const handleCompare = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model }),
      });
      const data = await res.json() as any;
      if (res.ok && data.success) {
        setComparison(data.data);
      }
    } catch {
      toast('Failed to load version comparisons', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  const activeVersionData =
    comparison?.versions.find(v => v.version === selectedVersion) || comparison?.versions[2];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Compare token-efficient versions"
        description="Evaluate Original, Lean, Balanced, and Quality First variants side-by-side across tokens, preservation, and API cost."
        actions={
          <select
            aria-label="Target model"
            value={model}
            onChange={e => setModel(e.target.value as AIModel)}
            className={`${fieldBaseClass} w-auto h-9 px-3 text-xs font-medium`}
          >
            <option value="claude">Claude (Anthropic)</option>
            <option value="chatgpt">ChatGPT (OpenAI)</option>
            <option value="gemini">Gemini (Google)</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        }
      />

      {/* Source Prompt Bar */}
      <section className={`${panelClass} p-4 sm:p-5 space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="compare-prompt"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Source prompt
          </label>
          <Button size="sm" loading={loading} disabled={!prompt.trim()} onClick={handleCompare}>
            {loading ? 'Comparing...' : 'Run comparison'}
          </Button>
        </div>
        <textarea
          id="compare-prompt"
          rows={3}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          className={`${fieldBaseClass} p-3 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50`}
        />
      </section>

      {/* Comparison Matrix */}
      <section className={`${panelClass} overflow-hidden`}>
        <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Version breakdown</h2>
          <span className="text-xs text-[var(--text-muted)]">Select a row to inspect prompt</span>
        </div>

        {loading && !comparison ? (
          <TableSkeleton rows={4} cols={6} />
        ) : comparison ? (
          <div className={`overflow-x-auto transition-opacity duration-150 ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-default)] text-xs font-medium text-[var(--text-muted)] bg-[var(--bg-subtle)]/40">
                  <th className="py-3 px-5 font-medium">Version</th>
                  <th className="py-3 px-4 font-medium text-right">Tokens</th>
                  <th className="py-3 px-4 font-medium text-right">Reduction</th>
                  <th className="py-3 px-4 font-medium text-right">Quality</th>
                  <th className="py-3 px-4 font-medium text-right">Preservation</th>
                  <th className="py-3 px-5 font-medium text-right">Cost / 1k runs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] tabular-nums">
                {comparison.versions.map(v => {
                  const isSelected = selectedVersion === v.version;
                  return (
                    <tr
                      key={v.version}
                      onClick={() => setSelectedVersion(v.version)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[var(--accent-soft)]'
                          : 'hover:bg-[var(--bg-hover)]/70'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--text-primary)]">{v.label}</span>
                          {v.isRecommended && (
                            <span className="text-xs font-medium text-[var(--accent-text)]">
                              · Recommended
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-[var(--text-primary)]">
                        {v.tokens}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {v.reductionPercentage > 0 ? (
                          <span className="font-semibold text-[var(--accent-text)]">
                            −{v.reductionPercentage}%
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[var(--text-secondary)]">
                        {v.qualityScore}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[var(--text-secondary)]">
                        {v.preservationScore}%
                      </td>
                      <td className="py-3.5 px-5 text-right text-[var(--text-secondary)]">
                        ${v.costPer1kRuns}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {/* Active Version Inspector */}
      {loading && !activeVersionData ? (
        <section className={`${panelClass} p-5 sm:p-6`}>
          <OutputSkeleton lines={6} />
        </section>
      ) : activeVersionData ? (
        <section className={`tw-enter ${panelClass} overflow-hidden`}>
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {activeVersionData.label}
              </h2>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {activeVersionData.tokens} tokens
                {activeVersionData.reductionPercentage > 0
                  ? ` · −${activeVersionData.reductionPercentage}%`
                  : ''}
              </span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleCopy(activeVersionData.prompt)}
              icon={
                copied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />
                ) : (
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                )
              }
            >
              {copied ? 'Copied' : 'Copy prompt'}
            </Button>
          </div>

          <pre className="p-5 text-[13px] font-mono text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap break-words max-h-72 overflow-y-auto bg-[var(--bg-subtle)]/35">
            {activeVersionData.prompt}
          </pre>
        </section>
      ) : null}
    </div>
  );
};
