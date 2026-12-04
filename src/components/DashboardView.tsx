import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Code2,
  Cpu,
  Flame,
  FolderGit2,
  PlusCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { CareerOSState, ModuleId } from "../types/career";
import { ComputedCareerMetrics } from "../utils/careerMetrics";
import { buildPersonalizedSummary } from "../utils/careerIntelligence";
import {
  CareerDimensionsBreakdown,
  ReadinessDimensionItem,
  ReadinessRing,
  WeeklyLearningChart,
} from "./Charts";
import { EmptyStateCard } from "./ui/StateFeedback";
import { CareerOSSection } from "./CareerOSSection";

interface DashboardViewProps {
  state: CareerOSState;
  metrics: ComputedCareerMetrics;
  onToggleDailyTask: (taskId: string) => void;
  onNavigate: (module: ModuleId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  metrics,
  onToggleDailyTask,
  onNavigate,
}) => {
  const firstName = state.profile.name.trim().split(" ")[0] || "Student";
  const personalSummary = buildPersonalizedSummary(state);

  const academicGaugePct =
    metrics.academicMetrics.overallPercentage !== null
      ? Math.round(metrics.academicMetrics.overallPercentage)
      : metrics.academicMetrics.latestCgpa !== null
        ? Math.round((metrics.academicMetrics.latestCgpa / 10) * 100)
        : null;

  const codingGaugePct = metrics.codingMetrics.hasData
    ? Math.min(
        100,
        Math.round(
          ((metrics.codingMetrics.leetcodeSolved ?? 0) / 150) * 70 +
            (metrics.codingMetrics.githubVerified ? 30 : 0)
        )
      )
    : null;

  const projectGaugePct =
    state.projects.length > 0
      ? Math.min(100, Math.round((metrics.completedProjectsCount / 3) * 100))
      : null;

  const dimensions: ReadinessDimensionItem[] = [
    {
      label: "Academics",
      score: academicGaugePct,
      detail:
        metrics.academicMetrics.overallPercentage !== null
          ? `${metrics.academicMetrics.overallPercentage}% avg`
          : metrics.academicMetrics.latestCgpa !== null
            ? `${metrics.academicMetrics.latestCgpa} CGPA`
            : "Add marks",
    },
    {
      label: "Skill Alignment",
      score: metrics.skillGapReport.alignmentPct,
      detail: `${metrics.totalTrackedSkills} tracked`,
    },
    {
      label: "Coding & DSA",
      score: codingGaugePct,
      detail:
        metrics.codingMetrics.leetcodeSolved !== null
          ? `${metrics.codingMetrics.leetcodeSolved} solved`
          : "Add stats",
    },
    {
      label: "Projects",
      score: projectGaugePct,
      detail: `${metrics.completedProjectsCount} completed`,
    },
    {
      label: "Roadmap Progress",
      score: metrics.totalMilestones > 0 ? metrics.roadmapCompletionPct : null,
      detail: `${metrics.completedMilestones}/${metrics.totalMilestones} done`,
    },
  ];

  const todayCompletionPct =
    metrics.todayTotalCount > 0
      ? Math.round((metrics.todayCompletedCount / metrics.todayTotalCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Hero Command Surface */}
      <section className="relative overflow-hidden rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 cp-hero-grid">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {state.profile.educationLevel}
              </span>
              {state.profile.branch && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{state.profile.branch}</span>
                </>
              )}
              {state.profile.academicYear && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{state.profile.academicYear}</span>
                </>
              )}
              {state.profile.careerGoal && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-blue-600 dark:text-cyan-300">
                    Target: {state.profile.careerGoal}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight headline-balance">
              Welcome back, {firstName}.
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {personalSummary}
            </p>

            {state.profile.currentlyLearning && (
              <div className="text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                Current focus:{" "}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {state.profile.currentlyLearning}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 shrink-0 bg-slate-50/90 dark:bg-[#070B14]/85 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
            <ReadinessRing score={metrics.readinessScore} size={112} />
            <div className="space-y-2 w-full sm:w-auto">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Next Best Action
              </div>
              <button
                type="button"
                onClick={() => onNavigate("analysis")}
                className="w-full px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Analyse My Performance
              </button>
              <button
                type="button"
                onClick={() => onNavigate("agent")}
                className="w-full px-4 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap transition-colors"
              >
                Ask Career Assistant
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stale AI Analysis Alert */}
      {metrics.isPerformanceAnalysisStale && (
        <div
          role="status"
          className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Your records were updated (v{state.dataVersion}) since your last AI Performance Report (v
              {state.performanceAnalysis?.dataVersionAtAnalysis}). Refresh your analysis so guidance reflects your latest progress.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("analysis")}
            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold whitespace-nowrap transition-colors"
          >
            Refresh AI Analysis
          </button>
        </div>
      )}

      {/* Tier 1: 4 Primary Intelligence Pillars */}
      <section aria-label="Core Career Pillars" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Academic Performance */}
        <button
          type="button"
          onClick={() => onNavigate("academics")}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Academic Performance
            </span>
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
          </div>
          {metrics.academicMetrics.hasData ? (
            <div className="space-y-2 w-full">
              <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
                {metrics.academicMetrics.overallPercentage !== null
                  ? `${metrics.academicMetrics.overallPercentage}%`
                  : metrics.academicMetrics.latestCgpa !== null
                    ? `${metrics.academicMetrics.latestCgpa} CGPA`
                    : `${metrics.academicMetrics.semesterCount} Sem`}
              </div>
              {academicGaugePct !== null && (
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, academicGaugePct))}%` }}
                  />
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {metrics.academicMetrics.subjectCount} subject(s)
                {metrics.academicMetrics.latestCgpa !== null
                  ? ` · CGPA ${metrics.academicMetrics.latestCgpa}`
                  : ""}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Data not available
              </div>
              <div className="text-xs text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 group-hover:underline">
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Add marks or SGPA
              </div>
            </div>
          )}
        </button>

        {/* 2. Coding Performance */}
        <button
          type="button"
          onClick={() => onNavigate("coding")}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Coding Performance
            </span>
            <Code2 className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
          </div>
          {metrics.codingMetrics.hasData ? (
            <div className="space-y-2 w-full">
              <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
                {metrics.codingMetrics.leetcodeSolved !== null
                  ? `${metrics.codingMetrics.leetcodeSolved} solved`
                  : `${metrics.codingMetrics.dsaTopicCount} DSA topics`}
              </div>
              {codingGaugePct !== null && (
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, codingGaugePct))}%` }}
                  />
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {metrics.codingMetrics.githubVerified
                  ? "GitHub Verified"
                  : metrics.codingMetrics.weeklyCodingHours !== null
                    ? `${metrics.codingMetrics.weeklyCodingHours}h/week manual log`
                    : "Manual coding records"}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Data not available
              </div>
              <div className="text-xs text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 group-hover:underline">
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Add coding stats
              </div>
            </div>
          )}
        </button>

        {/* 3. Technical Skills */}
        <button
          type="button"
          onClick={() => onNavigate("skills")}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Technical Skills
            </span>
            <Cpu className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
          </div>
          {metrics.totalTrackedSkills > 0 ? (
            <div className="space-y-2 w-full">
              <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
                {metrics.skillGapReport.alignmentPct !== null
                  ? `${metrics.skillGapReport.alignmentPct}% match`
                  : `${metrics.skillsAcquiredCount} tracked`}
              </div>
              {metrics.skillGapReport.alignmentPct !== null && (
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-cyan-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(4, metrics.skillGapReport.alignmentPct))}%`,
                    }}
                  />
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {metrics.skillGapReport.missingEssential.length} missing essential skill(s)
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Data not available
              </div>
              <div className="text-xs text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 group-hover:underline">
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Rate your skills
              </div>
            </div>
          )}
        </button>

        {/* 4. Projects */}
        <button
          type="button"
          onClick={() => onNavigate("projects")}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Projects
            </span>
            <FolderGit2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          </div>
          {state.projects.length > 0 ? (
            <div className="space-y-2 w-full">
              <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
                {metrics.completedProjectsCount} completed
              </div>
              {projectGaugePct !== null && (
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, projectGaugePct))}%` }}
                  />
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {metrics.activeProjectsCount} in progress · {state.projects.length} total
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Data not available
              </div>
              <div className="text-xs text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 group-hover:underline">
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Add a project
              </div>
            </div>
          )}
        </button>
      </section>

      {/* Tier 2: Compact Execution & Readiness Signals */}
      <section aria-label="Execution and Readiness Signals" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 5. Certifications */}
        <button
          type="button"
          onClick={() => onNavigate("certifications")}
          className="text-left px-4 py-3.5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-colors flex items-center gap-3.5"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Certifications
            </div>
            <div className="font-mono-num text-sm font-bold text-slate-950 dark:text-white truncate">
              {metrics.achievementsCount > 0
                ? `${metrics.achievementsCount} recorded`
                : "Data not available"}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {metrics.achievementsCount > 0
                ? state.achievements[0].title
                : "Log credentials"}
            </div>
          </div>
        </button>

        {/* 6. Roadmap Readiness */}
        <button
          type="button"
          onClick={() => onNavigate("roadmap")}
          className="text-left px-4 py-3.5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-colors flex items-center gap-3.5"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Career Roadmap
            </div>
            <div className="font-mono-num text-sm font-bold text-slate-950 dark:text-white truncate">
              {metrics.hasSufficientReadinessSignal
                ? `${metrics.roadmapCompletionPct}% complete`
                : "Data not available"}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {metrics.hasSufficientReadinessSignal
                ? `${metrics.completedMilestones}/${metrics.totalMilestones} milestones`
                : "Open 6-phase plan"}
            </div>
          </div>
        </button>

        {/* 7. Learning Consistency */}
        <button
          type="button"
          onClick={() => onNavigate("planner")}
          className="text-left px-4 py-3.5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-colors flex items-center gap-3.5"
        >
          <div className="w-9 h-9 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Learning Consistency
            </div>
            <div className="font-mono-num text-sm font-bold text-slate-950 dark:text-white truncate">
              {metrics.weeklyHoursTotal}h this week
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {state.streakDays > 0
                ? `${state.streakDays}-day streak · ${state.profile.timeAvailability.dailyHours}h/day`
                : `Target ${state.profile.timeAvailability.dailyHours}h/day`}
            </div>
          </div>
        </button>

        {/* 8. Weekly Goals */}
        <button
          type="button"
          onClick={() => onNavigate("planner")}
          className="text-left px-4 py-3.5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-colors flex items-center gap-3.5"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Weekly Goals
            </div>
            <div className="font-mono-num text-sm font-bold text-slate-950 dark:text-white truncate">
              {metrics.weeklyGoalsTotalCount > 0
                ? `${metrics.weeklyGoalsCompletedCount} / ${metrics.weeklyGoalsTotalCount} met`
                : "Data not available"}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {metrics.weeklyGoalsTotalCount > 0
                ? `${metrics.todayCompletedCount}/${metrics.todayTotalCount} tasks today`
                : "Set weekly targets"}
            </div>
          </div>
        </button>
      </section>

      {/* Main Split: Today's Execution + Analytics Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Scheduled Tasks */}
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Today&apos;s Scheduled Tasks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {state.dailyCoachNote || `Matched to ${state.profile.timeAvailability.dailyHours} hrs/day`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("planner")}
                className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                Open Planner
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {state.dailyTasks.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Daily checklist progress</span>
                  <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                    {metrics.todayCompletedCount}/{metrics.todayTotalCount} ({todayCompletionPct}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${todayCompletionPct}%` }}
                  />
                </div>
              </div>
            )}

            {state.dailyTasks.length === 0 ? (
              <EmptyStateCard
                icon={CalendarCheck}
                title="No tasks scheduled for today"
                description="Generate a realistic daily study plan sized to your daily hours or add custom tasks."
                actionLabel="Create Daily Schedule"
                onAction={() => onNavigate("planner")}
              />
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {state.dailyTasks.map((task) => (
                  <div key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleDailyTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark ${task.title} incomplete`
                          : `Mark ${task.title} complete`
                      }
                      className="mt-0.5 text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 shrink-0 transition-colors"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Circle className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          task.completed
                            ? "line-through text-slate-400 dark:text-slate-500"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                        {task.estimatedMinutes}m · {task.relatedSkill} · {task.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Analytics Column: Career Dimensions + Weekly Hours */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Readiness Signal Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Computed from your saved profile and activity
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("skills")}
                className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
              >
                View Gaps
              </button>
            </div>
            <CareerDimensionsBreakdown dimensions={dimensions} />
          </section>

          <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Logged from completed tasks &amp; study check-ins
              </p>
            </div>
            <WeeklyLearningChart
              logs={state.weeklyLogs}
              dailyTargetHours={state.profile.timeAvailability.dailyHours || 2}
            />
            <div className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between">
              <span>Weekly total logged</span>
              <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                {metrics.weeklyHoursTotal} hrs
              </span>
            </div>
          </section>
        </div>
      </div>

      <CareerOSSection compact />
    </div>
  );
};
