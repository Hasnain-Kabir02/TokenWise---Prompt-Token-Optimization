import React, { useState } from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';
import { AIModel } from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { useToast } from '../ui/Toast.tsx';
import {
  PageHeader,
  Button,
  SegmentedControl,
  OutputSkeleton,
  Skeleton,
  EmptyState,
  fieldBaseClass,
  panelClass,
} from '../ui/primitives.tsx';

export const CompressPage: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'context' | 'conversation'>('context');

  const sampleContext = `# Enterprise SaaS Platform Architecture Specification
We are building a multi-tenant B2B analytics platform for supply chain tracking.
Requirement: The system must support real-time ingestion of GPS telemetry via MQTT and WebSocket.
Requirement: Must achieve 99.99% uptime with multi-region failover.
Constraint: We cannot use external third-party proprietary mapping APIs due to regulatory data sovereignty.
Constraint: All database queries must complete in under 50 milliseconds at the 99th percentile.
Decision: We decided to use TimescaleDB on PostgreSQL rather than raw MongoDB for time-series aggregation.
Decision: Selected Go for the ingestion microservice and TypeScript with Node.js for the REST API gateway.
Current State: Phase 1 database schema is deployed to staging. Ingestion endpoint is receiving mock sensor events.
Next Task: Implement JWT validation and tenant rate-limiting middleware in the Go proxy.`;

  const sampleConversation = `User: Hi, can you help us design our user onboarding funnel?
Assistant: Certainly! I'd love to help. What are the key activation steps?
User: We need them to sign up with Google or Email, invite at least 1 teammate, and connect their GitHub repo.
Assistant: Understood. Should we allow skipping the teammate invite step?
User: Yes, skipping teammate invite is allowed, but GitHub connection is mandatory to finish onboarding.
Assistant: Great. What about authentication constraints?
User: We decided to enforce two-factor authentication (2FA) for all team workspaces.
Assistant: Status check: Where is the project currently?
User: Currently the signup screen is built, but GitHub OAuth callback and 2FA SMS verification are pending.
Assistant: Got it. What should we tackle right now?
User: Next task is to write the GitHub OAuth callback controller and state verification token.`;

  const [inputText, setInputText] = useState(sampleContext);
  const [targetModel, setTargetModel] = useState<AIModel>('claude');
  const [compressionLevel, setCompressionLevel] = useState<'balanced' | 'maximum'>('balanced');
  const [preserveDecisions, setPreserveDecisions] = useState(true);
  const [preserveRequirements, setPreserveRequirements] = useState(true);

  const [loading, setLoading] = useState(false);
  const [compressedResult, setCompressedResult] = useState<{
    compressedText: string;
    originalTokens: number;
    compressedTokens: number;
    tokensSaved: number;
    reductionPercentage: number;
    reasons: string[];
  } | null>(null);

  const [copied, setCopied] = useState(false);

  const handleTabChange = (tab: 'context' | 'conversation') => {
    setActiveTab(tab);
    setInputText(tab === 'context' ? sampleContext : sampleConversation);
    setCompressedResult(null);
  };

  const handleCompress = async () => {
    if (!inputText.trim()) {
      toast('Enter context to compress', 'error');
      return;
    }

    setLoading(true);
    try {
      const endpoint = activeTab === 'context' ? '/api/compress' : '/api/compress-conversation';
      const body =
        activeTab === 'context'
          ? {
              context: inputText,
              targetModel,
              options: {
                preserveDecisions,
                preserveRequirements,
                compressionLevel,
              },
            }
          : {
              conversation: inputText,
              targetModel,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json() as any;
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to compress');
      }

      setCompressedResult(data.data);
      toast('Context compressed');
    } catch (e: any) {
      toast(e.message || 'Compression error', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!compressedResult) return;
    navigator.clipboard.writeText(compressedResult.compressedText);
    setCopied(true);
    toast('Copied compressed memory');
    setTimeout(() => setCopied(false), 1800);
  };

  const liveTokenCount = calculateTokens(inputText, targetModel).estimatedTokens;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        title="Compress long AI context"
        description="Condense specifications, documents, and multi-turn chat logs into compact operational memory."
        actions={
          <SegmentedControl
            ariaLabel="Compression mode"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: 'context', label: 'Documents & specs' },
              { value: 'conversation', label: 'Conversation log' },
            ]}
          />
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Input Panel */}
        <section className={`${panelClass} overflow-hidden`}>
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <select
                aria-label="Target model"
                value={targetModel}
                onChange={e => setTargetModel(e.target.value as AIModel)}
                className={`${fieldBaseClass} w-auto h-8 px-2.5 text-xs font-medium`}
              >
                <option value="claude">Claude</option>
                <option value="chatgpt">ChatGPT</option>
                <option value="gemini">Gemini</option>
                <option value="deepseek">DeepSeek</option>
              </select>

              {activeTab === 'context' && (
                <select
                  aria-label="Compression level"
                  value={compressionLevel}
                  onChange={e => setCompressionLevel(e.target.value as 'balanced' | 'maximum')}
                  className={`${fieldBaseClass} w-auto h-8 px-2.5 text-xs font-medium`}
                >
                  <option value="balanced">Balanced compression</option>
                  <option value="maximum">Maximum compression</option>
                </select>
              )}
            </div>

            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              {liveTokenCount.toLocaleString()} tokens
            </span>
          </div>

          <div className="p-5 space-y-4">
            <textarea
              rows={13}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              aria-label={activeTab === 'context' ? 'Source document or spec' : 'Conversation transcript'}
              placeholder={
                activeTab === 'context'
                  ? 'Paste architecture documents, product specs, or background context...'
                  : 'Paste multi-turn conversation (User: ... Assistant: ...)'
              }
              className={`${fieldBaseClass} p-3.5 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50 min-h-[260px]`}
            />

            {activeTab === 'context' && (
              <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={preserveRequirements}
                    onChange={e => setPreserveRequirements(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  <span>Preserve requirements</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={preserveDecisions}
                    onChange={e => setPreserveDecisions(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  <span>Preserve decisions</span>
                </label>
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/30">
            <Button
              size="lg"
              className="w-full"
              loading={loading}
              disabled={!inputText.trim()}
              onClick={handleCompress}
            >
              {loading ? 'Compressing context...' : 'Compress context'}
            </Button>
          </div>
        </section>

        {/* Output Panel */}
        <section className={`${panelClass} min-h-[480px] flex flex-col`}>
          {loading ? (
            <div className="p-5 sm:p-6 space-y-6 flex-1">
              <div className="flex items-center justify-between pb-5 border-b border-[var(--border-default)]">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-7 w-40" />
                </div>
                <Skeleton className="h-6 w-24" />
              </div>
              <OutputSkeleton lines={9} />
            </div>
          ) : compressedResult ? (
            <div className="tw-enter flex flex-col flex-1">
              <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-muted)]">Reduction</p>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="text-2xl font-semibold tracking-tight text-[var(--accent-text)] tabular-nums">
                      −{compressedResult.reductionPercentage}%
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {compressedResult.tokensSaved.toLocaleString()} tokens saved
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm tabular-nums">
                  <span className="text-[var(--text-muted)] line-through">
                    {compressedResult.originalTokens.toLocaleString()}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                  <span className="font-semibold text-[var(--text-primary)]">
                    {compressedResult.compressedTokens.toLocaleString()} tokens
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5 flex-1">
                <textarea
                  rows={11}
                  value={compressedResult.compressedText}
                  readOnly
                  aria-label="Compressed output"
                  className={`${fieldBaseClass} p-3.5 font-mono text-[13px] leading-relaxed bg-[var(--bg-subtle)]/50`}
                />

                {compressedResult.reasons.length > 0 && (
                  <div className="space-y-1.5">
                    <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                      Compression notes
                    </h2>
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {compressedResult.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[var(--accent)] select-none">·</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] flex justify-end">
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
                  {copied ? 'Copied' : 'Copy compressed memory'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                title="Compressed memory appears here"
                description="Turn up to 50,000 tokens of raw specs or chat history into a structured snapshot."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
