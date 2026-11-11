import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Send,
  Layers,
  FileText,
  Info
} from 'lucide-react';
import { AIModel } from '../../types/index.ts';
import { useToast } from '../ui/Toast.tsx';

interface GeneratePageProps {
  onSendToOptimizer?: (prompt: string, model: AIModel) => void;
}

export const GeneratePage: React.FC<GeneratePageProps> = ({ onSendToOptimizer }) => {
  const { toast } = useToast();

  const [task, setTask] = useState(
    'Create an in-depth code review for an open-source React repository, identifying security vulnerabilities, accessibility issues, and missing test cases.'
  );
  const [context, setContext] = useState(
    'The project is a Next.js 15 app router application using TypeScript, Tailwind CSS, and Zustand. It serves 50,000 monthly active users.'
  );
  const [desiredOutput, setDesiredOutput] = useState<
    'paragraph' | 'bullets' | 'table' | 'json' | 'code' | 'email' | 'report' | 'custom'
  >('bullets');
  const [targetModel, setTargetModel] = useState<AIModel>('claude');
  const [tokenPriority, setTokenPriority] = useState<'minimum' | 'balanced' | 'quality'>('balanced');

  const [loading, setLoading] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<string[]>([]);
  const [tokens, setTokens] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!task.trim()) {
      toast('Please enter a task description', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          context,
          desiredOutput,
          targetModel,
          tokenPriority,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate prompt');
      }

      setGeneratedPrompt(data.data.prompt);
      setReasoning(data.data.reasoning || []);
      setTokens(data.data.tokens || 45);
      toast('Prompt generated successfully!');
    } catch (err: any) {
      toast(err.message || 'Error generating prompt', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    toast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-purple-500" />
          Prompt Generator
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Describe what you want AI to accomplish. We synthesize a token-optimized, model-tailored prompt structure.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Form */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              What do you want AI to accomplish?
            </label>
            <textarea
              rows={4}
              value={task}
              onChange={e => setTask(e.target.value)}
              placeholder="e.g. Audit a PostgreSQL schema for indexing anti-patterns..."
              className="w-full p-3 text-xs font-mono rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Context <span className="text-[10px] text-zinc-400 font-normal lowercase">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={context}
              onChange={e => setContext(e.target.value)}
              placeholder="Background information, target constraints, or tech stack..."
              className="w-full p-3 text-xs font-mono rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
            />
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Desired Output */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1 uppercase">
                Desired Output
              </label>
              <select
                value={desiredOutput}
                onChange={e => setDesiredOutput(e.target.value as any)}
                className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="bullets">Bullet points</option>
                <option value="paragraph">Paragraph</option>
                <option value="table">Table</option>
                <option value="json">JSON Schema</option>
                <option value="code">Code Only</option>
                <option value="email">Email</option>
                <option value="report">Executive Report</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {/* Target Model */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1 uppercase">
                Target Model
              </label>
              <select
                value={targetModel}
                onChange={e => setTargetModel(e.target.value as AIModel)}
                className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="claude">Claude</option>
                <option value="chatgpt">ChatGPT</option>
                <option value="gemini">Gemini</option>
                <option value="deepseek">DeepSeek</option>
                <option value="all">All Models</option>
              </select>
            </div>

            {/* Token Priority */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1 uppercase">
                Token Priority
              </label>
              <select
                value={tokenPriority}
                onChange={e => setTokenPriority(e.target.value as any)}
                className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="minimum">Min Tokens (Lean)</option>
                <option value="balanced">Balanced</option>
                <option value="quality">Quality First</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !task.trim()}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-purple-600/20 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            {loading ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin" />
                <span>Synthesizing Optimal Prompt...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Prompt</span>
              </>
            )}
          </button>
        </div>

        {/* Generated Output Preview */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-sm min-h-[460px] flex flex-col justify-between space-y-4">
          {generatedPrompt ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Generated Prompt
                </span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  {tokens} tokens
                </span>
              </div>

              {/* Text Output */}
              <div className="relative">
                <textarea
                  rows={8}
                  value={generatedPrompt}
                  onChange={e => setGeneratedPrompt(e.target.value)}
                  className="w-full p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed focus:outline-none"
                />
              </div>

              {/* Why structured this way (Section 13) */}
              <div className="p-3.5 rounded-xl bg-purple-500/[0.04] border border-purple-500/20 space-y-1.5 text-xs">
                <span className="font-semibold text-purple-700 dark:text-purple-300 block">
                  Why the prompt is structured this way:
                </span>
                <ul className="space-y-1 text-zinc-600 dark:text-zinc-400 text-[11px]">
                  {reasoning.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-purple-500 font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                {onSendToOptimizer && (
                  <button
                    onClick={() => onSendToOptimizer(generatedPrompt, targetModel)}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Send to Optimizer</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center my-auto py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                AI Prompt Synthesizer
              </h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Fill in the task on the left and click "Generate Prompt" to build an attention-optimized prompt.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
