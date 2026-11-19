import React, { useState, useEffect } from 'react';
import { AIModel, TokenCountResult } from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';
import { PageHeader, fieldBaseClass, panelClass } from '../ui/primitives.tsx';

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Count tokens and estimate API cost"
        description="Inspect live subword token counts, character density, and input pricing across models as you edit."
        actions={
          <select
            aria-label="Active model"
            value={model}
            onChange={e => setModel(e.target.value as AIModel)}
            className={`${fieldBaseClass} w-auto h-9 px-3 text-xs font-medium`}
          >
            <option value="claude">Claude 3.7 Sonnet</option>
            <option value="chatgpt">ChatGPT (GPT-4o)</option>
            <option value="gemini">Gemini 2.5 Flash</option>
            <option value="deepseek">DeepSeek V3 / R1</option>
          </select>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Dominant Input Panel (2 cols) */}
        <section className={`lg:col-span-2 ${panelClass} overflow-hidden`}>
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex items-center justify-between text-xs">
            <label htmlFor="calc-input" className="font-medium text-[var(--text-secondary)]">
              Prompt or context
            </label>
            {text.length > 0 && (
              <button
                type="button"
                onClick={() => setText('')}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="p-5 space-y-3">
            <textarea
              id="calc-input"
              rows={12}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type or paste prompt text here..."
              className={`${fieldBaseClass} p-3.5 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50 min-h-[260px]`}
            />

            <p className="text-xs text-[var(--text-muted)]">
              Heuristic BPE estimator · {tokenResult.counterType}
            </p>
          </div>
        </section>

        {/* Single-Elevation Summary Sidebar (no nested cards) */}
        <aside className={`${panelClass} divide-y divide-[var(--border-default)]`}>
          <div className="p-5 space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)]">Estimated tokens</p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
                {tokenResult.estimatedTokens.toLocaleString()}
              </span>
              <span className="text-xs text-[var(--text-muted)]">tokens</span>
            </div>
          </div>

          <div className="p-5 grid grid-cols-3 gap-3 tabular-nums">
            <div>
              <span className="block text-xs text-[var(--text-muted)]">Chars</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {tokenResult.characters.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[var(--text-muted)]">Words</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {tokenResult.words.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[var(--text-muted)]">Chars / tok</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {tokenResult.estimatedTokens > 0
                  ? (tokenResult.characters / tokenResult.estimatedTokens).toFixed(1)
                  : '0.0'}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-xs tabular-nums">
            <p className="font-semibold text-[var(--text-primary)]">Input cost estimate</p>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">Single call</span>
              <span className="font-medium text-[var(--text-primary)]">
                ${tokenResult.inputCostEstimate}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">10,000 calls</span>
              <span className="font-semibold text-[var(--accent-text)]">
                ${(tokenResult.inputCostEstimate * 10000).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-2 text-xs tabular-nums">
            <p className="font-semibold text-[var(--text-primary)]">
              {tokenResult.modelDetails.name}
            </p>
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Context window</span>
              <span className="font-medium text-[var(--text-primary)]">
                {tokenResult.modelDetails.contextWindow.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Input / 1M</span>
              <span className="font-medium text-[var(--text-primary)]">
                ${tokenResult.modelDetails.inputPricePerMillion}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Output / 1M</span>
              <span className="font-medium text-[var(--text-primary)]">
                ${tokenResult.modelDetails.outputPricePerMillion}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Cross-Model Matrix */}
      <section className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Across all models
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {models.map(m => {
            const count = calculateTokens(text, m);
            const active = model === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setModel(m)}
                className={`text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer tabular-nums ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  {count.modelDetails.name}
                </p>
                <p className="text-xl font-semibold text-[var(--text-primary)] mt-1">
                  {count.estimatedTokens.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-[var(--text-muted)]">tokens</span>
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  ${(count.inputCostEstimate * 10000).toFixed(2)} / 10k calls
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        {PRICING_DISCLAIMER}
      </p>
    </div>
  );
};
