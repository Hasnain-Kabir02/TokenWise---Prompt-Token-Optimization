import React, { useState } from 'react';
import {
  Layers,
  MessageSquare,
  Copy,
  Check,
  RotateCcw,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
  Sliders,
  FileText
} from 'lucide-react';
import { AIModel } from '../../types/index.ts';
import { calculateTokens } from '../../lib/tokens/counter.ts';
import { useToast } from '../ui/Toast.tsx';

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
      toast('Please enter context to compress', 'error');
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

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to compress');
      }

      setCompressedResult(data.data);
      toast('Context successfully compressed!');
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
    toast('Copied compressed context!');
    setTimeout(() => setCopied(false), 2000);
  };

  const liveTokenCount = calculateTokens(inputText, targetModel).estimatedTokens;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-cyan-500" />
            Context & Conversation Compressor
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Condense large documents, specs, and multi-turn chat logs into structured, high-density project memory.
          </p>
        </div>

        {/* Tab Picker */}
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
          <button
            onClick={() => handleTabChange('context')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'context'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Context Compressor</span>
          </button>
          <button
            onClick={() => handleTabChange('conversation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'conversation'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Conversation Compressor</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Side: Input Text */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs">
            <label className="font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
              {activeTab === 'context' ? 'Paste Large Context / Spec' : 'Paste Multi-Turn AI Conversation'}
            </label>
            <span className="font-mono text-zinc-500 font-bold">{liveTokenCount} tokens</span>
          </div>

          <textarea
            rows={12}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={
              activeTab === 'context'
                ? 'Paste large architecture documents, product specs, or background data...'
                : 'Paste chat log: User: ... Assistant: ...'
            }
            className="w-full p-3.5 text-xs font-mono rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 leading-relaxed"
          />

          {/* Options */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={preserveRequirements}
                onChange={e => setPreserveRequirements(e.target.checked)}
                className="rounded text-cyan-600"
              />
              <span>Preserve Requirements</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={preserveDecisions}
                onChange={e => setPreserveDecisions(e.target.checked)}
                className="rounded text-cyan-600"
              />
              <span>Preserve Decisions</span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={loading || !inputText.trim()}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-cyan-600/20 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin" />
                <span>Compressing Context...</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4" />
                <span>Compress Context</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Structured Compression Result (Section 14 & 15) */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-sm min-h-[460px] flex flex-col justify-between space-y-4">
          {compressedResult ? (
            <div className="space-y-4">
              {/* Savings Banner */}
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block">
                    Compression Achieved
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                      {compressedResult.reductionPercentage}% reduction
                    </span>
                    <span className="text-xs text-zinc-500">
                      ({compressedResult.tokensSaved} tokens saved)
                    </span>
                  </div>
                </div>

                <div className="text-right text-xs font-mono">
                  <span className="text-zinc-400 block text-[10px]">BEFORE → AFTER</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    {compressedResult.originalTokens} →{' '}
                    <span className="text-cyan-600 dark:text-cyan-400">
                      {compressedResult.compressedTokens}
                    </span>
                  </span>
                </div>
              </div>

              {/* Compressed Output */}
              <div className="relative">
                <textarea
                  rows={11}
                  value={compressedResult.compressedText}
                  readOnly
                  className="w-full p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed focus:outline-none"
                />
              </div>

              {/* Reasoning */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300 block">
                  Compression Strategy:
                </span>
                <ul className="text-[11px] text-zinc-500 space-y-0.5">
                  {compressedResult.reasons.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard' : 'Copy Compressed Memory'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center my-auto py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Context Compression Workbench
              </h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Transform up to 50,000 tokens of raw documents or conversation logs into a clean, operational snapshot.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
