import React from 'react';
import {
  Check,
  Zap,
  Shield,
  CreditCard,
  Sparkles,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { useToast } from '../ui/Toast.tsx';

export const PricingPage: React.FC = () => {
  const { toast } = useToast();

  const handleSelectTier = (tier: string) => {
    toast(`Tier selected: ${tier}. Subscription checkout initialized.`);
  };

  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Ideal for individual engineers and prompt prototyping.',
      features: [
        '10 optimizations / day',
        'Basic Prompt Generator',
        'Real-time Token Calculator',
        'Access to standard Prompt Library',
        'Deterministic rule-engine optimizations',
      ],
      cta: 'Current Plan',
      highlight: false,
    },
    {
      name: 'Pro',
      price: '$29',
      period: 'per month',
      description: 'For power users, AI engineers, and high-volume workflows.',
      features: [
        'Unlimited prompt optimizations',
        'Context & Conversation Compressor (50k tokens)',
        'Full 4-Way Model Comparison Matrix',
        'Advanced Historical Analytics & CSV export',
        'Persistent Saved Prompts Library',
        'Priority Gemini 2.5 Flash pipeline access',
      ],
      cta: 'Upgrade to Pro',
      highlight: true,
      badge: 'Most Popular',
    },
    {
      name: 'Developer',
      price: '$79',
      period: 'per month',
      description: 'Direct programmatic REST API access and batch pipeline compression.',
      features: [
        'Full REST API access (POST /api/optimize, /api/compress)',
        'Batch prompt optimization up to 1,000 items/run',
        'KV-Cache optimization for DeepSeek & Claude',
        'Custom team prompt templates & sharing',
        'Dedicated rate limits & 99.9% uptime SLA',
        'Direct webhook integration support',
      ],
      cta: 'Get Developer API',
      highlight: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          Transparent Pricing
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
          Cut your AI bills by up to 50%
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          TokenWise pays for itself in token savings within your first 5,000 production API requests.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map(p => (
          <div
            key={p.name}
            className={`p-6 sm:p-8 rounded-2xl border flex flex-col justify-between transition-all relative ${
              p.highlight
                ? 'border-emerald-500 bg-white dark:bg-zinc-900 shadow-xl shadow-emerald-500/10 ring-2 ring-emerald-500/20'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-xs'
            }`}
          >
            {p.badge && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-sm">
                {p.badge}
              </span>
            )}

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{p.name}</h3>
                <p className="text-xs text-zinc-500 mt-1">{p.description}</p>
              </div>

              <div className="flex items-baseline gap-1 py-2">
                <span className="text-4xl font-extrabold font-mono text-zinc-900 dark:text-zinc-50">
                  {p.price}
                </span>
                <span className="text-xs text-zinc-500">/{p.period}</span>
              </div>

              {/* Feature List */}
              <ul className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                {p.features.map(f => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => handleSelectTier(p.name)}
                className={`w-full py-2.5 rounded-xl font-semibold text-xs transition-all shadow-sm ${
                  p.highlight
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
                    : 'border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                }`}
              >
                {p.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto pt-8 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 text-center">
          Frequently Asked Questions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">
              How does TokenWise achieve 50% token reduction?
            </span>
            <p className="text-zinc-500 leading-relaxed">
              By pruning redundant conversational framing, bundling duplicate instructions, condensing verbose roles, and structuring negative constraints into high-density tokens.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">
              Do you store my proprietary prompts?
            </span>
            <p className="text-zinc-500 leading-relaxed">
              No. Zero permanent retention is enforced by default. You can clear your session history or delete saved prompts anytime in Settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
