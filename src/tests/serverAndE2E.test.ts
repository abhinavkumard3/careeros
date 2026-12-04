import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBlankStudentState } from "../data/demoData";
import {
  computeAcademicMetrics,
  computeCodingMetrics,
  computeSkillGapAnalysis,
  generateInitialDailySchedule,
  generateTailoredSixPhaseRoadmap,
} from "../utils/careerIntelligence";
import {
  buildCompactStudentContext,
  computeCareerMetrics,
} from "../utils/careerMetrics";
import {
  appendAgentExchangeState,
  savePerformanceAnalysisState,
  toggleDailyTaskState,
  toggleRoadmapMilestoneState,
  updateCodingProfileState,
  upsertSemesterSummaryState,
  upsertSubjectMarkState,
} from "../utils/careerActions";
import {
  validateStudentProfileInput,
  validateSubjectMarkInput,
} from "../utils/security";
import { careerStorage } from "../services/storageService";
import { registerLocalStudentAccount } from "../services/authService";
import { askCareerAgentAI, generateRoadmapAI } from "../services/aiClient";
import { checkRateLimit } from "../../server";
import {
  cleanServerString,
  validateAndNormalizeAgentResponse,
  validateAndNormalizeDailyPlanResponse,
  validateAndNormalizeIdentityContent,
  validateAndNormalizePerformanceReport,
  validateAndNormalizeProjectImprovement,
  validateAndNormalizeProjectRecommendations,
  validateAndNormalizeRoadmapResponse,
  validateAndNormalizeSkillGapAdvice,
  validateAndNormalizeWeeklyReview,
} from "../../server/validation";

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  (
    globalThis as unknown as {
      window: {
        localStorage: typeof mockStorage;
        setTimeout: typeof globalThis.setTimeout;
        clearTimeout: typeof globalThis.clearTimeout;
      };
    }
  ).window = {
    localStorage: mockStorage,
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
  };
  return store;
}

describe("Backend AI Schema Validation, CareerOS Tracking & Full Student E2E Journey", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Unit Tests: Server AI Response Normalizers & Validation", () => {
    it("normalizes partial performance report payloads and fills safe defaults without throwing", () => {
      const normalized = validateAndNormalizePerformanceReport({
        executiveSummary: "Strong progress in DSA.\u0000",
        sections: {
          academicPerformance: {
            title: "1. Academic Performance",
            actualRecordedData: "CGPA 8.4",
            recommendations: ["Revise OS", "", "Practice SQL"],
          },
        },
      });

      expect(normalized.executiveSummary).toBe("Strong progress in DSA.");
      expect(normalized.sections.academicPerformance.actualRecordedData).toBe("CGPA 8.4");
      expect(normalized.sections.academicPerformance.recommendations).toEqual([
        "Revise OS",
        "Practice SQL",
      ]);
      expect(normalized.sections.codingDevelopment.actualRecordedData).toBe(
        "No data recorded yet."
      );
      expect(() => validateAndNormalizePerformanceReport(null)).toThrow(SyntaxError);
    });

    it("enforces ModuleId allowlist on Agent responses and rejects empty replies", () => {
      const valid = validateAndNormalizeAgentResponse({
        reply: "Focus on SQL joins next.",
        suggestedNextActions: ["Review SQL", "Build CRUD API"],
        recommendedModule: "roadmap",
      });
      expect(valid.recommendedModule).toBe("roadmap");

      const spoofedModule = validateAndNormalizeAgentResponse({
        reply: "Try again.",
        recommendedModule: "__proto__/admin",
      });
      expect(spoofedModule.recommendedModule).toBeUndefined();
      expect(() => validateAndNormalizeAgentResponse({ reply: "   " })).toThrow(SyntaxError);
    });

    it("clamps Daily Plan task minutes [10..240] and enforces category allowlist", () => {
      const plan = validateAndNormalizeDailyPlanResponse(
        {
          tasks: [
            {
              category: "unknown-hack",
              title: "Learn React State",
              estimatedMinutes: 999,
              relatedSkill: "React",
            },
            {
              category: "exercise",
              title: "Arrays warmup",
              estimatedMinutes: 2,
              relatedSkill: "Data Structures",
            },
          ],
          weeklyGoals: [{ title: "Solve 10 problems", targetMetric: "10 solved" }],
        },
        120
      );

      expect(plan.tasks[0].category).toBe("learning");
      expect(plan.tasks[0].estimatedMinutes).toBe(240);
      expect(plan.tasks[1].category).toBe("exercise");
      expect(plan.tasks[1].estimatedMinutes).toBe(10);
      expect(() => validateAndNormalizeDailyPlanResponse({ tasks: [] })).toThrow(SyntaxError);
    });

    it("validates roadmap, skill-gap, projects, weekly review, and identity responses cleanly", () => {
      const roadmap = validateAndNormalizeRoadmapResponse({
        phases: [
          {
            phaseNumber: 1,
            title: "Fundamentals",
            milestones: [{ skillToLearn: "Python", title: "Basics" }],
          },
        ],
      });
      expect(roadmap.phases).toHaveLength(1);
      expect(() => validateAndNormalizeRoadmapResponse({ phases: [] })).toThrow(SyntaxError);

      const gap = validateAndNormalizeSkillGapAdvice({
        summary: "Start with Python",
        prioritizedSkills: [{ skill: "Python", priorityRank: 1 }],
      });
      expect(gap.prioritizedSkills[0].skill).toBe("Python");

      const recs = validateAndNormalizeProjectRecommendations({
        projects: [{ title: "Log Analyzer", difficulty: "UnknownLevel" }],
      });
      expect(recs.projects[0].difficulty).toBe("Intermediate");

      const improved = validateAndNormalizeProjectImprovement({
        overallAssessment: "Add integration tests.",
        resumeBullets: ["Built X reducing latency by 30%"],
      });
      expect(improved.resumeBullets).toHaveLength(1);

      const review = validateAndNormalizeWeeklyReview({
        executiveSummary: "Completed 4 tasks.",
        nextWeekPriorities: [{ title: "Graphs", estimatedHours: 100 }],
      });
      expect(review.nextWeekPriorities[0].estimatedHours).toBe(40);

      const identity = validateAndNormalizeIdentityContent({
        headline: "CS Undergrad",
        bulletPoints: ["Built API"],
      });
      expect(identity.headline).toBe("CS Undergrad");
      expect(cleanServerString("abc\u0007def", 5)).toBe("abcde");
    });
  });

  describe("Unit Tests: Previous vs Current Comparisons & Multi-Goal Skill Gaps", () => {
    it("returns null previousVsCurrent until >= 2 semesters or >= 2 coding months exist", () => {
      let state = createBlankStudentState("stu_delta", "Tara", "tara@college.edu");
      state = upsertSemesterSummaryState(
        state,
        {
          id: "sem-1",
          semesterName: "Semester 1",
          sgpa: 7.8,
          cgpa: 7.8,
          examDate: "2026-01-10",
          notes: "",
        },
        7.8,
        8.5
      );
      expect(computeAcademicMetrics(state.academics).previousVsCurrent).toBeNull();

      state = upsertSemesterSummaryState(
        state,
        {
          id: "sem-2",
          semesterName: "Semester 2",
          sgpa: 8.4,
          cgpa: 8.1,
          examDate: "2026-06-10",
          notes: "",
        },
        8.1,
        8.5
      );
      const acadDelta = computeAcademicMetrics(state.academics).previousVsCurrent;
      expect(acadDelta).not.toBeNull();
      expect(acadDelta?.metricType).toBe("SGPA");
      expect(acadDelta?.delta).toBe(0.6);

      state = updateCodingProfileState(state, {
        monthlyHistory: [{ month: "Oct", problemsSolved: 15, codingHours: 12, contests: 1 }],
      });
      expect(computeCodingMetrics(state.coding).previousVsCurrent).toBeNull();

      state = updateCodingProfileState(state, {
        monthlyHistory: [
          ...state.coding.monthlyHistory,
          { month: "Nov", problemsSolved: 29, codingHours: 19.5, contests: 2 },
        ],
      });
      const codingDelta = computeCodingMetrics(state.coding).previousVsCurrent;
      expect(codingDelta).not.toBeNull();
      expect(codingDelta?.problemsDelta).toBe(14);
      expect(codingDelta?.hoursDelta).toBe(7.5);
    });

    it("adapts Skill Gap Analysis accurately across Data Scientist, Researcher, and Entrepreneur goals", () => {
      const ds = computeSkillGapAnalysis([], "Data Scientist");
      const res = computeSkillGapAnalysis([], "Researcher");
      const ent = computeSkillGapAnalysis([], "Entrepreneur");

      expect(ds.missingEssential.some((r) => r.skill === "SQL")).toBe(true);
      expect(res.missingEssential.some((r) => r.skill === "Critical Thinking")).toBe(true);
      expect(ent.missingEssential.some((r) => r.skill === "Leadership")).toBe(true);
    });
  });

  describe("Integration Tests: Daily Learning -> Weekly Logs & Skill Sync, Storage & Rate Limiting", () => {
    it("updates today's weekday entry in weeklyLogs and boosts matching skill progress on completion", () => {
      let state = createBlankStudentState("stu_sync", "Vikram", "vikram@college.edu");
      state.skills = [
        {
          id: "sk-py",
          name: "Python",
          category: "Core Programming",
          kind: "technical",
          proficiency: "Basic",
          targetProficiency: "Advanced",
          progressPct: 50,
          lastUpdated: "2026-11-01",
        },
      ];
      state.dailyTasks = [
        {
          id: "t-py",
          category: "learning",
          title: "Practice Python dicts & functions",
          description: "Solve 4 exercises",
          estimatedMinutes: 60,
          relatedSkill: "Python",
          completed: false,
          scheduledDate: new Date().toISOString().slice(0, 10),
        },
      ];

      state = toggleDailyTaskState(state, "t-py");
      const todayLabel = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
        new Date().getDay()
      ];
      const todayLog = state.weeklyLogs.find((l) => l.day === todayLabel)!;
      expect(todayLog.tasksCompleted).toBe(1);
      expect(todayLog.hours).toBe(1);
      expect(state.skills[0].progressPct).toBe(55);
      expect(state.skills[0].proficiency).toBe("Intermediate");

      // Uncompleting reverses cleanly
      state = toggleDailyTaskState(state, "t-py");
      expect(state.skills[0].progressPct).toBe(50);
      expect(state.skills[0].proficiency).toBe("Basic");
    });

    it("handles corrupted localStorage safely and strips __proto__ pollution on load", () => {
      const store = installMockLocalStorage();
      store.set("careerpilot_account_data_bad", "{not-valid-json");
      const fallback = careerStorage.loadAccount("bad", "Safe Student", "safe@college.edu");
      expect(fallback.profile.name).toBe("Safe Student");
      expect(fallback.hasCompletedOnboarding).toBe(false);

      const pollutedPayload = JSON.stringify({
        ...fallback,
        __proto__: { pollutedKey: "hacked" },
      });
      store.set("careerpilot_account_data_bad2", pollutedPayload);
      const reloaded = careerStorage.loadAccount("bad2");
      expect(Object.prototype.hasOwnProperty.call(reloaded, "__proto__")).toBe(false);
      expect(({} as Record<string, unknown>).pollutedKey).toBeUndefined();
    });

    it("prunes expired rate limit buckets when map exceeds threshold", () => {
      const t0 = 2_000_000_000_000;
      for (let i = 0; i < 260; i++) {
        expect(checkRateLimit(`prune-key-${i}`, t0).allowed).toBe(true);
      }
      // After window expires, pruning executes cleanly and allows new keys
      expect(checkRateLimit("fresh-key", t0 + 120_000).allowed).toBe(true);
    });
  });

  describe("End-to-End Student Journey & Error-Handling Tests", () => {
    it("completes full 9-step journey from blank sign-up to adaptive roadmap, learning, comparison, and updated AI context", async () => {
      // 1. Register new student account (starts completely blank)
      const { account } = await registerLocalStudentAccount({
        fullName: "Ishaan Verma",
        email: "ishaan@college.edu",
        password: "SecurePassword99!",
      });
      let state = careerStorage.loadAccount(account.id, account.fullName, account.email);
      expect(computeCareerMetrics(state).readinessScore).toBeNull();

      // 2. Validate profile inputs and complete onboarding discovery
      expect(
        validateStudentProfileInput({
          name: account.fullName,
          careerGoal: "AI/ML Engineer",
          dailyHours: 2.5,
        }).valid
      ).toBe(true);

      state.profile = {
        ...state.profile,
        educationLevel: "Undergraduate (BTech/BE/BSc)",
        branch: "Computer Science",
        academicYear: "2nd Year",
        careerGoal: "AI/ML Engineer",
        experienceLevel: "Intermediate",
        dailyHours: 2.5,
        timeAvailability: { ...state.profile.timeAvailability, dailyHours: 2.5 },
      };
      state.skills = [
        {
          id: "sk-1",
          name: "Python",
          category: "Core Programming",
          kind: "technical",
          proficiency: "Intermediate",
          targetProficiency: "Advanced",
          progressPct: 60,
          lastUpdated: "2026-12-01",
        },
      ];
      state.roadmap = generateTailoredSixPhaseRoadmap(state.profile, state.skills);
      const schedule = generateInitialDailySchedule(state.profile, state.skills, state.roadmap);
      state.dailyTasks = schedule.dailyTasks;
      state.hasCompletedOnboarding = true;

      // 3. Initial readiness calculated strictly from real onboarding data
      const afterOnboardMetrics = computeCareerMetrics(state);
      expect(afterOnboardMetrics.readinessScore).not.toBeNull();
      expect(state.roadmap).toHaveLength(6);

      // 4. Save baseline AI Performance Analysis report
      state = savePerformanceAnalysisState(state, {
        executiveSummary: "Baseline AI/ML trajectory started.",
        guidanceDisclaimer: "Advisory only.",
        sections: {
          academicPerformance: { title: "1", actualRecordedData: "No data recorded yet", calculatedStatistics: "0", aiAssessment: "Add marks", whyConclusion: "Missing marks", recommendations: [] },
          codingDevelopment: { title: "2", actualRecordedData: "No data recorded yet", calculatedStatistics: "0", aiAssessment: "Log coding", whyConclusion: "Missing coding", recommendations: [] },
          technicalSkills: { title: "3", actualRecordedData: "Python Intermediate", calculatedStatistics: "1 skill", aiAssessment: "Solid start", whyConclusion: "Missing ML libs", recommendations: [] },
          nonTechnicalSkills: { title: "4", actualRecordedData: "No data recorded yet", calculatedStatistics: "0", aiAssessment: "Track soft skills", whyConclusion: "Empty", recommendations: [] },
          projectQuality: { title: "5", actualRecordedData: "0 projects", calculatedStatistics: "0", aiAssessment: "Build ML project", whyConclusion: "Empty", recommendations: [] },
          careerReadiness: { title: "6", actualRecordedData: "Initial baseline", calculatedStatistics: "Early", aiAssessment: "On track", whyConclusion: "Early stage", recommendations: [] },
          strengthsAndWeaknesses: { title: "7", actualRecordedData: "Python strength", calculatedStatistics: "1 strength", aiAssessment: "Need SQL & Math", whyConclusion: "Gap", recommendations: [] },
          learningConsistency: { title: "8", actualRecordedData: "0 hrs", calculatedStatistics: "0", aiAssessment: "Start daily block", whyConclusion: "Day 1", recommendations: [] },
          skillGaps: { title: "9", actualRecordedData: "Missing Machine Learning", calculatedStatistics: "Gaps identified", aiAssessment: "Prioritize ML", whyConclusion: "Goal requires ML", recommendations: [] },
          improvementOpportunities: { title: "10", actualRecordedData: "2.5 hrs/day", calculatedStatistics: "17.5 hrs/wk", aiAssessment: "Good time budget", whyConclusion: "Consistent", recommendations: [] },
        },
      });
      expect(computeCareerMetrics(state).isPerformanceAnalysisStale).toBe(false);

      // 5. Complete a roadmap milestone + daily task + log 2 semesters & 2 coding months
      const phase1 = state.roadmap[0];
      state = toggleRoadmapMilestoneState(state, phase1.id, phase1.milestones[0].id).nextState;
      state = toggleDailyTaskState(state, state.dailyTasks[0].id);

      // Invalid mark rejected before adding valid marks
      expect(
        validateSubjectMarkInput({
          semester: "Semester 1",
          subjectName: "Linear Algebra",
          internalMarks: 90,
          externalMarks: 50,
          assignmentMarks: 0,
          practicalMarks: 0,
          maxMarks: 100,
        }).valid
      ).toBe(false);

      state = upsertSubjectMarkState(state, {
        id: "sub-la",
        semester: "Semester 1",
        subjectName: "Linear Algebra",
        internalMarks: 20,
        externalMarks: 56,
        assignmentMarks: 8,
        practicalMarks: 0,
        totalMarks: 84,
        maxMarks: 100,
        examDate: "2026-01-15",
      });
      state = upsertSemesterSummaryState(
        state,
        { id: "s1", semesterName: "Semester 1", sgpa: 8.0, cgpa: 8.0, examDate: "2026-01-20", notes: "" },
        8.0,
        8.8
      );
      state = upsertSemesterSummaryState(
        state,
        { id: "s2", semesterName: "Semester 2", sgpa: 8.7, cgpa: 8.35, examDate: "2026-06-20", notes: "" },
        8.35,
        8.8
      );
      state = updateCodingProfileState(state, {
        leetcodeSolved: 55,
        monthlyHistory: [
          { month: "Oct", problemsSolved: 20, codingHours: 14, contests: 1 },
          { month: "Nov", problemsSolved: 35, codingHours: 22, contests: 2 },
        ],
      });

      // 6. Verify updated readiness, staleness detection, and previousVsCurrent comparison in AI context
      const updatedMetrics = computeCareerMetrics(state);
      expect(updatedMetrics.isPerformanceAnalysisStale).toBe(true);
      expect(updatedMetrics.readinessScore!).toBeGreaterThan(
        afterOnboardMetrics.readinessScore!
      );
      expect(updatedMetrics.academicMetrics.previousVsCurrent?.delta).toBe(0.7);
      expect(updatedMetrics.codingMetrics.previousVsCurrent?.problemsDelta).toBe(15);

      const compactCtx = buildCompactStudentContext(state);
      expect(compactCtx.academics.previousVsCurrent?.currentValue).toBe(8.7);
      expect(compactCtx.coding.previousVsCurrent?.currentSolved).toBe(35);

      // 7. Save state to storage & log AI Agent exchange
      careerStorage.save(state, "account", account.id);
      state = appendAgentExchangeState(
        state,
        "How did my SGPA change?",
        "Your SGPA improved from 8.0 in Semester 1 to 8.7 in Semester 2 (+0.7).",
        ["Start Scikit-Learn project"],
        "projects"
      );
      expect(state.agentMessages).toHaveLength(2);
      expect(careerStorage.loadAccount(account.id).academics.currentCgpa).toBe(8.35);
    });

    it("surfaces clean user-friendly errors when AI backend returns 503 or aborts on timeout", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 503,
          json: async () => ({
            error: "AI service is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
          }),
        })
      );

      await expect(
        askCareerAgentAI({
          message: "Am I ready?",
          history: [],
          studentContext: {},
        })
      ).rejects.toThrow(/GEMINI_API_KEY/);

      const abortErr = new Error("Aborted");
      abortErr.name = "AbortError";
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortErr));

      await expect(
        generateRoadmapAI({
          profile: { careerGoal: "Cloud Engineer" },
          careerGoal: "Cloud Engineer",
          skills: [],
          coding: {},
          academics: {},
        })
      ).rejects.toThrow(/timed out/i);

      vi.unstubAllGlobals();
    });
  });
});
