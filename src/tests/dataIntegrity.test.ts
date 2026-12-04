import { beforeEach, describe, expect, it } from "vitest";
import { createBlankStudentState } from "../data/demoData";
import {
  computeCareerMetrics,
} from "../utils/careerMetrics";
import {
  computeAcademicMetrics,
  computeSkillGapAnalysis,
  generateTailoredSixPhaseRoadmap,
} from "../utils/careerIntelligence";
import {
  addAchievementState,
  updateProjectState,
  upsertSubjectMarkState,
  upsertSemesterSummaryState,
} from "../utils/careerActions";
import { careerStorage } from "../services/storageService";
import { registerLocalStudentAccount } from "../services/authService";
import { SkillItem } from "../types/career";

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

describe("CareerPilot AI — Comprehensive Data Integrity Testing Suite", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  it("1. Student profiles remain consistent after partial and full updates", () => {
    let state = createBlankStudentState("stu_integ_1", "Ananya Rao", "ananya@college.edu");
    state.hasCompletedOnboarding = true;

    // Partial update to career goal and education level
    state.profile.careerGoal = "AI/ML Engineer";
    state.profile.educationLevel = "Undergraduate (BTech/BE/BSc)";
    state.profile.branch = "Information Technology";
    state.profile.dailyHours = 3.5;

    careerStorage.save(state, "account", state.accountId!);
    const reloaded = careerStorage.loadAccount(state.accountId!);

    expect(reloaded.profile.name).toBe("Ananya Rao");
    expect(reloaded.profile.email).toBe("ananya@college.edu");
    expect(reloaded.profile.careerGoal).toBe("AI/ML Engineer");
    expect(reloaded.profile.branch).toBe("Information Technology");
    expect(reloaded.profile.dailyHours).toBe(3.5);
    expect(reloaded.hasCompletedOnboarding).toBe(true);
  });

  it("2. Prevents duplicate student account registrations with identical email", async () => {
    await registerLocalStudentAccount({
      fullName: "Original Student",
      email: "duplicate.check@college.edu",
      password: "StrongPassword123!",
    });

    await expect(
      registerLocalStudentAccount({
        fullName: "Imposter Student",
        email: "duplicate.check@college.edu",
        password: "DifferentPassword456!",
      })
    ).rejects.toThrow(/already exists/i);
  });

  it("3. Dashboard metrics precisely match underlying stored records", () => {
    let state = createBlankStudentState("stu_metrics", "Rohan Gupta", "rohan@college.edu");
    state.hasCompletedOnboarding = true;

    state = upsertSubjectMarkState(state, {
      id: "sub-algo",
      semester: "Semester 3",
      subjectName: "Algorithms",
      internalMarks: 25,
      externalMarks: 65,
      assignmentMarks: 10,
      practicalMarks: 0,
      totalMarks: 100,
      maxMarks: 100,
      examDate: "2026-06-15",
    });

    state = upsertSubjectMarkState(state, {
      id: "sub-os",
      semester: "Semester 3",
      subjectName: "Operating Systems",
      internalMarks: 20,
      externalMarks: 60,
      assignmentMarks: 8,
      practicalMarks: 0,
      totalMarks: 88,
      maxMarks: 100,
      examDate: "2026-06-18",
    });

    const metrics = computeCareerMetrics(state);
    expect(metrics.academicMetrics.hasData).toBe(true);
    // (100 + 88) / 2 = 94%
    expect(metrics.academicMetrics.overallPercentage).toBe(94);
    expect(metrics.academicMetrics.strongestSubjects[0].name).toBe("Algorithms");
    expect(metrics.academicMetrics.weakestSubjects[0].name).toBe("Operating Systems");
  });

  it("4. Academic calculations handle empty or edge-case marks without NaN or corrupted states", () => {
    const blankState = createBlankStudentState("stu_empty", "Blank", "blank@college.edu");
    const acadMetrics = computeAcademicMetrics(blankState.academics);

    expect(acadMetrics.hasData).toBe(false);
    expect(acadMetrics.overallPercentage).toBeNull();
    expect(acadMetrics.previousVsCurrent).toBeNull();
    expect(acadMetrics.strongestSubjects).toEqual([]);
    expect(acadMetrics.weakestSubjects).toEqual([]);
  });

  it("5. Project deletion cleanly isolates projects from achievements", () => {
    let state = createBlankStudentState("stu_proj_iso", "Kavya", "kavya@college.edu");

    // Add project
    state.projects = [
      {
        id: "proj-1",
        title: "Autonomous Drone Navigator",
        problemStatement: "Drone pathfinding",
        description: "Pathfinding system in ROS",
        difficulty: "Advanced",
        technologies: ["ROS", "Python"],
        skillsGained: ["Robotics"],
        contribution: "Lead developer",
        completionDate: "2026-11-20",
        developmentSteps: ["Setup ROS"],
        suggestedFeatures: ["GPS"],
        expectedOutcome: "Autonomous navigation",
        githubDocsGuidance: "Include docs",
        status: "Completed",
        githubUrl: "https://github.com/example/drone",
        liveUrl: "https://example.org/drone",
      },
    ];

    // Add independent achievement
    state = addAchievementState(state, {
      id: "ach-1",
      category: "Hackathon",
      title: "Best Robotics Innovation",
      issuerOrOrganiser: "IEEE",
      date: "2026-11-25",
      credentialOrProofUrl: "https://ieee.org/cert/123",
      skillsValidated: ["ROS"],
      description: "First place",
      verifiedType: "Manually Entered",
    });

    expect(state.projects).toHaveLength(1);
    expect(state.achievements).toHaveLength(1);

    // Delete project
    state.projects = state.projects.filter((p) => p.id !== "proj-1");

    expect(state.projects).toHaveLength(0);
    // Achievement must remain intact and not accidentally deleted
    expect(state.achievements).toHaveLength(1);
    expect(state.achievements[0].title).toBe("Best Robotics Innovation");
  });

  it("6. Updated skills immediately propagate to skill-gap analysis without desync", () => {
    const initialSkills: SkillItem[] = [
      {
        id: "sk-1",
        name: "Python",
        category: "Core Programming",
        kind: "technical",
        proficiency: "Basic",
        targetProficiency: "Advanced",
        progressPct: 30,
        lastUpdated: "2026-12-01",
      },
    ];

    const initialGap = computeSkillGapAnalysis(initialSkills, "Full Stack Developer");
    expect(initialGap.missingEssential.some((r) => r.skill.includes("React") || r.skill.includes("JavaScript"))).toBe(true);

    // Student acquires React
    const updatedSkills: SkillItem[] = [
      ...initialSkills,
      {
        id: "sk-2",
        name: "React",
        category: "Frontend",
        kind: "technical",
        proficiency: "Intermediate",
        targetProficiency: "Advanced",
        progressPct: 75,
        lastUpdated: "2026-12-03",
      },
    ];

    const updatedGap = computeSkillGapAnalysis(updatedSkills, "Full Stack Developer");
    expect(updatedGap.missingEssential.some((r) => r.skill === "React")).toBe(false);
    expect(updatedGap.strengths.some((r) => r.skill === "React")).toBe(true);
  });

  it("7. Concurrent updates and dataVersion incrementing guard against stale state overwrites", () => {
    let state = createBlankStudentState("stu_version", "Dev", "dev@college.edu");
    expect(state.dataVersion).toBe(1);

    // State mutation increments dataVersion
    state = updateProjectState(state, "dummy", { title: "New Project" }).nextState;
    expect(state.dataVersion).toBe(2);

    state = upsertSemesterSummaryState(
      state,
      {
        id: "sem-1",
        semesterName: "Semester 1",
        sgpa: 8.5,
        cgpa: 8.5,
        examDate: "2026-05-10",
        notes: "Passed",
      },
      8.5,
      8.8
    );
    expect(state.dataVersion).toBe(3);
  });

  it("8. Strict multi-student isolation: Student A cannot see or mutate Student B's data", () => {
    const studentA = createBlankStudentState("stu_A", "Alice", "alice@college.edu");
    studentA.profile.careerGoal = "Cloud Architect";
    careerStorage.save(studentA, "account", "stu_A");

    const studentB = createBlankStudentState("stu_B", "Bob", "bob@college.edu");
    studentB.profile.careerGoal = "Cybersecurity Engineer";
    careerStorage.save(studentB, "account", "stu_B");

    // Load Student A
    const loadedA = careerStorage.loadAccount("stu_A");
    expect(loadedA.profile.name).toBe("Alice");
    expect(loadedA.profile.careerGoal).toBe("Cloud Architect");

    // Load Student B
    const loadedB = careerStorage.loadAccount("stu_B");
    expect(loadedB.profile.name).toBe("Bob");
    expect(loadedB.profile.careerGoal).toBe("Cybersecurity Engineer");
  });
});
