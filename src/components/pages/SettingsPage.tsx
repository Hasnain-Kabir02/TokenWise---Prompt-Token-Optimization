import React, { useState, useEffect } from 'react';
import { Trash2, Moon, Sun, Monitor } from 'lucide-react';
import { AIModel, OptimizationMode } from '../../types/index.ts';
import { ThemePreference } from '../../lib/theme.ts';
import { useToast } from '../ui/Toast.tsx';
import { PageHeader, Button, fieldBaseClass, panelClass } from '../ui/primitives.tsx';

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
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json() as Promise<{ success: boolean; data: { defaultModel?: AIModel; defaultMode?: OptimizationMode; autoSaveHistory?: boolean; hasGeminiApiKey?: boolean; hasAIProviderKey?: boolean } }>)
      .then(d => {
        if (d.success) {
          setDefaultModel(d.data.defaultModel || 'claude');
          setDefaultMode(d.data.defaultMode || 'balanced');
          setAutoSave(d.data.autoSaveHistory ?? true);
          setIsAiAvailable(d.data.hasAIProviderKey ?? !!d.data.hasGeminiApiKey);
        }
      })
      .catch(console.error);
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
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
        toast('Preferences saved');
      }
    } catch {
      toast('Failed to save preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      const res = await fetch('/api/history/clear', { method: 'POST' });
      if (res.ok) {
        toast('Session history cleared');
      }
    } catch {
      toast('Failed to clear history', 'error');
    } finally {
      setClearing(false);
    }
  };

  const themeOptions: {
    id: ThemePreference;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    {
      id: 'light',
      label: 'Light',
      description: 'High-contrast daylight surface',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Low-glare dark surface',
      icon: Moon,
    },
    {
      id: 'system',
      label: 'System',
      description: 'Match your device setting',
      icon: Monitor,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <PageHeader
        title="Workspace preferences"
        description="Configure appearance, default optimization behavior, and session privacy."
      />

      {/* Appearance */}
      <section className={`${panelClass} p-5 sm:p-6 space-y-4`}>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Choose a theme for TokenWise. Your preference persists across sessions.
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
                className={`p-3.5 rounded-lg border text-left transition-colors duration-150 flex flex-col gap-1.5 cursor-pointer ${
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                    <Icon
                      className={`w-4 h-4 ${
                        selected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                      strokeWidth={1.75}
                    />
                    {opt.label}
                  </span>
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      selected
                        ? 'border-[var(--accent)]'
                        : 'border-[var(--border-strong)]'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />}
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)]">{opt.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Optimization Defaults */}
      <section className={`${panelClass} overflow-hidden`}>
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Optimization defaults
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pre-select your preferred model and compression mode when opening the optimizer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-model"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Default model
              </label>
              <select
                id="settings-model"
                value={defaultModel}
                onChange={e => setDefaultModel(e.target.value as AIModel)}
                className={`${fieldBaseClass} h-9 px-3 text-xs font-medium`}
              >
                <option value="claude">Anthropic Claude Fable 5.2</option>
                <option value="chatgpt">OpenAI GPT-6.2 Astra</option>
                <option value="gemini">Google Gemini 4 Carbon</option>
                <option value="deepseek">DeepSeek V4 Pro</option>
                <option value="all">Universal (All Models)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-mode"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Default mode
              </label>
              <select
                id="settings-mode"
                value={defaultMode}
                onChange={e => setDefaultMode(e.target.value as OptimizationMode)}
                className={`${fieldBaseClass} h-9 px-3 text-xs font-medium`}
              >
                <option value="balanced">Balanced (Recommended)</option>
                <option value="lean">Lean (Maximum reduction)</option>
                <option value="quality">Quality first</option>
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--border-default)] cursor-pointer">
            <div>
              <span className="text-sm font-medium text-[var(--text-primary)] block">
                Keep local session history
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Include session optimizations in Overview and Analytics charts
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoSave}
              onChange={e => setAutoSave(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600 shrink-0"
            />
          </label>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/30 flex justify-end">
          <Button size="sm" loading={saving} onClick={handleSaveSettings}>
            {saving ? 'Saving...' : 'Save defaults'}
          </Button>
        </div>
      </section>

      {/* Workspace & Engine Info */}
      <section className={`${panelClass} divide-y divide-[var(--border-default)]`}>
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Workspace access</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Free to use. Every optimization tool and calculator is unlocked with no subscriptions.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--accent-text)] shrink-0">
            Free workspace
          </span>
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Optimization engine
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Server-side execution keeps provider keys out of client bundles.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--text-primary)] shrink-0">
            {isAiAvailable ? 'Gemini AI engine' : 'Deterministic rule engine'}
          </span>
        </div>
      </section>

      {/* Privacy & Data Controls */}
      <section className={`${panelClass} p-5 sm:p-6 space-y-4`}>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Privacy and session data
          </h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            TokenWise does not permanently store prompt contents or share data across users. You can clear in-memory session history at any time.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-default)]">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Clear session history
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Removes in-memory optimization records for this session
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            loading={clearing}
            onClick={handleClearHistory}
            icon={<Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />}
          >
            {clearing ? 'Clearing...' : 'Clear history'}
          </Button>
        </div>
      </section>
    </div>
  );
};
