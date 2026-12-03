export type EducationLevel =
  | "Class 10"
  | "Intermediate (11-12)"
  | "Diploma"
  | "Undergraduate (BTech/BE/BSc)"
  | "Final Year Student"
  | "Fresh Graduate";

export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";

export type ProficiencyLevel =
  | "Not Learned"
  | "Beginner"
  | "Basic"
  | "Intermediate"
  | "Advanced"
  | "Expert";

export type SkillCategory =
  | "Technical"
  | "Non-Technical"
  | "Core Programming"
  | "Frontend"
  | "Backend & APIs"
  | "Databases & Cloud"
  | "Engineering Practices"
  | "Domain & Analytical";

export type CareerGoalOption =
  | "Software Developer"
  | "Full Stack Developer"
  | "AI/ML Engineer"
  | "Data Scientist"
  | "Cybersecurity Engineer"
  | "Cloud Engineer"
  | "Government Employee"
  | "Competitive Exam Aspirant"
  | "Researcher"
  | "Entrepreneur"
  | "Higher Studies"
  | "Other";

export type LearningPreferenceMode =
  | "Practical Learning"
  | "Theoretical Learning"
  | "Balanced";

export type LearningFormat =
  | "Hands-on Coding"
  | "Videos"
  | "Documentation"
  | "Structured Courses";

export type ModuleId =
  | "dashboard"
  | "profile"
  | "academics"
  | "coding"
  | "skills"
  | "projects"
  | "certifications"
  | "analysis"
  | "roadmap"
  | "planner"
  | "agent"
  | "opportunities"
  | "tracker"
  | "settings";

export type ThemeMode = "dark" | "light";

export interface StudentPersonalGoals {
  academicTarget: string;
  codingTarget: string;
  skillTarget: string;
  projectTarget: string;
  internshipTarget: string;
  placementTarget: string;
  careerTarget: string;
}

export interface StudentAcademicBackground {
  previousQualification: string;
  currentCgpaOrSgpa: string;
  subjectsStudied: string[];
  strongestSubjects: string[];
  improvementSubjects: string[];
  academicGoals: string;
  academicChallenges: string;
}

export interface StudentLearningPreferences {
  interestedSubjects: string[];
  preferredProjectTypes: string;
  practicalVsTheoretical: LearningPreferenceMode;
  preferredFormat: LearningFormat;
  extracurricularActivities: string;
  motivation: string;
  learningDifficulties: string;
}

export interface StudentTimeAvailability {
  dailyHours: number;
  studyDaysPerWeek: number;
  regularCommitments: string;
  preferredStudyTime: string;
  upcomingDeadlines: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  ageRange: string;
  educationLevel: EducationLevel;
  institution: string;
  branch: string;
  academicYear: string;
  semester: string;
  location: string;
  // Academic background (Step 2)
  academicBackground: StudentAcademicBackground;
  // Career interests (Step 3)
  careerGoal: string;
  customCareerGoal: string;
  preferredIndustry: string;
  preferredDomain: string;
  dreamCompanies: string;
  shortTermGoal: string;
  longTermAmbition: string;
  // Skill focus reflection (Step 4)
  currentlyLearning: string;
  learnNext: string;
  strongestAbilities: string;
  // Learning & Time (Steps 6-7)
  learningPreferences: StudentLearningPreferences;
  timeAvailability: StudentTimeAvailability;
  // Personal Goals (Step 8)
  personalGoals: StudentPersonalGoals;
  // Legacy / quick-access summaries derived or edited cleanly
  favouriteSubjects: string[];
  initialSkills: string[];
  interests: string[];
  preferredFields: string[];
  dreamJob: string;
  dailyHours: number;
  learningStyle: "Hands-on Projects" | "Structured Courses" | "Reading & Docs" | "Visual & Interactive";
  experienceLevel: ExperienceLevel;
  avatarUrl?: string;
  isDemoProfile: boolean;
}

export interface SubjectMarkRecord {
  id: string;
  semester: string;
  subjectName: string;
  subjectCode?: string;
  internalMarks: number;
  externalMarks: number;
  assignmentMarks: number;
  practicalMarks: number;
  totalMarks: number;
  maxMarks: number;
  examDate: string;
  credits?: number;
}

export interface SemesterSummaryRecord {
  id: string;
  semesterName: string;
  sgpa: number | null;
  cgpa: number | null;
  examDate: string;
  notes: string;
}

export interface AcademicDataState {
  subjects: SubjectMarkRecord[];
  semesters: SemesterSummaryRecord[];
  currentCgpa: number | null;
  targetCgpa: number | null;
}

export interface GitHubVerificationSnapshot {
  username: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  topLanguages: string[];
  recentRepos: {
    name: string;
    url: string;
    language: string;
    stars: number;
    updatedAt: string;
  }[];
  verifiedAt: string;
  sourceLabel: "Externally Verified (GitHub Public API)";
}

export interface MonthlyCodingLog {
  month: string;
  problemsSolved: number;
  codingHours: number;
  contests: number;
}

export interface CodingProfileData {
  leetcodeSolved: number | null;
  codechefRating: number | null;
  codeforcesRating: number | null;
  contestsParticipated: number | null;
  programmingLanguages: string[];
  githubUsername: string;
  githubUrl: string;
  dsaTopicsCompleted: string[];
  weeklyCodingHours: number | null;
  monthlyHistory: MonthlyCodingLog[];
  githubVerification: GitHubVerificationSnapshot | null;
  lastManualUpdate: string | null;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  kind: "technical" | "non-technical";
  proficiency: ProficiencyLevel;
  targetProficiency: ProficiencyLevel;
  progressPct: number;
  evidenceNote?: string;
  lastUpdated: string;
}

export interface RoadmapMilestone {
  id: string;
  skillToLearn: string;
  title: string;
  whyItMatters: string;
  resources: { title: string; provider: string; type: string }[];
  practicalTask: string;
  estimatedTime: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  description: string;
  estimatedDuration: string;
  skillsToAcquire: string[];
  milestones: RoadmapMilestone[];
}

export interface DailyTask {
  id: string;
  category: "learning" | "exercise" | "project" | "career" | "revision";
  title: string;
  description: string;
  estimatedMinutes: number;
  relatedSkill: string;
  completed: boolean;
  missed?: boolean;
  scheduledDate: string;
}

export interface WeeklyGoalItem {
  id: string;
  title: string;
  targetMetric: string;
  completed: boolean;
}

export interface ProjectImprovementFeedback {
  overallAssessment: string;
  highImpactFeatures: string[];
  technicalUpgrades: string[];
  resumeBullets: string[];
  readmeTips: string[];
  generatedAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  problemStatement: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  technologies: string[];
  skillsGained: string[];
  contribution: string;
  completionDate: string;
  developmentSteps: string[];
  suggestedFeatures: string[];
  expectedOutcome: string;
  githubDocsGuidance: string;
  status: "Recommended" | "Saved" | "In Progress" | "Completed";
  githubUrl: string;
  liveUrl: string;
  aiImprovements?: ProjectImprovementFeedback;
}

export type AchievementCategory =
  | "Hackathon"
  | "Competition"
  | "Internship"
  | "Workshop"
  | "Certification"
  | "Award";

export interface AchievementItem {
  id: string;
  category: AchievementCategory;
  title: string;
  issuerOrOrganiser: string;
  date: string;
  credentialOrProofUrl: string;
  skillsValidated: string[];
  description: string;
  verifiedType: "Manually Entered";
}

export type OpportunityCategory =
  | "Hackathon"
  | "Coding Competition"
  | "Internship"
  | "Scholarship"
  | "Workshop"
  | "Developer Event"
  | "Open Source";

export interface OpportunityItem {
  id: string;
  name: string;
  category: OpportunityCategory;
  organiser: string;
  eligibility: string;
  requiredSkills: string[];
  deadline: string;
  mode: "Online" | "Hybrid" | "In-Person";
  location: string;
  officialUrl: string;
  isDemoData: boolean;
  bookmarked: boolean;
  educationLevels: string[];
  branches: string[];
}

export type ApplicationStatus =
  | "Interested"
  | "Preparing"
  | "Applied"
  | "Assessment"
  | "Interview"
  | "Selected"
  | "Rejected";

export interface ApplicationItem {
  id: string;
  company: string;
  position: string;
  appliedDate: string;
  deadline: string;
  status: ApplicationStatus;
  notes: string;
  officialUrl: string;
  opportunityId?: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedNextActions?: string[];
  recommendedModule?: ModuleId;
  timestamp: string;
}

export interface WeeklyDayLog {
  day: string;
  hours: number;
  tasksCompleted: number;
}

export interface PerformanceReportSection {
  title: string;
  actualRecordedData: string;
  calculatedStatistics: string;
  aiAssessment: string;
  whyConclusion: string;
  recommendations: string[];
}

export interface PersonalPerformanceAnalysisReport {
  executiveSummary: string;
  sections: {
    academicPerformance: PerformanceReportSection;
    codingDevelopment: PerformanceReportSection;
    technicalSkills: PerformanceReportSection;
    nonTechnicalSkills: PerformanceReportSection;
    projectQuality: PerformanceReportSection;
    careerReadiness: PerformanceReportSection;
    strengthsAndWeaknesses: PerformanceReportSection;
    learningConsistency: PerformanceReportSection;
    skillGaps: PerformanceReportSection;
    improvementOpportunities: PerformanceReportSection;
  };
  guidanceDisclaimer: string;
  generatedAt: string;
  dataVersionAtAnalysis: number;
}

export interface WeeklyReviewReport {
  executiveSummary: string;
  winsAndHighlights: string[];
  missedOrPendingFocus: string[];
  recommendedImprovements: string[];
  nextWeekPriorities: {
    title: string;
    actionStep: string;
    estimatedHours: number;
  }[];
  momentumAdvice: string;
  generatedAt: string;
  dataVersionAtAnalysis?: number;
}

export interface CareerAssessmentResult {
  profileSummary: string;
  strengths: string[];
  skillGaps: {
    skill: string;
    priority: string;
    reason: string;
  }[];
  recommendedPaths: {
    title: string;
    fitSummary: string;
    matchReason: string;
    keySkillsNeeded: string[];
    firstStep: string;
  }[];
  guidanceDisclaimer: string;
  generatedAt: string;
}

export interface MockInterviewQuestion {
  id: string;
  category: string;
  question: string;
  whatInterviewerLooksFor: string;
}

export interface MockInterviewEvaluation {
  clarityScore: number;
  strengths: string[];
  improvements: string[];
  sampleStrongerAnswer: string;
  followUpTip: string;
}

export interface CareerOSState {
  accountId: string | null;
  hasCompletedOnboarding: boolean;
  dataVersion: number;
  profile: StudentProfile;
  academics: AcademicDataState;
  coding: CodingProfileData;
  assessmentAnswers: Record<string, string>;
  assessmentResult: CareerAssessmentResult | null;
  performanceAnalysis: PersonalPerformanceAnalysisReport | null;
  skills: SkillItem[];
  roadmap: RoadmapPhase[];
  dailyTasks: DailyTask[];
  weeklyGoals: WeeklyGoalItem[];
  dailyCoachNote: string;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  opportunities: OpportunityItem[];
  applications: ApplicationItem[];
  agentMessages: AgentMessage[];
  weeklyLogs: WeeklyDayLog[];
  streakDays: number;
  weeklyReview: WeeklyReviewReport | null;
  lastUpdated: string;
}

export interface LocalStudentAccount {
  id: string;
  email: string;
  fullName: string;
  passwordSalt: string;
  passwordHash: string;
  recoveryKeyHash: string;
  createdAt: string;
}
