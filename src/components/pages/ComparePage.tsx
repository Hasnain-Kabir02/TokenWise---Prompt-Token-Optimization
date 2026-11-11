import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  Star,
  DollarSign,
  ShieldCheck
} from 'lucide-react';
import { AIModel, ModelComparisonResult } from '../../types/index.ts';
import { useToast } from '../ui/Toast.tsx';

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
      const data = await res.json();
      if (res.ok && data.success) {
        setComparison(data.data);
      }
    } catch (e: any) {
      toast('Failed to load version comparisons', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const activeVersionData = comparison?.versions.find(v => v.version === selectedVersion) || comparison?.versions[2];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
            <ArrowLeftRight className="w-6 h-6 text-indigo-500" />
            Prompt & Mode Comparison Matrix
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Compare Original, Lean, Balanced, and Quality First variations with trade-offs in tokens, clarity, and cost.
          </p>
        </div>

        {/* Model Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Model:</span>
          <select
            value={model}
            onChange={e => setModel(e.target.value as AIModel)}
            className="px-3 py-1.5 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200"
          >
            <option value="claude">Claude (Anthropic)</option>
            <option value="chatgpt">ChatGPT (OpenAI)</option>
            <option value="gemini">Gemini (Google)</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        </div>
      </div>

      {/* Input Prompt Accordion / Box */}
      <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase text-zinc-500">Benchmark Prompt Under Analysis</span>
          <button
            onClick={handleCompare}
            disabled={loading}
            className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            {loading ? <RotateCcw className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
            <span>Re-run Analysis</span>
          </button>
        </div>
        <textarea
          rows={3}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          className="w-full p-2.5 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
        />
      </div>

      {/* Comparison Table (Section 16 Specification) */}
      {comparison && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
            <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Mode Performance Matrix
              </span>
              <span className="text-xs text-zinc-400">Click a row to inspect full prompt</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-[11px] uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-900/50">
                    <th className="py-3 px-4 font-semibold">Version</th>
                    <th className="py-3 px-4 font-semibold text-right">Tokens</th>
                    <th className="py-3 px-4 font-semibold text-right">Reduction</th>
                    <th className="py-3 px-4 font-semibold text-right">Quality</th>
                    <th className="py-3 px-4 font-semibold text-right">Preservation</th>
                    <th className="py-3 px-4 font-semibold text-right">Cost / 1k Runs</th>
                    <th className="py-3 px-4 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60 font-mono">
                  {comparison.versions.map(v => {
                    const isSelected = selectedVersion === v.version;
                    return (
                      <tr
                        key={v.version}
                        onClick={() => setSelectedVersion(v.version)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-500/10 dark:bg-emerald-500/15'
                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-sans font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                          {v.label}
                          {v.isRecommended && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] uppercase font-bold tracking-wider">
                              Recommended
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-zinc-800 dark:text-zinc-200">
                          {v.tokens}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {v.reductionPercentage > 0 ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                              {v.reductionPercentage}%
                            </span>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-zinc-700 dark:text-zinc-300">
                          {v.qualityScore}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-zinc-700 dark:text-zinc-300">
                          {v.preservationScore}%
                        </td>
                        <td className="py-3.5 px-4 text-right text-zinc-600 dark:text-zinc-400">
                          ${v.costPer1kRuns}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Viewing
                            </span>
                          ) : (
                            <span className="text-[11px] font-sans text-zinc-400 hover:text-zinc-600">Select</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Version Inspector Card */}
          {activeVersionData && (
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Viewing Version</span>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    {activeVersionData.label} Version
                    <span className="text-xs font-mono font-normal text-emerald-600 dark:text-emerald-400">
                      ({activeVersionData.tokens} tokens)
                    </span>
                  </h3>
                </div>

                <button
                  onClick={() => handleCopy(activeVersionData.prompt)}
                  className="px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
                {activeVersionData.prompt}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
