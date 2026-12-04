import { CareerOSState } from "../types/career";
import {
  AcademicComputedMetrics,
  CodingComputedMetrics,
  computeAcademicMetrics,
  computeCodingMetrics,
  computeSkillGapAnalysis,
  SkillGapReport,
} from "./careerIntelligence";

export interface ComputedCareerMetrics {
  readinessScore: number | null;
  hasSufficientReadinessSignal: boolean;
  roadmapCompletionPct: number;
  completedMilestones: number;
  totalMilestones: number;
  skillsAcquiredCount: number;
  totalTrackedSkills: number;
  technicalSkillsCount: number;
  nonTechnicalSkillsCount: number;
  weeklyHoursTotal: number;
  activeProjectsCount: number;
  completedProjectsCount: number;
  achievementsCount: number;
  todayCompletedCount: number;
  todayTotalCount: number;
  weeklyGoalsCompletedCount: number;
  weeklyGoalsTotalCount: number;
  bookmarkedOpportunitiesCount: number;
  upcomingDeadlinesCount: number;
  academicMetrics: AcademicComputedMetrics;
  codingMetrics: CodingComputedMetrics;
  skillGapReport: SkillGapReport;
  isPerformanceAnalysisStale: boolean;
  isWeeklyReviewStale: boolean;
}

export function computeCareerMetrics(state: CareerOSState): ComputedCareerMetrics {
  const allMilestones = state.roadmap.flatMap((p) => p.milestones);
  const totalMilestones = allMilestones.length;
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const roadmapCompletionPct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const skillsAcquiredCount = state.skills.filter(
    (s) => s.proficiency !== "Not Learned"
  ).length;
  const totalTrackedSkills = state.skills.length;
  const technicalSkillsCount = state.skills.filter((s) => s.kind === "technical").length;
  const nonTechnicalSkillsCount = state.skills.filter((s) => s.kind === "non-technical").length;

  const academicMetrics = computeAcademicMetrics(state.academics);
  const codingMetrics = computeCodingMetrics(state.coding);
  const skillGapReport = computeSkillGapAnalysis(state.skills, state.profile.careerGoal);

  const activeProjectsCount = state.projects.filter((p) => p.status === "In Progress").length;
  const completedProjectsCount = state.projects.filter((p) => p.status === "Completed").length;
  const achievementsCount = state.achievements.length;

  const todayCompletedCount = state.dailyTasks.filter((t) => t.completed).length;
  const todayTotalCount = state.dailyTasks.length;
  const weeklyGoalsCompletedCount = state.weeklyGoals.filter((g) => g.completed).length;
  const weeklyGoalsTotalCount = state.weeklyGoals.length;

  const hasSufficientReadinessSignal =
    state.hasCompletedOnboarding &&
    (totalTrackedSkills > 0 ||
      totalMilestones > 0 ||
      state.projects.length > 0 ||
      academicMetrics.hasData ||
      codingMetrics.hasData);

  let readinessScore: number | null = null;
  if (hasSufficientReadinessSignal) {
    const skillPart = ((skillGapReport.alignmentPct ?? 0) / 100) * 40;
    const roadmapPart = (roadmapCompletionPct / 100) * 25;
    const projectPart = Math.min(20, completedProjectsCount * 10 + activeProjectsCount * 4 + achievementsCount * 3);
    const activityRatio = todayTotalCount > 0 ? todayCompletedCount / todayTotalCount : 0;
    const academicPart =
      academicMetrics.overallPercentage !== null
        ? (Math.min(100, academicMetrics.overallPercentage) / 100) * 10
        : activityRatio * 10;
    const codingPart = codingMetrics.hasData ? 5 : activityRatio * 5;

    readinessScore = Math.min(
      100,
      Math.round(skillPart + roadmapPart + projectPart + academicPart + codingPart)
    );
  }

  const weeklyHoursTotal = Number(
    state.weeklyLogs.reduce((sum, day) => sum + day.hours, 0).toFixed(1)
  );

  const bookmarkedOpportunitiesCount = state.opportunities.filter((o) => o.bookmarked).length;
  const now = new Date().toISOString().slice(0, 10);
  const upcomingDeadlinesCount =
    state.opportunities.filter((o) => o.bookmarked && o.deadline >= now).length +
    state.applications.filter(
      (a) => a.deadline >= now && a.status !== "Rejected" && a.status !== "Selected"
    ).length;

  const isPerformanceAnalysisStale = Boolean(
    state.performanceAnalysis &&
      state.performanceAnalysis.dataVersionAtAnalysis !== state.dataVersion
  );
  const isWeeklyReviewStale = Boolean(
    state.weeklyReview &&
      state.weeklyReview.dataVersionAtAnalysis !== undefined &&
      state.weeklyReview.dataVersionAtAnalysis !== state.dataVersion
  );

  return {
    readinessScore,
    hasSufficientReadinessSignal,
    roadmapCompletionPct,
    completedMilestones,
    totalMilestones,
    skillsAcquiredCount,
    totalTrackedSkills,
    technicalSkillsCount,
    nonTechnicalSkillsCount,
    weeklyHoursTotal,
    activeProjectsCount,
    completedProjectsCount,
    achievementsCount,
    todayCompletedCount,
    todayTotalCount,
    weeklyGoalsCompletedCount,
    weeklyGoalsTotalCount,
    bookmarkedOpportunitiesCount,
    upcomingDeadlinesCount,
    academicMetrics,
    codingMetrics,
    skillGapReport,
    isPerformanceAnalysisStale,
    isWeeklyReviewStale,
  };
}

export function buildCompactStudentContext(state: CareerOSState) {
  const metrics = computeCareerMetrics(state);
  return {
    dataVersion: state.dataVersion,
    isDemoProfile: state.profile.isDemoProfile,
    profile: {
      name: state.profile.name.split(" ")[0] || "Student",
      educationLevel: state.profile.educationLevel,
      branch: state.profile.branch,
      academicYear: state.profile.academicYear,
      semester: state.profile.semester,
      careerGoal: state.profile.careerGoal,
      preferredIndustry: state.profile.preferredIndustry,
      preferredDomain: state.profile.preferredDomain,
      shortTermGoal: state.profile.shortTermGoal,
      longTermAmbition: state.profile.longTermAmbition,
      currentlyLearning: state.profile.currentlyLearning,
      learnNext: state.profile.learnNext,
      strongestAbilities: state.profile.strongestAbilities,
      dailyHours: state.profile.timeAvailability.dailyHours,
      studyDaysPerWeek: state.profile.timeAvailability.studyDaysPerWeek,
      regularCommitments: state.profile.timeAvailability.regularCommitments,
      preferredStudyTime: state.profile.timeAvailability.preferredStudyTime,
      upcomingDeadlines: state.profile.timeAvailability.upcomingDeadlines,
      learningPreferences: state.profile.learningPreferences,
      personalGoals: state.profile.personalGoals,
      academicBackgroundNotes: {
        previousQualification: state.profile.academicBackground.previousQualification,
        reportedCgpaOrSgpa: state.profile.academicBackground.currentCgpaOrSgpa,
        academicGoals: state.profile.academicBackground.academicGoals,
        academicChallenges: state.profile.academicBackground.academicChallenges,
      },
    },
    academics: {
      hasRecordedData: metrics.academicMetrics.hasData,
      subjectCount: metrics.academicMetrics.subjectCount,
      overallPercentage: metrics.academicMetrics.overallPercentage,
      latestCgpa: metrics.academicMetrics.latestCgpa,
      strongestSubjects: metrics.academicMetrics.strongestSubjects,
      weakestSubjects: metrics.academicMetrics.weakestSubjects,
      semesterComparison: metrics.academicMetrics.semesterComparison,
      previousVsCurrent: metrics.academicMetrics.previousVsCurrent,
    },
    coding: {
      hasRecordedData: metrics.codingMetrics.hasData,
      leetcodeSolved: state.coding.leetcodeSolved,
      codechefRating: state.coding.codechefRating,
      codeforcesRating: state.coding.codeforcesRating,
      contestsParticipated: state.coding.contestsParticipated,
      weeklyCodingHours: state.coding.weeklyCodingHours,
      programmingLanguages: state.coding.programmingLanguages,
      dsaTopicsCompleted: state.coding.dsaTopicsCompleted,
      previousVsCurrent: metrics.codingMetrics.previousVsCurrent,
      githubUsername: state.coding.githubUsername,
      githubVerification: state.coding.githubVerification
        ? {
            publicRepos: state.coding.githubVerification.publicRepos,
            followers: state.coding.githubVerification.followers,
            topLanguages: state.coding.githubVerification.topLanguages,
            verifiedAt: state.coding.githubVerification.verifiedAt,
          }
        : null,
    },
    skills: state.skills.map((s) => ({
      name: s.name,
      kind: s.kind,
      proficiency: s.proficiency,
      target: s.targetProficiency,
    })),
    skillGapSummary: {
      alignmentPct: metrics.skillGapReport.alignmentPct,
      strengths: metrics.skillGapReport.strengths.map((r) => `${r.skill} (${r.currentLevel})`),
      needsImprovement: metrics.skillGapReport.needsImprovement.map(
        (r) => `${r.skill} (${r.currentLevel} -> ${r.targetLevel})`
      ),
      missingEssential: metrics.skillGapReport.missingEssential.map((r) => r.skill),
    },
    projects: state.projects.map((p) => ({
      title: p.title,
      difficulty: p.difficulty,
      status: p.status,
      technologies: p.technologies,
      hasGithubUrl: Boolean(p.githubUrl),
      hasLiveUrl: Boolean(p.liveUrl),
    })),
    achievements: state.achievements.map((a) => ({
      category: a.category,
      title: a.title,
      issuerOrOrganiser: a.issuerOrOrganiser,
      date: a.date,
    })),
    roadmapProgressPct: metrics.roadmapCompletionPct,
    todayTasks: state.dailyTasks.map((t) => ({
      category: t.category,
      title: t.title,
      completed: t.completed,
      missed: Boolean(t.missed),
      minutes: t.estimatedMinutes,
    })),
    weeklyGoals: state.weeklyGoals,
    weeklyHoursTotal: metrics.weeklyHoursTotal,
    streakDays: state.streakDays,
    readinessScore: metrics.readinessScore,
  };
}
