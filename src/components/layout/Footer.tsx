import React from 'react';
import { Zap } from 'lucide-react';
import { NavTab } from './Navbar.tsx';
import { PRICING_DISCLAIMER } from '../../lib/pricing/models.ts';

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
  compact?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, compact = false }) => {
  if (compact) {
    return (
      <footer className="border-t border-[var(--border-default)] py-4 px-4 sm:px-6 text-xs text-[var(--text-muted)]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="leading-relaxed max-w-3xl">{PRICING_DISCLAIMER}</p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Privacy & settings
            </button>
            <span>© {new Date().getFullYear()} TokenWise</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-[var(--accent)] flex items-center justify-center text-white">
                <Zap className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">TokenWise</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Write less. Send less. Spend less. Free prompt and token optimization for Claude, ChatGPT, Gemini, and DeepSeek.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Free to use · Zero data retention
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              Workbench
            </h4>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <button type="button" onClick={() => onSelectTab('optimize')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Prompt Optimizer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('generate')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Prompt Generator
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('compress')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Context Compressor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('compare')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Version Comparison
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              Calculators & Library
            </h4>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <button type="button" onClick={() => onSelectTab('calculator')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Token Counter
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('costs')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  AI Cost Estimator
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('library')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Prompt Library
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('analytics')} className="hover:text-[var(--accent-text)] transition-colors cursor-pointer">
                  Savings Analytics
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              Supported Models
            </h4>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>Anthropic Claude (3.7 Sonnet, Opus)</li>
              <li>OpenAI ChatGPT (GPT-4o, o3-mini)</li>
              <li>Google Gemini (3.8 Flash, 1.5 Pro)</li>
              <li>DeepSeek (V3, R1)</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--border-default)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p className="max-w-3xl leading-relaxed">
            <span className="font-medium text-[var(--text-secondary)]">API Cost Estimate Notice: </span>
            {PRICING_DISCLAIMER}
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Privacy & settings
            </button>
            <span>© {new Date().getFullYear()} TokenWise</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
