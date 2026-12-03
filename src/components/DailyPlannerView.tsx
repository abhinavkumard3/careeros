import React, { useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import {
  CareerOSState,
  DailyTask,
  WeeklyGoalItem,
  WeeklyReviewReport,
} from "../types/career";
import {
  ComputedCareerMetrics,
  buildCompactStudentContext,
} from "../utils/careerMetrics";
import { generateDailyPlanAI, generateWeeklyReviewAI } from "../services/aiClient";
import { sanitizeTextInput } from "../utils/security";
import { WeeklyLearningChart } from "./Charts";
import { EmptyStateCard, SafeFormattedText, SkeletonLine } from "./ui/StateFeedback";

interface DailyPlannerViewProps {
  state: CareerOSState;
  metrics: ComputedCareerMetrics;
  onToggleDailyTask: (taskId: string) => void;
  onAddDailyTask: (task: DailyTask) => void;
  onDeleteDailyTask: (taskId: string) => void;
  onRescheduleMissedTasks: () => void;
  onToggleWeeklyGoal: (goalId: string) => void;
  onAddWeeklyGoal: (goal: WeeklyGoalItem) => void;
  onReplaceAiDailyPlan: (
    tasks: DailyTask[],
    coachNote: string,
    weeklyGoals?: WeeklyGoalItem[]
  ) => void;
  onSaveWeeklyReview: (report: WeeklyReviewReport) => void;
}

const CATEGORY_OPTIONS: DailyTask["category"][] = [
  "learning",
  "exercise",
  "project",
  "career",
  "revision",
];

const CATEGORY_DOT: Record<DailyTask["category"], string> = {
  learning: "bg-blue-500",
  exercise: "bg-emerald-500",
  project: "bg-violet-500",
  career: "bg-cyan-500",
  revision: "bg-amber-500",
};

const CATEGORY_TEXT: Record<DailyTask["category"], string> = {
  learning: "text-blue-600 dark:text-blue-300",
  exercise: "text-emerald-600 dark:text-emerald-300",
  project: "text-violet-600 dark:text-violet-300",
  career: "text-cyan-600 dark:text-cyan-300",
  revision: "text-amber-600 dark:text-amber-300",
};

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({
  state,
  metrics,
  onToggleDailyTask,
  onAddDailyTask,
  onDeleteDailyTask,
  onRescheduleMissedTasks,
  onToggleWeeklyGoal,
  onAddWeeklyGoal,
  onReplaceAiDailyPlan,
  onSaveWeeklyReview,
}) => {
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskCategory, setTaskCategory] = useState<DailyTask["category"]>("learning");
  const [taskMinutes, setTaskMinutes] = useState(45);
  const [taskSkill, setTaskSkill] = useState("");
  const [showAddTask, setShowAddTask] = useState(false);

  const [goalTitle, setGoalTitle] = useState("");
  const [goalMetric, setGoalMetric] = useState("");
  const [showAddGoal, setShowAddGoal] = useState(false);

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalBudgetMinutes = Math.round(state.profile.timeAvailability.dailyHours * 60);
  const plannedMinutes = state.dailyTasks.reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const completedMinutes = state.dailyTasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const incompleteCount = state.dailyTasks.filter((t) => !t.completed).length;
  const budgetCompletionPct =
    plannedMinutes > 0 ? Math.min(100, Math.round((completedMinutes / plannedMinutes) * 100)) : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeTextInput(taskTitle, 120);
    if (!cleanTitle) return;
    onAddDailyTask({
      id: `task-${Date.now()}`,
      category: taskCategory,
      title: cleanTitle,
      description: sanitizeTextInput(taskDesc, 260) || "Focused study block.",
      estimatedMinutes: Math.min(240, Math.max(10, Number(taskMinutes) || 30)),
      relatedSkill: sanitizeTextInput(taskSkill, 60) || state.profile.careerGoal || "General",
      completed: false,
      missed: false,
      scheduledDate: todayStr,
    });
    setTaskTitle("");
    setTaskDesc("");
    setTaskSkill("");
    setShowAddTask(false);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeTextInput(goalTitle, 140);
    if (!cleanTitle) return;
    onAddWeeklyGoal({
      id: `wg-${Date.now()}`,
      title: cleanTitle,
      targetMetric: sanitizeTextInput(goalMetric, 80) || "Weekly milestone",
      completed: false,
    });
    setGoalTitle("");
    setGoalMetric("");
    setShowAddGoal(false);
  };

  const handleGenerateAiPlan = async () => {
    setError(null);
    setIsGeneratingPlan(true);
    try {
      const ctx = buildCompactStudentContext(state);
      const res = await generateDailyPlanAI({ studentContext: ctx });
      const newTasks: DailyTask[] = (res.tasks ?? []).map((t, idx) => ({
        id: `ai-task-${Date.now()}-${idx}`,
        category: t.category,
        title: sanitizeTextInput(t.title, 120),
        description: sanitizeTextInput(t.description, 260),
        estimatedMinutes: Math.min(240, Math.max(10, Number(t.estimatedMinutes) || 30)),
        relatedSkill: sanitizeTextInput(t.relatedSkill, 60),
        completed: false,
        missed: false,
        scheduledDate: todayStr,
      }));
      const newGoals: WeeklyGoalItem[] | undefined =
        Array.isArray(res.weeklyGoals) && res.weeklyGoals.length > 0
          ? res.weeklyGoals.map((g, idx) => ({
              id: `ai-wg-${Date.now()}-${idx}`,
              title: sanitizeTextInput(g.title, 140),
              targetMetric: sanitizeTextInput(g.targetMetric, 80),
              completed: false,
            }))
          : undefined;
      onReplaceAiDailyPlan(newTasks, res.coachNote, newGoals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate daily AI plan.");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleGenerateWeeklyReview = async () => {
    setError(null);
    setIsGeneratingReview(true);
    try {
      const ctx = buildCompactStudentContext(state);
      const res = await generateWeeklyReviewAI({
        studentContext: ctx,
        metrics: {
          readinessScore: metrics.readinessScore,
          roadmapCompletionPct: metrics.roadmapCompletionPct,
          weeklyHoursTotal: metrics.weeklyHoursTotal,
          todayCompletedCount: metrics.todayCompletedCount,
          todayTotalCount: metrics.todayTotalCount,
          weeklyGoalsCompletedCount: metrics.weeklyGoalsCompletedCount,
          weeklyGoalsTotalCount: metrics.weeklyGoalsTotalCount,
        },
      });
      onSaveWeeklyReview({
        ...res,
        generatedAt: new Date().toISOString(),
        dataVersionAtAnalysis: state.dataVersion,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate weekly review.");
    } finally {
      setIsGeneratingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-cyan-300">
            <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Personal Time-Budgeted Planner</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Daily &amp; Weekly Study Planner
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Budgeted for {state.profile.timeAvailability.dailyHours} hrs/day (
            <span className="font-mono-num">{totalBudgetMinutes}</span> mins) · Preferred time:{" "}
            {state.profile.timeAvailability.preferredStudyTime || "Flexible"}
            {state.profile.timeAvailability.regularCommitments
              ? ` · Around: ${state.profile.timeAvailability.regularCommitments}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleGenerateAiPlan}
            disabled={isGeneratingPlan}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            {isGeneratingPlan ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isGeneratingPlan ? "Generating Plan..." : "Generate AI Daily & Weekly Plan"}
          </button>
          <button
            type="button"
            onClick={() => setShowAddTask((v) => !v)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Custom Task
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3.5 text-xs text-rose-700 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Time Budget Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Daily Budget</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {totalBudgetMinutes} mins
          </div>
          <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
            {plannedMinutes} mins scheduled
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Tasks Completed</div>
          <div className="font-mono-num text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {metrics.todayCompletedCount}/{metrics.todayTotalCount}
          </div>
          <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
            {completedMinutes} mins finished
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Weekly Goals</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {metrics.weeklyGoalsCompletedCount}/{metrics.weeklyGoalsTotalCount}
          </div>
          <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
            {metrics.weeklyHoursTotal}h logged this week
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            Study Streak
          </div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {state.streakDays} {state.streakDays === 1 ? "day" : "days"}
          </div>
          <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
            {state.profile.timeAvailability.studyDaysPerWeek} days/wk goal
          </div>
        </div>
      </div>

      {/* Add Custom Task Drawer */}
      {showAddTask && (
        <form
          onSubmit={handleCreateTask}
          className="rounded-xl bg-white dark:bg-[#0D1424] border border-blue-500/40 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Add Custom Study Task
            </h2>
            <button
              type="button"
              onClick={() => setShowAddTask(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs text-slate-600 dark:text-slate-300">Task Title *</span>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g., Solve 3 Arrays problems & review OS chapter 2"
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-600 dark:text-slate-300">Category</span>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as DailyTask["category"])}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs text-slate-600 dark:text-slate-300">Notes / Focus</span>
              <input
                type="text"
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                placeholder="Specific chapters, bugs to fix, or exercises"
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-xs text-slate-600 dark:text-slate-300">Minutes</span>
                <input
                  type="number"
                  min={10}
                  max={240}
                  value={taskMinutes}
                  onChange={(e) => setTaskMinutes(Number(e.target.value))}
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-slate-600 dark:text-slate-300">Skill</span>
                <input
                  type="text"
                  value={taskSkill}
                  onChange={(e) => setTaskSkill(e.target.value)}
                  placeholder="DSA / DBMS"
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              Add to Planner
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Daily Tasks & Weekly Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Schedule */}
        <section className="lg:col-span-2 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Today&apos;s Scheduled Tasks
              </h2>
              {state.dailyCoachNote && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {state.dailyCoachNote}
                </p>
              )}
            </div>
            {incompleteCount > 0 && (
              <button
                type="button"
                onClick={onRescheduleMissedTasks}
                className="px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-medium text-amber-800 dark:text-amber-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                Reschedule {incompleteCount} Incomplete
              </button>
            )}
          </div>

          {state.dailyTasks.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Daily study budget completion</span>
                <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                  {completedMinutes}/{plannedMinutes} mins ({budgetCompletionPct}%)
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${budgetCompletionPct}%` }}
                />
              </div>
            </div>
          )}

          {isGeneratingPlan ? (
            <div className="space-y-3" role="status" aria-live="polite">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                >
                  <SkeletonLine className="h-4 w-2/3" />
                  <SkeletonLine className="h-3 w-full" />
                </div>
              ))}
            </div>
          ) : state.dailyTasks.length === 0 ? (
            <EmptyStateCard
              icon={CalendarCheck}
              title="No Daily Tasks Scheduled"
              description={`Add your own study tasks or generate an AI schedule sized for ${state.profile.timeAvailability.dailyHours} hours/day.`}
              actionLabel="Create Personalized Daily Plan"
              actionIcon={Sparkles}
              onAction={handleGenerateAiPlan}
            />
          ) : (
            <div className="space-y-2.5">
              {state.dailyTasks.map((task) => (
                <div
                  key={task.id}
                  className={`rounded-lg border p-3.5 flex items-start justify-between gap-3 transition-colors ${
                    task.completed
                      ? "bg-emerald-500/5 border-emerald-500/30"
                      : "bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleDailyTask(task.id)}
                    aria-pressed={task.completed}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    {task.completed ? (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span
                          className={`text-xs font-semibold ${
                            task.completed
                              ? "line-through text-slate-500 dark:text-slate-400"
                              : "text-slate-900 dark:text-white"
                          }`}
                        >
                          {task.title}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            CATEGORY_TEXT[task.category]
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT[task.category]}`}
                            aria-hidden="true"
                          />
                          {task.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {task.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {task.estimatedMinutes}m
                        </span>
                        <span>· {task.relatedSkill}</span>
                        <span>· {task.scheduledDate}</span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteDailyTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Weekly Goals + Weekly Hours */}
        <div className="space-y-6">
          <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  Weekly Goals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGoal((v) => !v)}
                className="text-xs font-medium text-blue-600 dark:text-cyan-300 hover:underline whitespace-nowrap"
              >
                + Add Goal
              </button>
            </div>

            {showAddGoal && (
              <form onSubmit={handleCreateGoal} className="space-y-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="Weekly objective..."
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={goalMetric}
                    onChange={(e) => setGoalMetric(e.target.value)}
                    placeholder="Metric (e.g. 5 problems)"
                    className="flex-1 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-medium text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {state.weeklyGoals.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No weekly goals set yet. Add a target or click Generate AI Plan.
              </p>
            ) : (
              <div className="space-y-2">
                {state.weeklyGoals.map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => onToggleWeeklyGoal(goal.id)}
                    aria-pressed={goal.completed}
                    className={`w-full text-left rounded-lg border p-3 flex items-start gap-2.5 transition-colors ${
                      goal.completed
                        ? "bg-emerald-500/5 border-emerald-500/30"
                        : "bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-medium ${
                          goal.completed
                            ? "line-through text-slate-500 dark:text-slate-400"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {goal.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Target: {goal.targetMetric}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Weekly Effort Consistency
            </h2>
            <WeeklyLearningChart
              logs={state.weeklyLogs}
              dailyTargetHours={state.profile.timeAvailability.dailyHours || 2}
            />
          </section>
        </div>
      </div>

      {/* Integrated Weekly AI Review */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Weekly AI Progress Review
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Reviews your completed tasks, missed items, and personal targets to guide next week.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateWeeklyReview}
            disabled={isGeneratingReview}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            {isGeneratingReview ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isGeneratingReview
              ? "Reviewing Week..."
              : state.weeklyReview
                ? "Refresh Weekly Review"
                : "Generate Weekly AI Review"}
          </button>
        </div>

        {metrics.isWeeklyReviewStale && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/40 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Your study records updated (v{state.dataVersion}) since this weekly review was generated. Refresh to reflect your latest tasks.
            </span>
          </div>
        )}

        {isGeneratingReview ? (
          <div className="space-y-3 pt-2" role="status" aria-live="polite">
            <SkeletonLine className="h-16 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SkeletonLine className="h-28 w-full" />
              <SkeletonLine className="h-28 w-full" />
              <SkeletonLine className="h-28 w-full" />
            </div>
          </div>
        ) : !state.weeklyReview ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click &quot;Generate Weekly AI Review&quot; whenever you want an honest summary of your wins, missed tasks, and next-week focus.
          </p>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <SafeFormattedText
                text={state.weeklyReview.executiveSummary}
                className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Wins &amp; Highlights
                </div>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {state.weeklyReview.winsAndHighlights.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Missed or Pending Focus
                </div>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {state.weeklyReview.missedOrPendingFocus.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
                  Next Week Priorities
                </div>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {state.weeklyReview.nextWeekPriorities.map((p, i) => (
                    <li key={i}>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {p.title}{" "}
                        <span className="font-mono-num text-blue-600 dark:text-cyan-300">
                          ({p.estimatedHours}h)
                        </span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">{p.actionStep}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
