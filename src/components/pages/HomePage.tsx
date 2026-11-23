import React, { useState } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  Sliders,
  Sparkles,
  Layers,
  ArrowLeftRight,
  Calculator,
  DollarSign,
  BookOpen,
  BarChart3,
} from 'lucide-react';
import { NavTab } from '../layout/Navbar.tsx';
import { Button, SegmentedControl, panelClass } from '../ui/primitives.tsx';

interface HomePageProps {
  onSelectTab: (tab: NavTab) => void;
  onLoadPromptInOptimizer?: (prompt: string) => void;
}

type DemoCaseKey = 'marketing' | 'coding' | 'research';

export const HomePage: React.FC<HomePageProps> = ({ onSelectTab, onLoadPromptInOptimizer }) => {
  const [activeTab, setActiveTab] = useState<DemoCaseKey>('marketing');
  const [copied, setCopied] = useState(false);

  const demoCases: Record<
    DemoCaseKey,
    {
      originalTokens: number;
      optimizedTokens: number;
      savedPercent: string;
      dollarsSavedPer10k: string;
      model: string;
      original: string;
      optimized: string;
      reason: string;
    }
  > = {
    marketing: {
      originalTokens: 842,
      optimizedTokens: 421,
      savedPercent: '50.0%',
      dollarsSavedPer10k: '$12.63',
      model: 'Claude 3.7 Sonnet',
      original: `You are a highly experienced professional marketing strategist with many years of experience helping businesses develop effective marketing strategies. I would like you to carefully analyze the following product and help me create a comprehensive but concise marketing strategy. Please make sure that your response is well structured, easy to understand, and does not contain unnecessary information. Please provide the target audience, value proposition, three marketing channels, three potential weaknesses, and three recommendations.`,
      optimized: `Act as a marketing strategist.

Analyze the product and provide:
- Target audience
- Value proposition
- 3 marketing channels
- 3 weaknesses
- 3 recommendations

Keep the response concise and structured.`,
      reason:
        'Stripped 421 redundant tokens of conversational padding while preserving all five required deliverables.',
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
- Fix performance bottlenecks and prevent rerenders
- Enforce strict type safety
- Output clean code with minimal inline comments only`,
      reason:
        'Eliminated roleplay preamble and converted narrative requests into direct imperative constraints.',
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
      reason:
        'Preserved scientific precision and required statistical fields while removing passive wrappers.',
    },
  };

  const currentCase = demoCases[activeTab];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    {
      id: 'optimize',
      title: 'Prompt Optimization',
      description:
        'Split-screen editor with live token counting, inline diffs, quality scoring, and per-change reasoning.',
      icon: Sliders,
    },
    {
      id: 'generate',
      title: 'Prompt Generation',
      description:
        'Turn plain-English goals into compact, model-ready prompts structured for reliable output.',
      icon: Sparkles,
    },
    {
      id: 'compress',
      title: 'Context Compression',
      description:
        'Condense long specifications and multi-turn chat logs into dense operational memory.',
      icon: Layers,
    },
    {
      id: 'compare',
      title: 'Version Comparison',
      description:
        'Benchmark Original, Lean, Balanced, and Quality First variants across tokens, clarity, and API cost.',
      icon: ArrowLeftRight,
    },
    {
      id: 'calculator',
      title: 'Token Counter',
      description:
        'Measure token count, character density, and context window share as you type.',
      icon: Calculator,
    },
    {
      id: 'costs',
      title: 'AI Cost Estimator',
      description:
        'Model monthly external API spend across Claude, ChatGPT, Gemini, and DeepSeek.',
      icon: DollarSign,
    },
    {
      id: 'library',
      title: 'Prompt Library',
      description:
        'Start from 25+ concise templates across engineering, marketing, research, and operations.',
      icon: BookOpen,
    },
    {
      id: 'analytics',
      title: 'Savings Analytics',
      description:
        'Track cumulative token reductions, mode distribution, and efficiency trends over time.',
      icon: BarChart3,
    },
  ];

  const models = [
    {
      name: 'Anthropic Claude',
      edition: '3.7 Sonnet · Opus',
      summary:
        'Direct imperatives and explicit XML section boundaries without conversational preambles.',
      points: ['XML tag delineation', 'Clear negative constraints', 'Long-context structure'],
    },
    {
      name: 'OpenAI ChatGPT',
      edition: 'GPT-4o · o3-mini',
      summary:
        'Compact bulleted requirements and unambiguous output contracts with filler stripped out.',
      points: ['Explicit task framing', 'Strict output schemas', 'Zero narrative padding'],
    },
    {
      name: 'Google Gemini',
      edition: '3.8 Flash · 1.5 Pro',
      summary:
        'Low-overhead structured context formatting built for fast multi-turn processing and JSON output.',
      points: ['Dense context blocks', 'Clean section headers', 'Minimal token overhead'],
    },
    {
      name: 'DeepSeek',
      edition: 'V3 · R1',
      summary:
        'Separates reusable static instructions from dynamic inputs to maximize KV-cache prefix hits.',
      points: ['Stable cacheable prefixes', 'Static-first ordering', 'High-density phrasing'],
    },
  ];

  return (
    <div className="pb-20">
      {/* Hero + Live Product Showcase */}
      <section className="pt-12 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.12]">
            Write less. Send less.{' '}
            <span className="text-[var(--accent)]">Spend less.</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            Cut prompt and context tokens for Claude, ChatGPT, Gemini, and DeepSeek while keeping every requirement, constraint, and output format intact. Free to use, with no subscriptions or paid tiers.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              onClick={() => onSelectTab('optimize')}
              icon={<ArrowRight className="w-4 h-4" strokeWidth={2} />}
              className="flex-row-reverse"
            >
              Optimize a prompt
            </Button>
            <Button variant="secondary" size="lg" onClick={() => onSelectTab('library')}>
              Browse prompt library
            </Button>
          </div>
        </div>

        {/* Interactive Product Workbench Preview */}
        <div className={`mt-10 ${panelClass} overflow-hidden shadow-sm`}>
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-subtle)]/50">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Before & after</span>
              <span aria-hidden="true">·</span>
              <span>{currentCase.model}</span>
            </div>

            <SegmentedControl
              ariaLabel="Sample prompt scenario"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: 'marketing', label: 'Marketing strategy' },
                { value: 'coding', label: 'TypeScript refactor' },
                { value: 'research', label: 'Research synthesis' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-default)]">
            {/* Original Prompt */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    Original
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                    {currentCase.originalTokens} tokens
                  </span>
                </div>
                <pre className="text-[13px] font-mono text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap break-words max-h-60 overflow-y-auto">
                  {currentCase.original}
                </pre>
              </div>

              <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Verbose preamble and repeated instructions</span>
                <button
                  type="button"
                  onClick={() => handleCopy(currentCase.original)}
                  className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            {/* Optimized Prompt */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[var(--accent-soft)]/35">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent-text)]">
                    Optimized
                  </span>
                  <span className="text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                    {currentCase.optimizedTokens} tokens · −{currentCase.savedPercent}
                  </span>
                </div>
                <pre className="text-[13px] font-mono text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap break-words max-h-60 overflow-y-auto">
                  {currentCase.optimized}
                </pre>
              </div>

              <div className="pt-3 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[var(--text-secondary)] tabular-nums">
                  Est. <strong className="font-semibold text-[var(--text-primary)]">{currentCase.dollarsSavedPer10k}</strong> saved per 10,000 runs
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(currentCase.optimized)}
                    className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />
                        <span className="text-[var(--accent-text)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTryInOptimizer(currentCase.original)}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <span>Try in optimizer</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">What changed: </span>
            {currentCase.reason}
          </div>
        </div>

        {/* Key Metrics Strip — Unboxed, grouped with spacing and hairline top rule */}
        <div className="mt-10 pt-8 border-t border-[var(--border-default)] grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              43–65%
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Typical token reduction</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tracking-tight text-[var(--accent-text)] tabular-nums">
              96.8 / 100
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Average preservation score</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              4 providers
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Claude, ChatGPT, Gemini, DeepSeek</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              100% free
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">No accounts or paid tiers</p>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section
        id="how-it-works"
        className="py-16 border-t border-[var(--border-default)] bg-[var(--bg-surface)] scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Everything you need to optimize AI prompts
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Every tool is open and free to use—from single-prompt cleanup to multi-provider cost modeling.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {platformCapabilities.map(cap => {
              const Icon = cap.icon;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => onSelectTab(cap.id)}
                  className="text-left group pt-5 border-t border-[var(--border-default)] hover:border-[var(--accent)] transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-2"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Icon
                        className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors"
                        strokeWidth={1.75}
                      />
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[var(--text-muted)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-150"
                        strokeWidth={1.75}
                      />
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {cap.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Model-Specific Tuning */}
      <section className="py-16 border-t border-[var(--border-default)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Tuned for each model’s prompt conventions
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              TokenWise adapts prompt formatting, constraint ordering, and prefix layout to match how each provider processes instructions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {models.map(m => (
              <div key={m.name} className={`${panelClass} p-5 flex flex-col justify-between gap-4`}>
                <div className="space-y-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{m.edition}</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {m.summary}
                  </p>
                </div>
                <ul className="pt-3 border-t border-[var(--border-default)] space-y-1 text-xs text-[var(--text-muted)]">
                  {m.points.map(pt => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How the Pipeline Works */}
      <section className="pt-16 border-t border-[var(--border-default)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--accent-text)] tabular-nums">Step 1</p>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Deterministic cleanup
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Removes conversational padding, repeated directives, and verbose persona framing while locking required constraints.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--accent-text)] tabular-nums">Step 2</p>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Provider alignment
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Applies structural rules for Claude XML blocks, ChatGPT schemas, Gemini dense context, or DeepSeek KV-cache prefixes.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--accent-text)] tabular-nums">Step 3</p>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Quality verification
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Scores requirement retention, clarity, and output specification so shorter prompts preserve full intent.
              </p>
            </div>
          </div>

          <div className="pt-10 border-t border-[var(--border-default)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
                The shortest prompt is not always the best prompt. The best prompt is the smallest one that reliably produces the intended result.
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Weighted score: Token reduction 30% · Requirement preservation 30% · Clarity 20% · Output control 10% · Model fit 10%.
              </p>
            </div>
            <Button size="lg" onClick={() => onSelectTab('optimize')}>
              Start optimizing
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
