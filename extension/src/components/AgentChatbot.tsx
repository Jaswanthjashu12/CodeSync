import {
  Bot,
  ExternalLink,
  Globe,
  Loader2,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askAICoach } from '../services/sync';
import type { CoachChatHistoryTurn, CoachSourceLink } from '../types';
import { Card, CardHeader } from './ui/Card';

export interface AgentChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sourceLabel?: string;
  toolsUsed?: string[];
  sources?: CoachSourceLink[];
  followUpPrompts?: string[];
}

const CHAT_STORAGE_KEY = 'codesync_agent_chat_history_v1';

const AGENT_QUICK_PROMPTS = [
  'What should I study today?',
  "What is Dijkstra's algorithm?",
  "Explain Kadane's algorithm and pitfalls",
  'Search Two Sum on LeetCode',
  'Why am I weak in Sliding Window?',
  'Java HashMap internal working',
];

function renderFormattedLine(line: string, lineIdx: number) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <span key={lineIdx}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-cyan-200"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}

function FormattedAgentText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <div className="min-w-0 flex-1">{renderFormattedLine(trimmed.slice(2), i)}</div>
            </div>
          );
        }
        return <p key={i}>{renderFormattedLine(line, i)}</p>;
      })}
    </div>
  );
}

function sourceBadgeLabel(kind: CoachSourceLink['kind']): string {
  switch (kind) {
    case 'leetcode':
      return 'LeetCode';
    case 'roadmap':
      return 'Roadmap';
    case 'stackoverflow':
      return 'StackOverflow';
    case 'github':
      return 'GitHub';
    default:
      return 'Web';
  }
}

export function AgentChatbot({
  variant = 'inline',
  onClose,
}: {
  variant?: 'inline' | 'drawer';
  onClose?: () => void;
}) {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<AgentChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AgentChatMessage[];
        if (Array.isArray(parsed)) return parsed.slice(-20);
      }
    } catch {
      // Ignore storage read failure
    }
    return [];
  });
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage write failure
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function submitQuestion(promptText: string) {
    const clean = promptText.trim();
    if (!clean || asking) return;
    setChatError(null);
    setAsking(true);

    const historyPayload: CoachChatHistoryTurn[] = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userMsg: AgentChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');

    try {
      let resp;
      try {
        resp = await askAICoach(clean, historyPayload);
      } catch {
        // Automatic single retry handles Render free-tier cold start seamlessly
        await new Promise((r) => setTimeout(r, 1500));
        resp = await askAICoach(clean, historyPayload);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: resp.reply,
          sourceLabel: resp.source === 'gemini' ? 'Gemini AI Agent' : 'AI Search Agent',
          toolsUsed: resp.toolsUsed,
          sources: resp.sources,
          followUpPrompts: resp.followUpPrompts,
        },
      ]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI Search Agent.');
    } finally {
      setAsking(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setChatError(null);
    try {
      sessionStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  const content = (
    <div className={`flex flex-col ${variant === 'drawer' ? 'h-full' : ''}`}>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {AGENT_QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => submitQuestion(p)}
              disabled={asking}
              className="rounded-full border border-borderSubtle bg-canvas px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-200 disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>

        <div
          ref={scrollRef}
          className={`space-y-3 overflow-y-auto rounded-xl border border-borderSubtle bg-canvas p-3.5 ${
            variant === 'drawer' ? 'h-[calc(100vh-270px)] min-h-[260px]' : 'max-h-96 min-h-[180px]'
          }`}
        >
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-2 text-center text-xs text-slate-400">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-cyan-300">
                <Globe className="h-4 w-4" />
              </div>
              <p className="font-medium text-slate-200">
                Search anything — DSA, LeetCode problems, Java, System Design, Web topics &amp; your stats
              </p>
              <p className="max-w-md text-[11px] text-slate-400">
                Combines your live LeetCode profile, 120-Day Antigravity Roadmap, LeetCode problem specs, and live web search.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-2xl px-3.5 py-2.5 text-xs ${
                    m.role === 'user'
                      ? 'bg-accent text-white'
                      : 'border border-borderSubtle bg-surface text-slate-200'
                  }`}
                >
                  {m.role === 'user' ? m.text : <FormattedAgentText text={m.text} />}
                </div>

                {m.role === 'assistant' ? (
                  <div className="mt-1.5 flex max-w-2xl flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {m.sourceLabel ? (
                        <span className="text-[10px] font-medium text-slate-500">
                          {m.sourceLabel}
                        </span>
                      ) : null}
                      {(m.toolsUsed ?? []).map((tool) => (
                        <span
                          key={tool}
                          className="rounded border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] text-indigo-300"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>

                    {(m.sources ?? []).length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources!.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2 py-1 text-[10px] text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
                          >
                            <span className="font-semibold text-cyan-300">
                              [{sourceBadgeLabel(src.kind)}]
                            </span>
                            <span className="max-w-[200px] truncate">{src.title}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    ) : null}

                    {(m.followUpPrompts ?? []).length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {m.followUpPrompts!.map((fp) => (
                          <button
                            key={fp}
                            type="button"
                            onClick={() => submitQuestion(fp)}
                            disabled={asking}
                            className="rounded-md border border-cyan-500/25 bg-cyan-500/5 px-2 py-0.5 text-[10px] text-cyan-200 hover:bg-cyan-500/15 disabled:opacity-50"
                          >
                            ↳ {fp}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>

        {chatError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {chatError}
          </div>
        ) : null}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(question);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Search anything: DSA, LeetCode problem, Java, web topic, or your stats..."
              className="w-full rounded-xl border border-borderSubtle bg-canvas py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-cyan-500/60"
            />
          </div>
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Ask Agent
          </button>
        </form>
      </div>
    </div>
  );

  if (variant === 'drawer') {
    return (
      <div className="flex h-full flex-col bg-surface">
        <div className="flex items-center justify-between border-b border-borderSubtle px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">CodeSync AI Search Agent</h3>
              <p className="text-[11px] text-slate-400">
                Search anything across Web, LeetCode, Roadmap &amp; your telemetry
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 ? (
              <button
                type="button"
                onClick={clearConversation}
                title="Clear chat"
                className="rounded-lg border border-borderSubtle bg-canvas p-1.5 text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            ) : null}
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Agent"
                className="rounded-lg border border-borderSubtle bg-canvas p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
        {content}
      </div>
    );
  }

  return (
    <Card className="border-cyan-500/25">
      <CardHeader
        title="AI Search & Coding Agent"
        subtitle="Ask anything — searches your stats, 120-Day Curriculum, live LeetCode problems & web knowledge"
        icon={<Bot className="h-4 w-4 text-cyan-300" />}
        action={
          messages.length > 0 ? (
            <button
              type="button"
              onClick={clearConversation}
              className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-canvas px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Clear Chat
            </button>
          ) : null
        }
      />
      {content}
    </Card>
  );
}
