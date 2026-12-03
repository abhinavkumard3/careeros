import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import {
  CodingProfileData,
  EducationLevel,
  LearningFormat,
  LearningPreferenceMode,
  ProficiencyLevel,
  ProjectItem,
  SkillItem,
  StudentProfile,
} from "../types/career";
import {
  CAREER_PATH_OPTIONS,
  NON_TECHNICAL_SKILL_OPTIONS,
  PROFICIENCY_SCORE,
  TECHNICAL_SKILL_OPTIONS,
  generateInitialDailySchedule,
  generateTailoredSixPhaseRoadmap,
} from "../utils/careerIntelligence";
import { verifyGithubProfileAPI } from "../services/aiClient";
import { extractSafeGithubUsername, sanitizeSafeUrl, sanitizeTextInput } from "../utils/security";

interface OnboardingWizardProps {
  initialProfile: StudentProfile;
  initialSkills: SkillItem[];
  initialCoding: CodingProfileData;
  initialProjects: ProjectItem[];
  onComplete: (payload: {
    profile: StudentProfile;
    skills: SkillItem[];
    coding: CodingProfileData;
    projects: ProjectItem[];
    roadmap: ReturnType<typeof generateTailoredSixPhaseRoadmap>;
    dailyTasks: ReturnType<typeof generateInitialDailySchedule>["dailyTasks"];
    dailyCoachNote: string;
  }) => void;
}

const STEP_LABELS = [
  "1. Personal Info",
  "2. Academics",
  "3. Career Interests",
  "4. Skills Matrix",
  "5. Coding & GitHub",
  "6. Learning Style",
  "7. Time & Schedule",
  "8. Goals",
  "9. Review & Save",
];

const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  "Beginner",
  "Basic",
  "Intermediate",
  "Advanced",
  "Expert",
];

function splitCommaList(val: string): string[] {
  return val
    .split(",")
    .map((s) => sanitizeTextInput(s, 80))
    .filter(Boolean);
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  initialSkills,
  initialCoding,
  initialProjects,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Step 1
  const [name, setName] = useState(initialProfile.name);
  const [ageRange, setAgeRange] = useState(initialProfile.ageRange || "18-20");
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(initialProfile.educationLevel);
  const [institution, setInstitution] = useState(initialProfile.institution);
  const [branch, setBranch] = useState(initialProfile.branch);
  const [academicYear, setAcademicYear] = useState(initialProfile.academicYear);
  const [semester, setSemester] = useState(initialProfile.semester);
  const [location, setLocation] = useState(initialProfile.location);

  // Step 2 (Academics)
  const [previousQualification, setPreviousQualification] = useState(
    initialProfile.academicBackground.previousQualification
  );
  const [currentCgpaOrSgpa, setCurrentCgpaOrSgpa] = useState(
    initialProfile.academicBackground.currentCgpaOrSgpa
  );
  const [subjectsStudiedInput, setSubjectsStudiedInput] = useState(
    initialProfile.academicBackground.subjectsStudied.join(", ")
  );
  const [strongestSubjectsInput, setStrongestSubjectsInput] = useState(
    initialProfile.academicBackground.strongestSubjects.join(", ")
  );
  const [improvementSubjectsInput, setImprovementSubjectsInput] = useState(
    initialProfile.academicBackground.improvementSubjects.join(", ")
  );
  const [academicGoals, setAcademicGoals] = useState(
    initialProfile.academicBackground.academicGoals
  );
  const [academicChallenges, setAcademicChallenges] = useState(
    initialProfile.academicBackground.academicChallenges
  );

  // Step 3 (Career Interests)
  const [selectedCareerPath, setSelectedCareerPath] = useState(
    initialProfile.careerGoal || "Full Stack Developer"
  );
  const [customCareerGoal, setCustomCareerGoal] = useState(initialProfile.customCareerGoal);
  const [preferredIndustry, setPreferredIndustry] = useState(initialProfile.preferredIndustry);
  const [preferredDomain, setPreferredDomain] = useState(initialProfile.preferredDomain);
  const [dreamCompanies, setDreamCompanies] = useState(initialProfile.dreamCompanies);
  const [shortTermGoal, setShortTermGoal] = useState(initialProfile.shortTermGoal);
  const [longTermAmbition, setLongTermAmbition] = useState(initialProfile.longTermAmbition);

  // Step 4 (Skills Assessment — per skill explicit proficiency)
  const [skillMap, setSkillMap] = useState<Record<string, ProficiencyLevel>>(() => {
    const map: Record<string, ProficiencyLevel> = {};
    for (const sk of initialSkills) {
      map[sk.name] = sk.proficiency;
    }
    return map;
  });
  const [customSkillInput, setCustomSkillInput] = useState("");
  const [customSkillKind, setCustomSkillKind] = useState<"technical" | "non-technical">("technical");
  const [customSkills, setCustomSkills] = useState<{ name: string; kind: "technical" | "non-technical" }[]>([]);
  const [currentlyLearning, setCurrentlyLearning] = useState(initialProfile.currentlyLearning);
  const [learnNext, setLearnNext] = useState(initialProfile.learnNext);
  const [strongestAbilities, setStrongestAbilities] = useState(initialProfile.strongestAbilities);

  // Step 5 (Coding & Practical Experience)
  const [leetcodeSolved, setLeetcodeSolved] = useState(
    initialCoding.leetcodeSolved !== null ? String(initialCoding.leetcodeSolved) : ""
  );
  const [codechefRating, setCodechefRating] = useState(
    initialCoding.codechefRating !== null ? String(initialCoding.codechefRating) : ""
  );
  const [codeforcesRating, setCodeforcesRating] = useState(
    initialCoding.codeforcesRating !== null ? String(initialCoding.codeforcesRating) : ""
  );
  const [contestsParticipated, setContestsParticipated] = useState(
    initialCoding.contestsParticipated !== null ? String(initialCoding.contestsParticipated) : ""
  );
  const [programmingLanguagesInput, setProgrammingLanguagesInput] = useState(
    initialCoding.programmingLanguages.join(", ")
  );
  const [githubInput, setGithubInput] = useState(
    initialCoding.githubUrl || initialCoding.githubUsername
  );
  const [githubVerification, setGithubVerification] = useState(initialCoding.githubVerification);
  const [verifyingGithub, setVerifyingGithub] = useState(false);
  const [githubVerifyMsg, setGithubVerifyMsg] = useState<string | null>(null);
  const [dsaTopicsInput, setDsaTopicsInput] = useState(
    initialCoding.dsaTopicsCompleted.join(", ")
  );
  const [weeklyCodingHours, setWeeklyCodingHours] = useState(
    initialCoding.weeklyCodingHours !== null ? String(initialCoding.weeklyCodingHours) : ""
  );
  const [existingProjects, setExistingProjects] = useState<
    { id: string; title: string; technologies: string; description: string }[]
  >(
    initialProjects.map((p) => ({
      id: p.id,
      title: p.title,
      technologies: p.technologies.join(", "),
      description: p.description,
    }))
  );
  const [draftProjTitle, setDraftProjTitle] = useState("");
  const [draftProjTech, setDraftProjTech] = useState("");
  const [draftProjDesc, setDraftProjDesc] = useState("");

  // Step 6 (Learning Preferences)
  const [interestedSubjectsInput, setInterestedSubjectsInput] = useState(
    initialProfile.learningPreferences.interestedSubjects.join(", ")
  );
  const [preferredProjectTypes, setPreferredProjectTypes] = useState(
    initialProfile.learningPreferences.preferredProjectTypes
  );
  const [practicalVsTheoretical, setPracticalVsTheoretical] = useState<LearningPreferenceMode>(
    initialProfile.learningPreferences.practicalVsTheoretical
  );
  const [preferredFormat, setPreferredFormat] = useState<LearningFormat>(
    initialProfile.learningPreferences.preferredFormat
  );
  const [extracurricularActivities, setExtracurricularActivities] = useState(
    initialProfile.learningPreferences.extracurricularActivities
  );
  const [motivation, setMotivation] = useState(initialProfile.learningPreferences.motivation);
  const [learningDifficulties, setLearningDifficulties] = useState(
    initialProfile.learningPreferences.learningDifficulties
  );

  // Step 7 (Time Availability)
  const [dailyHours, setDailyHours] = useState(initialProfile.timeAvailability.dailyHours || 2);
  const [studyDaysPerWeek, setStudyDaysPerWeek] = useState(
    initialProfile.timeAvailability.studyDaysPerWeek || 5
  );
  const [regularCommitments, setRegularCommitments] = useState(
    initialProfile.timeAvailability.regularCommitments
  );
  const [preferredStudyTime, setPreferredStudyTime] = useState(
    initialProfile.timeAvailability.preferredStudyTime || "Evening"
  );
  const [upcomingDeadlines, setUpcomingDeadlines] = useState(
    initialProfile.timeAvailability.upcomingDeadlines
  );

  // Step 8 (Personal Goals)
  const [academicTarget, setAcademicTarget] = useState(initialProfile.personalGoals.academicTarget);
  const [codingTarget, setCodingTarget] = useState(initialProfile.personalGoals.codingTarget);
  const [skillTarget, setSkillTarget] = useState(initialProfile.personalGoals.skillTarget);
  const [projectTarget, setProjectTarget] = useState(initialProfile.personalGoals.projectTarget);
  const [internshipTarget, setInternshipTarget] = useState(
    initialProfile.personalGoals.internshipTarget
  );
  const [placementTarget, setPlacementTarget] = useState(
    initialProfile.personalGoals.placementTarget
  );
  const [careerTarget, setCareerTarget] = useState(initialProfile.personalGoals.careerTarget);

  const effectiveCareerGoal =
    selectedCareerPath === "Other"
      ? sanitizeTextInput(customCareerGoal, 120) || "Custom Career Path"
      : selectedCareerPath;

  const toggleSkill = (name: string) => {
    setSkillMap((prev) => {
      const next = { ...prev };
      if (next[name]) {
        delete next[name];
      } else {
        next[name] = "Beginner";
      }
      return next;
    });
  };

  const setSkillProficiency = (name: string, level: ProficiencyLevel) => {
    setSkillMap((prev) => ({ ...prev, [name]: level }));
  };

  const handleAddCustomSkill = () => {
    const clean = sanitizeTextInput(customSkillInput, 60);
    if (!clean) return;
    if (!customSkills.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      setCustomSkills((prev) => [...prev, { name: clean, kind: customSkillKind }]);
    }
    setSkillMap((prev) => ({ ...prev, [clean]: "Beginner" }));
    setCustomSkillInput("");
  };

  const handleVerifyGithub = async () => {
    const uname = extractSafeGithubUsername(githubInput);
    if (!uname) {
      setGithubVerifyMsg("Enter a valid GitHub username or github.com profile URL.");
      return;
    }
    setVerifyingGithub(true);
    setGithubVerifyMsg(null);
    try {
      const verified = await verifyGithubProfileAPI(uname);
      setGithubVerification(verified);
      setGithubVerifyMsg(
        `Verified via GitHub Public API: @${verified.username} (${verified.publicRepos} public repos)`
      );
    } catch (err) {
      setGithubVerification(null);
      setGithubVerifyMsg(
        err instanceof Error ? err.message : "Could not verify GitHub right now."
      );
    } finally {
      setVerifyingGithub(false);
    }
  };

  const handleAddExistingProject = () => {
    const cleanTitle = sanitizeTextInput(draftProjTitle, 120);
    if (!cleanTitle) return;
    setExistingProjects((prev) => [
      ...prev,
      {
        id: `proj-onb-${Date.now()}`,
        title: cleanTitle,
        technologies: sanitizeTextInput(draftProjTech, 200),
        description: sanitizeTextInput(draftProjDesc, 500),
      },
    ]);
    setDraftProjTitle("");
    setDraftProjTech("");
    setDraftProjDesc("");
  };

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 1) {
      if (sanitizeTextInput(name, 80).length < 2) {
        setError("Please enter your full name.");
        return false;
      }
      if (!sanitizeTextInput(branch, 100)) {
        setError("Please enter your branch, stream, or department.");
        return false;
      }
      if (!sanitizeTextInput(academicYear, 60)) {
        setError("Please enter your current academic year or class.");
        return false;
      }
    }
    if (step === 3 && selectedCareerPath === "Other" && !sanitizeTextInput(customCareerGoal, 120)) {
      setError("Please enter your custom career goal.");
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(9, s + 1));
  };

  const prevStep = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFinalize = () => {
    const today = new Date().toISOString().slice(0, 10);
    const techSet = new Set<string>(TECHNICAL_SKILL_OPTIONS);
    const nonTechSet = new Set<string>(NON_TECHNICAL_SKILL_OPTIONS);

    const builtSkills: SkillItem[] = Object.entries(skillMap).map(([skName, level], idx) => {
      const customMatch = customSkills.find((c) => c.name === skName);
      const kind: "technical" | "non-technical" = customMatch
        ? customMatch.kind
        : nonTechSet.has(skName)
          ? "non-technical"
          : techSet.has(skName)
            ? "technical"
            : "technical";
      return {
        id: `sk-${idx}-${skName.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
        name: skName,
        category: kind === "non-technical" ? "Non-Technical" : "Technical",
        kind,
        proficiency: level,
        targetProficiency: level === "Expert" ? "Expert" : "Intermediate",
        progressPct: PROFICIENCY_SCORE[level],
        lastUpdated: today,
      };
    });

    const parsedDaily = Math.min(16, Math.max(0.5, Number(dailyHours) || 2));
    const finalProfile: StudentProfile = {
      name: sanitizeTextInput(name, 80),
      email: initialProfile.email,
      ageRange,
      educationLevel,
      institution: sanitizeTextInput(institution, 120),
      branch: sanitizeTextInput(branch, 100),
      academicYear: sanitizeTextInput(academicYear, 60),
      semester: sanitizeTextInput(semester, 60),
      location: sanitizeTextInput(location, 80),
      academicBackground: {
        previousQualification: sanitizeTextInput(previousQualification, 140),
        currentCgpaOrSgpa: sanitizeTextInput(currentCgpaOrSgpa, 40),
        subjectsStudied: splitCommaList(subjectsStudiedInput),
        strongestSubjects: splitCommaList(strongestSubjectsInput),
        improvementSubjects: splitCommaList(improvementSubjectsInput),
        academicGoals: sanitizeTextInput(academicGoals, 240),
        academicChallenges: sanitizeTextInput(academicChallenges, 240),
      },
      careerGoal: effectiveCareerGoal,
      customCareerGoal: selectedCareerPath === "Other" ? effectiveCareerGoal : "",
      preferredIndustry: sanitizeTextInput(preferredIndustry, 100),
      preferredDomain: sanitizeTextInput(preferredDomain, 100),
      dreamCompanies: sanitizeTextInput(dreamCompanies, 160),
      shortTermGoal: sanitizeTextInput(shortTermGoal, 240),
      longTermAmbition: sanitizeTextInput(longTermAmbition, 240),
      currentlyLearning: sanitizeTextInput(currentlyLearning, 200),
      learnNext: sanitizeTextInput(learnNext, 200),
      strongestAbilities: sanitizeTextInput(strongestAbilities, 200),
      learningPreferences: {
        interestedSubjects: splitCommaList(interestedSubjectsInput),
        preferredProjectTypes: sanitizeTextInput(preferredProjectTypes, 180),
        practicalVsTheoretical,
        preferredFormat,
        extracurricularActivities: sanitizeTextInput(extracurricularActivities, 180),
        motivation: sanitizeTextInput(motivation, 200),
        learningDifficulties: sanitizeTextInput(learningDifficulties, 200),
      },
      timeAvailability: {
        dailyHours: parsedDaily,
        studyDaysPerWeek: Math.min(7, Math.max(1, Number(studyDaysPerWeek) || 5)),
        regularCommitments: sanitizeTextInput(regularCommitments, 200),
        preferredStudyTime,
        upcomingDeadlines: sanitizeTextInput(upcomingDeadlines, 200),
      },
      personalGoals: {
        academicTarget: sanitizeTextInput(academicTarget, 180),
        codingTarget: sanitizeTextInput(codingTarget, 180),
        skillTarget: sanitizeTextInput(skillTarget, 180),
        projectTarget: sanitizeTextInput(projectTarget, 180),
        internshipTarget: sanitizeTextInput(internshipTarget, 180),
        placementTarget: sanitizeTextInput(placementTarget, 180),
        careerTarget: sanitizeTextInput(careerTarget, 180) || effectiveCareerGoal,
      },
      favouriteSubjects: splitCommaList(strongestSubjectsInput),
      initialSkills: builtSkills.map((s) => s.name),
      interests: splitCommaList(interestedSubjectsInput),
      preferredFields: [sanitizeTextInput(preferredDomain || effectiveCareerGoal, 100)],
      dreamJob: effectiveCareerGoal,
      dailyHours: parsedDaily,
      learningStyle:
        preferredFormat === "Hands-on Coding"
          ? "Hands-on Projects"
          : preferredFormat === "Documentation"
            ? "Reading & Docs"
            : preferredFormat === "Videos"
              ? "Visual & Interactive"
              : "Structured Courses",
      experienceLevel: builtSkills.some(
        (s) => s.proficiency === "Advanced" || s.proficiency === "Expert"
      )
        ? "Advanced"
        : builtSkills.some((s) => s.proficiency === "Intermediate")
          ? "Intermediate"
          : "Beginner",
      isDemoProfile: false,
    };

    const parseOptionalNum = (v: string): number | null => {
      if (!v.trim()) return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };

    const safeGhUser = extractSafeGithubUsername(githubInput) ?? "";
    const safeGhUrl =
      githubVerification?.profileUrl ??
      (safeGhUser ? `https://github.com/${safeGhUser}` : sanitizeSafeUrl(githubInput) ?? "");

    const finalCoding: CodingProfileData = {
      leetcodeSolved: parseOptionalNum(leetcodeSolved),
      codechefRating: parseOptionalNum(codechefRating),
      codeforcesRating: parseOptionalNum(codeforcesRating),
      contestsParticipated: parseOptionalNum(contestsParticipated),
      programmingLanguages: splitCommaList(programmingLanguagesInput),
      githubUsername: safeGhUser,
      githubUrl: safeGhUrl,
      dsaTopicsCompleted: splitCommaList(dsaTopicsInput),
      weeklyCodingHours: parseOptionalNum(weeklyCodingHours),
      monthlyHistory: [],
      githubVerification,
      lastManualUpdate:
        leetcodeSolved || codechefRating || codeforcesRating || contestsParticipated || weeklyCodingHours
          ? today
          : null,
    };

    const finalProjects: ProjectItem[] = existingProjects.map((ep) => ({
      id: ep.id,
      title: ep.title,
      problemStatement: "Student-entered existing project",
      description: ep.description || "Entered during student onboarding.",
      difficulty: "Beginner",
      technologies: splitCommaList(ep.technologies),
      skillsGained: splitCommaList(ep.technologies),
      contribution: "Builder",
      completionDate: "",
      developmentSteps: [],
      suggestedFeatures: [],
      expectedOutcome: "Portfolio project",
      githubDocsGuidance: "Document architecture and setup cleanly.",
      status: "Completed",
      githubUrl: "",
      liveUrl: "",
    }));

    const roadmap = generateTailoredSixPhaseRoadmap(finalProfile, builtSkills);
    const { dailyTasks, coachNote } = generateInitialDailySchedule(
      finalProfile,
      builtSkills,
      roadmap
    );

    onComplete({
      profile: finalProfile,
      skills: builtSkills,
      coding: finalCoding,
      projects: finalProjects,
      roadmap,
      dailyTasks,
      dailyCoachNote: coachNote,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
              <Compass className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                CareerPilot AI — Personal Student Onboarding
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                No fictional details assigned. Only your real inputs shape your dashboard.
              </p>
            </div>
          </div>
          <span className="font-mono-num text-xs font-semibold text-blue-600 dark:text-cyan-300">
            Step {step} of 9
          </span>
        </div>

        {/* Step Progress Strip */}
        <div className="bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 via-violet-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${Math.round((step / 9) * 100)}%` }}
            />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const active = step === num;
              const done = step > num;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (num < step) setStep(num);
                  }}
                  disabled={num > step}
                  className={`px-2 py-1.5 rounded-md text-[11px] font-medium truncate text-left transition-colors ${
                    active
                      ? "bg-blue-600 text-white"
                      : done
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-slate-100 dark:bg-slate-900 text-slate-500"
                  }`}
                  title={label}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          {/* STEP 1 — Personal Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 1 — Personal Information
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Tell us your current educational stage so every roadmap matches where you actually are today.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Age Range</label>
                  <select value={ageRange} onChange={(e) => setAgeRange(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
                    <option value="15-17">15-17</option>
                    <option value="18-20">18-20</option>
                    <option value="21-23">21-23</option>
                    <option value="24+">24+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Education Level *</label>
                  <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value as EducationLevel)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
                    <option value="Class 10">Class 10</option>
                    <option value="Intermediate (11-12)">Intermediate (11-12)</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Undergraduate (BTech/BE/BSc)">Undergraduate (BTech/BE/BSc)</option>
                    <option value="Final Year Student">Final Year Student</option>
                    <option value="Fresh Graduate">Fresh Graduate</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">College / University (Optional)</label>
                  <input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g., NIT Trichy / XYZ Junior College" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Branch or Department *</label>
                  <input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="e.g., CSE, ECE, MPC Science, Commerce" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Current Academic Year *</label>
                  <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="e.g., 1st Year, Class 12, Final Year" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Current Semester</label>
                  <input value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="e.g., Semester 2 (or N/A)" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Location (Optional)</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City / State" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — Academic Background */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 2 — Academic Background
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  All fields are optional — skip anything you do not have yet. CareerPilot AI never invents grades or marks.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Previous Academic Qualification</label>
                  <input value={previousQualification} onChange={(e) => setPreviousQualification(e.target.value)} placeholder="e.g., Class 12 MPC (90%) or Diploma" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Current CGPA or SGPA (Optional)</label>
                  <input value={currentCgpaOrSgpa} onChange={(e) => setCurrentCgpaOrSgpa(e.target.value)} placeholder="Leave blank if results awaited" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subjects Studied (comma-separated)</label>
                  <input value={subjectsStudiedInput} onChange={(e) => setSubjectsStudiedInput(e.target.value)} placeholder="e.g., C Programming, Calculus, Physics, English" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Strongest Subjects (comma-separated)</label>
                  <input value={strongestSubjectsInput} onChange={(e) => setStrongestSubjectsInput(e.target.value)} placeholder="e.g., C Programming" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subjects Requiring Improvement</label>
                  <input value={improvementSubjectsInput} onChange={(e) => setImprovementSubjectsInput(e.target.value)} placeholder="e.g., Linear Algebra" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Academic Goals</label>
                  <input value={academicGoals} onChange={(e) => setAcademicGoals(e.target.value)} placeholder="e.g., Target 8.5+ CGPA with zero backlogs" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Current Academic Challenges</label>
                  <input value={academicChallenges} onChange={(e) => setAcademicChallenges(e.target.value)} placeholder="e.g., Managing theory subjects alongside coding" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — Career Interests */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 3 — Career Interests: What do you want to become?
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Your roadmap, skill-gap benchmark, and daily schedule adapt completely to your chosen career path.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {CAREER_PATH_OPTIONS.map((path) => {
                  const active = selectedCareerPath === path;
                  return (
                    <button
                      key={path}
                      type="button"
                      onClick={() => setSelectedCareerPath(path)}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left transition-colors ${
                        active
                          ? "bg-blue-600 text-white border-blue-500"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                      }`}
                    >
                      {path}
                    </button>
                  );
                })}
              </div>

              {selectedCareerPath === "Other" && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Custom Career Goal *</label>
                  <input value={customCareerGoal} onChange={(e) => setCustomCareerGoal(e.target.value)} placeholder="Enter your specific career path" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Preferred Industry</label>
                  <input value={preferredIndustry} onChange={(e) => setPreferredIndustry(e.target.value)} placeholder="e.g., FinTech, Public Sector, AI SaaS, Healthcare" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Preferred Technical Domain</label>
                  <input value={preferredDomain} onChange={(e) => setPreferredDomain(e.target.value)} placeholder="e.g., Web Apps, Distributed Systems, Civil Services" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Dream Companies / Organisations (Optional)</label>
                  <input value={dreamCompanies} onChange={(e) => setDreamCompanies(e.target.value)} placeholder="e.g., Atlassian, ISRO, UPSC, OpenAI" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Short-Term Career Goal</label>
                  <input value={shortTermGoal} onChange={(e) => setShortTermGoal(e.target.value)} placeholder="e.g., Land summer internship / clear Semester 2 projects" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Long-Term Career Ambition</label>
                  <input value={longTermAmbition} onChange={(e) => setLongTermAmbition(e.target.value)} placeholder="Where do you want to be in 3–5 years?" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 — Skills Assessment */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 4 — Honest Skills Assessment
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Select your existing skills and rate your actual proficiency. Selecting a skill never assumes mastery.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Technical Skills
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TECHNICAL_SKILL_OPTIONS.map((sk) => {
                    const selected = Boolean(skillMap[sk]);
                    return (
                      <div
                        key={sk}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border ${
                          selected
                            ? "bg-blue-600/10 border-blue-500/50"
                            : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleSkill(sk)}
                            className="rounded"
                          />
                          <span className="truncate">{sk}</span>
                        </label>
                        {selected && (
                          <select
                            aria-label={`${sk} proficiency`}
                            value={skillMap[sk]}
                            onChange={(e) => setSkillProficiency(sk, e.target.value as ProficiencyLevel)}
                            className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[11px]"
                          >
                            {PROFICIENCY_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>{lvl}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Non-Technical Skills
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {NON_TECHNICAL_SKILL_OPTIONS.map((sk) => {
                    const selected = Boolean(skillMap[sk]);
                    return (
                      <div
                        key={sk}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border ${
                          selected
                            ? "bg-violet-600/10 border-violet-500/50"
                            : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleSkill(sk)}
                            className="rounded"
                          />
                          <span className="truncate">{sk}</span>
                        </label>
                        {selected && (
                          <select
                            aria-label={`${sk} proficiency`}
                            value={skillMap[sk]}
                            onChange={(e) => setSkillProficiency(sk, e.target.value as ProficiencyLevel)}
                            className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[11px]"
                          >
                            {PROFICIENCY_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>{lvl}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add custom skill */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  placeholder="Add another skill (e.g., Docker, Figma, Economics)"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
                <select
                  value={customSkillKind}
                  onChange={(e) => setCustomSkillKind(e.target.value as "technical" | "non-technical")}
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                >
                  <option value="technical">Technical</option>
                  <option value="non-technical">Non-Technical</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Skill
                </button>
              </div>

              {customSkills.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {customSkills.map((c) => (
                    <div key={c.name} className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-blue-500/40 bg-blue-500/10 text-xs">
                      <span className="font-medium truncate">{c.name} ({c.kind})</span>
                      <select
                        value={skillMap[c.name] ?? "Beginner"}
                        onChange={(e) => setSkillProficiency(c.name, e.target.value as ProficiencyLevel)}
                        className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[11px]"
                      >
                        {PROFICIENCY_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Currently Learning</label>
                  <input value={currentlyLearning} onChange={(e) => setCurrentlyLearning(e.target.value)} placeholder="e.g., CSS Flexbox & Arrays" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Want to Learn Next</label>
                  <input value={learnNext} onChange={(e) => setLearnNext(e.target.value)} placeholder="e.g., JavaScript & React" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Strongest Abilities</label>
                  <input value={strongestAbilities} onChange={(e) => setStrongestAbilities(e.target.value)} placeholder="e.g., Debugging, analytical writing" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 — Coding and Practical Experience */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 5 — Coding & Practical Experience (Optional)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Manually entered stats are labeled <span className="font-semibold">Manually Entered</span>. GitHub can optionally be verified via the live GitHub Public API.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">LeetCode Solved</label>
                  <input type="number" min={0} value={leetcodeSolved} onChange={(e) => setLeetcodeSolved(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">CodeChef Rating</label>
                  <input type="number" min={0} value={codechefRating} onChange={(e) => setCodechefRating(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Codeforces Rating</label>
                  <input type="number" min={0} value={codeforcesRating} onChange={(e) => setCodeforcesRating(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Contests Joined</label>
                  <input type="number" min={0} value={contestsParticipated} onChange={(e) => setContestsParticipated(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Programming Languages Used</label>
                  <input value={programmingLanguagesInput} onChange={(e) => setProgrammingLanguagesInput(e.target.value)} placeholder="e.g., C, Python" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Weekly Coding Practice Hours</label>
                  <input type="number" min={0} step="0.5" value={weeklyCodingHours} onChange={(e) => setWeeklyCodingHours(e.target.value)} placeholder="e.g., 6" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">DSA Topics Completed (comma-separated)</label>
                  <input value={dsaTopicsInput} onChange={(e) => setDsaTopicsInput(e.target.value)} placeholder="e.g., Arrays, Strings, Linked Lists" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>

              {/* Optional GitHub Public Verification */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  GitHub Username or Profile URL (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={githubInput}
                    onChange={(e) => setGithubInput(e.target.value)}
                    placeholder="e.g., octocat or https://github.com/octocat"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyGithub}
                    disabled={verifyingGithub}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium hover:bg-slate-700"
                  >
                    {verifyingGithub ? "Checking GitHub..." : "Verify via GitHub API"}
                  </button>
                </div>
                {githubVerifyMsg && (
                  <p className="text-xs text-blue-700 dark:text-cyan-300">{githubVerifyMsg}</p>
                )}
              </div>

              {/* Existing Projects quick log */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Existing Projects (Optional)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input value={draftProjTitle} onChange={(e) => setDraftProjTitle(e.target.value)} placeholder="Project title" className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
                  <input value={draftProjTech} onChange={(e) => setDraftProjTech(e.target.value)} placeholder="Technologies (e.g., HTML, JS)" className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
                  <button type="button" onClick={handleAddExistingProject} className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium">
                    Add Existing Project
                  </button>
                </div>
                <input value={draftProjDesc} onChange={(e) => setDraftProjDesc(e.target.value)} placeholder="Short project description (optional)" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />

                {existingProjects.map((ep) => (
                  <div key={ep.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                    <div className="min-w-0">
                      <span className="font-semibold">{ep.title}</span>
                      {ep.technologies && <span className="text-slate-500"> · {ep.technologies}</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setExistingProjects((prev) => prev.filter((x) => x.id !== ep.id))}
                      className="text-rose-500 p-1"
                      aria-label={`Remove ${ep.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6 — Interests and Learning Preferences */}
          {step === 6 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 6 — Interests & Learning Preferences
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Tell CareerPilot AI how you learn best so resources and tasks fit your natural pace.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subjects / Technologies That Interest You</label>
                  <input value={interestedSubjectsInput} onChange={(e) => setInterestedSubjectsInput(e.target.value)} placeholder="e.g., Web Apps, Open Source, System Design" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Types of Projects You Enjoy</label>
                  <input value={preferredProjectTypes} onChange={(e) => setPreferredProjectTypes(e.target.value)} placeholder="e.g., Student productivity tools, data dashboards" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Practical vs Theoretical Learning</label>
                  <select value={practicalVsTheoretical} onChange={(e) => setPracticalVsTheoretical(e.target.value as LearningPreferenceMode)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
                    <option value="Practical Learning">Practical Learning (Build-first)</option>
                    <option value="Theoretical Learning">Theoretical Learning (Concept-first)</option>
                    <option value="Balanced">Balanced Mix</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Preferred Resource Format</label>
                  <select value={preferredFormat} onChange={(e) => setPreferredFormat(e.target.value as LearningFormat)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
                    <option value="Hands-on Coding">Hands-on Coding</option>
                    <option value="Videos">Videos</option>
                    <option value="Documentation">Documentation</option>
                    <option value="Structured Courses">Structured Courses</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Activities Enjoyed Outside Academics</label>
                  <input value={extracurricularActivities} onChange={(e) => setExtracurricularActivities(e.target.value)} placeholder="e.g., Sports, robotics club, debate, music" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">What Motivates You?</label>
                  <input value={motivation} onChange={(e) => setMotivation(e.target.value)} placeholder="e.g., Building useful tools, financial independence" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Biggest Learning Difficulties</label>
                  <input value={learningDifficulties} onChange={(e) => setLearningDifficulties(e.target.value)} placeholder="e.g., Procrastination, scattered resources, debugging errors" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 7 — Time Availability */}
          {step === 7 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 7 — Time Availability & Workload
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Your Daily AI Action Planner strictly respects this budget and never overloads your schedule.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Dedicated Hours Per Day: {dailyHours}h</label>
                  <input type="range" min={0.5} max={10} step={0.5} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Study Days Per Week: {studyDaysPerWeek} days</label>
                  <input type="range" min={1} max={7} step={1} value={studyDaysPerWeek} onChange={(e) => setStudyDaysPerWeek(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">College Classes / Regular Commitments</label>
                  <input value={regularCommitments} onChange={(e) => setRegularCommitments(e.target.value)} placeholder="e.g., Mon-Fri 9am-4pm lectures + labs" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Preferred Study Time</label>
                  <select value={preferredStudyTime} onChange={(e) => setPreferredStudyTime(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
                    <option value="Early Morning">Early Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Late Night">Late Night</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Upcoming Examinations or Important Deadlines</label>
                  <input value={upcomingDeadlines} onChange={(e) => setUpcomingDeadlines(e.target.value)} placeholder="e.g., Mid-semester exams next month" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 8 — Personal Goals */}
          {step === 8 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Step 8 — Define Your Personal Targets
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Set concrete targets across academics, coding, skills, projects, and career readiness.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Academic Target</label>
                  <input value={academicTarget} onChange={(e) => setAcademicTarget(e.target.value)} placeholder="e.g., 8.5+ CGPA / 85%+" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Coding Target</label>
                  <input value={codingTarget} onChange={(e) => setCodingTarget(e.target.value)} placeholder="e.g., 100 LeetCode problems this semester" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Skill Development Target</label>
                  <input value={skillTarget} onChange={(e) => setSkillTarget(e.target.value)} placeholder="e.g., Reach Intermediate in JavaScript & React" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Project Target</label>
                  <input value={projectTarget} onChange={(e) => setProjectTarget(e.target.value)} placeholder="e.g., Deploy 2 real-world web apps" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Internship Target</label>
                  <input value={internshipTarget} onChange={(e) => setInternshipTarget(e.target.value)} placeholder="e.g., Summer 2027 engineering internship" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Placement Target</label>
                  <input value={placementTarget} onChange={(e) => setPlacementTarget(e.target.value)} placeholder="e.g., Software Developer / Product role" className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Primary Career Target</label>
                  <input value={careerTarget} onChange={(e) => setCareerTarget(e.target.value)} placeholder={effectiveCareerGoal} className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 9 — Complete Editable Summary */}
          {step === 9 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Profile Summary — Review & Edit Before Saving
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Click any Edit link to adjust details before CareerPilot AI generates your personal workspace.
                </p>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                {[
                  {
                    s: 1,
                    title: "Personal Info",
                    detail: `${name} · ${educationLevel} · ${branch} · ${academicYear}${semester ? ` (${semester})` : ""}${institution ? ` · ${institution}` : ""}`,
                  },
                  {
                    s: 2,
                    title: "Academic Background",
                    detail: `${previousQualification || "Prev qual skipped"} · CGPA/SGPA: ${currentCgpaOrSgpa || "Not entered"} · Challenges: ${academicChallenges || "None listed"}`,
                  },
                  {
                    s: 3,
                    title: "Career Goal",
                    detail: `${effectiveCareerGoal}${preferredDomain ? ` · ${preferredDomain}` : ""}${shortTermGoal ? ` · Short-term: ${shortTermGoal}` : ""}`,
                  },
                  {
                    s: 4,
                    title: "Skills Assessed",
                    detail:
                      Object.keys(skillMap).length > 0
                        ? Object.entries(skillMap)
                            .map(([k, v]) => `${k} (${v})`)
                            .join(", ")
                        : "No existing skills selected yet",
                  },
                  {
                    s: 5,
                    title: "Coding & Projects",
                    detail: `LeetCode: ${leetcodeSolved || "Not entered"} · CodeChef: ${codechefRating || "Not entered"} · GitHub: ${githubVerification ? `Verified @${githubVerification.username}` : githubInput || "Not entered"} · Existing projects: ${existingProjects.length}`,
                  },
                  {
                    s: 6,
                    title: "Learning Style",
                    detail: `${practicalVsTheoretical} · ${preferredFormat}${learningDifficulties ? ` · Difficulty: ${learningDifficulties}` : ""}`,
                  },
                  {
                    s: 7,
                    title: "Time Availability",
                    detail: `${dailyHours} hrs/day · ${studyDaysPerWeek} days/week · Preferred: ${preferredStudyTime}`,
                  },
                  {
                    s: 8,
                    title: "Personal Goals",
                    detail: [academicTarget, codingTarget, projectTarget, internshipTarget].filter(Boolean).join(" · ") || "Ready to refine in dashboard",
                  },
                ].map((row) => (
                  <div key={row.s} className="p-4 flex items-start justify-between gap-4 bg-white dark:bg-[#0D1424]">
                    <div className="space-y-1 min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white">{row.title}</div>
                      <div className="text-slate-600 dark:text-slate-400 leading-relaxed break-words">{row.detail}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(row.s)}
                      className="text-blue-600 dark:text-cyan-400 hover:underline font-medium inline-flex items-center gap-1 shrink-0"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Previous
            </button>

            {step < 9 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                {step === 8 ? "Review Profile Summary" : "Continue"}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalize}
                className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Save Profile & Build My Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
