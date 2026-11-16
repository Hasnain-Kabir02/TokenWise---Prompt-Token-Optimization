import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingDown,
  Layers,
  HelpCircle,
  BarChart2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { AIModel, CostCalculationResult } from '../../types/index.ts';
import { PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';

export const CostCalculatorPage: React.FC = () => {
  const [requestsPerDay, setRequestsPerDay] = useState<number>(500);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(1200);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(450);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);
  const [targetModel, setTargetModel] = useState<AIModel>('claude');

  const [calculation, setCalculation] = useState<CostCalculationResult | null>(null);

  useEffect(() => {
    fetchCalculation();
  }, [requestsPerDay, avgInputTokens, avgOutputTokens, daysPerMonth, targetModel]);

  const fetchCalculation = async () => {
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
      const data = await res.json();
      if (res.ok && data.success) {
        setCalculation(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
          <DollarSign className="w-6 h-6 text-emerald-500" />
          AI Production Cost Calculator
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Model monthly token expenditure and calculate direct savings from prompt & context compression.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: Volume Parameters (1 col) */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Workload Assumptions
          </h2>

          {/* Model Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Primary Model
            </label>
            <select
              value={targetModel}
              onChange={e => setTargetModel(e.target.value as AIModel)}
              className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
            >
              <option value="claude">Anthropic Claude 3.7 Sonnet</option>
              <option value="chatgpt">OpenAI ChatGPT (GPT-4o)</option>
              <option value="gemini">Google Gemini 2.5 Flash</option>
              <option value="deepseek">DeepSeek V3 / R1</option>
            </select>
          </div>

          {/* Requests Per Day */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Requests / Day</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {requestsPerDay.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="10000"
              step="50"
              value={requestsPerDay}
              onChange={e => setRequestsPerDay(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          {/* Avg Input Tokens */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Avg Input Tokens</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {avgInputTokens.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="100"
              max="20000"
              step="100"
              value={avgInputTokens}
              onChange={e => setAvgInputTokens(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          {/* Avg Output Tokens */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Avg Output Tokens</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {avgOutputTokens.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="5000"
              step="50"
              value={avgOutputTokens}
              onChange={e => setAvgOutputTokens(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          {/* Days Per Month */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Days / Month</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{daysPerMonth}</span>
            </div>
            <input
              type="range"
              min="1"
              max="31"
              value={daysPerMonth}
              onChange={e => setDaysPerMonth(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>

        {/* Right Side: Projections & Savings (2 cols) */}
        {calculation && (
          <div className="lg:col-span-2 space-y-6">
            {/* Primary Result Banner */}
            <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-500/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    Projected Monthly Spend ({calculation.selectedModelBreakdown.modelName})
                  </span>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="text-3xl sm:text-4xl font-extrabold font-mono text-slate-900 dark:text-zinc-50">
                      ${calculation.selectedModelBreakdown.monthlyTotalCost.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      (${calculation.selectedModelBreakdown.costPerRequest} / call)
                    </span>
                  </div>
                </div>

                {/* Savings with TokenWise */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-500/30 text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 block">
                    With TokenWise (~45% input cut)
                  </span>
                  <span className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400 block">
                    Save ${calculation.selectedModelBreakdown.monthlySavings.toLocaleString()} / mo
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    New total: ${calculation.selectedModelBreakdown.optimizedMonthlyCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Monthly Token Volume breakdown */}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-emerald-500/20 text-xs">
                <div>
                  <span className="text-zinc-500 block text-[11px]">Monthly Input Tokens</span>
                  <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                    {(calculation.selectedModelBreakdown.monthlyInputTokens / 1_000_000).toFixed(2)}M
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[11px]">Monthly Output Tokens</span>
                  <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                    {(calculation.selectedModelBreakdown.monthlyOutputTokens / 1_000_000).toFixed(2)}M
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[11px]">Total Volume</span>
                  <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                    {(calculation.selectedModelBreakdown.monthlyTotalTokens / 1_000_000).toFixed(2)}M
                  </span>
                </div>
              </div>
            </div>

            {/* Compare All 4 Models Side-by-Side (Section 18) */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
              <div className="px-5 py-3 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                  Cost Breakdown Across All Models
                </span>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  {(requestsPerDay * daysPerMonth).toLocaleString()} requests/month
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-900/50 font-sans">
                      <th className="py-3 px-4 font-semibold">Model</th>
                      <th className="py-3 px-4 font-semibold text-right">Input Cost</th>
                      <th className="py-3 px-4 font-semibold text-right">Output Cost</th>
                      <th className="py-3 px-4 font-semibold text-right">Monthly Total</th>
                      <th className="py-3 px-4 font-semibold text-right">With TokenWise</th>
                      <th className="py-3 px-4 font-semibold text-right text-emerald-600 dark:text-emerald-400">
                        Monthly Savings
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {calculation.allModels.map(m => {
                      const isSelected = m.model === targetModel;
                      return (
                        <tr
                          key={m.model}
                          onClick={() => setTargetModel(m.model)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-emerald-500/10 font-bold'
                              : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                          }`}
                        >
                          <td className="py-3.5 px-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                            {m.modelName}
                            {isSelected && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right text-zinc-600 dark:text-zinc-400">
                            ${m.monthlyInputCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right text-zinc-600 dark:text-zinc-400">
                            ${m.monthlyOutputCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-zinc-900 dark:text-zinc-100">
                            ${m.monthlyTotalCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right text-zinc-700 dark:text-zinc-300">
                            ${m.optimizedMonthlyCost.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            +${m.monthlySavings.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mandatory Disclaimer */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 leading-relaxed">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">Notice: </span>
              {PRICING_DISCLAIMER}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
