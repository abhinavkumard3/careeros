import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  Map as MapIcon,
  Sparkles,
} from "lucide-react";
import { CareerOSState, RoadmapPhase } from "../types/career";
import { generateRoadmapAI } from "../services/aiClient";
import { EmptyStateCard, RoadmapSkeleton } from "./ui/StateFeedback";

interface RoadmapViewProps {
  state: CareerOSState;
  completionPct: number;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onReplaceRoadmap: (phases: RoadmapPhase[]) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  state,
  completionPct,
  onToggleMilestone,
  onReplaceRoadmap,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({});

  const toggleCollapse = (phaseId: string) => {
    setCollapsedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const handleRegenerateAI = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generateRoadmapAI({
        profile: state.profile,
        careerGoal: state.profile.careerGoal,
        skills: state.skills,
        coding: state.coding,
        academics: {
          currentCgpa: state.academics.currentCgpa,
          subjectCount: state.academics.subjects.length,
        },
      });
      const mapped: RoadmapPhase[] = res.phases.map((p, idx) => ({
        id: `phase-ai-${Date.now()}-${idx}`,
        phaseNumber: p.phaseNumber || idx + 1,
        title: p.title,
        description: p.description,
        estimatedDuration: p.estimatedDuration,
        skillsToAcquire: p.skillsToAcquire ?? [],
        milestones: (p.milestones ?? []).map((m, mIdx) => ({
          id: `ms-ai-${Date.now()}-${idx}-${mIdx}`,
          skillToLearn: m.skillToLearn,
          title: m.title,
          whyItMatters: m.whyItMatters,
          resources: m.resources ?? [],
          practicalTask: m.practicalTask,
          estimatedTime: m.estimatedTime,
          completed: false,
        })),
      }));
      onReplaceRoadmap(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not regenerate AI roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <MapIcon className="w-6 h-6 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
              Personalized 6-Phase Career Roadmap
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Tailored to {state.profile.careerGoal} · {state.profile.academicYear} ·{" "}
              {state.profile.timeAvailability.dailyHours} hrs/day · Overall Progress:{" "}
              <span className="font-mono-num font-semibold text-blue-600 dark:text-cyan-300">
                {completionPct}%
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleRegenerateAI}
            disabled={loading}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {loading ? "Generating 6-Phase AI Roadmap..." : "Regenerate with Gemini AI"}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, completionPct))}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <RoadmapSkeleton />
      ) : state.roadmap.length === 0 ? (
        <EmptyStateCard
          icon={MapIcon}
          title="No Career Roadmap Phases Yet"
          description={`Generate a tailored 6-phase execution roadmap aligned to ${state.profile.careerGoal} and your daily study schedule.`}
          actionLabel="Generate 6-Phase AI Roadmap"
          actionIcon={Sparkles}
          onAction={handleRegenerateAI}
        />
      ) : (
        <div className="space-y-4">
          {state.roadmap.map((phase) => {
            const doneCount = phase.milestones.filter((m) => m.completed).length;
            const totalCount = phase.milestones.length;
            const phasePct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
            const collapsed = Boolean(collapsedPhases[phase.id]);

            return (
              <section
                key={phase.id}
                className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Phase {phase.phaseNumber} · {phase.estimatedDuration}
                      {phase.skillsToAcquire.length > 0
                        ? ` · Focus: ${phase.skillsToAcquire.join(", ")}`
                        : ""}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      {phase.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {phase.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-mono-num text-xs font-semibold text-blue-600 dark:text-cyan-300">
                        {doneCount}/{totalCount} done
                      </div>
                      <div className="w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${phasePct}%` }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCollapse(phase.id)}
                      aria-expanded={!collapsed}
                      aria-label={collapsed ? `Expand ${phase.title}` : `Collapse ${phase.title}`}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                    >
                      {collapsed ? (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {!collapsed && (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 pt-1">
                    {phase.milestones.map((m) => (
                      <div key={m.id} className="py-4 flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(phase.id, m.id)}
                          aria-label={
                            m.completed
                              ? `Mark ${m.title} incomplete`
                              : `Mark ${m.title} complete`
                          }
                          className="mt-0.5 text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 shrink-0 transition-colors"
                        >
                          {m.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                          ) : (
                            <Circle className="w-5 h-5" aria-hidden="true" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                m.completed
                                  ? "line-through text-slate-400 dark:text-slate-500"
                                  : "text-slate-900 dark:text-white"
                              }`}
                            >
                              {m.title}
                            </span>
                            <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                              {m.skillToLearn} · Est. {m.estimatedTime}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            <strong className="text-slate-700 dark:text-slate-300">
                              Why it matters:
                            </strong>{" "}
                            {m.whyItMatters}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            <strong className="text-slate-700 dark:text-slate-300">
                              Practical task:
                            </strong>{" "}
                            {m.practicalTask}
                          </p>
                          {m.resources.length > 0 && (
                            <div className="text-xs text-blue-600 dark:text-cyan-400">
                              Resources:{" "}
                              {m.resources.map((r) => `${r.title} (${r.provider})`).join(" · ")}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
