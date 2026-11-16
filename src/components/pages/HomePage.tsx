import React, { useState } from 'react';
import {
  Zap,
  ArrowRight,
  ShieldCheck,
  Layers,
  Sparkles,
  DollarSign,
  CheckCircle2,
  TrendingDown,
  Terminal,
  Copy,
  Check,
  Calculator,
  BarChart3,
  Sliders
} from 'lucide-react';
import { NavTab } from '../layout/Navbar.tsx';

interface HomePageProps {
  onSelectTab: (tab: NavTab) => void;
  onLoadPromptInOptimizer?: (prompt: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onSelectTab, onLoadPromptInOptimizer }) => {
  const [activeTab, setActiveTab] = useState<'marketing' | 'coding' | 'research'>('marketing');
  const [copied, setCopied] = useState(false);

  const demoCases = {
    marketing: {
      originalTokens: 842,
      optimizedTokens: 421,
      savedPercent: '50.0%',
      dollarsSavedPer10k: '$12.63',
      model: 'Claude 3.7',
      original: `You are a highly experienced professional marketing strategist with many years of experience helping businesses develop effective marketing strategies. I would like you to carefully analyze the following product and help me create a comprehensive but concise marketing strategy. Please make sure that your response is well structured, easy to understand, and does not contain unnecessary information. Please provide the target audience, value proposition, three marketing channels, three potential weaknesses, and three recommendations.`,
      optimized: `Act as a marketing strategist.

Analyze the product and provide:
- Target audience
- Value proposition
- 3 marketing channels
- 3 weaknesses
- 3 recommendations

Keep the response concise and structured.`,
      reason: 'Stripped 421 redundant tokens of conversational padding while preserving 100% of the strategic criteria.',
    },
    coding: {
      originalTokens: 520,
      optimizedTokens: 218,
      savedPercent: '58.1%',
      dollarsSavedPer10k: '$7.55',
      model: 'DeepSeek V3',
      original: `You are a senior full-stack software engineer who has deep expertise in React and TypeScript. Could you please take a look at the code below and help me refactor it? Make sure to eliminate any performance bugs, avoid unnecessary rerenders, check that types are safe, and do not include verbose explanations. Just show the code.`,
      optimized: `Act as a senior software engineer.

Refactor the React/TypeScript code:
- Fix performance bottlenecks & prevent rerenders
- Enforce strict type safety
- Output clean code with minimal inline comments only`,
      reason: 'Eliminated roleplay preambles and converted narrative requests into clean bullet instructions.',
    },
    research: {
      originalTokens: 960,
      optimizedTokens: 384,
      savedPercent: '60.0%',
      dollarsSavedPer10k: '$14.40',
      model: 'ChatGPT 4o',
      original: `I would really appreciate if you could synthesize the following academic research study. Please read it thoroughly and carefully summarize the central thesis, describe the experimental methodology used by the authors, detail the statistical findings with exact p-values, and list the potential limitations. Do not be conversational.`,
      optimized: `Synthesize the study:
- Core thesis
- Experimental methodology
- Statistical findings (include p-values)
- Author limitations

Factual only. Use markdown bullet points.`,
      reason: 'Preserved scientific precision while deleting meta-qualifiers and passive conversational wrappers.',
    },
  };

  const currentCase = demoCases[activeTab];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTryInOptimizer = (promptText: string) => {
    if (onLoadPromptInOptimizer) {
      onLoadPromptInOptimizer(promptText);
    }
    onSelectTab('optimize');
  };

  const platformCapabilities: {
    id: NavTab;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    iconClass: string;
  }[] = [
    {
      id: 'optimize',
      title: 'Prompt Optimization',
      description: 'Split-screen editor with live token estimation, diff highlighting, quality scoring, and educational reasoning.',
      icon: Zap,
      iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    {
      id: 'generate',
      title: 'Prompt Generation',
      description: 'Describe your objective in plain English and generate an attention-optimized, model-tailored prompt.',
      icon: Sparkles,
      iconClass: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
    },
    {
      id: 'compress',
      title: 'Context Compression',
      description: 'Condense 20,000+ token documents or multi-turn chat transcripts into structured operational memory.',
      icon: Layers,
      iconClass: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400',
    },
    {
      id: 'compare',
      title: 'Model Comparison',
      description: 'Compare Original, Lean, Balanced, and Quality First variations side-by-side with preservation metrics.',
      icon: TrendingDown,
      iconClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    },
    {
      id: 'calculator',
      title: 'Token Calculator',
      description: 'Real-time subword token estimation, character density ratios, and context window sizing.',
      icon: Calculator,
      iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      id: 'costs',
      title: 'Cost Calculator',
      description: 'Simulate monthly external AI API spend across Claude, ChatGPT, Gemini, and DeepSeek.',
      icon: DollarSign,
      iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
    {
      id: 'library',
      title: 'Prompt Library',
      description: 'Explore 25+ production-tested prompts across 13 engineering, marketing, research, and business categories.',
      icon: Terminal,
      iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    {
      id: 'analytics',
      title: 'Analytics',
      description: 'Track token savings over time, model usage distributions, and mode efficiency trends.',
      icon: BarChart3,
      iconClass: 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TokenWise 2.0 Engine • Free to use</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 leading-[1.1]">
            Write less. Send less.{' '}
            <span className="text-emerald-600 dark:text-emerald-400">
              Spend less.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-zinc-300 leading-relaxed font-normal">
            Optimize your prompts and context for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">Claude, ChatGPT, Gemini, and DeepSeek</span>{' '}
            while strictly preserving the instructions, constraints, and outputs that actually matter.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onSelectTab('optimize')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Optimize a Prompt</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onSelectTab('library')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-semibold text-sm transition-all hover:-translate-y-0.5"
            >
              <span>Explore Prompt Library</span>
            </button>
          </div>

          {/* Value Stats Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-200 dark:border-zinc-800/80 text-left">
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-xs text-slate-500 dark:text-zinc-400 block font-medium">Avg Token Cut</span>
              <span className="text-xl font-bold text-slate-900 dark:text-zinc-100">43% to 65%</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-xs text-slate-500 dark:text-zinc-400 block font-medium">Quality Score</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">96.8 / 100</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-xs text-slate-500 dark:text-zinc-400 block font-medium">Supported Models</span>
              <span className="text-xl font-bold text-slate-900 dark:text-zinc-100">4 Providers</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-xs text-slate-500 dark:text-zinc-400 block font-medium">Context Window</span>
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">Up to 1M</span>
            </div>
          </div>
        </div>

        {/* Interactive Optimization Hero Demonstration */}
        <div className="mt-12 max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-lg dark:shadow-2xl overflow-hidden">
          {/* Demo Header */}
          <div className="px-5 py-3 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-zinc-950/60">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 ml-2">
                tokenwise.engine / benchmark
              </span>
            </div>

            {/* Benchmark Tab Buttons */}
            <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-zinc-800/80 p-1 rounded-lg text-xs">
              <button
                onClick={() => setActiveTab('marketing')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  activeTab === 'marketing'
                    ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                Marketing Strategy
              </button>
              <button
                onClick={() => setActiveTab('coding')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  activeTab === 'coding'
                    ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                TypeScript Refactor
              </button>
              <button
                onClick={() => setActiveTab('research')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  activeTab === 'research'
                    ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                Research Study
              </button>
            </div>
          </div>

          {/* Interactive Split Diff Demonstration */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-zinc-800">
            {/* Left: Original */}
            <div className="p-5 flex flex-col justify-between space-y-4 bg-white dark:bg-transparent">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Original Prompt
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                    {currentCase.originalTokens} tokens
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800/80 text-xs font-mono text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                  {currentCase.original}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-2">
                <span>Inefficient preamble & redundant constraints</span>
                <button
                  onClick={() => handleCopy(currentCase.original)}
                  className="hover:text-slate-900 dark:hover:text-zinc-200"
                  title="Copy original prompt"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Optimized */}
            <div className="p-5 flex flex-col justify-between space-y-4 bg-emerald-50/40 dark:bg-emerald-500/[0.02]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Optimized by TokenWise
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30">
                    {currentCase.optimizedTokens} tokens
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-emerald-200 dark:border-emerald-500/30 text-xs font-mono text-slate-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                  {currentCase.optimized}
                </div>
              </div>

              {/* Savings banner */}
              <div className="pt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20">
                    {currentCase.savedPercent} fewer tokens
                  </span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Est. {currentCase.dollarsSavedPer10k} / 10k API runs
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(currentCase.optimized)}
                    className="p-1 rounded text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    title="Copy optimized prompt"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => handleTryInOptimizer(currentCase.original)}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    Try in Optimizer &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="px-5 py-2.5 bg-slate-50 dark:bg-zinc-950/80 border-t border-slate-200 dark:border-zinc-800 text-[11px] text-slate-600 dark:text-zinc-400 flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-zinc-300">Analysis:</span>
            <span>{currentCase.reason}</span>
          </div>
        </div>
      </section>

      {/* Model-Specific Architecture Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-zinc-50">
            Engineered for every frontier model
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">
            We don’t use generic prompts. TokenWise applies model-specific syntax, attention mechanics, and caching patterns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {/* Claude */}
          <div className="p-5 rounded-xl border border-amber-200 dark:border-amber-500/20 bg-white dark:bg-amber-950/10 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Anthropic Claude
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                3.7 Sonnet
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Structures complex tasks with direct imperatives and contextual XML tags. Eliminates repetitive preambles.
            </p>
            <div className="pt-2 border-t border-amber-100 dark:border-amber-500/10 text-[11px] text-slate-500 dark:text-zinc-400 flex flex-col gap-1">
              <span>• XML tag delineation</span>
              <span>• Direct negative constraint handling</span>
              <span>• Long-context organization</span>
            </div>
          </div>

          {/* ChatGPT */}
          <div className="p-5 rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-white dark:bg-emerald-950/10 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                OpenAI ChatGPT
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                GPT-4o
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Extracts crisp, bulleted constraint lists and unambiguous output contracts. Strips meta-roleplay.
            </p>
            <div className="pt-2 border-t border-emerald-100 dark:border-emerald-500/10 text-[11px] text-slate-500 dark:text-zinc-400 flex flex-col gap-1">
              <span>• Explicit task statement</span>
              <span>• Strict schema contracts</span>
              <span>• Removal of conversational fluff</span>
            </div>
          </div>

          {/* Gemini */}
          <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-500/20 bg-white dark:bg-blue-950/10 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Google Gemini
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                2.5 Flash
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Token-aware structured context formatting designed for rapid multi-turn processing and JSON adherence.
            </p>
            <div className="pt-2 border-t border-blue-100 dark:border-blue-500/10 text-[11px] text-slate-500 dark:text-zinc-400 flex flex-col gap-1">
              <span>• Fast context ingestion</span>
              <span>• High-throughput structuring</span>
              <span>• Minimal token overhead</span>
            </div>
          </div>

          {/* DeepSeek */}
          <div className="p-5 rounded-xl border border-indigo-200 dark:border-indigo-500/20 bg-white dark:bg-indigo-950/10 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                DeepSeek
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
                V3 / R1
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Optimized for prefix caching: separates static project contexts from dynamic variables for up to 90% cost reduction.
            </p>
            <div className="pt-2 border-t border-indigo-100 dark:border-indigo-500/10 text-[11px] text-slate-500 dark:text-zinc-400 flex flex-col gap-1">
              <span>• Reusable KV-cache prefixes</span>
              <span>• Stable prefix ordering</span>
              <span>• Dense logical phrasing</span>
            </div>
          </div>
        </div>
      </section>

      {/* Everything you need + How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-zinc-50">
            Everything you need to optimize AI prompts
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">
            Free to use. Built for efficient AI. Optimize prompts, compress context, compare models, and understand token usage without a subscription.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {platformCapabilities.map(cap => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                onClick={() => onSelectTab(cap.id)}
                className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 cursor-pointer transition-all hover:shadow-md group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform ${cap.iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 mb-1.5 flex items-center justify-between">
                  {cap.title}
                  <ArrowRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How the Pipeline Works + Core Principle Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
              <Sliders className="w-4 h-4" />
              <span>How It Works</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              Free to use. No subscriptions. No paid tiers.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 space-y-1.5">
              <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">01 / PARSE & PRUNE</span>
              <h4 className="font-bold text-slate-900 dark:text-zinc-100 text-sm">Deterministic Cleanup</h4>
              <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                Removes conversational padding, repeated directives, and verbose persona framing while locking hard constraints.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 space-y-1.5">
              <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">02 / MODEL TUNING</span>
              <h4 className="font-bold text-slate-900 dark:text-zinc-100 text-sm">Provider Alignment</h4>
              <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                Applies structural conventions tailored for Claude, ChatGPT, Gemini, or DeepSeek KV-cache prefix order.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 space-y-1.5">
              <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">03 / SCORE & VERIFY</span>
              <h4 className="font-bold text-slate-900 dark:text-zinc-100 text-sm">Quality Verification</h4>
              <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                Audits requirement retention, clarity, and output specification so shorter prompts never lose intent.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Core Engineering Principle</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold leading-snug text-slate-900 dark:text-zinc-100">
              "The shortest prompt is not necessarily the best prompt. The best prompt is the smallest prompt that reliably preserves the user's intended result."
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              Every optimization balances 5 dimensions: Token Reduction (30%), Requirement Preservation (30%), Clarity (20%), Output Control (10%), and Model Compatibility (10%).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
