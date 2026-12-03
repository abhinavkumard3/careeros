import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { CareerOSState, ProjectItem } from "../types/career";
import { improveProjectAI, recommendProjectsAI } from "../services/aiClient";
import { buildCompactStudentContext } from "../utils/careerMetrics";
import { sanitizeSafeUrl, sanitizeTextInput } from "../utils/security";
import {
  EmptyStateCard,
  ProjectsSkeleton,
  SafeFormattedText,
  SkeletonLine,
} from "./ui/StateFeedback";

interface ProjectsViewProps {
  state: CareerOSState;
  onAddProjects: (projects: ProjectItem[]) => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
}

type StatusFilter = "All" | ProjectItem["status"];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  state,
  onAddProjects,
  onUpdateProject,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [difficulty, setDifficulty] = useState<ProjectItem["difficulty"]>("Beginner");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [contribution, setContribution] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [skillsGained, setSkillsGained] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [recommending, setRecommending] = useState(false);
  const [improvingId, setImprovingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanTitle = sanitizeTextInput(title, 140);
    if (!cleanTitle) {
      setFormError("Project title is required.");
      return;
    }
    if (githubUrl.trim() && !sanitizeSafeUrl(githubUrl)) {
      setFormError("GitHub URL must start with http:// or https://");
      return;
    }
    if (liveUrl.trim() && !sanitizeSafeUrl(liveUrl)) {
      setFormError("Live URL must start with http:// or https://");
      return;
    }

    const techList = technologies.split(",").map((s) => sanitizeTextInput(s, 50)).filter(Boolean);
    const gainedList = skillsGained.split(",").map((s) => sanitizeTextInput(s, 50)).filter(Boolean);

    const nextProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: cleanTitle,
      problemStatement: "Student-defined project",
      description: sanitizeTextInput(description, 1000) || "Entered in project portfolio.",
      difficulty,
      technologies: techList,
      skillsGained: gainedList.length > 0 ? gainedList : techList,
      contribution: sanitizeTextInput(contribution, 200) || "Builder",
      completionDate,
      developmentSteps: [],
      suggestedFeatures: [],
      expectedOutcome: "Verifiable portfolio project",
      githubDocsGuidance: "Document architecture and setup clearly.",
      status: completionDate ? "Completed" : "In Progress",
      githubUrl: githubUrl.trim() ? sanitizeSafeUrl(githubUrl) ?? "" : "",
      liveUrl: liveUrl.trim() ? sanitizeSafeUrl(liveUrl) ?? "" : "",
    };

    onAddProjects([nextProj]);
    setTitle("");
    setDescription("");
    setTechnologies("");
    setGithubUrl("");
    setLiveUrl("");
    setContribution("");
    setCompletionDate("");
    setSkillsGained("");
    setShowAddForm(false);
  };

  const handleRecommendAI = async () => {
    setRecommending(true);
    setAiError(null);
    try {
      const res = await recommendProjectsAI({
        studentContext: buildCompactStudentContext(state),
        difficulty: "Tailored Mix",
      });
      const mapped: ProjectItem[] = res.projects.map((p, idx) => ({
        id: `proj-ai-${Date.now()}-${idx}`,
        title: p.title,
        problemStatement: p.problemStatement,
        description: p.description,
        difficulty: p.difficulty,
        technologies: p.technologies,
        skillsGained: p.skillsGained,
        contribution: "Planned build",
        completionDate: "",
        developmentSteps: p.developmentSteps,
        suggestedFeatures: p.suggestedFeatures,
        expectedOutcome: p.expectedOutcome,
        githubDocsGuidance: p.githubDocsGuidance,
        status: "Recommended",
        githubUrl: "",
        liveUrl: "",
      }));
      onAddProjects(mapped);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not fetch AI project recommendations.");
    } finally {
      setRecommending(false);
    }
  };

  const handleImprove = async (proj: ProjectItem) => {
    setImprovingId(proj.id);
    setAiError(null);
    try {
      const fb = await improveProjectAI({
        title: proj.title,
        description: proj.description,
        technologies: proj.technologies,
        careerGoal: state.profile.careerGoal,
        currentSkills: state.skills,
      });
      onUpdateProject(proj.id, {
        aiImprovements: {
          ...fb,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not analyze project.");
    } finally {
      setImprovingId(null);
    }
  };

  const filteredProjects = useMemo(
    () =>
      state.projects.filter(
        (p) => statusFilter === "All" || p.status === statusFilter
      ),
    [state.projects, statusFilter]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <FolderGit2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            Projects &amp; Portfolio Management
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Add your real projects, contribution details, GitHub/Live URLs, or ask Gemini for tailored project blueprints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {showAddForm ? "Close Form" : "Add Project"}
          </button>
          <button
            type="button"
            onClick={handleRecommendAI}
            disabled={recommending}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            {recommending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {recommending ? "Generating Blueprints..." : "Recommend AI Projects"}
          </button>
        </div>
      </div>

      {aiError && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
          {aiError}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateProject}
          className="rounded-xl bg-white dark:bg-[#0D1424] border border-blue-500/40 p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Log Student Project
          </h2>
          {formError && (
            <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Project Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as ProjectItem["difficulty"])} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Description *</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Technologies (comma-separated)</label>
              <input value={technologies} onChange={(e) => setTechnologies(e.target.value)} placeholder="React, Node.js, PostgreSQL" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Skills Gained (comma-separated)</label>
              <input value={skillsGained} onChange={(e) => setSkillsGained(e.target.value)} placeholder="REST APIs, React State" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Your Contribution</label>
              <input value={contribution} onChange={(e) => setContribution(e.target.value)} placeholder="e.g., Built frontend + auth API" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Completion Date (optional)</label>
              <input type="date" value={completionDate} onChange={(e) => setCompletionDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">GitHub URL (https://)</label>
              <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Live URL (https://)</label>
              <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">Save Project</button>
          </div>
        </form>
      )}

      {recommending && <ProjectsSkeleton />}

      {state.projects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects by status">
          {(["All", "In Progress", "Completed", "Recommended", "Saved"] as StatusFilter[]).map((st) => {
            const count =
              st === "All"
                ? state.projects.length
                : state.projects.filter((p) => p.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? "bg-blue-600 text-white border-blue-500"
                    : "bg-white dark:bg-[#0D1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      )}

      {state.projects.length === 0 && !recommending ? (
        <EmptyStateCard
          icon={FolderGit2}
          title="No Portfolio Projects Logged Yet"
          description={`Add an existing project you have built or generate tailored project blueprints aligned to ${state.profile.careerGoal}.`}
          actionLabel="Recommend AI Projects"
          actionIcon={Sparkles}
          onAction={handleRecommendAI}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyStateCard
          icon={FolderGit2}
          title={`No ${statusFilter} Projects`}
          description="Switch filter tabs above or add a new project."
          actionLabel="Show All Projects"
          onAction={() => setStatusFilter("All")}
        />
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((proj) => {
            const safeGh = sanitizeSafeUrl(proj.githubUrl);
            const safeLive = sanitizeSafeUrl(proj.liveUrl);
            return (
              <article
                key={proj.id}
                className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {proj.difficulty}
                      </span>{" "}
                      ·{" "}
                      <span
                        className={
                          proj.status === "Completed"
                            ? "text-emerald-600 dark:text-emerald-400 font-medium"
                            : proj.status === "In Progress"
                              ? "text-blue-600 dark:text-cyan-300 font-medium"
                              : "text-slate-500 dark:text-slate-400"
                        }
                      >
                        {proj.status}
                      </span>
                      {proj.completionDate ? ` · Completed ${proj.completionDate}` : ""}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      {proj.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Status for ${proj.title}`}
                      value={proj.status}
                      onChange={(e) =>
                        onUpdateProject(proj.id, {
                          status: e.target.value as ProjectItem["status"],
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                    >
                      <option value="Recommended">Recommended</option>
                      <option value="Saved">Saved</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleImprove(proj)}
                      disabled={improvingId === proj.id}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-cyan-300 border border-blue-500/30 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      {improvingId === proj.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                      )}
                      {improvingId === proj.id ? "Reviewing..." : "Improve Project"}
                    </button>
                  </div>
                </div>

                <SafeFormattedText
                  text={proj.description}
                  className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                />

                <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-slate-700 dark:text-slate-300">Stack:</strong>{" "}
                    {proj.technologies.join(", ") || "Not specified"}
                  </span>
                  {proj.contribution && (
                    <span>
                      <strong className="text-slate-700 dark:text-slate-300">Contribution:</strong>{" "}
                      {proj.contribution}
                    </span>
                  )}
                  {proj.skillsGained.length > 0 && (
                    <span>
                      <strong className="text-slate-700 dark:text-slate-300">Skills gained:</strong>{" "}
                      {proj.skillsGained.join(", ")}
                    </span>
                  )}
                </div>

                {(safeGh || safeLive) && (
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    {safeGh && (
                      <a
                        href={safeGh}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                      >
                        GitHub Repo <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                    {safeLive && (
                      <a
                        href={safeLive}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                      >
                        Live Demo <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {improvingId === proj.id && (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 space-y-2">
                    <SkeletonLine className="h-3 w-32" />
                    <SkeletonLine className="h-3 w-full" />
                    <SkeletonLine className="h-3 w-4/5" />
                  </div>
                )}

                {proj.aiImprovements && (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-blue-700 dark:text-cyan-300 inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        AI Project Review &amp; Upgrades
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {new Date(proj.aiImprovements.generatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <SafeFormattedText
                      text={proj.aiImprovements.overallAssessment}
                      className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                    />
                    {proj.aiImprovements.highImpactFeatures.length > 0 && (
                      <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                        {proj.aiImprovements.highImpactFeatures.map((f, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
