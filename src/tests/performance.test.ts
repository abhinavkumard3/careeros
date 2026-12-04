import { describe, expect, it } from "vitest";
import { registerLocalStudentAccount, signInLocalStudentAccount } from "../services/authService";
import { computeCareerMetrics, buildCompactStudentContext } from "../utils/careerMetrics";
import { createBlankStudentState } from "../data/demoData";
import { validateAndNormalizePerformanceReport } from "../../server/validation";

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

describe("CareerPilot AI — Performance & Load Testing Suite", () => {
  it("1. Login & Registration Latency (PBKDF2 100k iterations)", async () => {
    installMockLocalStorage();
    const t0 = performance.now();
    const { account } = await registerLocalStudentAccount({
      fullName: "Speed Test Student",
      email: "speed@college.edu",
      password: "StrongPassword123!",
    });
    const regTime = performance.now() - t0;
    expect(account.id).toBeDefined();
    expect(regTime).toBeLessThan(1000);

    const t1 = performance.now();
    await signInLocalStudentAccount({
      email: "speed@college.edu",
      password: "StrongPassword123!",
    });
    const loginTime = performance.now() - t1;
    expect(loginTime).toBeLessThan(500);
  });

  it("2. Large Student Profile Performance & Metric Calculation (100 projects, 100 skills, 150 applications)", () => {
    const state = createBlankStudentState("stu_large", "Heavy Profile", "heavy@college.edu");
    state.hasCompletedOnboarding = true;

    state.skills = Array.from({ length: 100 }, (_, i) => ({
      id: `sk-${i}`,
      name: `Skill ${i}`,
      category: "Technical" as const,
      kind: "technical" as const,
      proficiency: "Advanced" as const,
      targetProficiency: "Expert" as const,
      progressPct: 80,
      lastUpdated: "2026-12-01",
    }));

    state.projects = Array.from({ length: 100 }, (_, i) => ({
      id: `proj-${i}`,
      title: `Project ${i}`,
      problemStatement: "Problem statement...",
      description: "Description...",
      difficulty: "Advanced" as const,
      technologies: ["React", "TypeScript", "Node.js"],
      skillsGained: ["Architecture"],
      contribution: "Sole Developer",
      completionDate: "2026-11-30",
      developmentSteps: ["Step 1"],
      suggestedFeatures: ["Feature 1"],
      expectedOutcome: "Deployed app",
      githubDocsGuidance: "Include README",
      status: "Completed" as const,
      githubUrl: "https://github.com/example/project",
      liveUrl: "https://example.org",
    }));

    state.applications = Array.from({ length: 150 }, (_, i) => ({
      id: `app-${i}`,
      company: `Company ${i}`,
      position: "Software Engineer",
      appliedDate: "2026-11-01",
      deadline: "2026-12-31",
      status: "Interview" as const,
      notes: "Notes...",
      officialUrl: "https://example.org",
    }));

    const t0 = performance.now();
    const metrics = computeCareerMetrics(state);
    const compactCtx = buildCompactStudentContext(state);
    const elapsed = performance.now() - t0;

    expect(metrics.readinessScore).toBeDefined();
    expect(compactCtx.skills).toHaveLength(100);
    expect(elapsed).toBeLessThan(150);
  });

  it("3. Multiple Concurrent Authenticated Users (50 concurrent accounts)", async () => {
    installMockLocalStorage();
    const t0 = performance.now();

    const promises = Array.from({ length: 50 }, async (_, i) => {
      return registerLocalStudentAccount({
        fullName: `Concurrent User ${i}`,
        email: `user${i}@college.edu`,
        password: `Password123!${i}`,
      });
    });

    const results = await Promise.all(promises);
    const elapsed = performance.now() - t0;

    expect(results).toHaveLength(50);
    expect(results[49].account.email).toBe("user49@college.edu");
    expect(elapsed).toBeLessThan(3000);
  });

  it("4. AI Recommendation Validation & Sanitization Latency (Bulk Payload)", () => {
    const rawPayload = {
      executiveSummary: "Comprehensive performance analysis with dense text payload...",
      sections: {
        academicPerformance: {
          title: "1. Academic Performance",
          actualRecordedData: "CGPA 9.2 across 8 semesters.",
          calculatedStatistics: "9.2 CGPA",
          aiAssessment: "Exceptional academic consistency.",
          whyConclusion: "High grades in core CS subjects.",
          recommendations: ["Publish research", "Maintain GPA"],
        },
      },
    };

    const t0 = performance.now();
    for (let i = 0; i < 500; i++) {
      validateAndNormalizePerformanceReport(rawPayload);
    }
    const elapsed = performance.now() - t0;
    expect(elapsed).toBeLessThan(200);
  });
});
