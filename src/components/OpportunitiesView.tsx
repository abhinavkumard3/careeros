import React, { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  ExternalLink,
  Info,
  Plus,
  Radar,
  Search,
  Send,
} from "lucide-react";
import {
  CareerOSState,
  OpportunityCategory,
  OpportunityItem,
} from "../types/career";
import { useDebounce } from "../hooks/useDebounce";
import {
  sanitizeOpportunityRecord,
  sanitizeSafeUrl,
  sanitizeTextInput,
  validateOpportunityInput,
} from "../utils/security";
import { EmptyStateCard } from "./ui/StateFeedback";

interface OpportunitiesViewProps {
  state: CareerOSState;
  onToggleBookmark: (id: string) => void;
  onAddOpportunity: (opp: OpportunityItem) => void;
  onSendToTracker: (opp: OpportunityItem) => void;
}

const CATEGORIES: ("All" | OpportunityCategory)[] = [
  "All",
  "Hackathon",
  "Coding Competition",
  "Internship",
  "Scholarship",
  "Workshop",
  "Developer Event",
  "Open Source",
];

const PAGE_SIZE = 5;

export function OpportunitiesView({
  state,
  onToggleBookmark,
  onAddOpportunity,
  onSendToTracker,
}: OpportunitiesViewProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 220);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [educationFilter, setEducationFilter] = useState<string>("All");
  const [deadlineFilter, setDeadlineFilter] = useState<string>("All");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<OpportunityCategory>("Hackathon");
  const [organiser, setOrganiser] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [requiredSkillsText, setRequiredSkillsText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [mode, setMode] = useState<OpportunityItem["mode"]>("Online");
  const [location, setLocation] = useState("Online");
  const [officialUrl, setOfficialUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [trackedFeedback, setTrackedFeedback] = useState<string | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOpportunityInput({
      name,
      organiser,
      deadline,
      officialUrl,
    });
    if (!validation.valid) {
      setFormError(validation.error || "Invalid opportunity details.");
      return;
    }
    setFormError(null);
    const created = sanitizeOpportunityRecord({
      id: `opp-user-${Date.now()}`,
      name: sanitizeTextInput(name, 140),
      category,
      organiser: sanitizeTextInput(organiser, 140),
      eligibility: sanitizeTextInput(eligibility, 200) || "Open to eligible students",
      requiredSkills: requiredSkillsText
        .split(",")
        .map((s) => sanitizeTextInput(s, 50))
        .filter(Boolean),
      deadline,
      mode,
      location: sanitizeTextInput(location, 100) || mode,
      officialUrl: sanitizeSafeUrl(officialUrl) ?? "https://example.org",
      isDemoData: false,
      bookmarked: true,
      educationLevels: [state.profile.educationLevel],
      branches: [state.profile.branch],
    });
    onAddOpportunity(created);
    setName("");
    setOrganiser("");
    setEligibility("");
    setRequiredSkillsText("");
    setDeadline("");
    setOfficialUrl("");
    setShowAddForm(false);
    setPage(1);
  };

  const today = new Date();
  const filtered = state.opportunities.filter((opp) => {
    if (onlyBookmarked && !opp.bookmarked) return false;
    if (categoryFilter !== "All" && opp.category !== categoryFilter) return false;
    if (
      educationFilter !== "All" &&
      !opp.educationLevels.includes(educationFilter)
    ) {
      return false;
    }
    if (deadlineFilter !== "All") {
      const daysDiff =
        (new Date(opp.deadline).getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      if (deadlineFilter === "14d" && (daysDiff < 0 || daysDiff > 14)) return false;
      if (deadlineFilter === "30d" && (daysDiff < 0 || daysDiff > 30)) return false;
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      return (
        opp.name.toLowerCase().includes(q) ||
        opp.organiser.toLowerCase().includes(q) ||
        opp.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const computeSkillOverlap = (required: string[]) => {
    if (required.length === 0) return { matched: 0, total: 0 };
    const matched = required.filter((req) =>
      state.skills.some(
        (s) =>
          s.proficiency !== "Not Learned" &&
          (s.name.toLowerCase().includes(req.toLowerCase().split(" ")[0]) ||
            req.toLowerCase().includes(s.name.toLowerCase().split(" ")[0]))
      )
    ).length;
    return { matched, total: required.length };
  };

  return (
    <div className="space-y-6">
      {/* Data Accuracy & Header */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Radar className="w-6 h-6 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
              Opportunity Radar
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Discover hackathons, internships, scholarships, and open-source programs matched to your profile.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showAddForm}
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {showAddForm ? "Close Form" : "Add Verified Opportunity"}
          </button>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-slate-950 dark:text-white">Data Transparency Notice:</strong> Pre-loaded sample entries below are labeled{" "}
            <span className="text-amber-700 dark:text-amber-300 font-semibold">DEMO DATA</span> so sample deadlines and placeholder links are never confused with live verified listings. Add real opportunities manually to track your actual applications and reminders.
          </span>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="p-5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-700/80 space-y-4"
          >
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Add Opportunity Manually
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                aria-label="Opportunity Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Opportunity Name *"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <select
                aria-label="Opportunity Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                aria-label="Organiser"
                value={organiser}
                onChange={(e) => setOrganiser(e.target.value)}
                placeholder="Organiser *"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                aria-label="Eligibility"
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                placeholder="Eligibility (e.g., BTech 1st/2nd Year)"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                aria-label="Required Skills"
                value={requiredSkillsText}
                onChange={(e) => setRequiredSkillsText(e.target.value)}
                placeholder="Required Skills (comma separated)"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="date"
                aria-label="Deadline Date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <select
                aria-label="Event Mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as OpportunityItem["mode"])}
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
                <option value="In-Person">In-Person</option>
              </select>
              <input
                type="text"
                aria-label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="url"
                aria-label="Official Application URL"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="Official Application URL (https://...)"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            {formError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              Save Opportunity
            </button>
          </form>
        )}

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search opportunities by name, organiser, or skill"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search skills or name..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by education level"
            value={educationFilter}
            onChange={(e) => {
              setEducationFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Education Levels</option>
            <option value="Class 10">Class 10</option>
            <option value="Intermediate (11-12)">Intermediate (11-12)</option>
            <option value="Diploma">Diploma</option>
            <option value="Undergraduate (BTech/BE/BSc)">Undergraduate (BTech/BE/BSc)</option>
            <option value="Final Year Student">Final Year Student</option>
          </select>

          <select
            aria-label="Filter by deadline timeframe"
            value={deadlineFilter}
            onChange={(e) => {
              setDeadlineFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Deadlines</option>
            <option value="14d">Next 14 Days</option>
            <option value="30d">Next 30 Days</option>
          </select>

          <button
            type="button"
            aria-pressed={onlyBookmarked}
            onClick={() => {
              setOnlyBookmarked((b) => !b);
              setPage(1);
            }}
            className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              onlyBookmarked
                ? "bg-blue-600/15 border-blue-500 text-blue-700 dark:text-blue-200"
                : "bg-slate-50 dark:bg-[#070B14] border-slate-300 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
            }`}
          >
            {onlyBookmarked ? "Bookmarked Only" : "Show Bookmarked"}
          </button>
        </div>

        {trackedFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-200"
          >
            {trackedFeedback}
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <EmptyStateCard
            icon={Radar}
            title="No Matching Opportunities Found"
            description="Adjust your search or filters above, or add a verified hackathon, internship, or scholarship manually."
            actionLabel="Add Verified Opportunity"
            actionIcon={Plus}
            onAction={() => setShowAddForm(true)}
          />
        ) : (
          <>
            {paginated.map((opp) => {
              const overlap = computeSkillOverlap(opp.requiredSkills);
              const alreadyTracked = state.applications.some(
                (a) => a.opportunityId === opp.id
              );
              const safeHref = sanitizeSafeUrl(opp.officialUrl);
              return (
                <div
                  key={opp.id}
                  className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="text-blue-600 dark:text-cyan-300 font-medium">
                        {opp.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {opp.mode} ({opp.location})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        Deadline: {opp.deadline}
                      </span>
                      {opp.isDemoData && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 dark:text-amber-400 font-semibold">
                            DEMO DATA
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {opp.name}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Organiser:{" "}
                      <span className="text-slate-800 dark:text-slate-300">{opp.organiser}</span> ·
                      Eligibility:{" "}
                      <span className="text-slate-800 dark:text-slate-300">{opp.eligibility}</span>
                    </p>

                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Required Skills:{" "}
                      <span className="text-slate-900 dark:text-slate-200">
                        {opp.requiredSkills.length > 0 ? opp.requiredSkills.join(" · ") : "Open"}
                      </span>
                      {overlap.total > 0 && (
                        <span className="text-blue-600 dark:text-cyan-300 ml-2 font-mono-num font-semibold">
                          ({overlap.matched}/{overlap.total} skill match)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      aria-pressed={opp.bookmarked}
                      onClick={() => onToggleBookmark(opp.id)}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                        opp.bookmarked
                          ? "bg-blue-600/15 border-blue-500 text-blue-700 dark:text-blue-200"
                          : "bg-slate-50 dark:bg-[#070B14] border-slate-300 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                      }`}
                    >
                      {opp.bookmarked ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          Bookmarked
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          Bookmark
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={alreadyTracked}
                      onClick={() => {
                        onSendToTracker(opp);
                        setTrackedFeedback(`Added "${opp.name}" to your Application Tracker.`);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-900 border border-slate-800 dark:border-slate-700/80 hover:border-blue-500 text-xs font-medium text-white disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <Send className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                      {alreadyTracked ? "In Tracker" : "Track Application"}
                    </button>

                    {safeHref && (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        Official Link
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-mono-num">
                  Page {safePage} of {totalPages} ({filtered.length} opportunities)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:border-blue-500"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:border-blue-500"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
