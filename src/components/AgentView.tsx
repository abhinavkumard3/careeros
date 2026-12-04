import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Info,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { CareerOSState, ModuleId } from "../types/career";
import {
  ComputedCareerMetrics,
  buildCompactStudentContext,
} from "../utils/careerMetrics";
import { askCareerAgentAI } from "../services/aiClient";
import { SafeFormattedText, SkeletonLine } from "./ui/StateFeedback";

interface AgentViewProps {
  state: CareerOSState;
  metrics: ComputedCareerMetrics;
  onAppendExchange: (
    userText: string,
    reply: string,
    nextActions?: string[],
    recommendedModule?: ModuleId
  ) => void;
  onClearHistory: () => void;
  onNavigate: (module: ModuleId) => void;
}

const STARTER_PROMPTS = [
  "How am I performing academically?",
  "Which subject needs improvement?",
  "How is my coding progress?",
  "What skills should I learn next?",
  "Am I ready for an internship?",
  "How can I improve my GitHub profile?",
  "Which task should I prioritise this week?",
];

const MODULE_LABELS: Record<ModuleId, string> = {
  dashboard: "Dashboard",
  profile: "My Profile",
  academics: "Academics",
  coding: "Coding Tracker",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  analysis: "AI Performance Analysis",
  roadmap: "Career Roadmap",
  planner: "Daily Planner",
  agent: "AI Career Assistant",
  opportunities: "Opportunities",
  tracker: "Application Tracker",
  settings: "Settings",
};

export function AgentView({
  state,
  metrics,
  onAppendExchange,
  onClearHistory,
  onNavigate,
}: AgentViewProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showMobileContext, setShowMobileContext] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.agentMessages.length, isSending]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const sendPrompt = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || isSending) return;
    setError(null);
    setIsSending(true);
    if (!textOverride) setInput("");

    try {
      const ctx = buildCompactStudentContext(state);
      const res = await askCareerAgentAI({
        message: query,
        history: state.agentMessages.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        studentContext: ctx,
      });
      onAppendExchange(
        query,
        res.reply,
        res.suggestedNextActions,
        res.recommendedModule
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach AI Career Assistant."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Main Chat Panel */}
      <div className="xl:col-span-8 flex flex-col min-h-[480px] h-[calc(100vh-13rem)] lg:h-[calc(100vh-11.5rem)] rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
              <Bot className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm font-semibold text-slate-950 dark:text-white truncate">
                AI Career Assistant
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                Grounded in your live profile (v{state.dataVersion}) · Never invents missing stats
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMobileContext((v) => !v)}
              aria-expanded={showMobileContext}
              className="xl:hidden px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              Context
            </button>

            {state.agentMessages.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-rose-500/50 text-xs text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {state.agentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4 py-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Bot className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  Ask anything about your career or progress
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Your assistant checks your real recorded marks, coding stats, skills, projects, and daily tasks—and explicitly tells you when data is missing.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            state.agentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[82%] rounded-xl p-4 space-y-3 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <SafeFormattedText
                      text={msg.content}
                      className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
                    />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  )}

                  {msg.role === "assistant" &&
                    msg.suggestedNextActions &&
                    msg.suggestedNextActions.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Recommended Next Actions
                        </div>
                        <ul className="space-y-1">
                          {msg.suggestedNextActions.map((act, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                            >
                              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                                •
                              </span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {msg.role === "assistant" && (
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      {msg.recommendedModule && MODULE_LABELS[msg.recommendedModule] ? (
                        <button
                          type="button"
                          onClick={() => onNavigate(msg.recommendedModule!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600/10 hover:bg-blue-600/20 text-xs font-medium text-blue-700 dark:text-cyan-300 transition-colors whitespace-nowrap"
                        >
                          Open {MODULE_LABELS[msg.recommendedModule]}
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))
          )}

          {isSending && (
            <div className="flex gap-3 items-start" role="status" aria-live="polite">
              <div className="w-7 h-7 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
                <Bot className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="w-64 sm:w-80 rounded-xl bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                <div className="text-[11px] font-medium text-blue-600 dark:text-cyan-300">
                  Reviewing your live records...
                </div>
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-4/5" />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/10 border border-rose-500/40 p-3 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14]/70 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${state.profile.careerGoal || "your career path"}, academics, or coding...`}
            maxLength={1000}
            className="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-950 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            Ask
          </button>
        </form>
      </div>

      {/* Live Grounding Context Panel */}
      <aside
        className={`xl:col-span-4 space-y-4 ${
          showMobileContext ? "block" : "hidden xl:block"
        }`}
      >
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Live Student Context
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Every reply reads these current values directly.
            </p>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Student</dt>
              <dd className="text-slate-900 dark:text-slate-100 font-medium text-right">
                {state.profile.name || "Not provided"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Career Goal</dt>
              <dd className="text-blue-600 dark:text-cyan-300 font-medium text-right">
                {state.profile.careerGoal || "Not set"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Academics</dt>
              <dd className="font-mono-num text-slate-900 dark:text-slate-100 font-medium text-right">
                {metrics.academicMetrics.hasData
                  ? `${metrics.academicMetrics.overallPercentage ?? "N/A"}% (${metrics.academicMetrics.subjectCount} subj)`
                  : "Data not available"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Coding Stats</dt>
              <dd className="font-mono-num text-slate-900 dark:text-slate-100 font-medium text-right">
                {metrics.codingMetrics.hasData
                  ? `${state.coding.leetcodeSolved ?? 0} solved`
                  : "Data not available"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Skill Alignment</dt>
              <dd className="font-mono-num text-slate-900 dark:text-slate-100 font-medium text-right">
                {metrics.skillGapReport.alignmentPct !== null
                  ? `${metrics.skillGapReport.alignmentPct}%`
                  : "Data not available"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-slate-500 dark:text-slate-400">Readiness Score</dt>
              <dd className="font-mono-num text-slate-900 dark:text-slate-100 font-medium text-right">
                {metrics.readinessScore !== null
                  ? `${metrics.readinessScore}%`
                  : "Needs more data"}
              </dd>
            </div>
          </dl>

          <div className="pt-2 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick Questions
            </div>
            <div className="space-y-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  disabled={isSending}
                  className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
