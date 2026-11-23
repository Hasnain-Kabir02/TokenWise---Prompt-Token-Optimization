import React, { useState, useEffect } from 'react';
import { Search, Copy, Check, ArrowRight } from 'lucide-react';
import { PromptTemplateItem, AIModel } from '../../types/index.ts';
import { PROMPT_CATEGORIES } from '../../lib/storage/seed-data.ts';
import { useToast } from '../ui/Toast.tsx';
import {
  PageHeader,
  Button,
  Skeleton,
  EmptyState,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

interface LibraryPageProps {
  onUsePrompt: (prompt: string, model: AIModel) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ onUsePrompt }) => {
  const { toast } = useToast();

  const [templates, setTemplates] = useState<PromptTemplateItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (selectedCategory !== 'All') query.append('category', selectedCategory);
        if (search) query.append('search', search);

        const res = await fetch(`/api/templates?${query.toString()}`);
        const data = await res.json() as any;
        if (!cancelled && res.ok && data.success) {
          setTemplates(data.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchTemplates();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory, search]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast('Copied prompt to clipboard');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const filtered = templates.filter(t => {
    if (selectedModel !== 'all') {
      return (
        t.supportedModels.includes(selectedModel as AIModel) ||
        t.supportedModels.includes('all' as AIModel)
      );
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Browse ready-to-use prompts"
        description="Start from concise templates tuned for Claude, ChatGPT, Gemini, and DeepSeek."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Filter by model"
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              className={`${fieldBaseClass} w-auto h-9 px-3 text-xs font-medium`}
            >
              <option value="all">All models</option>
              <option value="claude">Claude</option>
              <option value="chatgpt">ChatGPT</option>
              <option value="gemini">Gemini</option>
              <option value="deepseek">DeepSeek</option>
            </select>

            <div className="relative w-56 sm:w-64">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search prompts"
                placeholder="Search templates..."
                className={`${fieldBaseClass} h-9 pl-9 pr-3 text-xs`}
              />
            </div>
          </div>
        }
      />

      {/* Clean Category Tabs (no pill badges) */}
      <div
        role="tablist"
        aria-label="Prompt categories"
        className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-[var(--border-default)]"
      >
        {PROMPT_CATEGORIES.map(cat => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 -mb-[5px] transition-colors duration-150 cursor-pointer ${
                active
                  ? 'border-[var(--accent)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={`${panelClass} p-5 space-y-4`}>
              <Skeleton className="h-3 w-28" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              <div className="pt-3 border-t border-[var(--border-default)] flex justify-between">
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-7 w-28" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={panelClass}>
          <EmptyState
            title="No matching templates"
            description="Try clearing your search query or switching to another category or model."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setSelectedModel('all');
                }}
              >
                Reset filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(t => {
            const isCopied = copiedId === t.id;
            return (
              <article
                key={t.id}
                className={`${panelClass} p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors duration-150`}
              >
                <div className="space-y-3">
                  {/* Unboxed quiet metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                    <span className="font-medium text-[var(--accent-text)]">{t.category}</span>
                    <span>{t.efficiencyScore}% efficiency</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      {t.title}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {t.description}
                    </p>
                  </div>

                  {/* Token savings inline — no nested card */}
                  <div className="flex items-center gap-2 text-xs tabular-nums pt-1">
                    <span className="text-[var(--text-muted)] line-through">
                      {t.tokenCount} tok
                    </span>
                    <ArrowRight className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.75} />
                    <span className="font-semibold text-[var(--text-primary)]">
                      {t.optimizedTokens} tokens
                    </span>
                  </div>

                  {t.tags.length > 0 && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {t.tags.map(tag => `#${tag}`).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-[var(--border-default)] flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(t.id, t.optimizedContent || t.content)}
                    icon={
                      isCopied ? (
                        <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                      )
                    }
                  >
                    {isCopied ? 'Copied' : 'Copy'}
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onUsePrompt(t.content, t.supportedModels[0] || 'claude')}
                  >
                    Use in optimizer
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
