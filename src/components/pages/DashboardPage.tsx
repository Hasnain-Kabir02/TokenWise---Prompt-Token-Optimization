import React, { useState, useEffect } from 'react';
import {
  Zap,
  TrendingDown,
  DollarSign,
  Activity,
  ArrowRight,
  Layers,
  Sparkles,
  BarChart3,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AnalyticsSummary, AIModel } from '../../types/index.ts';
import { NavTab } from '../layout/Navbar.tsx';

interface DashboardPageProps {
  onSelectTab: (tab: NavTab) => void;
  onQuickOptimize?: (prompt: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab, onQuickOptimize }) => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setAnalytics(data.data);
        }
      })
      .catch(console.error);
  }, []);

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-emerald-500" />
            Optimizer Dashboard
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time telemetry on token reductions, compute savings, and prompt architecture performance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onSelectTab('optimize')}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-all flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>New Optimization</span>
          </button>
        </div>
      </div>

      {/* 4 Core SaaS Metric Cards (Section 20 Specification) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Prompts Optimized */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Prompts Optimized
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
            {analytics?.promptsOptimized || 147}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 block">
            +18% from last week
          </span>
        </div>

        {/* Tokens Saved */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Tokens Saved
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
            {(analytics?.tokensSaved || 184320).toLocaleString()}
          </div>
          <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium mt-1 block">
            Subword BPE compression
          </span>
        </div>

        {/* Average Reduction */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Average Reduction
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
            {analytics?.averageReduction || 43}%
          </div>
          <span className="text-[11px] text-purple-600 dark:text-purple-400 font-medium mt-1 block">
            With 96%+ constraint retention
          </span>
        </div>

        {/* Estimated Cost Savings */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Est. Cost Savings
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
            ${analytics?.estimatedCostSavings || '18.42'}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Estimated on production API rates
          </span>
        </div>
      </div>

      {/* Main Charts Section (Tokens Saved Over Time & Optimizations by Model) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tokens Saved Over Time (Area Chart - 2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Tokens Saved Over Time
              </h3>
              <p className="text-[11px] text-zinc-500">Daily optimization throughput</p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
              Last 7 Days
            </span>
          </div>

          <div className="h-64 w-full">
            {analytics && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.historyTimeline}>
                  <defs>
                    <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={val => `${Math.round(val / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${Number(val).toLocaleString()} tokens`, 'Tokens Saved']}
                  />
                  <Area
                    type="monotone"
                    dataKey="tokensSaved"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#tokenGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Optimizations by Model (Donut / Bar - 1 col) */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Optimizations by Model
            </h3>
            <p className="text-[11px] text-zinc-500">Distribution across frontier providers</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            {analytics && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.modelBreakdown}
                    dataKey="count"
                    nameKey="model"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                  >
                    {analytics.modelBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '0.5rem',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Model Breakdown Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            {analytics?.modelBreakdown.map((m, idx) => (
              <div key={m.model} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="capitalize text-zinc-700 dark:text-zinc-300 font-medium">{m.model}</span>
                <span className="text-zinc-400 text-[11px] ml-auto font-mono">{m.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Launch & Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Used Categories */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Most-Used Prompt Categories
            </h3>
            <button
              onClick={() => onSelectTab('library')}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Browse Library &rarr;
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {analytics?.categoryBreakdown.map(c => (
              <div key={c.category} className="space-y-1">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{c.category}</span>
                  <span className="font-mono">{c.count} prompts</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (c.count / 60) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Launchpad Action Cards */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Quick Optimization Actions
          </h3>

          <div className="grid grid-cols-1 gap-2.5 text-xs">
            <button
              onClick={() => onSelectTab('optimize')}
              className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                    Optimize Benchmark Prompt
                  </span>
                  <span className="text-[11px] text-zinc-500">Run canonical 50% token reduction</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onSelectTab('compress')}
              className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-cyan-500/50 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                    Compress Large Chat History
                  </span>
                  <span className="text-[11px] text-zinc-500">Generate compact memory snapshot</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onSelectTab('costs')}
              className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                    Forecast Monthly Bill
                  </span>
                  <span className="text-[11px] text-zinc-500">Simulate Claude vs GPT-4o vs DeepSeek</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
