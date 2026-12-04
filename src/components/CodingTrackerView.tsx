import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Code2, ExternalLink, Minus, Plus, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { CodingProfileData } from "../types/career";
import { verifyGithubProfileAPI } from "../services/aiClient";
import { computeCodingMetrics } from "../utils/careerIntelligence";
import { extractSafeGithubUsername, sanitizeSafeUrl, sanitizeTextInput } from "../utils/security";
import { CodingMonthlyChart } from "./Charts";

interface CodingTrackerViewProps {
  coding: CodingProfileData;
  completedProjectsCount: number;
  onUpdateCoding: (patch: Partial<CodingProfileData>) => void;
}

export const CodingTrackerView: React.FC<CodingTrackerViewProps> = ({
  coding,
  completedProjectsCount,
  onUpdateCoding,
}) => {
  const [leetcode, setLeetcode] = useState(
    coding.leetcodeSolved !== null ? String(coding.leetcodeSolved) : ""
  );
  const [codechef, setCodechef] = useState(
    coding.codechefRating !== null ? String(coding.codechefRating) : ""
  );
  const [codeforces, setCodeforces] = useState(
    coding.codeforcesRating !== null ? String(coding.codeforcesRating) : ""
  );
  const [contests, setContests] = useState(
    coding.contestsParticipated !== null ? String(coding.contestsParticipated) : ""
  );
  const [weeklyHours, setWeeklyHours] = useState(
    coding.weeklyCodingHours !== null ? String(coding.weeklyCodingHours) : ""
  );
  const [languages, setLanguages] = useState(coding.programmingLanguages.join(", "));
  const [dsaTopics, setDsaTopics] = useState(coding.dsaTopicsCompleted.join(", "));
  const [githubInput, setGithubInput] = useState(coding.githubUrl || coding.githubUsername);

  const [monthLabel, setMonthLabel] = useState("Dec");
  const [monthSolved, setMonthSolved] = useState("");
  const [monthHours, setMonthHours] = useState("");
  const [monthContests, setMonthContests] = useState("0");

  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setLeetcode(coding.leetcodeSolved !== null ? String(coding.leetcodeSolved) : "");
    setCodechef(coding.codechefRating !== null ? String(coding.codechefRating) : "");
    setCodeforces(coding.codeforcesRating !== null ? String(coding.codeforcesRating) : "");
    setContests(coding.contestsParticipated !== null ? String(coding.contestsParticipated) : "");
    setWeeklyHours(coding.weeklyCodingHours !== null ? String(coding.weeklyCodingHours) : "");
    setLanguages(coding.programmingLanguages.join(", "));
    setDsaTopics(coding.dsaTopicsCompleted.join(", "));
    setGithubInput(coding.githubUrl || coding.githubUsername);
  }, [coding]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const parseOpt = (val: string): number | null => {
    if (!val.trim()) return null;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUname = extractSafeGithubUsername(githubInput) ?? "";
    const safeGhUrl = safeUname
      ? `https://github.com/${safeUname}`
      : sanitizeSafeUrl(githubInput) ?? "";

    onUpdateCoding({
      leetcodeSolved: parseOpt(leetcode),
      codechefRating: parseOpt(codechef),
      codeforcesRating: parseOpt(codeforces),
      contestsParticipated: parseOpt(contests),
      weeklyCodingHours: parseOpt(weeklyHours),
      programmingLanguages: languages
        .split(",")
        .map((s) => sanitizeTextInput(s, 40))
        .filter(Boolean),
      dsaTopicsCompleted: dsaTopics
        .split(",")
        .map((s) => sanitizeTextInput(s, 60))
        .filter(Boolean),
      githubUsername: safeUname,
      githubUrl: safeGhUrl,
      lastManualUpdate: new Date().toISOString().slice(0, 10),
    });
    setSavedMsg("Manual coding metrics updated.");
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedMsg(null);
      savedTimerRef.current = null;
    }, 3000);
  };

  const handleVerifyGithub = async () => {
    const uname = extractSafeGithubUsername(githubInput);
    if (!uname) {
      setVerifyFeedback("Enter a valid GitHub username or URL first.");
      return;
    }
    setVerifying(true);
    setVerifyFeedback(null);
    try {
      const snapshot = await verifyGithubProfileAPI(uname);
      onUpdateCoding({
        githubUsername: snapshot.username,
        githubUrl: snapshot.profileUrl,
        githubVerification: snapshot,
      });
      setVerifyFeedback(`Verified live from GitHub Public API (@${snapshot.username}).`);
    } catch (err) {
      setVerifyFeedback(
        err instanceof Error ? err.message : "Could not verify external GitHub profile."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleAddMonthlyLog = (e: React.FormEvent) => {
    e.preventDefault();
    const solved = Number(monthSolved);
    const hrs = Number(monthHours);
    if (!monthLabel.trim() || !Number.isFinite(solved) || !Number.isFinite(hrs)) return;
    onUpdateCoding({
      monthlyHistory: [
        ...coding.monthlyHistory,
        {
          month: sanitizeTextInput(monthLabel, 20),
          problemsSolved: Math.max(0, solved),
          codingHours: Math.max(0, hrs),
          contests: Math.max(0, Number(monthContests) || 0),
        },
      ],
    });
    setMonthSolved("");
    setMonthHours("");
  };

  const safeVerifiedProfileHref = coding.githubVerification
    ? sanitizeSafeUrl(coding.githubVerification.profileUrl)
    : null;
  const codingMetrics = computeCodingMetrics(coding);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
          <Code2 className="w-6 h-6 text-violet-600 dark:text-violet-400" aria-hidden="true" />
          Coding Performance Intelligence
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Manual platform metrics are clearly marked <span className="font-semibold">Manually Entered</span>. GitHub public data is only marked verified after a successful API response.
        </p>
      </div>

      {/* Live / Manual KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">LeetCode · Manually Entered</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {coding.leetcodeSolved ?? "Not entered"}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">CodeChef · Manually Entered</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {coding.codechefRating ?? "Not entered"}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">Codeforces · Manually Entered</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {coding.codeforcesRating ?? "Not entered"}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">Contests · Manually Entered</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {coding.contestsParticipated ?? "Not entered"}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">Projects Completed</div>
          <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
            {completedProjectsCount}
          </div>
        </div>
      </div>

      {/* Forms + Verified GitHub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveManual}
          className="lg:col-span-2 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
              Manual Coding Metrics (Editable Anytime)
            </h2>
            {coding.lastManualUpdate && (
              <span className="text-[11px] text-slate-500">
                Updated {coding.lastManualUpdate}
              </span>
            )}
          </div>
          {savedMsg && (
            <div role="status" className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-700 dark:text-emerald-200">
              {savedMsg}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">LeetCode Solved</label>
              <input type="number" min={0} value={leetcode} onChange={(e) => setLeetcode(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">CodeChef Rating</label>
              <input type="number" min={0} value={codechef} onChange={(e) => setCodechef(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Codeforces Rating</label>
              <input type="number" min={0} value={codeforces} onChange={(e) => setCodeforces(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Contests</label>
              <input type="number" min={0} value={contests} onChange={(e) => setContests(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Hours / Week</label>
              <input type="number" min={0} step="0.5" value={weeklyHours} onChange={(e) => setWeeklyHours(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Programming Languages</label>
              <input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="e.g., C++, Python, JavaScript" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">DSA Topics Completed</label>
              <input value={dsaTopics} onChange={(e) => setDsaTopics(e.target.value)} placeholder="e.g., Arrays, Trees, Graphs" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
          </div>

          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white">
            Save Coding Metrics
          </button>
        </form>

        {/* Live GitHub Integration Box */}
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            GitHub Activity Verification
          </h2>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              GitHub Username or URL
            </label>
            <input
              value={githubInput}
              onChange={(e) => setGithubInput(e.target.value)}
              placeholder="e.g., torvalds"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <button
              type="button"
              onClick={handleVerifyGithub}
              disabled={verifying}
              className="w-full py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${verifying ? "animate-spin" : ""}`} aria-hidden="true" />
              {verifying ? "Fetching GitHub Public API..." : "Verify Public GitHub Profile"}
            </button>
          </div>

          {verifyFeedback && (
            <div className="text-xs text-blue-700 dark:text-cyan-300">{verifyFeedback}</div>
          )}

          {coding.githubVerification ? (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {coding.githubVerification.sourceLabel}
                </span>
                {safeVerifiedProfileHref && (
                  <a
                    href={safeVerifiedProfileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    @{coding.githubVerification.username}
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="text-slate-700 dark:text-slate-300">
                {coding.githubVerification.publicRepos} public repos · {coding.githubVerification.followers} followers
              </div>
              {coding.githubVerification.topLanguages.length > 0 && (
                <div className="text-slate-600 dark:text-slate-400">
                  Languages: {coding.githubVerification.topLanguages.join(", ")}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No external GitHub account verified yet. CareerPilot AI never simulates GitHub activity without a live response.
            </p>
          )}
        </div>
      </div>

      {/* Monthly Coding Chart & Entry */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Monthly Coding Progress
          </h2>
          <form onSubmit={handleAddMonthlyLog} className="flex flex-wrap items-center gap-2">
            <input aria-label="Month label" value={monthLabel} onChange={(e) => setMonthLabel(e.target.value)} placeholder="Month (e.g. Dec)" className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            <input aria-label="Problems solved" type="number" min={0} value={monthSolved} onChange={(e) => setMonthSolved(e.target.value)} placeholder="Solved" className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            <input aria-label="Coding hours" type="number" min={0} step="0.5" value={monthHours} onChange={(e) => setMonthHours(e.target.value)} placeholder="Hours" className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            <input aria-label="Contests count" type="number" min={0} value={monthContests} onChange={(e) => setMonthContests(e.target.value)} placeholder="Contests" className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Log Month
            </button>
          </form>
        </div>

        <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          {codingMetrics.previousVsCurrent ? (
            <>
              <div className="flex items-center gap-2">
                {codingMetrics.previousVsCurrent.problemsDelta > 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                ) : codingMetrics.previousVsCurrent.problemsDelta < 0 ? (
                  <TrendingDown className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
                ) : (
                  <Minus className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                )}
                <span className="text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">
                    Previous vs Current Month:
                  </strong>{" "}
                  {codingMetrics.previousVsCurrent.previousMonth} ({codingMetrics.previousVsCurrent.previousSolved} solved) →{" "}
                  {codingMetrics.previousVsCurrent.currentMonth} ({codingMetrics.previousVsCurrent.currentSolved} solved)
                </span>
              </div>
              <span className="font-mono-num font-semibold text-blue-600 dark:text-cyan-300">
                {codingMetrics.previousVsCurrent.problemsDelta >= 0 ? "+" : ""}
                {codingMetrics.previousVsCurrent.problemsDelta} problems ·{" "}
                {codingMetrics.previousVsCurrent.hoursDelta >= 0 ? "+" : ""}
                {codingMetrics.previousVsCurrent.hoursDelta} hrs
              </span>
            </>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              Log at least 2 months of coding progress to compare previous vs current problem-solving velocity.
            </span>
          )}
        </div>

        <CodingMonthlyChart history={coding.monthlyHistory} />
      </div>
    </div>
  );
};
