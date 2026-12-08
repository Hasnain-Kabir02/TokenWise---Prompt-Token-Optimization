import React, { useState, useRef } from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';
import { AIModel } from '../../types/index.ts';
import { useToast } from '../ui/Toast.tsx';
import {
  PageHeader,
  Button,
  OutputSkeleton,
  EmptyState,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

interface GeneratePageProps {
  onSendToOptimizer?: (prompt: string, model: AIModel) => void;
}

export const GeneratePage: React.FC<GeneratePageProps> = ({ onSendToOptimizer }) => {
  const { toast } = useToast();

  const [task, setTask] = useState(
    'Create an in-depth code review for an open-source React repository, identifying security vulnerabilities, accessibility issues, and missing test cases.'
  );
  const [context, setContext] = useState(
    'The project is a Next.js 15 app router application using TypeScript, Tailwind CSS, and Zustand. It serves 50,000 monthly active users.'
  );
  const [desiredOutput, setDesiredOutput] = useState<
    'paragraph' | 'bullets' | 'table' | 'json' | 'code' | 'email' | 'report' | 'custom'
  >('bullets');
  const [targetModel, setTargetModel] = useState<AIModel>('claude');
  const [tokenPriority, setTokenPriority] = useState<'minimum' | 'balanced' | 'quality'>('balanced');

  const [loading, setLoading] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<string[]>([]);
  const [tokens, setTokens] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const requestSequence = useRef(0);

  const handleGenerate = async () => {
    if (!task.trim()) {
      toast('Enter a task description', 'error');
      return;
    }

    const requestId = ++requestSequence.current;
    const submittedTask = task;
    const submittedContext = context;
    setLoading(true);
    setGeneratedPrompt(null);
    setReasoning([]);
    setTokens(0);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          task: submittedTask,
          context: submittedContext,
          desiredOutput,
          targetModel,
          tokenPriority,
        }),
      });

      const data = await res.json() as any;
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate prompt');
      }

      if (requestId === requestSequence.current) {
        setGeneratedPrompt(data.data.prompt);
        setReasoning(data.data.reasoning || []);
        setTokens(data.data.tokens || 45);
        toast('Prompt generated');
      }
    } catch (err: any) {
      if (requestId === requestSequence.current) {
        toast(err.message || 'Error generating prompt', 'error');
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    toast('Copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Generate an optimized prompt"
        description="Describe the outcome you need and build a concise, model-tailored prompt from scratch."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Form Panel */}
        <section className={`${panelClass} overflow-hidden`}>
          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="gen-task"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                What should the model accomplish?
              </label>
              <textarea
                id="gen-task"
                rows={4}
                value={task}
                onChange={e => setTask(e.target.value)}
                placeholder="e.g. Audit a PostgreSQL schema for indexing anti-patterns..."
                className={`${fieldBaseClass} p-3 leading-relaxed bg-[var(--bg-subtle)]/40`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gen-context"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Background context{' '}
                <span className="font-normal text-[var(--text-muted)]">(optional)</span>
              </label>
              <textarea
                id="gen-context"
                rows={3}
                value={context}
                onChange={e => setContext(e.target.value)}
                placeholder="Stack, constraints, audience, or source material..."
                className={`${fieldBaseClass} p-3 leading-relaxed bg-[var(--bg-subtle)]/40`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="gen-output"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Output format
                </label>
                <select
                  id="gen-output"
                  value={desiredOutput}
                  onChange={e => setDesiredOutput(e.target.value as any)}
                  className={`${fieldBaseClass} h-9 px-2.5 text-xs font-medium`}
                >
                  <option value="bullets">Bullet points</option>
                  <option value="paragraph">Paragraph</option>
                  <option value="table">Table</option>
                  <option value="json">JSON schema</option>
                  <option value="code">Code only</option>
                  <option value="email">Email</option>
                  <option value="report">Executive report</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="gen-model"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Target model
                </label>
                <select
                  id="gen-model"
                  value={targetModel}
                  onChange={e => setTargetModel(e.target.value as AIModel)}
                  className={`${fieldBaseClass} h-9 px-2.5 text-xs font-medium`}
                >
                  <option value="claude">Claude</option>
                  <option value="chatgpt">ChatGPT</option>
                  <option value="gemini">Gemini</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="all">All models</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="gen-priority"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Token priority
                </label>
                <select
                  id="gen-priority"
                  value={tokenPriority}
                  onChange={e => setTokenPriority(e.target.value as any)}
                  className={`${fieldBaseClass} h-9 px-2.5 text-xs font-medium`}
                >
                  <option value="minimum">Minimum tokens</option>
                  <option value="balanced">Balanced</option>
                  <option value="quality">Quality first</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/30">
            <Button
              size="lg"
              className="w-full"
              loading={loading}
              disabled={!task.trim()}
              onClick={handleGenerate}
            >
              {loading ? 'Generating prompt...' : 'Generate prompt'}
            </Button>
          </div>
        </section>

        {/* Output Panel */}
        <section className={`${panelClass} min-h-[460px] flex flex-col`}>
          {loading ? (
            <div className="p-5 sm:p-6 space-y-5 flex-1">
              <OutputSkeleton lines={8} />
            </div>
          ) : generatedPrompt ? (
            <div className="tw-enter flex flex-col flex-1">
              <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Generated prompt
                </span>
                <span className="text-xs font-medium text-[var(--accent-text)] tabular-nums">
                  {tokens} tokens · {targetModel}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5 flex-1">
                <textarea
                  rows={10}
                  value={generatedPrompt}
                  onChange={e => setGeneratedPrompt(e.target.value)}
                  aria-label="Generated prompt text"
                  className={`${fieldBaseClass} p-3.5 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50`}
                />

                {reasoning.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                      Structure notes
                    </h2>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {reasoning.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[var(--accent)] select-none">·</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  icon={
                    copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                    )
                  }
                >
                  {copied ? 'Copied' : 'Copy prompt'}
                </Button>

                {onSendToOptimizer && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onSendToOptimizer(generatedPrompt, targetModel)}
                    icon={<ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />}
                    className="flex-row-reverse"
                  >
                    Open in optimizer
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                title="Generated prompt appears here"
                description="Describe your task and select a target model to synthesize a ready-to-run prompt."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
