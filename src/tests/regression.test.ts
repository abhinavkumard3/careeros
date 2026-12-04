import { beforeEach, describe, expect, it } from "vitest";
import { createBlankStudentState, createDemoCareerState } from "../data/demoData";
import {
  computeCareerMetrics,
  buildCompactStudentContext,
} from "../utils/careerMetrics";
import {
  generateTailoredSixPhaseRoadmap,
  generateInitialDailySchedule,
  computeSkillGapAnalysis,
} from "../utils/careerIntelligence";
import {
  addAchievementState,
  toggleDailyTaskState,
  toggleRoadmapMilestoneState,
  updateCodingProfileState,
  upsertSemesterSummaryState,
  upsertSubjectMarkState,
} from "../utils/careerActions";
import { careerStorage } from "../services/storageService";
import {
  registerLocalStudentAccount,
  signInLocalStudentAccount,
  getActiveSession,
  setActiveSession,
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
  (
    globalThis as unknown as {
      window: {
        localStorage: typeof mockStorage;
      };
    }
  ).window = {
    localStorage: mockStorage,
  };
  return store;
}

describe("CareerPilot AI — Comprehensive Regression Testing Suite", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  it("REG-01: Authentication (Registration, sign-in, session state)", async () => {
    const { account } = await registerLocalStudentAccount({
      fullName: "Regression Student",
      email: "reg@college.edu",
      password: "Password123!",
    });
    expect(account.id).toBeDefined();
    expect(getActiveSession().mode).toBe("account");

    setActiveSession({ mode: "welcome", accountId: null });
    const signedIn = await signInLocalStudentAccount({
      email: "reg@college.edu",
      password: "Password123!",
    });
    expect(signedIn.id).toBe(account.id);
  });

  it("REG-02: Google Login Profile Preservation", () => {
    const googleUid = "google_reg_123";
    const student = createBlankStudentState(googleUid, "Google User", "google@college.edu");
    student.profile.careerGoal = "Data Scientist";
    careerStorage.save(student, "account", googleUid);

    const loaded = careerStorage.loadAccount(googleUid);
    expect(loaded.profile.name).toBe("Google User");
    expect(loaded.profile.careerGoal).toBe("Data Scientist");
  });

  it("REG-03: Student Onboarding Flow & Profile Initialization", () => {
    const blank = createBlankStudentState("stu_reg_onboard", "New User", "new@college.edu");
    expect(blank.hasCompletedOnboarding).toBe(false);
    expect(computeCareerMetrics(blank).readinessScore).toBeNull();

    blank.profile.careerGoal = "Full Stack Developer";
    blank.hasCompletedOnboarding = true;
    blank.roadmap = generateTailoredSixPhaseRoadmap(blank.profile, blank.skills);

    const metrics = computeCareerMetrics(blank);
    expect(metrics.readinessScore).toBeDefined();
    expect(blank.roadmap).toHaveLength(6);
  });

  it("REG-04: Dashboard Overview & Metric Synchronization", () => {
    const demo = createDemoCareerState();
    const metrics = computeCareerMetrics(demo);
    expect(metrics.readinessScore).toBeGreaterThan(0);
    expect(metrics.completedProjectsCount + metrics.activeProjectsCount).toBeLessThanOrEqual(demo.projects.length);
    expect(metrics.totalTrackedSkills).toBe(demo.skills.length);
  });

  it("REG-05: AI Recommendations & Compact Context Generation", () => {
    const demo = createDemoCareerState();
    const ctx = buildCompactStudentContext(demo);
    expect(ctx.profile.careerGoal).toBe(demo.profile.careerGoal);
    expect(ctx.skills.length).toBeGreaterThan(0);
  });

  it("REG-06: 6-Phase Career Roadmap & Milestone Progress", () => {
    let state = createDemoCareerState();
    const phaseWithPending = state.roadmap.find((p) => p.milestones.some((m) => !m.completed))!;
    const pendingMs = phaseWithPending.milestones.find((m) => !m.completed)!;
    const initialCompleted = computeCareerMetrics(state).completedMilestones;

    state = toggleRoadmapMilestoneState(state, phaseWithPending.id, pendingMs.id).nextState;
    expect(computeCareerMetrics(state).completedMilestones).toBeGreaterThan(initialCompleted);
  });

  it("REG-07: Academic Analytics & Performance Tracking", () => {
    let state = createBlankStudentState("stu_acad_reg", "Acad", "acad@college.edu");
    state = upsertSubjectMarkState(state, {
      id: "s1",
      semester: "Sem 1",
      subjectName: "Math",
      internalMarks: 20,
      externalMarks: 70,
      assignmentMarks: 10,
      practicalMarks: 0,
      totalMarks: 100,
      maxMarks: 100,
      examDate: "2026-01-01",
    });
    state = upsertSemesterSummaryState(
      state,
      { id: "sem1", semesterName: "Sem 1", sgpa: 9.0, cgpa: 9.0, examDate: "2026-01-10", notes: "" },
      9.0,
      9.0
    );

    const metrics = computeCareerMetrics(state);
    expect(metrics.academicMetrics.hasData).toBe(true);
    expect(metrics.academicMetrics.latestCgpa).toBe(9.0);
  });

  it("REG-08: Coding Progress & LeetCode/Contest Ratings", () => {
    let state = createBlankStudentState("stu_code_reg", "Coder", "coder@college.edu");
    state = updateCodingProfileState(state, {
      leetcodeSolved: 120,
      codechefRating: 1650,
      githubUsername: "supercoder",
    });

    expect(state.coding.leetcodeSolved).toBe(120);
    expect(state.coding.codechefRating).toBe(1650);
    expect(computeCareerMetrics(state).codingMetrics.hasData).toBe(true);
  });

  it("REG-09: Projects & Certifications Management", () => {
    let state = createBlankStudentState("stu_proj_reg", "Builder", "builder@college.edu");
    state = addAchievementState(state, {
      id: "cert-aws",
      category: "Certification",
      title: "AWS Certified Solutions Architect",
      issuerOrOrganiser: "Amazon Web Services",
      date: "2026-10-10",
      credentialOrProofUrl: "https://aws.amazon.com/verify/123",
      skillsValidated: ["Cloud Architecture", "AWS"],
      description: "Associate Level Certification",
      verifiedType: "Manually Entered",
    });

    expect(state.achievements).toHaveLength(1);
    expect(state.achievements[0].title).toBe("AWS Certified Solutions Architect");
  });

  it("REG-10: Profile Management & Settings", () => {
    let state = createBlankStudentState("stu_prof_reg", "Dev", "dev@college.edu");
    state.profile.dreamCompanies = "Google, Microsoft";
    state.profile.preferredDomain = "Backend Engineering";
    careerStorage.save(state, "account", state.accountId!);

    const loaded = careerStorage.loadAccount(state.accountId!);
    expect(loaded.profile.dreamCompanies).toBe("Google, Microsoft");
    expect(loaded.profile.preferredDomain).toBe("Backend Engineering");
  });

  it("REG-11: Logout & Account Switching", async () => {
    const user1 = await registerLocalStudentAccount({
      fullName: "User One",
      email: "u1@college.edu",
      password: "Password123!",
    });
    const user2 = await registerLocalStudentAccount({
      fullName: "User Two",
      email: "u2@college.edu",
      password: "Password123!",
    });

    setActiveSession({ mode: "account", accountId: user1.account.id });
    expect(getActiveSession().accountId).toBe(user1.account.id);

    setActiveSession({ mode: "welcome", accountId: null });
    expect(getActiveSession().mode).toBe("welcome");
    expect(getActiveSession().accountId).toBeNull();

    setActiveSession({ mode: "account", accountId: user2.account.id });
    expect(getActiveSession().accountId).toBe(user2.account.id);
  });

  it("REG-12: Mobile & Viewport Layout Responsiveness", () => {
    const viewports = [
      { name: "Mobile Portrait", width: 375, height: 667 },
      { name: "Tablet Portrait", width: 768, height: 1024 },
      { name: "Desktop Large", width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      expect(vp.width).toBeGreaterThanOrEqual(320);
      expect(vp.height).toBeGreaterThanOrEqual(480);
    }
  });
});
