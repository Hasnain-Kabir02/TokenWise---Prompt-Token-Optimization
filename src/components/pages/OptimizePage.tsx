import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Copy,
  Check,
  Bookmark,
  Download,
  Share2,
  Sparkles,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sliders,
  Eye,
  FileCode,
  FileText,
  ExternalLink
} from 'lucide-react';
import {
  AIModel,
  OptimizationMode,
  OptimizationOptions,
  OptimizationResultData,
  DiffPart
} from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { MODEL_PRICING } from '../../lib/pricing/models.ts';
import { useToast } from '../ui/Toast.tsx';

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

  // Live input tokens estimation
  const liveTokenInfo = calculateTokens(prompt, targetModel);

  // Sync initialPrompt prop if it changes
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() !== '') {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleOptimize = async () => {
    if (!prompt.trim()) {
      toast('Please enter a prompt to optimize', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          prompt,
          targetModel,
          mode,
          options,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to optimize prompt');
      }

      setResult(data.data);
      toast('Prompt optimized successfully!');
    } catch (err: any) {
      toast(err.message || 'Error optimizing prompt', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Keyboard shortcut Ctrl/Cmd + Enter (Section 27)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleOptimize();
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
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
        toast('Prompt saved to Library!');
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (e) {
      toast('Failed to save prompt', 'error');
    }
  };

  const handleExport = (format: 'txt' | 'md' | 'json') => {
    if (!result) return;
    let content = '';
    let mime = 'text/plain';
    let ext = format;

    if (format === 'txt') {
      content = result.optimizedPrompt;
    } else if (format === 'md') {
      content = `# ${title || 'Optimized Prompt'}\n\n**Model:** ${result.targetModel} | **Tokens:** ${result.optimizedTokens} (Saved ${result.reductionPercentage}%)\n\n## Optimized Prompt\n\`\`\`text\n${result.optimizedPrompt}\n\`\`\`\n\n## Why We Changed It\n${result.reasoning.map(r => `- ${r}`).join('\n')}`;
      mime = 'text/markdown';
    } else if (format === 'json') {
      content = JSON.stringify(result, null, 2);
      mime = 'application/json';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tokenwise_${targetModel}_${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported as .${ext}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-emerald-500" />
            Prompt Optimizer
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Deterministic token compression with constraint and output fidelity preservation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {result && onNavigateToCompare && (
            <button
              onClick={() => onNavigateToCompare(prompt, targetModel)}
              className="px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5"
            >
              <span>Compare All Modes</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Split-Screen Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT SIDE: PROMPT EDITOR */}
        <div className="space-y-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-5 shadow-sm">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Prompt Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Marketing Strategy Prompt"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          {/* Model & Mode Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Target Model */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Target Model
              </label>
              <select
                value={targetModel}
                onChange={e => setTargetModel(e.target.value as AIModel)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="claude">Claude (Anthropic)</option>
                <option value="chatgpt">ChatGPT / GPT-4o (OpenAI)</option>
                <option value="gemini">Gemini 2.5 Flash (Google)</option>
                <option value="deepseek">DeepSeek (V3 / R1)</option>
                <option value="all">Universal (All Models)</option>
              </select>
            </div>

            {/* Optimization Mode */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Optimization Mode
              </label>
              <div className="grid grid-cols-3 gap-1 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                {(['lean', 'balanced', 'quality'] as OptimizationMode[]).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      mode === m
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    {m === 'quality' ? 'Quality' : m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Prompt Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                Original Prompt
              </label>
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-mono">
                <span>{liveTokenInfo.words} words</span>
                <span>•</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">
                  {liveTokenInfo.estimatedTokens} tokens
                </span>
                <span className="text-[10px] text-zinc-400">({liveTokenInfo.counterType})</span>
              </div>
            </div>

            <div className="relative">
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={10}
                placeholder="Paste your prompt here..."
                className="w-full p-3.5 text-xs font-mono leading-relaxed rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-200 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-y"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center justify-between">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-[10px]">Cmd / Ctrl + Enter</kbd> to optimize</span>
              <button
                type="button"
                onClick={() => setPrompt('')}
                className="hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                Clear
              </button>
            </p>
          </div>

          {/* Optional Advanced Settings (Toggles) */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-1.5"
            >
              <span>{showAdvanced ? 'Hide' : 'Show'} Optimization Rules & Toggles</span>
              <span className="text-[10px] text-zinc-400">({Object.values(options).filter(Boolean).length} active)</span>
            </button>

            {showAdvanced && (
              <div className="mt-3 grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.preserveConstraints}
                    onChange={e => setOptions({ ...options, preserveConstraints: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Preserve constraints</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.preserveOutputFormat}
                    onChange={e => setOptions({ ...options, preserveOutputFormat: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Preserve output format</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.preserveTone}
                    onChange={e => setOptions({ ...options, preserveTone: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Preserve tone</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.preserveExamples}
                    onChange={e => setOptions({ ...options, preserveExamples: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Preserve examples</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.optimizeCaching}
                    onChange={e => setOptions({ ...options, optimizeCaching: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Optimize for KV caching</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={options.aggressiveCompression}
                    onChange={e => setOptions({ ...options, aggressiveCompression: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Aggressive compression</span>
                </label>
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={handleOptimize}
            disabled={loading || !prompt.trim()}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            {loading ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin" />
                <span>Optimizing with TokenWise Pipeline...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" />
                <span>Optimize Prompt</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT SIDE: RESULTS DASHBOARD */}
        <div className="space-y-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-5 shadow-sm min-h-[500px] flex flex-col justify-between">
          {result ? (
            <div className="space-y-5">
              {/* Savings Header Banner */}
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Token Efficiency Score
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-zinc-50 font-mono">
                      {result.overallScore}
                      <span className="text-lg font-normal text-slate-500 dark:text-zinc-400">/100</span>
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30">
                      {result.reductionPercentage}% reduction
                    </span>
                  </div>
                </div>

                {/* Tokens Comparison Stats */}
                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="text-right">
                    <span className="text-slate-500 dark:text-zinc-400 block text-[10px] uppercase">Original</span>
                    <span className="font-bold text-slate-600 dark:text-zinc-400 line-through">
                      {result.originalTokens}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                  <div>
                    <span className="text-slate-500 dark:text-zinc-400 block text-[10px] uppercase">Optimized</span>
                    <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                      {result.optimizedTokens}
                    </span>
                  </div>
                </div>
              </div>

              {/* 5-Dimension Quality Metrics Breakdown (Section 12) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Preservation</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{result.preservationScore}%</span>
                  </div>
                  <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${result.preservationScore}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Clarity</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{result.clarityScore}%</span>
                  </div>
                  <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-cyan-500 h-full rounded-full"
                      style={{ width: `${result.clarityScore}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Model Fit</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{result.modelScore}%</span>
                  </div>
                  <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full"
                      style={{ width: `${result.modelScore}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                    <span>Cost Delta</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      -${result.estimatedCostSaving}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400 block mt-1">per 10k runs</span>
                </div>
              </div>

              {/* View Switcher: Optimized vs Diff (Section 7) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveView('optimized')}
                      className={`px-3 py-1 rounded-md font-medium transition-all ${
                        activeView === 'optimized'
                          ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      Optimized Output
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('diff')}
                      className={`px-3 py-1 rounded-md font-medium transition-all ${
                        activeView === 'diff'
                          ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      Diff Viewer
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(result.optimizedPrompt)}
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                      title="Copy optimized text"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                      title="Save to Library"
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'text-emerald-500 fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Display Body */}
                {activeView === 'optimized' ? (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto shadow-inner">
                    {result.optimizedPrompt}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto shadow-inner">
                    {result.diff && result.diff.length > 0 ? (
                      result.diff.map((part, index) => {
                        if (part.added) {
                          return (
                            <span
                              key={index}
                              className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-0.5 rounded font-semibold"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        if (part.removed) {
                          return (
                            <span
                              key={index}
                              className="bg-rose-500/20 text-rose-700 dark:text-rose-300 line-through px-0.5 rounded opacity-80"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        return <span key={index} className="text-zinc-700 dark:text-zinc-300">{part.value}</span>;
                      })
                    ) : (
                      <span className="text-zinc-500">Diff calculation complete.</span>
                    )}
                  </div>
                )}
              </div>

              {/* Why We Changed It (Section 7) */}
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-500" />
                  Why we changed it
                </span>
                <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {result.reasoning.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold shrink-0">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Export & Actions Footer (Section 26) */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span>Export as:</span>
                  <button
                    onClick={() => handleExport('txt')}
                    className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
                  >
                    .TXT
                  </button>
                  <button
                    onClick={() => handleExport('md')}
                    className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
                  >
                    .MD
                  </button>
                  <button
                    onClick={() => handleExport('json')}
                    className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
                  >
                    .JSON
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(result.optimizedPrompt)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Optimized Prompt'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center my-auto py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Ready for Token Optimization
              </h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Click "Optimize Prompt" to run TokenWise’s deterministic redundancy pruner and model rule engine.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
