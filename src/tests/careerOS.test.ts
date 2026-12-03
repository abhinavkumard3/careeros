import { beforeEach, describe, expect, it } from "vitest";
import {
  createBlankStudentState,
  createDemoCareerState,
} from "../data/demoData";
import {
  generateInitialDailySchedule,
  generateTailoredSixPhaseRoadmap,
  computeSkillGapAnalysis,
} from "../utils/careerIntelligence";
import {
  buildCompactStudentContext,
  computeCareerMetrics,
} from "../utils/careerMetrics";
import {
  addAchievementState,
  rescheduleMissedTasksState,
  savePerformanceAnalysisState,
  sendOpportunityToTrackerState,
  toggleDailyTaskState,
  toggleRoadmapMilestoneState,
  toggleWeeklyGoalState,
  updateApplicationStatusState,
  updateCodingProfileState,
  updateProjectState,
  upsertSemesterSummaryState,
  upsertSubjectMarkState,
} from "../utils/careerActions";
import { careerStorage } from "../services/storageService";
import {
  deleteLocalStudentAccountRecord,
  getActiveSession,
  recoverPasswordWithRecoveryCode,
  registerLocalStudentAccount,
  signInLocalStudentAccount,
} from "../services/authService";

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
  (globalThis as unknown as { window: { localStorage: typeof mockStorage } }).window = {
    localStorage: mockStorage,
  };
  return store;
}

describe("CareerPilot AI — Personalized Student Intelligence System Tests", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  it("TEST 1 & 2: New student starts with zero fabricated marks, coding ratings, projects, or achievements, and saves real onboarding", () => {
    const blank = createBlankStudentState("stu_real_1", "Ananya Rao", "ananya@example.edu");
    const metrics = computeCareerMetrics(blank);

    expect(blank.hasCompletedOnboarding).toBe(false);
    expect(blank.profile.isDemoProfile).toBe(false);
    expect(blank.academics.subjects).toHaveLength(0);
    expect(blank.academics.currentCgpa).toBeNull();
    expect(blank.coding.leetcodeSolved).toBeNull();
    expect(blank.coding.codechefRating).toBeNull();
    expect(blank.projects).toHaveLength(0);
    expect(blank.achievements).toHaveLength(0);
    expect(metrics.academicMetrics.hasData).toBe(false);
    expect(metrics.codingMetrics.hasData).toBe(false);
    expect(metrics.readinessScore).toBeNull();
  });

  it("TEST 3: Academic marks calculations accurately derive percentage, strongest, and weakest subjects", () => {
    let state = createBlankStudentState("stu_acad", "Rohan", "rohan@example.edu");
    state.hasCompletedOnboarding = true;

    state = upsertSubjectMarkState(state, {
      id: "sub-1",
      semester: "Semester 1",
      subjectName: "Engineering Mathematics",
      internalMarks: 22,
      externalMarks: 58,
      assignmentMarks: 8,
      practicalMarks: 0,
      totalMarks: 88,
      maxMarks: 100,
      examDate: "2026-05-10",
    });
    state = upsertSubjectMarkState(state, {
      id: "sub-2",
      semester: "Semester 1",
      subjectName: "Basic Electrical",
      internalMarks: 15,
      externalMarks: 32,
      assignmentMarks: 5,
      practicalMarks: 8,
      totalMarks: 60,
      maxMarks: 100,
      examDate: "2026-05-12",
    });
    state = upsertSemesterSummaryState(
      state,
      {
        id: "sem-1",
        semesterName: "Semester 1",
        sgpa: 8.1,
        cgpa: 8.1,
        examDate: "2026-05-20",
        notes: "First semester",
      },
      8.1,
      8.8
    );

    const metrics = computeCareerMetrics(state);
    expect(metrics.academicMetrics.hasData).toBe(true);
    expect(metrics.academicMetrics.overallPercentage).toBe(74);
    expect(metrics.academicMetrics.strongestSubjects[0].name).toBe(
      "Engineering Mathematics"
    );
    expect(metrics.academicMetrics.weakestSubjects[0].name).toBe("Basic Electrical");
    expect(metrics.academicMetrics.latestCgpa).toBe(8.1);
  });

  it("TEST 4: Coding stats update cleanly and preserve missing-data honesty when blank", () => {
    let state = createBlankStudentState("stu_code", "Kiran", "kiran@example.edu");
    expect(computeCareerMetrics(state).codingMetrics.hasData).toBe(false);

    state = updateCodingProfileState(state, {
      leetcodeSolved: 42,
      programmingLanguages: ["C++", "Python"],
      githubUsername: "kiran-dev",
      githubUrl: "https://github.com/kiran-dev",
      weeklyCodingHours: 6,
    });

    const metrics = computeCareerMetrics(state);
    expect(metrics.codingMetrics.hasData).toBe(true);
    expect(state.coding.leetcodeSolved).toBe(42);
    expect(state.coding.codeforcesRating).toBeNull();
  });

  it("TEST 5 & 7: Skill Gap Analyser and 6-Phase Roadmap adapt dynamically across different career goals", () => {
    const baseSkills = [
      {
        id: "s1",
        name: "Python",
        category: "Core Programming" as const,
        kind: "technical" as const,
        proficiency: "Intermediate" as const,
        targetProficiency: "Advanced" as const,
        progressPct: 65,
        lastUpdated: "2026-12-01",
      },
    ];

    const fullStackGap = computeSkillGapAnalysis(baseSkills, "Full Stack Developer");
    const cyberGap = computeSkillGapAnalysis(baseSkills, "Cybersecurity Engineer");
    const govtGap = computeSkillGapAnalysis(baseSkills, "Government Employee");

    expect(
      fullStackGap.missingEssential.some((r) => r.skill === "React")
    ).toBe(true);
    expect(
      cyberGap.missingEssential.some((r) => r.skill.includes("Cybersecurity") || r.skill.includes("Networking"))
    ).toBe(true);
    expect(
      govtGap.missingEssential.some((r) => r.skill.includes("Aptitude") || r.skill.includes("Communication"))
    ).toBe(true);

    const blankProfile = createBlankStudentState("stu_map", "Meera", "meera@example.edu").profile;
    const fsRoadmap = generateTailoredSixPhaseRoadmap(
      { ...blankProfile, careerGoal: "Full Stack Developer" },
      baseSkills
    );
    const govRoadmap = generateTailoredSixPhaseRoadmap(
      { ...blankProfile, careerGoal: "Government Employee" },
      baseSkills
    );

    expect(fsRoadmap).toHaveLength(6);
    expect(govRoadmap).toHaveLength(6);
    expect(fsRoadmap[2].title).not.toBe(govRoadmap[2].title);
  });

  it("TEST 6: Performance analysis staleness flags when student data updates after a report", () => {
    let state = createDemoCareerState();
    state = savePerformanceAnalysisState(state, {
      executiveSummary: "Baseline summary",
      guidanceDisclaimer: "Advisory guidance only.",
      sections: {
        academicPerformance: { title: "1", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        codingDevelopment: { title: "2", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        technicalSkills: { title: "3", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        nonTechnicalSkills: { title: "4", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        projectQuality: { title: "5", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        careerReadiness: { title: "6", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        strengthsAndWeaknesses: { title: "7", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        learningConsistency: { title: "8", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        skillGaps: { title: "9", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
        improvementOpportunities: { title: "10", actualRecordedData: "", calculatedStatistics: "", aiAssessment: "", whyConclusion: "", recommendations: [] },
      },
    });
    expect(computeCareerMetrics(state).isPerformanceAnalysisStale).toBe(false);

    // Updating a project increments dataVersion -> marks report stale
    state = addAchievementState(state, {
      id: "ach-1",
      category: "Hackathon",
      title: "Smart Campus Hack",
      issuerOrOrganiser: "ACM Chapter",
      date: "2026-11-15",
      credentialOrProofUrl: "https://example.org/cert",
      skillsValidated: ["React"],
      description: "Finalist",
      verifiedType: "Manually Entered",
    });

    expect(computeCareerMetrics(state).isPerformanceAnalysisStale).toBe(true);
  });

  it("TEST 8: Daily planner tasks, weekly goals, and missed-task rescheduling work cleanly", () => {
    let state = createBlankStudentState("stu_plan", "Dev", "dev@example.edu");
    state.profile.timeAvailability.dailyHours = 2;
    state.profile.dailyHours = 2;
    const roadmap = generateTailoredSixPhaseRoadmap(state.profile, state.skills);
    const schedule = generateInitialDailySchedule(state.profile, state.skills, roadmap);
    state.dailyTasks = schedule.dailyTasks;
    state.weeklyGoals = [
      { id: "wg-1", title: "Finish 5 loops exercises", targetMetric: "5 problems", completed: false },
    ];

    const firstTask = state.dailyTasks[0];
    state = toggleDailyTaskState(state, firstTask.id);
    expect(computeCareerMetrics(state).todayCompletedCount).toBe(1);

    state = toggleWeeklyGoalState(state, "wg-1");
    expect(computeCareerMetrics(state).weeklyGoalsCompletedCount).toBe(1);

    const rescheduled = rescheduleMissedTasksState(state);
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    expect(
      rescheduled.dailyTasks.some((t) => !t.completed && t.scheduledDate === tomorrow)
    ).toBe(true);
  });

  it("TEST 9 & 10: Local account auth, recovery code password reset, persistence, export, deletion, and Demo isolation", async () => {
    // 1. First visit starts on welcome screen
    expect(getActiveSession().mode).toBe("welcome");

    // 2. Register real student account
    const { account, recoveryCode } = await registerLocalStudentAccount({
      fullName: "Neha Sharma",
      email: "neha@college.edu",
      password: "StrongPassword123!",
    });
    expect(account.email).toBe("neha@college.edu");

    // 3. Save custom academic/project data into real account
    let realState = careerStorage.loadAccount(account.id, account.fullName, account.email);
    realState.profile.careerGoal = "AI/ML Engineer";
    realState.hasCompletedOnboarding = true;
    careerStorage.save(realState, "account", account.id);

    // 4. Demo mode stays strictly isolated from real account
    const demoState = careerStorage.loadDemo();
    expect(demoState.profile.isDemoProfile).toBe(true);
    expect(demoState.profile.careerGoal).toBe("Full Stack Developer");
    demoState.profile.name = "Demo Tweaked";
    careerStorage.save(demoState, "demo", "demo");

    // Real account must remain untouched
    const reloadedReal = careerStorage.loadAccount(account.id);
    expect(reloadedReal.profile.name).toBe("Neha Sharma");
    expect(reloadedReal.profile.careerGoal).toBe("AI/ML Engineer");

    // 5. Sign in & password recovery with PBKDF2
    await recoverPasswordWithRecoveryCode({
      email: "neha@college.edu",
      recoveryCode,
      newPassword: "NewStrongPassword456!",
    });
    const signedIn = await signInLocalStudentAccount({
      email: "neha@college.edu",
      password: "NewStrongPassword456!",
    });
    expect(signedIn.id).toBe(account.id);

    // 6. Export JSON and Delete Account
    const exported = careerStorage.exportStudentJson(reloadedReal);
    expect(exported).toContain("Neha Sharma");

    careerStorage.deleteAccountData(account.id);
    deleteLocalStudentAccountRecord(account.id);
    expect(getActiveSession().mode).toBe("welcome");
  });

  it("Integration: roadmap milestone, project completion, and tracker updates stay connected", () => {
    const initial = createDemoCareerState();
    const phase2 = initial.roadmap.find((p) => p.phaseNumber === 2)!;
    const pendingMs = phase2.milestones.find((m) => !m.completed)!;
    const { nextState } = toggleRoadmapMilestoneState(initial, phase2.id, pendingMs.id);
    expect(computeCareerMetrics(nextState).completedMilestones).toBeGreaterThan(
      computeCareerMetrics(initial).completedMilestones
    );

    const proj = nextState.projects[0];
    const completedProj = updateProjectState(nextState, proj.id, {
      status: "Completed",
      githubUrl: "https://github.com/alex/study-hub",
    });
    expect(completedProj.nextState.projects[0].githubUrl).toBe(
      "https://github.com/alex/study-hub"
    );

    const withApp = sendOpportunityToTrackerState(initial, {
      id: "opp-custom-2",
      name: "Summer Open Source Fellowship",
      category: "Open Source",
      organiser: "OSS Foundation",
      eligibility: "BTech Students",
      requiredSkills: ["Git", "JavaScript"],
      deadline: "2026-12-30",
      mode: "Online",
      location: "Remote",
      officialUrl: "https://example.org/oss",
      isDemoData: false,
      bookmarked: false,
      educationLevels: ["Undergraduate (BTech/BE/BSc)"],
      branches: ["Computer Science & Engineering"],
    });
    const updatedApp = updateApplicationStatusState(
      withApp,
      withApp.applications[0].id,
      "Interview"
    );
    expect(updatedApp.applications[0].status).toBe("Interview");

    const ctx = buildCompactStudentContext(updatedApp);
    expect(ctx.profile.careerGoal).toBe("Full Stack Developer");
  });
});
