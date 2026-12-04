import React from "react";
import { ArrowRight, Bot, Compass, Map as MapIcon, TrendingUp } from "lucide-react";

const PROBLEM_SOLUTIONS = [
  {
    block: "1. Discover",
    icon: Compass,
    color: "text-blue-600 dark:text-cyan-400 bg-blue-500/10",
    problem:
      "Students juggle disconnected advice and don't know which career fits their marks, skills, and interests.",
    solution:
      "9-step personal onboarding collects real education, subjects, skills, coding history, and goals to compute honest skill gaps and career fit.",
  },
  {
    block: "2. Roadmap",
    icon: MapIcon,
    color: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
    problem:
      "Generic internet roadmaps ignore what a student already knows, their year of study, and daily hours.",
    solution:
      "Dynamic 6-phase Career Roadmap calibrated to target role, verified skills, and available study hours with milestone-to-skill sync.",
  },
  {
    block: "3. Learn / Upskill",
    icon: TrendingUp,
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    problem:
      "Watching tutorials without execution leads to weak portfolios and stalled readiness.",
    solution:
      "Time-budgeted Daily Study Planner, Academics & Coding trackers, and Project Builder turn daily study blocks into measurable progress.",
  },
  {
    block: "4. AI Career Agent",
    icon: Bot,
    color: "text-cyan-600 dark:text-cyan-300 bg-cyan-500/10",
    problem:
      "Static chatbots give generic replies without knowing your current grades, missing skills, or recent work.",
    solution:
      "Context-aware Gemini Career Assistant and 10-part Performance Analyser read your live records and explain why each next step matters.",
  },
];

const JOURNEY_STEPS = [
  "STUDENT PROFILE",
  "CAREER DISCOVERY",
  "SKILL-GAP ANALYSIS",
  "PERSONALISED ROADMAP",
  "LEARNING ACTIVITIES",
  "PERFORMANCE TRACKING",
  "UPDATED AI GUIDANCE",
];

interface CareerOSSectionProps {
  compact?: boolean;
}

export const CareerOSSection: React.FC<CareerOSSectionProps> = ({ compact = false }) => {
  return (
    <section
      aria-labelledby="careeros-solution-heading"
      className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
    >
      <div className="space-y-1">
        <h2
          id="careeros-solution-heading"
          className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white"
        >
          How CareerPilot AI Solves CareerOS
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Four connected CareerOS building blocks operating as one continuous feedback loop around your real student data.
        </p>
      </div>

      <div className={`grid grid-cols-1 ${compact ? "md:grid-cols-2" : "sm:grid-cols-2"} gap-3.5`}>
        {PROBLEM_SOLUTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.block}
              className="rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 p-4 space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xs sm:text-sm font-bold text-slate-950 dark:text-white">
                  {item.block}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Problem:</span>{" "}
                {item.problem}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-blue-700 dark:text-cyan-300">Solution:</span>{" "}
                {item.solution}
              </p>
            </div>
          );
        })}
      </div>

      {/* Connected End-to-End Student Intelligence Loop */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Connected CareerOS Flow
        </div>
        <ol
          aria-label="CareerOS closed-loop intelligence flow"
          className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-num"
        >
          {JOURNEY_STEPS.map((step, idx) => (
            <li key={step} className="inline-flex items-center gap-1.5">
              <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-slate-800 dark:text-slate-200">
                {step}
              </span>
              {idx < JOURNEY_STEPS.length - 1 && (
                <ArrowRight className="w-3 h-3 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
