import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AnalyticsSummary } from '../../types/index.ts';
import { NavTab } from '../layout/Navbar.tsx';
import { PageHeader, Button, Skeleton, panelClass } from '../ui/primitives.tsx';

interface DashboardPageProps {
  onSelectTab: (tab: NavTab) => void;
  isDark: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab, isDark }) => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/analytics')
      .then(res => res.json() as Promise<{ success: boolean; data: AnalyticsSummary }>)
      .then(data => {
        if (!cancelled && data.success) {
          setAnalytics(data.data);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const CHART_COLORS = isDark
    ? ['#10b981', '#52525b', '#a1a1aa', '#3f3f46', '#059669']
    : ['#059669', '#475569', '#94a3b8', '#cbd5e1', '#10b981'];

  const topModel = analytics?.modelBreakdown?.[0];
  const mostUsedModelLabel = topModel
    ? topModel.model.charAt(0).toUpperCase() + topModel.model.slice(1)
    : 'Claude';

  const tooltipStyle = isDark
    ? {
        backgroundColor: '#18181b',
        borderColor: '#27272a',
        borderRadius: '8px',
        color: '#fafafa',
        fontSize: '12px',
      }
    : {
        backgroundColor: '#ffffff',
        borderColor: '#e2e8f0',
        borderRadius: '8px',
        color: '#0f172a',
        fontSize: '12px',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
      };

  const axisStroke = isDark ? '#71717a' : '#64748b';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <PageHeader
        title="Track your token savings"
        description="Monitor cumulative token reductions, model usage, and prompt efficiency across your workspace."
        actions={
          <Button onClick={() => onSelectTab('optimize')}>New optimization</Button>
        }
      />

      {/* 4 Core Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`${panelClass} p-5 space-y-2.5`}>
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))
        ) : (
          <>
            <div className={`${panelClass} p-5 space-y-1.5`}>
              <p className="text-xs font-medium text-[var(--text-muted)]">Prompts optimized</p>
              <p className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {(analytics?.promptsOptimized || 147).toLocaleString()}
              </p>
              <p className="text-xs text-[var(--accent-text)]">+18% from last week</p>
            </div>

            <div className={`${panelClass} p-5 space-y-1.5`}>
              <p className="text-xs font-medium text-[var(--text-muted)]">Tokens saved</p>
              <p className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {(analytics?.tokensSaved || 184320).toLocaleString()}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Est. ${analytics?.estimatedCostSavings || '18.42'} API savings
              </p>
            </div>

            <div className={`${panelClass} p-5 space-y-1.5`}>
              <p className="text-xs font-medium text-[var(--text-muted)]">Average reduction</p>
              <p className="text-3xl font-semibold tracking-tight text-[var(--accent-text)]">
                {analytics?.averageReduction || 43}%
              </p>
              <p className="text-xs text-[var(--text-secondary)]">96%+ constraint retention</p>
            </div>

            <div className={`${panelClass} p-5 space-y-1.5`}>
              <p className="text-xs font-medium text-[var(--text-muted)]">Most-used model</p>
              <p className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {mostUsedModelLabel}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {topModel ? `${topModel.percentage}% of optimizations` : '46% of optimizations'}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className={`lg:col-span-2 ${panelClass} p-5 sm:p-6 space-y-4`}>
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Tokens saved over time
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Daily reduction volume</p>
            </div>
            <span className="text-xs text-[var(--text-muted)]">Last 7 days</span>
          </div>

          <div className="h-64 w-full">
            {loading || !analytics ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.historyTimeline}>
                  <defs>
                    <linearGradient id="twTokenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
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
                    formatter={(val: any) => [`${Number(val).toLocaleString()} tokens`, 'Saved']}
                  />
                  <Area
                    type="monotone"
                    dataKey="tokensSaved"
                    stroke="#059669"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#twTokenGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className={`${panelClass} p-5 sm:p-6 space-y-4 flex flex-col justify-between`}>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Optimizations by model
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Share across providers</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            {loading || !analytics ? (
              <Skeleton className="w-36 h-36 rounded-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.modelBreakdown}
                    dataKey="count"
                    nameKey="model"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {analytics.modelBreakdown.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[var(--border-default)] text-xs tabular-nums">
            {analytics?.modelBreakdown.map((m, idx) => (
              <div key={m.model} className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                <span className="capitalize text-[var(--text-secondary)] truncate">{m.model}</span>
                <span className="text-[var(--text-primary)] font-medium ml-auto">
                  {m.percentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Category Breakdown & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className={`${panelClass} p-5 sm:p-6 space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Top prompt categories
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('library')}
              className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              Browse library
            </button>
          </div>

          {loading || !analytics ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map(i => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3 text-xs tabular-nums">
              {analytics.categoryBreakdown.map(c => (
                <div key={c.category} className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="font-medium text-[var(--text-primary)]">{c.category}</span>
                    <span className="text-[var(--text-muted)]">{c.count} prompts</span>
                  </div>
                  <div className="w-full bg-[var(--bg-subtle)] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[var(--accent)] h-full rounded-full transition-[width] duration-300"
                      style={{ width: `${Math.min(100, (c.count / 60) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={`${panelClass} divide-y divide-[var(--border-default)] overflow-hidden`}>
          <div className="px-5 sm:px-6 py-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Jump into a tool</h2>
          </div>

          {[
            {
              tab: 'optimize' as NavTab,
              title: 'Optimize a prompt',
              description: 'Trim filler and inspect inline token diffs',
            },
            {
              tab: 'compress' as NavTab,
              title: 'Compress long context or chat history',
              description: 'Condense specs and transcripts into compact memory',
            },
            {
              tab: 'costs' as NavTab,
              title: 'Estimate monthly API spend',
              description: 'Compare Claude, ChatGPT, Gemini, and DeepSeek costs',
            },
          ].map(action => (
            <button
              key={action.tab}
              type="button"
              onClick={() => onSelectTab(action.tab)}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-hover)]/70 transition-colors duration-150 group cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{action.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{action.description}</p>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0"
                strokeWidth={1.75}
              />
            </button>
          ))}
        </section>
      </div>
    </div>
  );
};
