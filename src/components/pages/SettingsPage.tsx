import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Trash2,
  Moon,
  Sun,
  Monitor,
  User,
  Sliders,
  Zap,
  Cpu
} from 'lucide-react';
import { AIModel, OptimizationMode } from '../../types/index.ts';
import { ThemePreference } from '../../lib/theme.ts';
import { useToast } from '../ui/Toast.tsx';

interface SettingsPageProps {
  themePreference: ThemePreference;
  onChangeTheme: (pref: ThemePreference) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ themePreference, onChangeTheme }) => {
  const { toast } = useToast();

  const [defaultModel, setDefaultModel] = useState<AIModel>('claude');
  const [defaultMode, setDefaultMode] = useState<OptimizationMode>('balanced');
  const [autoSave, setAutoSave] = useState(true);
  const [isAiAvailable, setIsAiAvailable] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setDefaultModel(d.data.defaultModel || 'claude');
          setDefaultMode(d.data.defaultMode || 'balanced');
          setAutoSave(d.data.autoSaveHistory ?? true);
          setIsAiAvailable(!!d.data.hasGeminiApiKey);
        }
      })
      .catch(console.error);
  }, []);

  const handleSaveSettings = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: themePreference,
          defaultModel,
          defaultMode,
          autoSaveHistory: autoSave,
        }),
      });
      if (res.ok) {
        toast('Preferences saved successfully!');
      }
    } catch {
      toast('Failed to save preferences', 'error');
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch('/api/history/clear', { method: 'POST' });
      if (res.ok) {
        toast('Optimization session history cleared!');
      }
    } catch {
      toast('Failed to clear history', 'error');
    }
  };

  const themeOptions: {
    id: ThemePreference;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'light',
      label: 'Light',
      description: 'Clean high-contrast daylight interface',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Low-glare interface for dim environments',
      icon: Moon,
    },
    {
      id: 'system',
      label: 'System',
      description: 'Automatically match your OS appearance',
      icon: Monitor,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-slate-500 dark:text-zinc-400" />
          Settings & Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
          Manage appearance, optimization defaults, provider engine settings, and privacy controls.
        </p>
      </div>

      <div className="space-y-6">
        {/* Workspace Card */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
            Workspace
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-zinc-100 block">
                TokenWise Local Workspace
              </span>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                Free to use. Full access to all optimization tools without subscriptions.
              </span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
              All Features Unlocked
            </span>
          </div>
        </div>

        {/* Appearance & Theme Selector (Light / Dark / System) */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Choose how TokenWise looks. Selection persists across sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
            {themeOptions.map(opt => {
              const Icon = opt.icon;
              const selected = themePreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    onChangeTheme(opt.id);
                    toast(`Theme set to ${opt.label}`);
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-500/10 ring-1 ring-emerald-600/20'
                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/50 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`w-4 h-4 ${
                          selected
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                        {opt.label}
                      </span>
                    </div>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        selected
                          ? 'border-emerald-600 dark:border-emerald-400'
                          : 'border-slate-300 dark:border-zinc-600'
                      }`}
                    >
                      {selected && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {opt.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optimization Defaults */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
            Optimization Defaults
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Default Frontier Model
              </label>
              <select
                value={defaultModel}
                onChange={e => setDefaultModel(e.target.value as AIModel)}
                className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="claude">Anthropic Claude (3.7 Sonnet)</option>
                <option value="chatgpt">OpenAI ChatGPT (GPT-4o)</option>
                <option value="gemini">Google Gemini (2.5 Flash)</option>
                <option value="deepseek">DeepSeek (V3 / R1)</option>
                <option value="all">Universal (All Models)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Default Optimization Mode
              </label>
              <select
                value={defaultMode}
                onChange={e => setDefaultMode(e.target.value as OptimizationMode)}
                className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="balanced">Balanced (Recommended)</option>
                <option value="lean">Lean (Maximum token reduction)</option>
                <option value="quality">Quality First (Maximum nuance preservation)</option>
              </select>
            </div>
          </div>

          {/* Usage & History Setting */}
          <label className="flex items-center justify-between gap-3 pt-2 cursor-pointer">
            <div>
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200 block">
                Keep local session optimization history
              </span>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                Include session optimizations in Dashboard and Analytics metrics
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoSave}
              onChange={e => setAutoSave(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600"
            />
          </label>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-2xs transition-colors"
            >
              Save Defaults
            </button>
          </div>
        </div>

        {/* Provider Engine Status */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            API & Provider Engine
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-semibold text-slate-800 dark:text-zinc-200 block">
                Server-Side Optimization Provider
              </span>
              <span className="text-slate-500 dark:text-zinc-400">
                API keys are managed strictly via server environment variables and never exposed to client bundles.
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-medium border ${
                isAiAvailable
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                  : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
              }`}
            >
              {isAiAvailable ? 'Gemini AI Active' : 'Deterministic Rule Engine (Demo Mode)'}
            </span>
          </div>
        </div>

        {/* Privacy & Session History */}
        <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-500/20 bg-rose-50/40 dark:bg-rose-950/10 shadow-2xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Privacy & Data Controls (Zero-Retention Policy)
          </h2>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            By design, TokenWise does not permanently store prompt contents or sensitive context. All telemetry is localized and never shared between users.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div>
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200 block">
                Clear Optimization Session History
              </span>
              <span className="text-xs text-slate-500 dark:text-zinc-400">Purges in-memory prompt history</span>
            </div>
            <button
              onClick={handleClearHistory}
              className="px-3.5 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-transparent text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
