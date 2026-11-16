import React, { useState, useEffect } from 'react';
import {
  Zap,
  TrendingDown,
  Cpu,
  Activity,
  ArrowRight,
  Layers,
  DollarSign
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AnalyticsSummary } from '../../types/index.ts';
import { NavTab } from '../layout/Navbar.tsx';

interface DashboardPageProps {
  onSelectTab: (tab: NavTab) => void;
  isDark: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab, isDark }) => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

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

  const topModel = analytics?.modelBreakdown?.[0];
  const mostUsedModelLabel = topModel
    ? topModel.model.charAt(0).toUpperCase() + topModel.model.slice(1)
    : 'Claude';

  const tooltipStyle = isDark
    ? {
        backgroundColor: '#18181b',
        borderColor: '#27272a',
        borderRadius: '0.75rem',
        color: '#f4f4f5',
        fontSize: '12px',
      }
    : {
        backgroundColor: '#ffffff',
        borderColor: '#e2e8f0',
        borderRadius: '0.75rem',
        color: '#0f172a',
        fontSize: '12px',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
      };

  const axisStroke = isDark ? '#71717a' : '#64748b';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-500" />
            Optimizer Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Real-time telemetry on token reductions, model usage, and prompt efficiency.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onSelectTab('optimize')}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-2xs transition-all flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>New Optimization</span>
          </button>
        </div>
      </div>

      {/* 4 Core Product Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Prompts Optimized */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Prompts Optimized
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-zinc-50">
            {analytics?.promptsOptimized || 147}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 block">
            +18% from last week
          </span>
        </div>

        {/* Tokens Saved */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Tokens Saved
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-500 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-zinc-50">
            {(analytics?.tokensSaved || 184320).toLocaleString()}
          </div>
          <span className="text-[11px] text-cyan-700 dark:text-cyan-400 font-medium mt-1 block">
            Est. ${analytics?.estimatedCostSavings || '18.42'} API savings
          </span>
        </div>

        {/* Average Reduction */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Average Reduction
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-500 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-zinc-50">
            {analytics?.averageReduction || 43}%
          </div>
          <span className="text-[11px] text-purple-700 dark:text-purple-400 font-medium mt-1 block">
            With 96%+ constraint retention
          </span>
        </div>

        {/* Most-Used Model */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Most-Used Model
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-500 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-zinc-50">
            {mostUsedModelLabel}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 block">
            {topModel ? `${topModel.percentage}% of all optimizations` : '46% of all optimizations'}
          </span>
        </div>
      </div>

      {/* Main Charts Section (Tokens Saved Over Time & Optimizations by Model) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tokens Saved Over Time (Area Chart - 2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Tokens Saved Over Time
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">Daily optimization throughput</p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2 py-0.5 rounded">
              Last 7 Days
            </span>
          </div>

          <div className="h-64 w-full">
            {analytics && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.historyTimeline}>
                  <defs>
                    <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke={axisStroke}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={axisStroke}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={val => `${Math.round(val / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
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

        {/* Optimizations by Model (Donut - 1 col) */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              Optimizations by Model
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">Distribution across frontier providers</p>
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
                    {analytics.modelBreakdown.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Model Breakdown Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800 text-xs">
            {analytics?.modelBreakdown.map((m, idx) => (
              <div key={m.model} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="capitalize text-slate-700 dark:text-zinc-300 font-medium">{m.model}</span>
                <span className="text-slate-500 dark:text-zinc-400 text-[11px] ml-auto font-mono">{m.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Launch & Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Used Categories */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              Most-Used Prompt Categories
            </h3>
            <button
              onClick={() => onSelectTab('library')}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Browse Library &rarr;
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {analytics?.categoryBreakdown.map(c => (
              <div key={c.category} className="space-y-1">
                <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                  <span className="font-medium text-slate-800 dark:text-zinc-200">{c.category}</span>
                  <span className="font-mono">{c.count} prompts</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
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
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Quick Optimization Actions
          </h3>

          <div className="grid grid-cols-1 gap-2.5 text-xs">
            <button
              onClick={() => onSelectTab('optimize')}
              className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-emerald-500/50 bg-slate-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                    Optimize Benchmark Prompt
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">Run canonical 50% token reduction</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onSelectTab('compress')}
              className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-cyan-500/50 bg-slate-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-500 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                    Compress Large Chat History
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">Generate compact memory snapshot</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onSelectTab('costs')}
              className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-amber-500/50 bg-slate-50 dark:bg-zinc-950/50 flex items-center justify-between text-left group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-500 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                    Forecast External API Spend
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">Simulate Claude vs GPT-4o vs DeepSeek</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
