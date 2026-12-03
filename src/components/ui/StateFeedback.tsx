import React from "react";
import { LucideIcon, Sparkles } from "lucide-react";

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = "h-3 w-full" }) => (
  <div
    aria-hidden="true"
    className={`rounded-md bg-slate-200 dark:bg-slate-800/90 cp-skeleton ${className}`}
  />
);

export const AnalysisReportSkeleton: React.FC<{ label?: string }> = ({
  label = "Synthesizing your academic marks, coding metrics, skills, and project records...",
}) => (
  <div
    role="status"
    aria-live="polite"
    className="space-y-5"
  >
    <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
      <div className="flex items-center gap-2.5 text-xs font-medium text-blue-600 dark:text-cyan-300">
        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <SkeletonLine className="h-4 w-3/4" />
      <SkeletonLine className="h-3 w-full" />
      <SkeletonLine className="h-3 w-5/6" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-3.5"
        >
          <SkeletonLine className="h-5 w-1/2" />
          <SkeletonLine className="h-3 w-1/4" />
          <SkeletonLine className="h-3 w-full" />
          <SkeletonLine className="h-3 w-11/12" />
          <div className="pt-2 grid grid-cols-2 gap-2">
            <SkeletonLine className="h-10 w-full" />
            <SkeletonLine className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const RoadmapSkeleton: React.FC = () => (
  <div role="status" aria-live="polite" className="space-y-4">
    <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-2.5 text-xs font-medium text-blue-600 dark:text-cyan-300">
      <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Constructing your 6-phase personalized roadmap and milestone sequence...</span>
    </div>
    {[0, 1, 2].map((idx) => (
      <div
        key={idx}
        className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-3"
      >
        <div className="flex items-center justify-between gap-4">
          <SkeletonLine className="h-5 w-2/5" />
          <SkeletonLine className="h-4 w-20" />
        </div>
        <SkeletonLine className="h-3 w-4/5" />
        <div className="pt-2 space-y-2.5">
          <SkeletonLine className="h-10 w-full" />
          <SkeletonLine className="h-10 w-full" />
        </div>
      </div>
    ))}
  </div>
);

export const ProjectsSkeleton: React.FC = () => (
  <div role="status" aria-live="polite" className="space-y-4">
    {[0, 1].map((idx) => (
      <div
        key={idx}
        className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-3"
      >
        <SkeletonLine className="h-3 w-36" />
        <SkeletonLine className="h-5 w-1/2" />
        <SkeletonLine className="h-3 w-full" />
        <SkeletonLine className="h-3 w-2/3" />
      </div>
    ))}
  </div>
);

export const WorkspaceInitSkeleton: React.FC = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] flex">
    <div className="hidden lg:block w-64 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0A101E] p-4 space-y-4">
      <SkeletonLine className="h-9 w-full" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonLine key={i} className="h-8 w-full" />
        ))}
      </div>
    </div>
    <div className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <SkeletonLine className="h-4 w-48" />
        <SkeletonLine className="h-8 w-72" />
        <SkeletonLine className="h-4 w-2/3" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <SkeletonLine className="h-3 w-24" />
            <SkeletonLine className="h-7 w-20" />
            <SkeletonLine className="h-3 w-32" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const EmptyStateCard: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: LucideIcon;
}> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon: ActionIcon,
}) => (
  <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-dashed border-slate-300 dark:border-slate-700/80 p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3.5">
    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
      <Icon className="w-5 h-5" aria-hidden="true" />
    </div>
    <div className="space-y-1 max-w-md">
      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        {description}
      </p>
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
      >
        {ActionIcon && <ActionIcon className="w-3.5 h-3.5" aria-hidden="true" />}
        {actionLabel}
      </button>
    )}
  </div>
);

function renderInlineSpans(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono text-[11px] text-blue-700 dark:text-cyan-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export const SafeFormattedText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = "text-sm text-slate-800 dark:text-slate-200 leading-relaxed" }) => {
  if (!text) return null;
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={`ol-${keyPrefix}`} className="list-decimal pl-5 space-y-1">
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineSpans(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyPrefix}`} className="list-disc pl-5 space-y-1">
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineSpans(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems && listItems.ordered) flushList(idx);
      if (!listItems) listItems = { ordered: false, items: [] };
      listItems.items.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listItems && !listItems.ordered) flushList(idx);
      if (!listItems) listItems = { ordered: true, items: [] };
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(idx);

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <div
          key={`h-${idx}`}
          className="font-display font-semibold text-slate-950 dark:text-white pt-1"
        >
          {renderInlineSpans(headingMatch[1])}
        </div>
      );
      return;
    }

    blocks.push(<p key={`p-${idx}`}>{renderInlineSpans(line)}</p>);
  });

  flushList(lines.length);

  return <div className={`space-y-2 ${className}`}>{blocks}</div>;
};
