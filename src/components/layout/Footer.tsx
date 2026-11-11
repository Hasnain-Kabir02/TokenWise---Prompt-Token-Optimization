import React from 'react';
import { Zap, Shield, FileText } from 'lucide-react';
import { NavTab } from './Navbar.tsx';
import { PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-white">
                <Zap className="w-4 h-4" />
              </div>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">TokenWise</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
              Write less. Send less. Spend less. High-precision prompt and token optimization for Claude, ChatGPT, Gemini, and DeepSeek.
            </p>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>Zero data retention without auth</span>
            </div>
          </div>

          {/* Core Tools */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-3">
              Optimization Suite
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <button onClick={() => onSelectTab('optimize')} className="hover:text-emerald-500">
                  Prompt Optimizer
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('generate')} className="hover:text-emerald-500">
                  Prompt Generator
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('compress')} className="hover:text-emerald-500">
                  Context Compressor
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('compare')} className="hover:text-emerald-500">
                  Model & Version Comparison
                </button>
              </li>
            </ul>
          </div>

          {/* Calculators & Library */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-3">
              Calculators & Resources
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <button onClick={() => onSelectTab('calculator')} className="hover:text-emerald-500">
                  Token Counter
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('costs')} className="hover:text-emerald-500">
                  AI Cost Estimator
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('library')} className="hover:text-emerald-500">
                  Prompt Library (13 Categories)
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('analytics')} className="hover:text-emerald-500">
                  Savings Analytics
                </button>
              </li>
            </ul>
          </div>

          {/* Models Supported */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-3">
              Optimized Models
            </h4>
            <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Anthropic Claude (3.7 Sonnet / Opus)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>OpenAI ChatGPT (GPT-4o / o3-mini)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Google Gemini (2.5 Flash / 1.5 Pro)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span>DeepSeek (V3 / R1 reasoning)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-zinc-400">
          <p className="max-w-3xl leading-relaxed text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-zinc-600 dark:text-zinc-300">Disclaimer: </span>
            {PRICING_DISCLAIMER}
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button onClick={() => onSelectTab('settings')} className="hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center gap-1">
              <FileText className="w-3 h-3" />
              <span>Privacy & Architecture</span>
            </button>
            <span>© {new Date().getFullYear()} TokenWise SaaS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
