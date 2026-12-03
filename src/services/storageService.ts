import { CareerOSState } from "../types/career";
import { createBlankStudentState, createDemoCareerState } from "../data/demoData";
import {
  sanitizeApplicationRecord,
  sanitizeOpportunityRecord,
  sanitizeSafeUrl,
  sanitizeTextInput,
  stripUnsafeObjectKeys,
} from "../utils/security";

const USER_STORAGE_PREFIX = "careerpilot_user_os_v2";
const DEMO_STORAGE_KEY = "careerpilot_demo_os_v2";
const THEME_STORAGE_KEY = "careerpilot_theme_v1";

function getStorageKey(mode: "account" | "demo", accountId: string | null): string {
  if (mode === "demo" || accountId === "demo") {
    return DEMO_STORAGE_KEY;
  }
  const safeId = (accountId ?? "anonymous").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "anonymous";
  return `${USER_STORAGE_PREFIX}:${safeId}`;
}

export function getSavedTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: "dark" | "light"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}

export function getActiveWorkspaceSessionHeader(accountId: string | null, isDemo: boolean): string {
  if (isDemo) return "demo_workspace";
  return accountId ? accountId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) : "guest";
}

function sanitizeLoadedState(
  parsed: Partial<CareerOSState>,
  fallback: CareerOSState
): CareerOSState {
  const clean = stripUnsafeObjectKeys(parsed);

  const safeProfile = {
    ...fallback.profile,
    ...(clean.profile ?? {}),
    name: sanitizeTextInput(clean.profile?.name, 80) || fallback.profile.name,
    email: sanitizeTextInput(clean.profile?.email, 120) || fallback.profile.email,
    careerGoal: sanitizeTextInput(clean.profile?.careerGoal, 120) || fallback.profile.careerGoal,
    dreamJob: sanitizeTextInput(clean.profile?.dreamJob, 120) || fallback.profile.dreamJob,
    branch: sanitizeTextInput(clean.profile?.branch, 100) || fallback.profile.branch,
    academicYear: sanitizeTextInput(clean.profile?.academicYear, 60) || fallback.profile.academicYear,
    semester: sanitizeTextInput(clean.profile?.semester, 60) || fallback.profile.semester,
    institution: sanitizeTextInput(clean.profile?.institution, 120) || fallback.profile.institution,
    dailyHours: Math.min(16, Math.max(0.5, Number(clean.profile?.dailyHours ?? clean.profile?.timeAvailability?.dailyHours ?? fallback.profile.dailyHours) || 2)),
  };

  const safeOpportunities = Array.isArray(clean.opportunities)
    ? clean.opportunities.map(sanitizeOpportunityRecord)
    : fallback.opportunities;

  const safeApplications = Array.isArray(clean.applications)
    ? clean.applications.map(sanitizeApplicationRecord)
    : fallback.applications;

  const safeProjects = Array.isArray(clean.projects)
    ? clean.projects.map((p) => ({
        ...p,
        title: sanitizeTextInput(p.title, 140),
        description: sanitizeTextInput(p.description, 1000),
        githubUrl: p.githubUrl ? sanitizeSafeUrl(p.githubUrl) ?? "" : "",
        liveUrl: p.liveUrl ? sanitizeSafeUrl(p.liveUrl) ?? "" : "",
      }))
    : fallback.projects;

  const safeAchievements = Array.isArray(clean.achievements)
    ? clean.achievements.map((a) => ({
        ...a,
        title: sanitizeTextInput(a.title, 140),
        issuerOrOrganiser: sanitizeTextInput(a.issuerOrOrganiser, 140),
        credentialOrProofUrl: a.credentialOrProofUrl
          ? sanitizeSafeUrl(a.credentialOrProofUrl) ?? ""
          : "",
      }))
    : fallback.achievements;

  const safeCoding = clean.coding
    ? {
        ...fallback.coding,
        ...clean.coding,
        githubUrl: clean.coding.githubUrl ? sanitizeSafeUrl(clean.coding.githubUrl) ?? "" : "",
      }
    : fallback.coding;

  return {
    ...fallback,
    ...clean,
    dataVersion: typeof clean.dataVersion === "number" && clean.dataVersion >= 1 ? clean.dataVersion : 1,
    profile: safeProfile,
    academics: clean.academics ?? fallback.academics,
    coding: safeCoding,
    opportunities: safeOpportunities,
    applications: safeApplications,
    projects: safeProjects,
    achievements: safeAchievements,
    weeklyGoals: Array.isArray(clean.weeklyGoals) ? clean.weeklyGoals : fallback.weeklyGoals,
  };
}

export const careerStorage = {
  loadAccount(accountId: string, fullName = "", email = ""): CareerOSState {
    const fallback = createBlankStudentState(accountId, fullName, email);
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(getStorageKey("account", accountId));
      if (!raw) {
        this.save(fallback, "account", accountId);
        return fallback;
      }
      const parsed = JSON.parse(raw) as Partial<CareerOSState>;
      const safe = sanitizeLoadedState(parsed, fallback);
      return {
        ...safe,
        accountId,
        profile: { ...safe.profile, isDemoProfile: false },
      };
    } catch {
      return fallback;
    }
  },

  loadDemo(): CareerOSState {
    const fallback = createDemoCareerState();
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (!raw) {
        this.save(fallback, "demo", "demo");
        return fallback;
      }
      const parsed = JSON.parse(raw) as Partial<CareerOSState>;
      const safe = sanitizeLoadedState(parsed, fallback);
      return {
        ...safe,
        accountId: "demo",
        profile: { ...safe.profile, isDemoProfile: true },
      };
    } catch {
      return fallback;
    }
  },

  save(state: CareerOSState, mode: "account" | "demo", accountId: string | null): void {
    if (typeof window === "undefined") return;
    if (mode === "account" && !accountId) return;
    try {
      const payload: CareerOSState = {
        ...state,
        lastUpdated: new Date().toISOString(),
      };
      window.localStorage.setItem(getStorageKey(mode, accountId), JSON.stringify(payload));
    } catch (err) {
      console.error("Failed to save CareerPilot state:", err);
    }
  },

  resetDemo(): CareerOSState {
    const demo = createDemoCareerState();
    this.save(demo, "demo", "demo");
    return demo;
  },

  deleteAccountData(accountId: string): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(getStorageKey("account", accountId));
    } catch {
      // Ignore storage error
    }
  },

  exportStudentJson(state: CareerOSState): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        storageType: "Local Browser Prototype Storage",
        studentCareerOS: state,
      },
      null,
      2
    );
  },
};
