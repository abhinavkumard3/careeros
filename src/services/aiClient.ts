import {
  GitHubVerificationSnapshot,
  ModuleId,
  PersonalPerformanceAnalysisReport,
  ProjectImprovementFeedback,
  WeeklyReviewReport,
} from "../types/career";

let activeSessionHeader = "guest";

export function setAiClientSessionHeader(sessionId: string): void {
  activeSessionHeader = sessionId || "guest";
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CareerPilot-Session": activeSessionHeader,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg =
      typeof data?.error === "string" && data.error.trim().length > 0
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function checkAiHealth(): Promise<{
  ok: boolean;
  aiConfigured: boolean;
  model: string;
}> {
  const res = await fetch("/api/health");
  if (!res.ok) throw new Error("Unable to reach CareerPilot AI server.");
  return res.json();
}

export async function verifyGithubProfileAPI(
  username: string
): Promise<GitHubVerificationSnapshot> {
  return postJson("/api/github/verify", { username });
}

export async function runPerformanceAnalysisAI(payload: {
  studentContext: unknown;
}): Promise<
  Omit<PersonalPerformanceAnalysisReport, "generatedAt" | "dataVersionAtAnalysis">
> {
  return postJson("/api/ai/performance-analysis", payload);
}

export interface GeneratedSixPhaseRoadmapResponse {
  goalSummary: string;
  phases: {
    phaseNumber: number;
    title: string;
    description: string;
    estimatedDuration: string;
    skillsToAcquire: string[];
    milestones: {
      skillToLearn: string;
      title: string;
      whyItMatters: string;
      resources: { title: string; provider: string; type: string }[];
      practicalTask: string;
      estimatedTime: string;
    }[];
  }[];
}

export async function generateRoadmapAI(payload: {
  profile: unknown;
  careerGoal: string;
  skills: unknown[];
  coding?: unknown;
  academics?: unknown;
}): Promise<GeneratedSixPhaseRoadmapResponse> {
  return postJson("/api/ai/roadmap", payload);
}

export async function askCareerAgentAI(payload: {
  message: string;
  history: { role: string; content: string }[];
  studentContext: unknown;
}): Promise<{
  reply: string;
  suggestedNextActions: string[];
  recommendedModule?: ModuleId;
}> {
  return postJson("/api/ai/agent", payload);
}

export async function generateDailyPlanAI(payload: {
  studentContext: unknown;
}): Promise<{
  coachNote: string;
  tasks: {
    category: "learning" | "exercise" | "project" | "career" | "revision";
    title: string;
    description: string;
    estimatedMinutes: number;
    relatedSkill: string;
  }[];
  weeklyGoals?: {
    title: string;
    targetMetric: string;
  }[];
}> {
  return postJson("/api/ai/daily-plan", payload);
}

export async function analyzeSkillGapsAI(payload: {
  profile: unknown;
  careerGoal: string;
  skills: unknown[];
  targetSkillGaps: unknown[];
}): Promise<{
  summary: string;
  prioritizedSkills: {
    skill: string;
    priorityRank: number;
    whyPrioritize: string;
    estimatedWeeks: string;
    practiceExercises: string[];
  }[];
  weeklyScheduleTip: string;
}> {
  return postJson("/api/ai/skill-gap-advice", payload);
}

export async function recommendProjectsAI(payload: {
  studentContext: unknown;
  difficulty: string;
}): Promise<{
  projects: {
    title: string;
    problemStatement: string;
    description: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    technologies: string[];
    skillsGained: string[];
    developmentSteps: string[];
    suggestedFeatures: string[];
    expectedOutcome: string;
    githubDocsGuidance: string;
  }[];
}> {
  return postJson("/api/ai/projects/recommend", payload);
}

export async function improveProjectAI(payload: {
  title: string;
  description: string;
  technologies: string[];
  careerGoal: string;
  currentSkills: unknown[];
}): Promise<Omit<ProjectImprovementFeedback, "generatedAt">> {
  return postJson("/api/ai/projects/improve", payload);
}

export async function generateWeeklyReviewAI(payload: {
  studentContext: unknown;
  metrics: unknown;
}): Promise<Omit<WeeklyReviewReport, "generatedAt" | "dataVersionAtAnalysis">> {
  return postJson("/api/ai/weekly-review", payload);
}
