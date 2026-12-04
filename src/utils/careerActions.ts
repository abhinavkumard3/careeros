import {
  AchievementItem,
  ApplicationItem,
  ApplicationStatus,
  CareerOSState,
  CodingProfileData,
  ModuleId,
  OpportunityItem,
  PersonalPerformanceAnalysisReport,
  ProficiencyLevel,
  ProjectItem,
  SemesterSummaryRecord,
  SkillItem,
  SubjectMarkRecord,
  WeeklyGoalItem,
} from "../types/career";
import { PROFICIENCY_SCORE, skillsMatch } from "./careerIntelligence";
import {
  sanitizeApplicationRecord,
  sanitizeOpportunityRecord,
  sanitizeSafeUrl,
  sanitizeTextInput,
} from "./security";

function bumpVersion(prev: CareerOSState): Pick<CareerOSState, "dataVersion" | "lastUpdated"> {
  return {
    dataVersion: (prev.dataVersion ?? 1) + 1,
    lastUpdated: new Date().toISOString(),
  };
}

export function proficiencyForPct(pct: number): ProficiencyLevel {
  if (pct >= 95) return "Expert";
  if (pct >= 80) return "Advanced";
  if (pct >= 55) return "Intermediate";
  if (pct >= 30) return "Basic";
  if (pct >= 10) return "Beginner";
  return "Not Learned";
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function toggleDailyTaskState(
  prev: CareerOSState,
  taskId: string
): CareerOSState {
  const target = prev.dailyTasks.find((t) => t.id === taskId);
  if (!target) return prev;
  const nextCompleted = !target.completed;
  const hoursDelta = Number((target.estimatedMinutes / 60).toFixed(2));
  const todayDayLabel = WEEKDAY_LABELS[new Date().getDay()];
  const hasTodayLog = prev.weeklyLogs.some((log) => log.day === todayDayLabel);
  const todayDateStr = new Date().toISOString().slice(0, 10);

  const updatedLogs = prev.weeklyLogs.map((log, idx) => {
    const isTargetLog = hasTodayLog
      ? log.day === todayDayLabel
      : idx === prev.weeklyLogs.length - 1;
    if (!isTargetLog) return log;
    return {
      ...log,
      hours: Math.max(
        0,
        Number((log.hours + (nextCompleted ? hoursDelta : -hoursDelta)).toFixed(1))
      ),
      tasksCompleted: Math.max(0, log.tasksCompleted + (nextCompleted ? 1 : -1)),
    };
  });

  const shouldSyncSkill =
    Boolean(target.relatedSkill.trim()) &&
    (target.category === "learning" ||
      target.category === "exercise" ||
      target.category === "project");

  const updatedSkills = shouldSyncSkill
    ? prev.skills.map((sk) => {
        if (!skillsMatch(sk.name, target.relatedSkill)) return sk;
        const nextPct = Math.max(
          0,
          Math.min(100, sk.progressPct + (nextCompleted ? 5 : -5))
        );
        return {
          ...sk,
          progressPct: nextPct,
          proficiency: proficiencyForPct(nextPct),
          lastUpdated: todayDateStr,
        };
      })
    : prev.skills;

  return {
    ...prev,
    ...bumpVersion(prev),
    dailyTasks: prev.dailyTasks.map((t) =>
      t.id === taskId ? { ...t, completed: nextCompleted, missed: false } : t
    ),
    weeklyLogs: updatedLogs,
    skills: updatedSkills,
    streakDays: nextCompleted ? Math.max(1, prev.streakDays) : prev.streakDays,
  };
}

export function rescheduleMissedTasksState(prev: CareerOSState): CareerOSState {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  let changed = false;
  const updatedTasks = prev.dailyTasks.map((t) => {
    if (!t.completed && (t.missed || t.scheduledDate < today)) {
      changed = true;
      return { ...t, scheduledDate: tomorrow, missed: false };
    }
    return t;
  });
  if (!changed) {
    // Also support marking today's incomplete tasks for tomorrow if requested via reschedule button
    const nextTasks = prev.dailyTasks.map((t) =>
      !t.completed ? { ...t, scheduledDate: tomorrow, missed: false } : t
    );
    return {
      ...prev,
      ...bumpVersion(prev),
      dailyTasks: nextTasks,
    };
  }
  return {
    ...prev,
    ...bumpVersion(prev),
    dailyTasks: updatedTasks,
  };
}

export function toggleWeeklyGoalState(prev: CareerOSState, goalId: string): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    weeklyGoals: prev.weeklyGoals.map((g) =>
      g.id === goalId ? { ...g, completed: !g.completed } : g
    ),
  };
}

export function addWeeklyGoalState(prev: CareerOSState, goal: WeeklyGoalItem): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    weeklyGoals: [goal, ...prev.weeklyGoals],
  };
}

export function toggleRoadmapMilestoneState(
  prev: CareerOSState,
  phaseId: string,
  milestoneId: string
): { nextState: CareerOSState; upgradedSkillName: string | null } {
  const phase = prev.roadmap.find((p) => p.id === phaseId);
  const milestone = phase?.milestones.find((m) => m.id === milestoneId);
  if (!phase || !milestone) {
    return { nextState: prev, upgradedSkillName: null };
  }

  const nowCompleted = !milestone.completed;
  let upgradedSkillName: string | null = null;
  const today = new Date().toISOString().slice(0, 10);

  const updatedSkills = prev.skills.map((sk) => {
    const matches =
      skillsMatch(sk.name, milestone.skillToLearn) ||
      phase.skillsToAcquire.some((req) => skillsMatch(sk.name, req));
    if (!matches) return sk;
    const nextPct = Math.max(
      0,
      Math.min(100, sk.progressPct + (nowCompleted ? 15 : -10))
    );
    if (nowCompleted && !upgradedSkillName) {
      upgradedSkillName = sk.name;
    }
    return {
      ...sk,
      progressPct: nextPct,
      proficiency: proficiencyForPct(nextPct),
      lastUpdated: today,
    };
  });

  return {
    nextState: {
      ...prev,
      ...bumpVersion(prev),
      roadmap: prev.roadmap.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: nowCompleted } : m
              ),
            }
          : p
      ),
      skills: updatedSkills,
    },
    upgradedSkillName,
  };
}

export function upsertSubjectMarkState(
  prev: CareerOSState,
  subject: SubjectMarkRecord
): CareerOSState {
  const exists = prev.academics.subjects.some((s) => s.id === subject.id);
  const subjects = exists
    ? prev.academics.subjects.map((s) => (s.id === subject.id ? subject : s))
    : [subject, ...prev.academics.subjects];
  return {
    ...prev,
    ...bumpVersion(prev),
    academics: {
      ...prev.academics,
      subjects,
    },
  };
}

export function deleteSubjectMarkState(prev: CareerOSState, subjectId: string): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    academics: {
      ...prev.academics,
      subjects: prev.academics.subjects.filter((s) => s.id !== subjectId),
    },
  };
}

export function upsertSemesterSummaryState(
  prev: CareerOSState,
  summary: SemesterSummaryRecord,
  currentCgpa: number | null,
  targetCgpa: number | null
): CareerOSState {
  const exists = prev.academics.semesters.some((s) => s.id === summary.id);
  const semesters = exists
    ? prev.academics.semesters.map((s) => (s.id === summary.id ? summary : s))
    : [...prev.academics.semesters, summary];
  return {
    ...prev,
    ...bumpVersion(prev),
    academics: {
      ...prev.academics,
      semesters,
      currentCgpa,
      targetCgpa,
    },
  };
}

export function updateCodingProfileState(
  prev: CareerOSState,
  patch: Partial<CodingProfileData>
): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    coding: {
      ...prev.coding,
      ...patch,
      githubUrl:
        typeof patch.githubUrl === "string"
          ? patch.githubUrl.trim() === ""
            ? ""
            : sanitizeSafeUrl(patch.githubUrl) ?? prev.coding.githubUrl
          : prev.coding.githubUrl,
    },
  };
}

export function updateProjectState(
  prev: CareerOSState,
  id: string,
  patch: Partial<ProjectItem>
): { nextState: CareerOSState; boostedCount: number } {
  const existing = prev.projects.find((p) => p.id === id);
  const becomesCompleted =
    Boolean(existing && existing.status !== "Completed" && patch.status === "Completed");

  const sanitizedPatch: Partial<ProjectItem> = { ...patch };
  if (typeof patch.githubUrl === "string") {
    sanitizedPatch.githubUrl =
      patch.githubUrl.trim() === ""
        ? ""
        : sanitizeSafeUrl(patch.githubUrl) ?? existing?.githubUrl ?? "";
  }
  if (typeof patch.liveUrl === "string") {
    sanitizedPatch.liveUrl =
      patch.liveUrl.trim() === ""
        ? ""
        : sanitizeSafeUrl(patch.liveUrl) ?? existing?.liveUrl ?? "";
  }

  let boostedCount = 0;
  let updatedSkills: SkillItem[] = prev.skills;
  if (becomesCompleted && existing) {
    const today = new Date().toISOString().slice(0, 10);
    updatedSkills = prev.skills.map((sk) => {
      const matches = existing.skillsGained.some((g) => skillsMatch(sk.name, g));
      if (!matches) return sk;
      boostedCount += 1;
      const nextPct = Math.min(100, Math.max(sk.progressPct + 15, PROFICIENCY_SCORE["Intermediate"]));
      return {
        ...sk,
        progressPct: nextPct,
        proficiency: proficiencyForPct(nextPct),
        lastUpdated: today,
      };
    });
  }

  return {
    nextState: {
      ...prev,
      ...bumpVersion(prev),
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, ...sanitizedPatch } : p
      ),
      skills: updatedSkills,
    },
    boostedCount,
  };
}

export function addAchievementState(
  prev: CareerOSState,
  item: AchievementItem
): CareerOSState {
  const safeUrl =
    item.credentialOrProofUrl.trim() === ""
      ? ""
      : sanitizeSafeUrl(item.credentialOrProofUrl) ?? "";
  return {
    ...prev,
    ...bumpVersion(prev),
    achievements: [
      {
        ...item,
        title: sanitizeTextInput(item.title, 140),
        issuerOrOrganiser: sanitizeTextInput(item.issuerOrOrganiser, 140),
        description: sanitizeTextInput(item.description, 800),
        credentialOrProofUrl: safeUrl,
        verifiedType: "Manually Entered",
      },
      ...prev.achievements,
    ],
  };
}

export function deleteAchievementState(prev: CareerOSState, id: string): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    achievements: prev.achievements.filter((a) => a.id !== id),
  };
}

export function savePerformanceAnalysisState(
  prev: CareerOSState,
  report: Omit<PersonalPerformanceAnalysisReport, "generatedAt" | "dataVersionAtAnalysis">
): CareerOSState {
  return {
    ...prev,
    performanceAnalysis: {
      ...report,
      generatedAt: new Date().toISOString(),
      dataVersionAtAnalysis: prev.dataVersion,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function sendOpportunityToTrackerState(
  prev: CareerOSState,
  opp: OpportunityItem
): CareerOSState {
  if (prev.applications.some((a) => a.opportunityId === opp.id)) return prev;
  const safeOpp = sanitizeOpportunityRecord(opp);
  const newApp: ApplicationItem = sanitizeApplicationRecord({
    id: `app-${Date.now()}`,
    company: safeOpp.organiser,
    position: safeOpp.name,
    appliedDate: new Date().toISOString().slice(0, 10),
    deadline: safeOpp.deadline,
    status: "Interested",
    notes: `${safeOpp.category} · Required: ${safeOpp.requiredSkills.join(", ")}`,
    officialUrl: safeOpp.officialUrl,
    opportunityId: safeOpp.id,
  });
  return {
    ...prev,
    ...bumpVersion(prev),
    applications: [newApp, ...prev.applications],
  };
}

export function updateApplicationStatusState(
  prev: CareerOSState,
  id: string,
  status: ApplicationStatus
): CareerOSState {
  return {
    ...prev,
    ...bumpVersion(prev),
    applications: prev.applications.map((a) =>
      a.id === id ? { ...a, status } : a
    ),
  };
}

export function appendAgentExchangeState(
  prev: CareerOSState,
  userText: string,
  reply: string,
  nextActions?: string[],
  recommendedModule?: ModuleId
): CareerOSState {
  const now = new Date().toISOString();
  return {
    ...prev,
    agentMessages: [
      ...prev.agentMessages,
      {
        id: `msg-u-${Date.now()}`,
        role: "user",
        content: sanitizeTextInput(userText, 1200),
        timestamp: now,
      },
      {
        id: `msg-a-${Date.now() + 1}`,
        role: "assistant",
        content: sanitizeTextInput(reply, 6000),
        suggestedNextActions: nextActions?.map((a) => sanitizeTextInput(a, 240)),
        recommendedModule,
        timestamp: now,
      },
    ],
  };
}
