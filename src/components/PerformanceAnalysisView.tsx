import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CareerOSState, PersonalPerformanceAnalysisReport } from "../types/career";
import { runPerformanceAnalysisAI } from "../services/aiClient";
import { buildCompactStudentContext, ComputedCareerMetrics } from "../utils/careerMetrics";
import {
  AnalysisReportSkeleton,
  EmptyStateCard,
  SafeFormattedText,
} from "./ui/StateFeedback";

interface PerformanceAnalysisViewProps {
  state: CareerOSState;
  metrics: ComputedCareerMetrics;
  onSaveAnalysis: (
    report: Omit<PersonalPerformanceAnalysisReport, "generatedAt" | "dataVersionAtAnalysis">
  ) => void;
}

type ReportCategory = "all" | "academics_coding" | "skills_projects" | "strategy";

const SECTION_ORDER: Array<{
  key: keyof PersonalPerformanceAnalysisReport["sections"];
  label: string;
  group: Exclude<ReportCategory, "all">;
}> = [
  { key: "academicPerformance", label: "1. Academic Performance", group: "academics_coding" },
  { key: "codingDevelopment", label: "2. Coding Development", group: "academics_coding" },
  { key: "technicalSkills", label: "3. Technical Skills", group: "skills_projects" },
  { key: "nonTechnicalSkills", label: "4. Non-Technical Skills", group: "skills_projects" },
  {
    key: "projectQuality",
    label: "5. Project Quality & Practical Experience",
    group: "skills_projects",
  },
  { key: "careerReadiness", label: "6. Career Readiness", group: "strategy" },
  { key: "strengthsAndWeaknesses", label: "7. Strengths & Weaknesses", group: "strategy" },
  { key: "learningConsistency", label: "8. Learning Consistency", group: "academics_coding" },
  { key: "skillGaps", label: "9. Skill Gaps", group: "strategy" },
  { key: "improvementOpportunities", label: "10. Improvement Opportunities", group: "strategy" },
];

const CATEGORY_TABS: Array<{ id: ReportCategory; label: string }> = [
  { id: "all", label: "All 10 Reports" },
  { id: "academics_coding", label: "Academics & Coding" },
  { id: "skills_projects", label: "Skills & Projects" },
  { id: "strategy", label: "Strategy & Gaps" },
];

export const PerformanceAnalysisView: React.FC<PerformanceAnalysisViewProps> = ({
  state,
  metrics,
  onSaveAnalysis,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<ReportCategory>("all");

  const handleAnalyse = async () => {
    setLoading(true);
    setError(null);
    try {
      const studentContext = buildCompactStudentContext(state);
      const report = await runPerformanceAnalysisAI({ studentContext });
      onSaveAnalysis(report);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete Gemini performance analysis right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const report = state.performanceAnalysis;

  const visibleSections = useMemo(
    () =>
      SECTION_ORDER.filter(
        (item) => activeFilter === "all" || item.group === activeFilter
      ),
    [activeFilter]
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            Gemini Personal Performance Analyser
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Reads your latest saved student profile (v{state.dataVersion}) and explains the causal reasoning behind all 10 intelligence reports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAnalyse}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          )}
          {loading
            ? "Analysing Saved Records..."
            : report
              ? "Refresh Analysis"
              : "Analyse My Performance"}
        </button>
      </div>

      {metrics.isPerformanceAnalysisStale && (
        <div
          role="status"
          className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-4 flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Outdated Report Notice: This report reflects data version v
            {report?.dataVersionAtAnalysis}, while your profile is now at v{state.dataVersion}. Click{" "}
            <strong>Refresh Analysis</strong> to analyze your newest updates.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-4 text-xs text-rose-700 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <AnalysisReportSkeleton />
      ) : !report ? (
        <EmptyStateCard
          icon={Sparkles}
          title="No Personal Performance Report Generated Yet"
          description="Send your current recorded profile, marks, coding metrics, skill proficiencies, projects, and certifications to Gemini for a 10-part evidence-grounded diagnostic. Missing sections are always reported honestly without fabricated numbers."
          actionLabel="Analyse My Performance"
          actionIcon={Sparkles}
          onAction={handleAnalyse}
        />
      ) : (
        <div className="space-y-6">
          {/* Executive Summary + Metadata */}
          <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Executive Diagnostic Summary
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {new Date(report.generatedAt).toLocaleString()}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">Profile v{report.dataVersionAtAnalysis}</span>
              </div>
              <span className="font-medium text-blue-600 dark:text-cyan-300">
                Target: {state.profile.careerGoal}
              </span>
            </div>

            <SafeFormattedText
              text={report.executiveSummary}
              className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
            />

            <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
              {report.guidanceDisclaimer}
            </p>
          </section>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter performance report sections"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? "bg-blue-600 text-white border-blue-500"
                      : "bg-white dark:bg-[#0D1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 10 Structured Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {visibleSections.map(({ key, label }) => {
              const sec = report.sections[key];
              if (!sec) return null;
              return (
                <article
                  key={key}
                  className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <h2 className="font-display text-base font-bold text-slate-950 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2.5">
                      {label}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800/80 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Recorded Evidence
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                          {sec.actualRecordedData}
                        </p>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800/80 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Calculated Metrics
                        </div>
                        <p className="font-mono-num text-blue-700 dark:text-cyan-300 leading-relaxed">
                          {sec.calculatedStatistics}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        AI Assessment &amp; Causal Reasoning
                      </div>
                      <SafeFormattedText
                        text={sec.aiAssessment}
                        className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed"
                      />
                      {sec.whyConclusion && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Why:
                          </span>{" "}
                          {sec.whyConclusion}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Actionable Next Steps
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {(sec.recommendations ?? []).map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
