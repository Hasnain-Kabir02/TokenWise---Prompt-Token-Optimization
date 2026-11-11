import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Trash2,
  CheckCircle2,
  Moon,
  Sun,
  Monitor,
  Key,
  User,
  Sliders,
  Sparkles,
  Zap
} from 'lucide-react';
import { AIModel, OptimizationMode } from '../../types/index.ts';
import { useToast } from '../ui/Toast.tsx';

interface SettingsPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ isDark, onToggleTheme }) => {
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
          defaultModel,
          defaultMode,
          autoSaveHistory: autoSave,
        }),
      });
      if (res.ok) {
        toast('Preferences saved successfully!');
      }
    } catch (e) {
      toast('Failed to save preferences', 'error');
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch('/api/history/clear', { method: 'POST' });
      if (res.ok) {
        toast('Optimization session history cleared!');
      }
    } catch (e) {
      toast('Failed to clear history', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-zinc-500" />
          Settings & Preferences
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Manage workspace defaults, model preferences, and privacy controls.
        </p>
      </div>

      <div className="space-y-6">
        {/* Account Profile Card */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-500" />
            Account & Workspace
          </h2>
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 block">
                Engineering Team Workspace
              </span>
              <span className="text-xs text-zinc-500">team@tokenwise.dev (Demo / Local Developer User)</span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Pro Developer Tier
            </span>
          </div>
        </div>

        {/* Appearance & Themes */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-500" />
            Appearance
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Color Theme
              </span>
              <span className="text-xs text-zinc-500">Toggle between Light and Dark interface modes</span>
            </div>
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
            >
              {isDark ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Optimization Defaults */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" />
            Optimization Defaults
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Default Frontier Model
              </label>
              <select
                value={defaultModel}
                onChange={e => setDefaultModel(e.target.value as AIModel)}
                className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="claude">Anthropic Claude (3.7 Sonnet)</option>
                <option value="chatgpt">OpenAI ChatGPT (GPT-4o)</option>
                <option value="gemini">Google Gemini (2.5 Flash)</option>
                <option value="deepseek">DeepSeek (V3 / R1)</option>
                <option value="all">Universal (All Models)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Default Optimization Mode
              </label>
              <select
                value={defaultMode}
                onChange={e => setDefaultMode(e.target.value as OptimizationMode)}
                className="w-full p-2 text-xs font-medium rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200"
              >
                <option value="balanced">Balanced (Recommended)</option>
                <option value="lean">Lean (Maximum token reduction)</option>
                <option value="quality">Quality First (Maximum nuance preservation)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs"
            >
              Save Defaults
            </button>
          </div>
        </div>

        {/* Privacy & Session History (Section 42) */}
        <div className="p-5 rounded-2xl border border-rose-500/20 bg-rose-500/[0.02] dark:bg-rose-950/10 shadow-xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Privacy & Data Controls (Zero-Retention Policy)
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            By design, TokenWise does not permanently store prompt contents or sensitive context. All telemetry is localized and never shared between users.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div>
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Clear Optimization Session History
              </span>
              <span className="text-xs text-zinc-500">Purges in-memory prompt history</span>
            </div>
            <button
              onClick={handleClearHistory}
              className="px-3.5 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors flex items-center gap-1.5"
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
