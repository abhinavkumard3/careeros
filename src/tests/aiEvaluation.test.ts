import { describe, expect, it } from "vitest";
import {
  validateAndNormalizePerformanceReport,
  validateAndNormalizeRoadmapResponse,
  validateAndNormalizeAgentResponse,
  validateAndNormalizeDailyPlanResponse,
  validateAndNormalizeSkillGapAdvice,
  validateAndNormalizeProjectRecommendations,
  validateAndNormalizeProjectImprovement,
  validateAndNormalizeWeeklyReview,
  validateAndNormalizeIdentityContent,
} from "../../server/validation";
import {
  computeSkillGapAnalysis,
  generateTailoredSixPhaseRoadmap,
  generateInitialDailySchedule,
} from "../utils/careerIntelligence";
import { createBlankStudentState } from "../data/demoData";
import { SkillItem, EducationLevel } from "../types/career";

describe("CareerPilot AI — AI Response Quality Evaluation System", () => {
  const beginnerProfile = {
    ...createBlankStudentState("stu_beg", "Aarav Beginner", "aarav@college.edu").profile,
    educationLevel: "Undergraduate (BTech/BE/BSc)" as EducationLevel,
    branch: "Computer Science",
    academicYear: "1st Year",
    careerGoal: "Full Stack Developer",
    experienceLevel: "Beginner" as const,
    dailyHours: 2,
  };

  const advancedProfile = {
    ...createBlankStudentState("stu_adv", "Priya Advanced", "priya@college.edu").profile,
    educationLevel: "Undergraduate (BTech/BE/BSc)" as EducationLevel,
    branch: "Computer Science",
    academicYear: "4th Year",
    careerGoal: "AI/ML Engineer",
    experienceLevel: "Advanced" as const,
    dailyHours: 4,
  };

  const beginnerSkills: SkillItem[] = [
    {
      id: "s1",
      name: "Python",
      category: "Core Programming",
      kind: "technical",
      proficiency: "Basic",
      targetProficiency: "Intermediate",
      progressPct: 40,
      lastUpdated: "2026-12-01",
    },
  ];

  const advancedSkills: SkillItem[] = [
    {
      id: "s2",
      name: "Python",
      category: "Core Programming",
      kind: "technical",
      proficiency: "Advanced",
      targetProficiency: "Advanced",
      progressPct: 90,
      lastUpdated: "2026-12-01",
    },
    {
      id: "s3",
      name: "PyTorch",
      category: "Technical",
      kind: "technical",
      proficiency: "Intermediate",
      targetProficiency: "Advanced",
      progressPct: 70,
      lastUpdated: "2026-12-01",
    },
  ];

  it("1. Relevance & Personalization: Tailors skill-gap analysis to student's exact career goal and current skill level", () => {
    const fullStackGap = computeSkillGapAnalysis(beginnerSkills, beginnerProfile.careerGoal);
    const aiMlGap = computeSkillGapAnalysis(advancedSkills, advancedProfile.careerGoal);

    expect(
      fullStackGap.missingEssential.some((r) => r.skill.toLowerCase().includes("react") || r.skill.toLowerCase().includes("javascript"))
    ).toBe(true);

    expect(
      aiMlGap.missingEssential.some((r) => r.skill.toLowerCase().includes("machine learning") || r.skill.toLowerCase().includes("deep learning"))
    ).toBe(true);
  });

  it("2. Realistic Roadmaps: Generates 6-phase structured roadmaps with realistic milestones and time estimates", () => {
    const roadmap = generateTailoredSixPhaseRoadmap(beginnerProfile, beginnerSkills);
    expect(roadmap).toHaveLength(6);

    for (const phase of roadmap) {
      expect(phase.title.length).toBeGreaterThan(0);
      expect(phase.milestones.length).toBeGreaterThan(0);
      for (const ms of phase.milestones) {
        expect(ms.title).toBeDefined();
        expect(ms.whyItMatters).toBeDefined();
        expect(ms.practicalTask).toBeDefined();
        expect(ms.estimatedTime).toBeDefined();
      }
    }

    const schedule = generateInitialDailySchedule(beginnerProfile, beginnerSkills, roadmap);
    expect(schedule.dailyTasks.length).toBeGreaterThan(0);
    for (const task of schedule.dailyTasks) {
      expect(task.estimatedMinutes).toBeGreaterThanOrEqual(10);
      expect(task.estimatedMinutes).toBeLessThanOrEqual(240);
    }
  });

  it("3. Factual Consistency & Hallucination Prevention: AI evaluation and normalization do not invent unrecorded qualifications", () => {
    const rawReport = {
      executiveSummary: "Initial student progress report.\u0000",
      sections: {
        academicPerformance: {
          title: "1. Academic Performance",
          actualRecordedData: "No data recorded yet.",
          calculatedStatistics: "0 semesters recorded",
          aiAssessment: "Record your semester marks to begin academic tracking.",
          whyConclusion: "No marks entered in student workspace.",
          recommendations: ["Add semester SGPA"],
        },
      },
    };

    const normalized = validateAndNormalizePerformanceReport(rawReport);
    expect(normalized.sections.academicPerformance.actualRecordedData).toBe("No data recorded yet.");
    expect(normalized.sections.codingDevelopment.actualRecordedData).toBe("No data recorded yet.");
    expect(normalized.sections.projectQuality.actualRecordedData).toBe("No data recorded yet.");
  });

  it("4. Structured Response Formatting & Understandability: Normalizers enforce strict schema and types", () => {
    const agentRes = validateAndNormalizeAgentResponse({
      reply: "Focus on mastering Python data structures.",
      suggestedNextActions: ["Solve 3 array problems", "Review dict methods"],
      recommendedModule: "roadmap",
    });
    expect(agentRes.reply).toBe("Focus on mastering Python data structures.");
    expect(agentRes.suggestedNextActions).toHaveLength(2);
    expect(agentRes.recommendedModule).toBe("roadmap");

    const projRecs = validateAndNormalizeProjectRecommendations({
      projects: [
        {
          title: "Full Stack Task Manager",
          problemStatement: "Students struggle to track study tasks.",
          description: "Build a React and Node.js task manager.",
          difficulty: "Beginner",
          technologies: ["React", "Node.js"],
          skillsGained: ["API Design", "State Management"],
          developmentSteps: ["Setup DB", "Build UI", "Deploy"],
          suggestedFeatures: ["Authentication", "Filtering"],
          expectedOutcome: "Deployed app.",
          githubDocsGuidance: "Include README.",
        },
      ],
    });
    expect(projRecs.projects).toHaveLength(1);
    expect(projRecs.projects[0].difficulty).toBe("Beginner");
  });

  it("5. Missing Information & Safe Fallback Handling: Gracefully populates defaults on partial or null data", () => {
    expect(() => validateAndNormalizePerformanceReport(null)).toThrow(SyntaxError);
    expect(() => validateAndNormalizeRoadmapResponse(null)).toThrow(SyntaxError);
    expect(() => validateAndNormalizeAgentResponse({ reply: "" })).toThrow(SyntaxError);
    expect(() => validateAndNormalizeProjectRecommendations({ projects: [] })).toThrow(SyntaxError);

    const partialPlan = validateAndNormalizeDailyPlanResponse({
      tasks: [{ title: "Study session", estimatedMinutes: 500 }],
    }, 120);
    expect(partialPlan.tasks[0].estimatedMinutes).toBe(240);
    expect(partialPlan.tasks[0].category).toBe("learning");
  });

  it("6. Malformed AI Payload Protection: Strips unauthorized module IDs and sanitizes strings", () => {
    const maliciousAgent = validateAndNormalizeAgentResponse({
      reply: "Check this out\u0007.",
      recommendedModule: "__proto__/admin/hack",
      suggestedNextActions: ["<script>alert(1)</script>"],
    });
    expect(maliciousAgent.recommendedModule).toBeUndefined();
    expect(maliciousAgent.reply).toBe("Check this out.");
    expect(maliciousAgent.suggestedNextActions[0]).toBe("<script>alert(1)</script>");
  });
});
