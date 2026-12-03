import React, { useId, useState } from "react";
import { MonthlyCodingLog, WeeklyDayLog } from "../types/career";

export const ReadinessRing: React.FC<{
  score: number | null;
  size?: number;
}> = ({ score, size = 128 }) => {
  const gradId = useId();
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const safeScore = score ?? 0;
  const clamped = Math.min(100, Math.max(0, safeScore));
  const offset = c - (clamped / 100) * c;

  const tierLabel =
    score === null
      ? "Needs data"
      : clamped >= 75
        ? "Strong"
        : clamped >= 45
          ? "Building"
          : "Early stage";

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={
        score === null
          ? "Career readiness data not yet available"
          : `Calculated career readiness index: ${score} out of 100 (${tierLabel})`
      }
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="55%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={stroke}
        />
        {score !== null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white leading-none">
          {score === null ? "—" : score}
        </span>
        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1">
          {tierLabel}
        </span>
      </div>
    </div>
  );
};

export interface ReadinessDimensionItem {
  label: string;
  score: number | null;
  detail: string;
}

export const CareerDimensionsBreakdown: React.FC<{
  dimensions: ReadinessDimensionItem[];
}> = ({ dimensions }) => {
  return (
    <div className="space-y-3" role="img" aria-label="Career readiness dimensions breakdown">
      {dimensions.map((dim) => {
        const hasVal = dim.score !== null;
        const pct = hasVal ? Math.min(100, Math.max(0, Math.round(dim.score!))) : 0;
        const barColor =
          pct >= 75
            ? "bg-emerald-500"
            : pct >= 45
              ? "bg-blue-500"
              : "bg-amber-500";
        return (
          <div key={dim.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0 flex items-center gap-2">
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {dim.label}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
                  · {dim.detail}
                </span>
              </div>
              <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                {hasVal ? `${pct}%` : "No data"}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
              {hasVal ? (
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              ) : (
                <div className="h-full w-full border border-dashed border-slate-300 dark:border-slate-700 rounded-full" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const AcademicTrendChart: React.FC<{
  data: { label: string; valuePct: number }[];
}> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="p-6 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
        Data not available — enter subject marks to visualize academic performance.
      </div>
    );
  }

  return (
    <div className="space-y-3" role="img" aria-label="Academic percentage comparison chart">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Strong (75%+)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" aria-hidden="true" />
            On track (55–74%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
            Focus (&lt;55%)
          </span>
        </div>
        <span className="font-mono-num">Benchmark: 75%</span>
      </div>

      <div className="relative space-y-2.5 pt-1">
        {/* 75% benchmark vertical marker */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-0 bottom-0 border-l border-dashed border-slate-300 dark:border-slate-700 pointer-events-none"
          style={{ left: "75%" }}
        />
        {data.map((item, idx) => {
          const clamped = Math.min(100, Math.max(0, item.valuePct));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={`${item.label}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`p-2 -mx-2 rounded-lg transition-colors ${
                isHovered ? "bg-slate-50 dark:bg-slate-800/40" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3 text-xs mb-1">
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.label}
                </span>
                <span
                  className={`font-mono-num font-semibold shrink-0 ${
                    clamped >= 75
                      ? "text-emerald-600 dark:text-emerald-400"
                      : clamped >= 55
                        ? "text-blue-600 dark:text-cyan-300"
                        : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {item.valuePct}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    clamped >= 75
                      ? "bg-emerald-500"
                      : clamped >= 55
                        ? "bg-blue-500"
                        : "bg-amber-500"
                  }`}
                  style={{ width: `${Math.round(clamped)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CodingMonthlyChart: React.FC<{
  history: MonthlyCodingLog[];
}> = ({ history }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (history.length === 0) {
    return (
      <div className="p-6 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
        Data not available — log monthly coding activity below to see trends.
      </div>
    );
  }
  const maxSolved = Math.max(10, ...history.map((h) => h.problemsSolved));
  const selected = activeIdx !== null ? history[activeIdx] : history[history.length - 1];

  return (
    <div className="space-y-3" role="img" aria-label="Monthly coding problems solved chart">
      {selected && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800">
          <span className="font-semibold text-slate-900 dark:text-white">
            {selected.month} Snapshot
          </span>
          <div className="flex items-center gap-4 font-mono-num text-[11px] text-slate-600 dark:text-slate-300">
            <span>
              <strong className="text-blue-600 dark:text-cyan-300">
                {selected.problemsSolved}
              </strong>{" "}
              solved
            </span>
            <span>
              <strong className="text-slate-900 dark:text-white">
                {selected.codingHours}h
              </strong>{" "}
              coded
            </span>
            <span>
              <strong className="text-violet-600 dark:text-violet-300">
                {selected.contests}
              </strong>{" "}
              contests
            </span>
          </div>
        </div>
      )}

      <div className="relative h-44 pt-5 px-2 flex items-end gap-2 sm:gap-3 border-b border-slate-200 dark:border-slate-800">
        {/* Horizontal subtle gridlines */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-5 bottom-6 flex flex-col justify-between pointer-events-none"
        >
          <div className="border-t border-dashed border-slate-200 dark:border-slate-800/80" />
          <div className="border-t border-dashed border-slate-200 dark:border-slate-800/80" />
          <div className="border-t border-dashed border-slate-200 dark:border-slate-800/80" />
        </div>

        {history.map((m, idx) => {
          const hPct = Math.max(8, Math.round((m.problemsSolved / maxSolved) * 100));
          const isActive = activeIdx === idx;
          return (
            <button
              key={`${m.month}-${idx}`}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              className="relative z-10 flex-1 flex flex-col items-center gap-1.5 h-full justify-end group focus:outline-none"
            >
              <span
                className={`font-mono-num text-[11px] font-semibold transition-colors ${
                  isActive
                    ? "text-blue-600 dark:text-cyan-300"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {m.problemsSolved}
              </span>
              <div className="w-full max-w-[40px] bg-slate-100 dark:bg-slate-800/80 rounded-t-md h-28 flex items-end overflow-hidden border border-transparent group-hover:border-blue-500/40 transition-colors">
                <div
                  className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-md transition-all duration-300"
                  style={{ height: `${hPct}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {m.month}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const WeeklyLearningChart: React.FC<{
  logs: WeeklyDayLog[];
  dailyTargetHours: number;
}> = ({ logs, dailyTargetHours }) => {
  const [hoveredDay, setHoveredDay] = useState<WeeklyDayLog | null>(null);
  const safeTarget = Math.max(0.5, dailyTargetHours || 2);
  const maxHours = Math.max(safeTarget * 1.15, ...logs.map((l) => l.hours), 1);
  const targetLineBottomPct = Math.min(95, Math.max(10, Math.round((safeTarget / maxHours) * 100)));

  return (
    <div className="space-y-2.5" role="img" aria-label="Weekly learning hours activity chart">
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          {hoveredDay ? (
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {hoveredDay.day}:{" "}
              <span className="font-mono-num font-semibold text-blue-600 dark:text-cyan-300">
                {hoveredDay.hours}h
              </span>{" "}
              logged
            </span>
          ) : (
            <span>Hover a bar for daily hours</span>
          )}
        </span>
        <span className="font-mono-num">Target: {safeTarget}h/day</span>
      </div>

      <div className="relative flex items-end gap-2 sm:gap-2.5 h-36 pt-4">
        {/* Daily Target Dashed Line positioned relative to bar track */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-6 h-24 pointer-events-none"
        >
          <div
            className="absolute inset-x-0 border-t border-dashed border-emerald-500/60"
            style={{ bottom: `${targetLineBottomPct}%` }}
          />
        </div>

        {logs.map((log) => {
          const pct = Math.max(log.hours > 0 ? 10 : 4, Math.round((log.hours / maxHours) * 100));
          const metTarget = log.hours >= safeTarget;
          return (
            <div
              key={log.day}
              onMouseEnter={() => setHoveredDay(log)}
              onMouseLeave={() => setHoveredDay(null)}
              className="relative z-10 flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
            >
              <span className="font-mono-num text-[11px] text-slate-600 dark:text-slate-300">
                {log.hours > 0 ? `${log.hours}h` : "0"}
              </span>
              <div className="w-full max-w-[30px] bg-slate-100 dark:bg-slate-800/90 rounded-t-md h-24 flex items-end overflow-hidden border border-transparent group-hover:border-slate-400 dark:group-hover:border-slate-600 transition-colors">
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${
                    metTarget
                      ? "bg-emerald-500"
                      : log.hours > 0
                        ? "bg-blue-500"
                        : "bg-slate-300 dark:bg-slate-700"
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {log.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
