import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CareerOSState, ProficiencyLevel, SkillItem } from "../types/career";
import { ComputedCareerMetrics } from "../utils/careerMetrics";
import {
  NON_TECHNICAL_SKILL_OPTIONS,
  PROFICIENCY_SCORE,
  TECHNICAL_SKILL_OPTIONS,
} from "../utils/careerIntelligence";
import { analyzeSkillGapsAI } from "../services/aiClient";
import { sanitizeTextInput } from "../utils/security";
import { EmptyStateCard, SafeFormattedText, SkeletonLine } from "./ui/StateFeedback";

interface SkillsViewProps {
  state: CareerOSState;
  metrics: ComputedCareerMetrics;
  onAddSkill: (skill: SkillItem) => void;
  onUpdateSkill: (id: string, proficiency: ProficiencyLevel) => void;
  onDeleteSkill: (id: string) => void;
}

const LEVELS: ProficiencyLevel[] = [
  "Not Learned",
  "Beginner",
  "Basic",
  "Intermediate",
  "Advanced",
  "Expert",
];

type GapFilter = "All" | "Missing Essential" | "Needs Improvement" | "Strength";

export const SkillsView: React.FC<SkillsViewProps> = ({
  state,
  metrics,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
}) => {
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<"technical" | "non-technical">("technical");
  const [newProf, setNewProf] = useState<ProficiencyLevel>("Beginner");
  const [gapFilter, setGapFilter] = useState<GapFilter>("All");
  const [aiAdvice, setAiAdvice] = useState<{
    summary: string;
    prioritizedSkills: {
      skill: string;
      priorityRank: number;
      whyPrioritize: string;
      estimatedWeeks: string;
      practiceExercises: string[];
    }[];
    weeklyScheduleTip: string;
  } | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const report = metrics.skillGapReport;

  const filteredGapRows = useMemo(
    () =>
      report.rows.filter(
        (row) => gapFilter === "All" || row.status === gapFilter
      ),
    [report.rows, gapFilter]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeTextInput(newName, 80);
    if (!clean) return;
    if (state.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    onAddSkill({
      id: `sk-${Date.now()}`,
      name: clean,
      category: newKind === "non-technical" ? "Non-Technical" : "Technical",
      kind: newKind,
      proficiency: newProf,
      targetProficiency: "Intermediate",
      progressPct: PROFICIENCY_SCORE[newProf],
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    setNewName("");
  };

  const handleAskSkillAi = async () => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await analyzeSkillGapsAI({
        profile: {
          educationLevel: state.profile.educationLevel,
          branch: state.profile.branch,
          academicYear: state.profile.academicYear,
          dailyHours: state.profile.timeAvailability.dailyHours,
        },
        careerGoal: state.profile.careerGoal,
        skills: state.skills,
        targetSkillGaps: report.rows,
      });
      setAiAdvice(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not generate skill gap advice.");
    } finally {
      setLoadingAi(false);
    }
  };

  const quickPresets = [...TECHNICAL_SKILL_OPTIONS, ...NON_TECHNICAL_SKILL_OPTIONS].filter(
    (name) => !state.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            Personalized Skill Gap Analyser
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Comparing your actual recorded skills against <span className="font-semibold">{state.profile.careerGoal}</span> expectations. Updating proficiency recalculates gaps immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAskSkillAi}
          disabled={loadingAi}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          {loadingAi ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {loadingAi ? "Analyzing Sequence..." : "Get AI Learning Order"}
        </button>
      </div>

      {aiError && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
          {aiError}
        </div>
      )}

      {/* Calculated Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Existing Strengths</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {report.strengths.length}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
            {report.strengths.map((s) => s.skill).join(", ") || "None meeting target yet"}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Skills Needing Improvement</div>
          <div className="font-mono-num text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {report.needsImprovement.length}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
            {report.needsImprovement.map((s) => s.skill).join(", ") || "None"}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Missing Essential Skills</div>
          <div className="font-mono-num text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
            {report.missingEssential.length}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
            {report.missingEssential.map((s) => s.skill).join(", ") || "All covered"}
          </div>
        </div>
      </div>

      {/* Gemini AI Sequenced Skill Plan */}
      {loadingAi && (
        <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-blue-500/30 p-6 space-y-4" role="status" aria-live="polite">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-cyan-300">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Calculating optimal skill acquisition sequence...
          </div>
          <SkeletonLine className="h-4 w-3/4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SkeletonLine className="h-24 w-full" />
            <SkeletonLine className="h-24 w-full" />
          </div>
        </section>
      )}

      {aiAdvice && !loadingAi && (
        <section className="rounded-xl bg-blue-600/5 dark:bg-blue-950/20 border border-blue-500/30 p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            AI-Recommended Learning Sequence
          </div>
          <SafeFormattedText
            text={aiAdvice.summary}
            className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {aiAdvice.prioritizedSkills.map((item) => (
              <div
                key={item.skill}
                className="p-4 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
              >
                <div className="font-semibold text-slate-900 dark:text-white">
                  {item.priorityRank}. {item.skill} ·{" "}
                  <span className="font-mono-num text-blue-600 dark:text-cyan-300">
                    Est. {item.estimatedWeeks}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400">{item.whyPrioritize}</p>
                <ul className="list-disc pl-4 text-slate-700 dark:text-slate-300 space-y-0.5">
                  {item.practiceExercises.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="text-xs font-medium text-blue-700 dark:text-cyan-300">
            {aiAdvice.weeklyScheduleTip}
          </div>
        </section>
      )}

      {/* Career Skill Gap Matrix + Filter Tabs */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Required Skills Comparison ({state.profile.careerGoal})
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter skill gaps">
            {(["All", "Missing Essential", "Needs Improvement", "Strength"] as GapFilter[]).map(
              (f) => {
                const active = gapFilter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGapFilter(f)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {f}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {filteredGapRows.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            No skills in the &quot;{gapFilter}&quot; category.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredGapRows.map((row) => (
              <div
                key={row.skill}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {row.skill}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      Current: {row.currentLevel} · Target: {row.targetLevel}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      row.status === "Strength"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : row.status === "Needs Improvement"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      row.status === "Strength"
                        ? "bg-emerald-500"
                        : row.status === "Needs Improvement"
                          ? "bg-amber-500"
                          : "bg-slate-400"
                    }`}
                    style={{ width: `${row.currentScore}%` }}
                  />
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Why essential:
                    </span>{" "}
                    {row.whyEssential}
                  </div>
                  <div>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Practice / Project:
                    </span>{" "}
                    {row.practicalExercise} (Project: {row.recommendedProject})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Student's Editable Skill Matrix */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
          Your Recorded Skills (<span className="font-mono-num">{state.skills.length}</span>)
        </h2>

        <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add skill (e.g., JavaScript, Python, Communication)"
            list="preset-skill-options"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
          />
          <datalist id="preset-skill-options">
            {quickPresets.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <select
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as "technical" | "non-technical")}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
          >
            <option value="technical">Technical</option>
            <option value="non-technical">Non-Technical</option>
          </select>
          <select
            value={newProf}
            onChange={(e) => setNewProf(e.target.value as ProficiencyLevel)}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Skill
          </button>
        </form>

        {state.skills.length === 0 ? (
          <EmptyStateCard
            icon={BarChart3}
            title="No Recorded Skills Yet"
            description="Add your current technical and non-technical skills above so CareerPilot AI can compute your exact skill alignment."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.skills.map((sk) => (
              <div
                key={sk.id}
                className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {sk.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {sk.kind} · Updated {sk.lastUpdated}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`${sk.name} proficiency`}
                    value={sk.proficiency}
                    onChange={(e) => onUpdateSkill(sk.id, e.target.value as ProficiencyLevel)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteSkill(sk.id)}
                    aria-label={`Remove ${sk.name}`}
                    className="p-1.5 text-rose-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
