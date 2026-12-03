import React, { useState } from "react";
import {
  Briefcase,
  CalendarClock,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ApplicationItem,
  ApplicationStatus,
  CareerOSState,
} from "../types/career";
import {
  sanitizeApplicationRecord,
  sanitizeSafeUrl,
  sanitizeTextInput,
  validateApplicationInput,
} from "../utils/security";
import { EmptyStateCard } from "./ui/StateFeedback";

interface TrackerViewProps {
  state: CareerOSState;
  onAddApplication: (app: ApplicationItem) => void;
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onDeleteApplication: (id: string) => void;
}

const STATUSES: ApplicationStatus[] = [
  "Interested",
  "Preparing",
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected",
];

const STATUS_TEXT_COLOR: Record<ApplicationStatus, string> = {
  Interested: "text-slate-600 dark:text-slate-300",
  Preparing: "text-cyan-700 dark:text-cyan-300",
  Applied: "text-blue-700 dark:text-blue-300",
  Assessment: "text-violet-700 dark:text-violet-300",
  Interview: "text-amber-700 dark:text-amber-300",
  Selected: "text-emerald-700 dark:text-emerald-400",
  Rejected: "text-rose-700 dark:text-rose-400",
};

export function TrackerView({
  state,
  onAddApplication,
  onUpdateStatus,
  onDeleteApplication,
}: TrackerViewProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | ApplicationStatus>("All");
  const [showForm, setShowForm] = useState(false);

  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [appliedDate, setAppliedDate] = useState(new Date().toISOString().slice(0, 10));
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("Interested");
  const [notes, setNotes] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateApplicationInput({
      company,
      position,
      deadline,
      officialUrl,
    });
    if (!check.valid) {
      setFormError(check.error || "Please complete required fields.");
      return;
    }
    setFormError(null);
    onAddApplication(
      sanitizeApplicationRecord({
        id: `app-${Date.now()}`,
        company: sanitizeTextInput(company, 140),
        position: sanitizeTextInput(position, 140),
        appliedDate,
        deadline,
        status,
        notes: sanitizeTextInput(notes, 1000),
        officialUrl: sanitizeSafeUrl(officialUrl) ?? "",
      })
    );
    setCompany("");
    setPosition("");
    setDeadline("");
    setNotes("");
    setOfficialUrl("");
    setShowForm(false);
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const upcomingReminders = state.applications.filter(
    (a) => a.deadline >= todayStr && a.status !== "Selected" && a.status !== "Rejected"
  );

  const filtered = state.applications.filter(
    (a) => statusFilter === "All" || a.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
              Application &amp; Opportunity Tracker
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Manage internships, hackathons, and job applications through a clear pipeline.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((s) => !s)}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {showForm ? "Close Form" : "Add Application"}
          </button>
        </div>

        {/* Visual Pipeline Stages */}
        <div
          role="group"
          aria-label="Filter applications by pipeline stage"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
        >
          {STATUSES.map((st) => {
            const count = state.applications.filter((a) => a.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(active ? "All" : st)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  active
                    ? "bg-blue-600/10 border-blue-500"
                    : "bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 hover:border-blue-500/40"
                }`}
              >
                <div className={`text-xs font-medium ${STATUS_TEXT_COLOR[st]}`}>{st}</div>
                <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-1">
                  {count}
                </div>
              </button>
            );
          })}
        </div>

        {upcomingReminders.length > 0 && (
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <CalendarClock className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-950 dark:text-white">
              Active Deadline Reminders:
            </span>
            {upcomingReminders.slice(0, 3).map((r, i) => (
              <span key={r.id}>
                {i > 0 && <span className="text-slate-400 dark:text-slate-600 mx-1.5">·</span>}
                {r.position} ({r.company}) —{" "}
                <span className="font-mono-num text-amber-700 dark:text-amber-300 font-semibold">
                  {r.deadline}
                </span>
              </span>
            ))}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="p-5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-700/80 space-y-4"
          >
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Track New Application
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                aria-label="Company or Organiser"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company / Organiser *"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                aria-label="Position or Program"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Position / Program *"
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <select
                aria-label="Application Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div>
                <label htmlFor="app-applied-date" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  Applied / Saved Date
                </label>
                <input
                  id="app-applied-date"
                  type="date"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="app-deadline-date" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  Deadline *
                </label>
                <input
                  id="app-deadline-date"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="app-official-url" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  Official URL
                </label>
                <input
                  id="app-official-url"
                  type="url"
                  value={officialUrl}
                  onChange={(e) => setOfficialUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <textarea
              aria-label="Application notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preparation notes, referral details, or interview topics..."
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
            {formError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              Save Application
            </button>
          </form>
        )}
      </div>

      {/* Applications Table */}
      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={Briefcase}
          title={
            statusFilter === "All"
              ? "No Applications Tracked Yet"
              : `No Applications in "${statusFilter}"`
          }
          description="Track your internship, hackathon, or scholarship submissions to stay ahead of deadlines."
          actionLabel={statusFilter === "All" ? "Add First Application" : "Show All Stages"}
          actionIcon={statusFilter === "All" ? Plus : undefined}
          onAction={() => {
            if (statusFilter === "All") setShowForm(true);
            else setStatusFilter("All");
          }}
        />
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5 font-medium">Role &amp; Company</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium">Deadline</th>
                  <th className="py-3.5 px-4 font-medium">Notes</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70 text-xs">
                {filtered.map((app) => {
                  const safeHref = sanitizeSafeUrl(app.officialUrl);
                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-sm text-slate-950 dark:text-white">
                          {app.position}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                          {app.company}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Status for ${app.position} at ${app.company}`}
                          value={app.status}
                          onChange={(e) =>
                            onUpdateStatus(app.id, e.target.value as ApplicationStatus)
                          }
                          className={`px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700/80 text-xs font-medium ${STATUS_TEXT_COLOR[app.status]}`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 font-mono-num text-amber-700 dark:text-amber-300 whitespace-nowrap font-medium">
                        {app.deadline}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {app.notes || "—"}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {safeHref && (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                              aria-label={`Open application URL for ${app.position}`}
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteApplication(app.id)}
                            aria-label={`Delete ${app.position}`}
                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
