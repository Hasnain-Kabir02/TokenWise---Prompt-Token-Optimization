import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Copy,
  Check,
  Zap,
  Bookmark,
  Sparkles,
  ExternalLink,
  Tag
} from 'lucide-react';
import { PromptTemplateItem, AIModel } from '../../types/index.ts';
import { PROMPT_CATEGORIES } from '../../lib/storage/seed-data.ts';
import { useToast } from '../ui/Toast.tsx';

interface LibraryPageProps {
  onUsePrompt: (prompt: string, model: AIModel) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ onUsePrompt }) => {
  const { toast } = useToast();

  const [templates, setTemplates] = useState<PromptTemplateItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory, search]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (selectedCategory !== 'All') query.append('category', selectedCategory);
      if (search) query.append('search', search);

      const res = await fetch(`/api/templates?${query.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setTemplates(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast('Copied prompt to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = templates.filter(t => {
    if (selectedModel !== 'all') {
      return t.supportedModels.includes(selectedModel as AIModel) || t.supportedModels.includes('all' as AIModel);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-emerald-500" />
            Curated Prompt Library
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Production-ready prompts optimized for Claude, ChatGPT, Gemini, and DeepSeek across 13 engineering and business domains.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search templates, tags..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
      </div>

      {/* Categories Horizontal Scrolling Pill Bar (Section 19) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs">
        {PROMPT_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(t => {
          const isCopied = copiedId === t.id;
          return (
            <div
              key={t.id}
              className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2.5">
                {/* Header: Category & Score */}
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {t.category}
                  </span>
                  <div className="flex items-center gap-1 text-zinc-500 font-mono">
                    <span>{t.efficiencyScore}% efficiency</span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                {/* Token Comparison Tag */}
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800/80 font-mono text-xs flex items-center justify-between">
                  <span className="text-slate-500 dark:text-zinc-400 line-through text-[11px]">{t.tokenCount} tok</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                    {t.optimizedTokens} tokens (opt)
                  </span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 text-[10px] text-slate-600 dark:text-zinc-400">
                  {t.tags.map(tag => (
                    <span key={tag} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleCopy(t.id, t.optimizedContent || t.content)}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5"
                  title="Copy Prompt"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  onClick={() => onUsePrompt(t.content, t.supportedModels[0] || 'claude')}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>Use in Optimizer</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
