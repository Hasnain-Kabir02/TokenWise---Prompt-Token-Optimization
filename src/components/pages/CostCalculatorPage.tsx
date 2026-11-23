import React, { useState, useEffect } from 'react';
import { AIModel, CostCalculationResult } from '../../types/index.ts';
import { PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';
import {
  PageHeader,
  Skeleton,
  TableSkeleton,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

export const CostCalculatorPage: React.FC = () => {
  const [requestsPerDay, setRequestsPerDay] = useState<number>(500);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(1200);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(450);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);
  const [targetModel, setTargetModel] = useState<AIModel>('claude');

  const [loading, setLoading] = useState<boolean>(true);
  const [calculation, setCalculation] = useState<CostCalculationResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchCalculation = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/cost/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestsPerDay,
            avgInputTokens,
            avgOutputTokens,
            daysPerMonth,
            targetModel,
          }),
        });
        const data = await res.json() as any;
        if (!cancelled && res.ok && data.success) {
          setCalculation(data.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchCalculation();
    return () => {
      cancelled = true;
    };
  }, [requestsPerDay, avgInputTokens, avgOutputTokens, daysPerMonth, targetModel]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Estimate monthly AI API costs"
        description="Model external provider API spend and estimate savings from shortening input prompts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Workload Sliders (1 col) */}
        <section className={`${panelClass} p-5 space-y-5`}>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Workload parameters
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="cost-model"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Primary model
            </label>
            <select
              id="cost-model"
              value={targetModel}
              onChange={e => setTargetModel(e.target.value as AIModel)}
              className={`${fieldBaseClass} h-9 px-3 text-xs font-medium`}
            >
              <option value="claude">Anthropic Claude 3.7 Sonnet</option>
              <option value="chatgpt">OpenAI ChatGPT (GPT-4o)</option>
              <option value="gemini">Google Gemini 3.8 Flash</option>
              <option value="deepseek">DeepSeek V3 / R1</option>
            </select>
          </div>

          <div className="space-y-4 pt-1 tabular-nums">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="slider-req" className="text-[var(--text-secondary)]">
                  Requests per day
                </label>
                <span className="font-semibold text-[var(--text-primary)]">
                  {requestsPerDay.toLocaleString()}
                </span>
              </div>
              <input
                id="slider-req"
                type="range"
                min="10"
                max="10000"
                step="50"
                value={requestsPerDay}
                onChange={e => setRequestsPerDay(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="slider-in" className="text-[var(--text-secondary)]">
                  Average input tokens
                </label>
                <span className="font-semibold text-[var(--text-primary)]">
                  {avgInputTokens.toLocaleString()}
                </span>
              </div>
              <input
                id="slider-in"
                type="range"
                min="100"
                max="20000"
                step="100"
                value={avgInputTokens}
                onChange={e => setAvgInputTokens(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="slider-out" className="text-[var(--text-secondary)]">
                  Average output tokens
                </label>
                <span className="font-semibold text-[var(--text-primary)]">
                  {avgOutputTokens.toLocaleString()}
                </span>
              </div>
              <input
                id="slider-out"
                type="range"
                min="50"
                max="5000"
                step="50"
                value={avgOutputTokens}
                onChange={e => setAvgOutputTokens(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="slider-days" className="text-[var(--text-secondary)]">
                  Active days per month
                </label>
                <span className="font-semibold text-[var(--text-primary)]">
                  {daysPerMonth}
                </span>
              </div>
              <input
                id="slider-days"
                type="range"
                min="1"
                max="31"
                value={daysPerMonth}
                onChange={e => setDaysPerMonth(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Projections & Comparison Table (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Primary Projection Summary */}
          <section className={`${panelClass} overflow-hidden`}>
            {!calculation ? (
              <div className="p-6 space-y-4">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-10 w-48" />
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-default)]">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ) : (
              <div className={`transition-opacity duration-150 ${loading ? 'opacity-65' : ''}`}>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 tabular-nums">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      Projected monthly spend · {calculation.selectedModelBreakdown.modelName}
                    </p>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
                        ${calculation.selectedModelBreakdown.monthlyTotalCost.toLocaleString()}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        ${calculation.selectedModelBreakdown.costPerRequest} / call
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right space-y-1 sm:border-l sm:border-[var(--border-default)] sm:pl-6">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      With ~45% prompt reduction
                    </p>
                    <p className="text-2xl font-semibold tracking-tight text-[var(--accent-text)]">
                      Save ${calculation.selectedModelBreakdown.monthlySavings.toLocaleString()} / mo
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Estimated new total: $
                      {calculation.selectedModelBreakdown.optimizedMonthlyCost.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/35 grid grid-cols-3 gap-4 text-xs tabular-nums">
                  <div>
                    <span className="block text-[var(--text-muted)]">Monthly input</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(calculation.selectedModelBreakdown.monthlyInputTokens / 1_000_000).toFixed(2)}M tokens
                    </span>
                  </div>
                  <div>
                    <span className="block text-[var(--text-muted)]">Monthly output</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(calculation.selectedModelBreakdown.monthlyOutputTokens / 1_000_000).toFixed(2)}M tokens
                    </span>
                  </div>
                  <div>
                    <span className="block text-[var(--text-muted)]">Total volume</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(calculation.selectedModelBreakdown.monthlyTotalTokens / 1_000_000).toFixed(2)}M tokens
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4-Model Breakdown Table */}
          <section className={`${panelClass} overflow-hidden`}>
            <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Provider comparison
              </h2>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {(requestsPerDay * daysPerMonth).toLocaleString()} requests / month
              </span>
            </div>

            {!calculation ? (
              <TableSkeleton rows={4} cols={6} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-default)] text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)]/40">
                      <th className="py-3 px-5 font-medium">Model</th>
                      <th className="py-3 px-4 font-medium text-right">Input</th>
                      <th className="py-3 px-4 font-medium text-right">Output</th>
                      <th className="py-3 px-4 font-medium text-right">Monthly</th>
                      <th className="py-3 px-4 font-medium text-right">Optimized</th>
                      <th className="py-3 px-5 font-medium text-right">Savings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)] tabular-nums">
                    {calculation.allModels.map(m => {
                      const isSelected = m.model === targetModel;
                      return (
                        <tr
                          key={m.model}
                          onClick={() => setTargetModel(m.model)}
                          className={`cursor-pointer transition-colors duration-150 ${
                            isSelected
                              ? 'bg-[var(--accent-soft)]'
                              : 'hover:bg-[var(--bg-hover)]/70'
                          }`}
                        >
                          <td className="py-3.5 px-5 font-medium text-[var(--text-primary)]">
                            {m.modelName}
                          </td>
                          <td className="py-3.5 px-4 text-right text-[var(--text-secondary)]">
                            ${m.monthlyInputCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right text-[var(--text-secondary)]">
                            ${m.monthlyOutputCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-[var(--text-primary)]">
                            ${m.monthlyTotalCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right text-[var(--text-secondary)]">
                            ${m.optimizedMonthlyCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-5 text-right font-semibold text-[var(--accent-text)]">
                            +${m.monthlySavings.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {PRICING_DISCLAIMER}
          </p>
        </div>
      </div>
    </div>
  );
};
