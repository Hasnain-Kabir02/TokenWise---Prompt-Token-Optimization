import React, { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  Bookmark,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import {
  AIModel,
  OptimizationMode,
  OptimizationOptions,
  OptimizationResultData,
} from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { useToast } from '../ui/Toast.tsx';
import {
  PageHeader,
  Button,
  SegmentedControl,
  OutputSkeleton,
  Skeleton,
  EmptyState,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

interface OptimizePageProps {
  initialPrompt?: string;
  onNavigateToCompare?: (prompt: string, model: AIModel) => void;
}

export const OptimizePage: React.FC<OptimizePageProps> = ({
  initialPrompt = '',
  onNavigateToCompare,
}) => {
  const { toast } = useToast();

  const [title, setTitle] = useState('Marketing Strategy Prompt');
  const [prompt, setPrompt] = useState(
    initialPrompt ||
      `You are a highly experienced professional marketing strategist with many years of experience helping businesses develop effective marketing strategies. I would like you to carefully analyze the following product and help me create a comprehensive but concise marketing strategy. Please make sure that your response is well structured, easy to understand, and does not contain unnecessary information. Please provide the target audience, value proposition, three marketing channels, three potential weaknesses, and three recommendations.`
  );

  const [targetModel, setTargetModel] = useState<AIModel>('claude');
  const [mode, setMode] = useState<OptimizationMode>('balanced');

  const [options, setOptions] = useState<OptimizationOptions>({
    preserveTone: false,
    preserveExamples: true,
    preserveOutputFormat: true,
    preserveConstraints: true,
    optimizeCaching: false,
    aggressiveCompression: false,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OptimizationResultData | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeView, setActiveView] = useState<'optimized' | 'diff'>('optimized');
  const [saved, setSaved] = useState(false);
  const requestSequence = useRef(0);

  const liveTokenInfo = calculateTokens(prompt, targetModel);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() !== '') {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleOptimize = async () => {
    if (!prompt.trim()) {
      toast('Enter a prompt to optimize', 'error');
      return;
    }

    const requestId = ++requestSequence.current;
    const submittedPrompt = prompt;
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          title,
          prompt: submittedPrompt,
          targetModel,
          mode,
          options,
        }),
      });

      const data = await response.json() as any;
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to optimize prompt');
      }

      if (requestId === requestSequence.current) {
        setResult(data.data);
        setSaved(false);
        toast('Prompt optimized');
      }
    } catch (err: any) {
      if (requestId === requestSequence.current) {
        toast(err.message || 'Error optimizing prompt', 'error');
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleOptimize();
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || 'Optimized Prompt',
          content: result.optimizedPrompt,
          model: targetModel,
          tokens: result.optimizedTokens,
          tags: ['optimized', targetModel, mode],
        }),
      });
      if (res.ok) {
        setSaved(true);
        toast('Saved to Prompt Library');
        setTimeout(() => setSaved(false), 2500);
      }
    } catch {
      toast('Failed to save prompt', 'error');
    }
  };

  const handleExport = (format: 'txt' | 'md' | 'json') => {
    if (!result) return;
    let content = '';
    let mime = 'text/plain';

    if (format === 'txt') {
      content = result.optimizedPrompt;
    } else if (format === 'md') {
      content = `# ${title || 'Optimized Prompt'}\n\n**Model:** ${result.targetModel} | **Tokens:** ${result.optimizedTokens} (Saved ${result.reductionPercentage}%)\n\n## Optimized Prompt\n\`\`\`text\n${result.optimizedPrompt}\n\`\`\`\n\n## Why We Changed It\n${result.reasoning.map(r => `- ${r}`).join('\n')}`;
      mime = 'text/markdown';
    } else {
      content = JSON.stringify(result, null, 2);
      mime = 'application/json';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tokenwise_${targetModel}_${Date.now()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported as .${format}`);
  };

  const activeRuleCount = Object.values(options).filter(Boolean).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Optimize your prompt"
        description="Cut unnecessary tokens while preserving constraints, clarity, and output structure."
        actions={
          result && onNavigateToCompare ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigateToCompare(prompt, targetModel)}
              icon={<ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />}
            >
              Compare all modes
            </Button>
          ) : undefined
        }
      />

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* LEFT: Prompt Editor */}
        <section className={`${panelClass} overflow-hidden`}>
          {/* Compact Control Strip */}
          <div className="p-4 sm:p-5 border-b border-[var(--border-default)] space-y-3">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              aria-label="Prompt title"
              placeholder="Untitled prompt"
              className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <select
                aria-label="Target model"
                value={targetModel}
                onChange={e => setTargetModel(e.target.value as AIModel)}
                className={`${fieldBaseClass} w-auto h-8 px-2.5 text-xs font-medium`}
              >
                <option value="claude">Claude (Anthropic)</option>
                <option value="chatgpt">OpenAI GPT-6.2 Astra</option>
                <option value="gemini">Gemini 4 Carbon</option>
                <option value="deepseek">DeepSeek V4 Pro</option>
                <option value="all">Universal (All Models)</option>
              </select>

              <SegmentedControl
                ariaLabel="Optimization mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'lean', label: 'Lean' },
                  { value: 'balanced', label: 'Balanced' },
                  { value: 'quality', label: 'Quality' },
                ]}
              />
            </div>
          </div>

          {/* Dominant Prompt Editor */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <label htmlFor="optimize-prompt-input" className="font-medium text-[var(--text-secondary)]">
                Original prompt
              </label>
              <span className="tabular-nums">
                {liveTokenInfo.words} words ·{' '}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {liveTokenInfo.estimatedTokens} tokens
                </strong>
              </span>
            </div>

            <textarea
              id="optimize-prompt-input"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={13}
              placeholder="Paste the prompt you want to shorten and structure..."
              className={`${fieldBaseClass} p-3.5 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50 resize-y min-h-[260px]`}
            />

            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                Press{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-secondary)] text-[11px]">
                  Cmd / Ctrl + Enter
                </kbd>{' '}
                to run
              </span>
              {prompt.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPrompt('')}
                  className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Rules Disclosure */}
          <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-default)]">
            <button
              type="button"
              onClick={() => setShowAdvanced(prev => !prev)}
              aria-expanded={showAdvanced}
              className="w-full flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <span>Optimization rules · {activeRuleCount} active</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>

            {showAdvanced && (
              <div className="tw-enter mt-3 pt-3 border-t border-[var(--border-default)] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[var(--text-secondary)]">
                {[
                  { key: 'preserveConstraints', label: 'Preserve constraints' },
                  { key: 'preserveOutputFormat', label: 'Preserve output format' },
                  { key: 'preserveTone', label: 'Preserve tone' },
                  { key: 'preserveExamples', label: 'Preserve examples' },
                  { key: 'optimizeCaching', label: 'Optimize for KV caching' },
                  { key: 'aggressiveCompression', label: 'Aggressive compression' },
                ].map(item => {
                  const k = item.key as keyof OptimizationOptions;
                  return (
                    <label key={k} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={options[k]}
                        onChange={e => setOptions({ ...options, [k]: e.target.checked })}
                        className="rounded accent-emerald-600"
                      />
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Primary CTA Footer */}
          <div className="p-4 sm:p-5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/30">
            <Button
              size="lg"
              className="w-full"
              loading={loading}
              disabled={!prompt.trim()}
              onClick={handleOptimize}
            >
              {loading ? 'Optimizing prompt...' : 'Optimize prompt'}
            </Button>
          </div>
        </section>

        {/* RIGHT: Optimization Result */}
        <section className={`${panelClass} min-h-[540px] flex flex-col`}>
          {loading ? (
            <div className="p-5 sm:p-6 space-y-6 flex-1">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[var(--border-default)]">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-8 w-36" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24 ml-auto" />
                  <Skeleton className="h-6 w-28 ml-auto" />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 pb-5 border-b border-[var(--border-default)]">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                ))}
              </div>
              <OutputSkeleton lines={9} />
            </div>
          ) : result ? (
            <div className="tw-enter flex flex-col flex-1">
              {/* Top Metric Summary Strip */}
              <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Efficiency score
                  </p>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                      {result.overallScore}
                      <span className="text-base font-normal text-[var(--text-muted)]">/100</span>
                    </span>
                    <span className="text-sm font-semibold text-[var(--accent-text)] tabular-nums">
                      −{result.reductionPercentage}% tokens
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm tabular-nums">
                  <div className="text-right">
                    <span className="block text-[11px] text-[var(--text-muted)]">Original</span>
                    <span className="text-[var(--text-muted)] line-through">
                      {result.originalTokens}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                  <div>
                    <span className="block text-[11px] text-[var(--text-muted)]">Optimized</span>
                    <span className="font-semibold text-[var(--accent-text)]">
                      {result.optimizedTokens}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quality Breakdown Row (unboxed, clean spacing) */}
              <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Preservation', value: result.preservationScore },
                  { label: 'Clarity', value: result.clarityScore },
                  { label: 'Model fit', value: result.modelScore },
                ].map(metric => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-[var(--text-muted)]">{metric.label}</span>
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                        {metric.value}%
                      </span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="space-y-1">
                  <span className="block text-xs text-[var(--text-muted)]">Est. savings</span>
                  <p className="text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                    −${result.estimatedCostSaving}{' '}
                    <span className="font-normal text-[var(--text-muted)]">/ 10k runs</span>
                  </p>
                </div>
              </div>

              {/* Dominant Result Output / Diff Viewer */}
              <div className="p-5 sm:p-6 space-y-3 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SegmentedControl
                    ariaLabel="Output view mode"
                    value={activeView}
                    onChange={setActiveView}
                    options={[
                      { value: 'optimized', label: 'Optimized' },
                      { value: 'diff', label: 'Diff' },
                    ]}
                  />

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCopy(result.optimizedPrompt)}
                      icon={
                        copied ? (
                          <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />
                        ) : (
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                        )
                      }
                    >
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleSave}
                      icon={
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            saved ? 'text-[var(--accent)] fill-current' : ''
                          }`}
                          strokeWidth={1.75}
                        />
                      }
                    >
                      {saved ? 'Saved' : 'Save'}
                    </Button>
                  </div>
                </div>

                {activeView === 'optimized' ? (
                  <pre className="p-4 rounded-lg bg-[var(--bg-subtle)]/60 border border-[var(--border-default)] text-[13px] font-mono text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap break-words max-h-80 overflow-y-auto">
                    {result.optimizedPrompt}
                  </pre>
                ) : (
                  <div className="p-4 rounded-lg bg-[var(--bg-subtle)]/60 border border-[var(--border-default)] text-[13px] font-mono leading-relaxed whitespace-pre-wrap break-words max-h-80 overflow-y-auto">
                    {result.diff && result.diff.length > 0 ? (
                      result.diff.map((part, index) => {
                        if (part.added) {
                          return (
                            <span
                              key={index}
                              className="bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 px-0.5 rounded"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        if (part.removed) {
                          return (
                            <span
                              key={index}
                              className="bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through px-0.5 rounded"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        return (
                          <span key={index} className="text-[var(--text-secondary)]">
                            {part.value}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-[var(--text-muted)]">No differences detected.</span>
                    )}
                  </div>
                )}

                {/* Reasoning Section */}
                {result.reasoning.length > 0 && (
                  <div className="pt-4 space-y-2">
                    <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                      Why we changed it
                    </h2>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {result.reasoning.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[var(--accent)] select-none">·</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Export Footer */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <span>Export:</span>
                  {(['txt', 'md', 'json'] as const).map(fmt => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => handleExport(fmt)}
                      className="px-2 py-1 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium uppercase transition-colors cursor-pointer"
                    >
                      .{fmt}
                    </button>
                  ))}
                </div>
                <span className="text-[var(--text-muted)] tabular-nums">
                  Saved {result.tokensSaved} tokens
                </span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                title="Optimized output appears here"
                description="Run the optimizer on your prompt to inspect token reduction, preservation scores, and line-by-line diffs."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
