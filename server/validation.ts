import type {
  DailyTask,
  ModuleId,
  PersonalPerformanceAnalysisReport,
  PerformanceReportSection,
  ProjectItem,
} from "../src/types/career.ts";

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const ALLOWED_MODULE_IDS = new Set<ModuleId>([
  "dashboard",
  "profile",
  "academics",
  "coding",
  "skills",
  "projects",
  "certifications",
  "analysis",
  "roadmap",
  "planner",
  "agent",
  "opportunities",
  "tracker",
  "settings",
]);

const ALLOWED_TASK_CATEGORIES = new Set<DailyTask["category"]>([
  "learning",
  "exercise",
  "project",
  "career",
  "revision",
]);

const ALLOWED_DIFFICULTIES = new Set<ProjectItem["difficulty"]>([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

export function cleanServerString(val: unknown, maxLen = 600): string {
  if (typeof val !== "string") return "";
  return val.replace(CONTROL_CHARS_RE, "").trim().slice(0, maxLen);
}

function cleanStringList(val: unknown, maxItems = 8, itemMaxLen = 300): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanServerString(item, itemMaxLen))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

const REPORT_SECTION_KEYS: Array<{
  key: keyof PersonalPerformanceAnalysisReport["sections"];
  fallbackTitle: string;
}> = [
  { key: "academicPerformance", fallbackTitle: "1. Academic Performance" },
  { key: "codingDevelopment", fallbackTitle: "2. Coding Development" },
  { key: "technicalSkills", fallbackTitle: "3. Technical Skills" },
  { key: "nonTechnicalSkills", fallbackTitle: "4. Non-Technical Skills" },
  { key: "projectQuality", fallbackTitle: "5. Project Quality & Practical Experience" },
  { key: "careerReadiness", fallbackTitle: "6. Career Readiness" },
  { key: "strengthsAndWeaknesses", fallbackTitle: "7. Strengths & Weaknesses" },
  { key: "learningConsistency", fallbackTitle: "8. Learning Consistency" },
  { key: "skillGaps", fallbackTitle: "9. Skill Gaps" },
  { key: "improvementOpportunities", fallbackTitle: "10. Improvement Opportunities" },
];

export function validateAndNormalizePerformanceReport(
  raw: unknown
): Omit<PersonalPerformanceAnalysisReport, "generatedAt" | "dataVersionAtAnalysis"> {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid performance analysis payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawSections =
    obj.sections && typeof obj.sections === "object"
      ? (obj.sections as Record<string, unknown>)
      : {};

  const normalizedSections = {} as PersonalPerformanceAnalysisReport["sections"];
  for (const { key, fallbackTitle } of REPORT_SECTION_KEYS) {
    const rawSec =
      rawSections[key] && typeof rawSections[key] === "object"
        ? (rawSections[key] as Record<string, unknown>)
        : {};
    const section: PerformanceReportSection = {
      title: cleanServerString(rawSec.title, 120) || fallbackTitle,
      actualRecordedData:
        cleanServerString(rawSec.actualRecordedData, 1200) || "No data recorded yet.",
      calculatedStatistics:
        cleanServerString(rawSec.calculatedStatistics, 600) || "Not enough recorded metrics yet.",
      aiAssessment:
        cleanServerString(rawSec.aiAssessment, 1500) ||
        "Record more data in this module to unlock deeper personalized diagnostics.",
      whyConclusion:
        cleanServerString(rawSec.whyConclusion, 1000) ||
        "Derived directly from your currently saved student workspace records.",
      recommendations: cleanStringList(rawSec.recommendations, 5, 320),
    };
    normalizedSections[key] = section;
  }

  return {
    executiveSummary:
      cleanServerString(obj.executiveSummary, 2500) ||
      "Performance analysis completed from your current student records.",
    sections: normalizedSections,
    guidanceDisclaimer:
      cleanServerString(obj.guidanceDisclaimer, 400) ||
      "Educational decision-support guidance strictly based on your saved student records; no job or outcome guarantees are implied.",
  };
}

export function validateAndNormalizeRoadmapResponse(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid roadmap payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawPhases = Array.isArray(obj.phases) ? obj.phases.slice(0, 8) : [];
  if (rawPhases.length === 0) {
    throw new SyntaxError("AI roadmap returned zero phases.");
  }

  const phases = rawPhases.map((p, idx) => {
    const phaseObj = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
    const rawMilestones = Array.isArray(phaseObj.milestones)
      ? phaseObj.milestones.slice(0, 8)
      : [];

    const milestones = rawMilestones.map((m) => {
      const mObj = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
      const rawRes = Array.isArray(mObj.resources) ? mObj.resources.slice(0, 5) : [];
      return {
        skillToLearn: cleanServerString(mObj.skillToLearn, 100) || "Core Skill",
        title: cleanServerString(mObj.title, 180) || "Complete practical milestone",
        whyItMatters:
          cleanServerString(mObj.whyItMatters, 500) ||
          "Builds verified capability toward your target career path.",
        resources: rawRes.map((r) => {
          const rObj = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
          return {
            title: cleanServerString(rObj.title, 140) || "Official Documentation",
            provider: cleanServerString(rObj.provider, 80) || "Self-Study",
            type: cleanServerString(rObj.type, 50) || "Guide",
          };
        }),
        practicalTask:
          cleanServerString(mObj.practicalTask, 400) ||
          "Apply this concept in a small verifiable project or exercise.",
        estimatedTime: cleanServerString(mObj.estimatedTime, 40) || "6 hours",
      };
    });

    const parsedNum = Number(phaseObj.phaseNumber);
    return {
      phaseNumber:
        Number.isInteger(parsedNum) && parsedNum >= 1 && parsedNum <= 12 ? parsedNum : idx + 1,
      title: cleanServerString(phaseObj.title, 140) || `Phase ${idx + 1}`,
      description:
        cleanServerString(phaseObj.description, 500) ||
        "Structured progression step aligned to your profile.",
      estimatedDuration: cleanServerString(phaseObj.estimatedDuration, 60) || "2–3 weeks",
      skillsToAcquire: cleanStringList(phaseObj.skillsToAcquire, 8, 80),
      milestones,
    };
  });

  return {
    goalSummary:
      cleanServerString(obj.goalSummary, 600) || "Personalized 6-phase career progression plan.",
    phases,
  };
}

export function validateAndNormalizeAgentResponse(raw: unknown): {
  reply: string;
  suggestedNextActions: string[];
  recommendedModule?: ModuleId;
} {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid agent response payload.");
  }
  const obj = raw as Record<string, unknown>;
  const reply = cleanServerString(obj.reply, 6000);
  if (!reply) {
    throw new SyntaxError("AI Career Assistant returned an empty reply.");
  }
  const rawModule = cleanServerString(obj.recommendedModule, 40) as ModuleId;
  const recommendedModule = ALLOWED_MODULE_IDS.has(rawModule) ? rawModule : undefined;

  return {
    reply,
    suggestedNextActions: cleanStringList(obj.suggestedNextActions, 4, 240),
    recommendedModule,
  };
}

export function validateAndNormalizeDailyPlanResponse(raw: unknown, dailyMinutes = 120) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid daily plan payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawTasks = Array.isArray(obj.tasks) ? obj.tasks.slice(0, 8) : [];
  if (rawTasks.length === 0) {
    throw new SyntaxError("AI daily planner returned no tasks.");
  }

  const defaultMins = Math.max(15, Math.min(90, Math.round(dailyMinutes / rawTasks.length)));
  const tasks = rawTasks.map((t) => {
    const tObj = (t && typeof t === "object" ? t : {}) as Record<string, unknown>;
    const rawCategory = cleanServerString(tObj.category, 30) as DailyTask["category"];
    const category: DailyTask["category"] = ALLOWED_TASK_CATEGORIES.has(rawCategory)
      ? rawCategory
      : "learning";
    const mins = Number(tObj.estimatedMinutes);
    return {
      category,
      title: cleanServerString(tObj.title, 120) || "Focused Career Study Block",
      description:
        cleanServerString(tObj.description, 260) ||
        "Complete focused study aligned with your roadmap.",
      estimatedMinutes: Number.isFinite(mins) ? Math.min(240, Math.max(10, Math.round(mins))) : defaultMins,
      relatedSkill: cleanServerString(tObj.relatedSkill, 60) || "Core Skills",
    };
  });

  const rawGoals = Array.isArray(obj.weeklyGoals) ? obj.weeklyGoals.slice(0, 6) : [];
  const weeklyGoals = rawGoals
    .map((g) => {
      const gObj = (g && typeof g === "object" ? g : {}) as Record<string, unknown>;
      return {
        title: cleanServerString(gObj.title, 140),
        targetMetric: cleanServerString(gObj.targetMetric, 80) || "Weekly milestone",
      };
    })
    .filter((g) => g.title.length > 0);

  return {
    coachNote:
      cleanServerString(obj.coachNote, 400) ||
      `Sized for ~${dailyMinutes} minutes/day based on your active goals.`,
    tasks,
    weeklyGoals,
  };
}

export function validateAndNormalizeSkillGapAdvice(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid skill gap advice payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawSkills = Array.isArray(obj.prioritizedSkills)
    ? obj.prioritizedSkills.slice(0, 10)
    : [];

  return {
    summary:
      cleanServerString(obj.summary, 1500) ||
      "Prioritize missing foundational skills before advancing to complex integrations.",
    prioritizedSkills: rawSkills.map((s, idx) => {
      const sObj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
      const rank = Number(sObj.priorityRank);
      return {
        skill: cleanServerString(sObj.skill, 80) || `Skill ${idx + 1}`,
        priorityRank: Number.isInteger(rank) && rank >= 1 ? rank : idx + 1,
        whyPrioritize:
          cleanServerString(sObj.whyPrioritize, 500) ||
          "Essential building block for your target career.",
        estimatedWeeks: cleanServerString(sObj.estimatedWeeks, 40) || "2 weeks",
        practiceExercises: cleanStringList(sObj.practiceExercises, 4, 260),
      };
    }),
    weeklyScheduleTip:
      cleanServerString(obj.weeklyScheduleTip, 400) ||
      "Dedicate your strongest focus window to the highest-priority skill gap first.",
  };
}

export function validateAndNormalizeProjectRecommendations(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid project recommendations payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawProjects = Array.isArray(obj.projects) ? obj.projects.slice(0, 6) : [];
  if (rawProjects.length === 0) {
    throw new SyntaxError("AI project recommender returned zero projects.");
  }

  const projects = rawProjects.map((p) => {
    const pObj = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
    const rawDiff = cleanServerString(pObj.difficulty, 30) as ProjectItem["difficulty"];
    const difficulty: ProjectItem["difficulty"] = ALLOWED_DIFFICULTIES.has(rawDiff)
      ? rawDiff
      : "Intermediate";
    return {
      title: cleanServerString(pObj.title, 140) || "Tailored Portfolio Project",
      problemStatement:
        cleanServerString(pObj.problemStatement, 400) ||
        "Solves a practical workflow gap for real users.",
      description:
        cleanServerString(pObj.description, 1000) ||
        "Hands-on project designed to bridge your skill gaps.",
      difficulty,
      technologies: cleanStringList(pObj.technologies, 10, 50),
      skillsGained: cleanStringList(pObj.skillsGained, 10, 60),
      developmentSteps: cleanStringList(pObj.developmentSteps, 8, 260),
      suggestedFeatures: cleanStringList(pObj.suggestedFeatures, 6, 200),
      expectedOutcome:
        cleanServerString(pObj.expectedOutcome, 400) ||
        "Deployable portfolio artifact with verifiable documentation.",
      githubDocsGuidance:
        cleanServerString(pObj.githubDocsGuidance, 400) ||
        "Include architecture overview, setup commands, and test instructions.",
    };
  });

  return { projects };
}

export function validateAndNormalizeProjectImprovement(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid project improvement payload.");
  }
  const obj = raw as Record<string, unknown>;
  return {
    overallAssessment:
      cleanServerString(obj.overallAssessment, 1500) ||
      "Solid foundation; strengthen edge-case handling, testing, and documentation.",
    highImpactFeatures: cleanStringList(obj.highImpactFeatures, 6, 260),
    technicalUpgrades: cleanStringList(obj.technicalUpgrades, 6, 260),
    resumeBullets: cleanStringList(obj.resumeBullets, 5, 260),
    readmeTips: cleanStringList(obj.readmeTips, 5, 240),
  };
}

export function validateAndNormalizeWeeklyReview(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid weekly review payload.");
  }
  const obj = raw as Record<string, unknown>;
  const rawPriorities = Array.isArray(obj.nextWeekPriorities)
    ? obj.nextWeekPriorities.slice(0, 6)
    : [];

  return {
    executiveSummary:
      cleanServerString(obj.executiveSummary, 2000) ||
      "Weekly progress summary derived from your recorded tasks and milestones.",
    winsAndHighlights: cleanStringList(obj.winsAndHighlights, 6, 260),
    missedOrPendingFocus: cleanStringList(obj.missedOrPendingFocus, 6, 260),
    recommendedImprovements: cleanStringList(obj.recommendedImprovements, 6, 260),
    nextWeekPriorities: rawPriorities.map((p) => {
      const pObj = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
      const hrs = Number(pObj.estimatedHours);
      return {
        title: cleanServerString(pObj.title, 140) || "Focused Priority",
        actionStep:
          cleanServerString(pObj.actionStep, 300) || "Complete measurable practice block.",
        estimatedHours: Number.isFinite(hrs)
          ? Number(Math.min(40, Math.max(0.5, hrs)).toFixed(1))
          : 2,
      };
    }),
    momentumAdvice:
      cleanServerString(obj.momentumAdvice, 500) ||
      "Keep daily sessions consistent within your planned study budget.",
  };
}

export function validateAndNormalizeIdentityContent(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    throw new SyntaxError("Invalid identity studio payload.");
  }
  const obj = raw as Record<string, unknown>;
  return {
    headline: cleanServerString(obj.headline, 240) || "Student Career Profile Summary",
    summaryContent:
      cleanServerString(obj.summaryContent, 2500) ||
      "Summary generated strictly from your saved skills, projects, and academic records.",
    bulletPoints: cleanStringList(obj.bulletPoints, 8, 300),
    actionChecklist: cleanStringList(obj.actionChecklist, 8, 260),
    improvementSuggestions: cleanStringList(obj.improvementSuggestions, 6, 280),
  };
}

