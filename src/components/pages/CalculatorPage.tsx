import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Zap,
  Info,
  DollarSign,
  Cpu,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { AIModel, TokenCountResult } from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { MODEL_PRICING, PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';

export const CalculatorPage: React.FC = () => {
  const [text, setText] = useState(
    `You are a senior full-stack engineer and software architect. Please review the following API routes for OWASP Top 10 vulnerabilities, verify CORS settings, check for SQL injection patterns in Drizzle queries, and benchmark connection pool saturation under high concurrency.`
  );
  const [model, setModel] = useState<AIModel>('claude');
  const [tokenResult, setTokenResult] = useState<TokenCountResult>(calculateTokens(text, model));

  useEffect(() => {
    setTokenResult(calculateTokens(text, model));
  }, [text, model]);

  const models: AIModel[] = ['claude', 'chatgpt', 'gemini', 'deepseek'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-emerald-500" />
          Token & Cost Calculator
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Real-time subword token estimation, character density metrics, and input/output API pricing calculations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Input Text Area (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Input Prompt or Context
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-zinc-500">Model:</span>
              <select
                value={model}
                onChange={e => setModel(e.target.value as AIModel)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="claude">Claude 3.7 Sonnet</option>
                <option value="chatgpt">ChatGPT (GPT-4o)</option>
                <option value="gemini">Gemini 2.5 Flash</option>
                <option value="deepseek">DeepSeek V3 / R1</option>
              </select>
            </div>
          </div>

          <textarea
            rows={10}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type or paste prompt context here..."
            className="w-full p-3.5 text-xs font-mono rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 leading-relaxed"
          />

          <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
            <span>Accuracy classification: <strong className="text-emerald-500">Heuristic BPE Model ({tokenResult.counterType})</strong></span>
            <button
              onClick={() => setText('')}
              className="hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Results Sidebar (1 col) */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
              Estimated Tokens
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
                {tokenResult.estimatedTokens}
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {tokenResult.counterType}
              </span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-center">
            <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/50 dark:border-zinc-800">
              <span className="text-[10px] uppercase text-zinc-400 block">Characters</span>
              <span className="text-sm font-bold font-mono text-zinc-800 dark:text-zinc-200">
                {tokenResult.characters}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/50 dark:border-zinc-800">
              <span className="text-[10px] uppercase text-zinc-400 block">Words</span>
              <span className="text-sm font-bold font-mono text-zinc-800 dark:text-zinc-200">
                {tokenResult.words}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/50 dark:border-zinc-800">
              <span className="text-[10px] uppercase text-zinc-400 block">Chars/Tok</span>
              <span className="text-sm font-bold font-mono text-zinc-800 dark:text-zinc-200">
                {tokenResult.estimatedTokens > 0
                  ? (tokenResult.characters / tokenResult.estimatedTokens).toFixed(1)
                  : '0'}
              </span>
            </div>
          </div>

          {/* Single Request Cost Estimate */}
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300 block">
              Estimated Cost / Single Invocation
            </span>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Input Cost:</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                ${tokenResult.inputCostEstimate}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">10,000 Invocations:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                ${(tokenResult.inputCostEstimate * 10000).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Model Specification Card */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300 block">
              {tokenResult.modelDetails.name} Specs
            </span>
            <div className="space-y-1 text-[11px] text-zinc-500">
              <div className="flex justify-between">
                <span>Context Window:</span>
                <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                  {tokenResult.modelDetails.contextWindow.toLocaleString()} tokens
                </span>
              </div>
              <div className="flex justify-between">
                <span>Input / 1M tokens:</span>
                <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                  ${tokenResult.modelDetails.inputPricePerMillion}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Output / 1M tokens:</span>
                <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                  ${tokenResult.modelDetails.outputPricePerMillion}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Across All 4 Models */}
      <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
          Token & Cost Matrix Across Frontier Models
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {models.map(m => {
            const count = calculateTokens(text, m);
            return (
              <div
                key={m}
                onClick={() => setModel(m)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  model === m
                    ? 'border-emerald-500 bg-emerald-500/[0.04]'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {count.modelDetails.name}
                  </span>
                  {model === m && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                </div>
                <div className="text-xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
                  {count.estimatedTokens}{' '}
                  <span className="text-xs font-normal text-zinc-400">tokens</span>
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">
                  ${(count.inputCostEstimate * 10000).toFixed(2)} per 10k calls
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-[11px] text-zinc-400 text-center max-w-2xl mx-auto leading-relaxed">
        {PRICING_DISCLAIMER}
      </p>
    </div>
  );
};
