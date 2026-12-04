import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Save, ShieldCheck, User } from "lucide-react";
import {
  EducationLevel,
  ExperienceLevel,
  LearningFormat,
  LearningPreferenceMode,
  StudentProfile,
} from "../types/career";
import { sanitizeTextInput, validateStudentProfileInput } from "../utils/security";

interface ProfileViewProps {
  profile: StudentProfile;
  workspaceLabel: string;
  onSaveProfile: (updated: StudentProfile) => void;
  onStartOnboarding: () => void;
}

const EDUCATION_LEVELS: EducationLevel[] = [
  "Class 10",
  "Intermediate (11-12)",
  "Diploma",
  "Undergraduate (BTech/BE/BSc)",
  "Final Year Student",
  "Fresh Graduate",
];

const CAREER_GOALS = [
  "Software Developer",
  "Full Stack Developer",
  "AI/ML Engineer",
  "Data Scientist",
  "Cybersecurity Engineer",
  "Cloud Engineer",
  "Government Employee",
  "Competitive Exam Aspirant",
  "Researcher",
  "Entrepreneur",
  "Higher Studies",
  "Other",
];

export function ProfileView({
  profile,
  workspaceLabel,
  onSaveProfile,
  onStartOnboarding,
}: ProfileViewProps) {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const syncedDailyHours = Math.min(
      16,
      Math.max(0.5, Number(form.timeAvailability.dailyHours) || 2)
    );
    const cleaned: StudentProfile = {
      ...form,
      name: sanitizeTextInput(form.name, 80),
      email: sanitizeTextInput(form.email, 120),
      institution: sanitizeTextInput(form.institution, 120),
      branch: sanitizeTextInput(form.branch, 100),
      academicYear: sanitizeTextInput(form.academicYear, 60),
      semester: sanitizeTextInput(form.semester, 40),
      location: sanitizeTextInput(form.location, 80),
      careerGoal:
        form.careerGoal === "Other" && form.customCareerGoal.trim()
          ? sanitizeTextInput(form.customCareerGoal, 100)
          : sanitizeTextInput(form.careerGoal, 100),
      dreamJob: sanitizeTextInput(form.dreamJob || form.careerGoal, 120),
      dailyHours: syncedDailyHours,
      timeAvailability: {
        ...form.timeAvailability,
        dailyHours: syncedDailyHours,
      },
    };

    const check = validateStudentProfileInput(cleaned);
    if (!check.valid) {
      setFormError(check.error || "Please review highlighted profile fields.");
      return;
    }

    setFormError(null);
    onSaveProfile(cleaned);
    setSavedNotice(true);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setSavedNotice(false);
      noticeTimerRef.current = null;
    }, 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Profile Header */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
            <User className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {profile.name || "My Student Profile"}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {workspaceLabel} · Updates dynamically refresh your skill gaps, dashboard &amp; AI recommendations
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartOnboarding}
          className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Re-run Guided Onboarding
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Personal & Academic Identity */}
        <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            1. Personal &amp; Academic Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Full Name *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Age Range</span>
              <select
                value={form.ageRange}
                onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {["15-17", "18-20", "21-23", "24+"].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Education Level</span>
              <select
                value={form.educationLevel}
                onChange={(e) =>
                  setForm({ ...form, educationLevel: e.target.value as EducationLevel })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">College / School</span>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Branch / Stream</span>
              <input
                type="text"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300">Year</span>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300">Semester</span>
                <input
                  type="text"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Section 2: Career Interests & Experience */}
        <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            2. Career Goals &amp; Aspirations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Primary Career Goal *</span>
              <select
                value={CAREER_GOALS.includes(form.careerGoal) ? form.careerGoal : "Other"}
                onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {CAREER_GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            {(!CAREER_GOALS.includes(form.careerGoal) || form.careerGoal === "Other") && (
              <label className="block space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300">Custom Career Goal</span>
                <input
                  type="text"
                  value={form.customCareerGoal || form.careerGoal}
                  onChange={(e) =>
                    setForm({ ...form, customCareerGoal: e.target.value, careerGoal: "Other" })
                  }
                  className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </label>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Experience Level</span>
              <select
                value={form.experienceLevel}
                onChange={(e) =>
                  setForm({ ...form, experienceLevel: e.target.value as ExperienceLevel })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Preferred Industry / Domain</span>
              <input
                type="text"
                value={form.preferredDomain}
                onChange={(e) => setForm({ ...form, preferredDomain: e.target.value })}
                placeholder="e.g., Backend Engineering, Public Policy, AI Research"
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Short-Term Goal (6-12m)</span>
              <input
                type="text"
                value={form.shortTermGoal}
                onChange={(e) => setForm({ ...form, shortTermGoal: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Long-Term Ambition</span>
              <input
                type="text"
                value={form.longTermAmbition}
                onChange={(e) => setForm({ ...form, longTermAmbition: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Dream Companies / Roles</span>
              <input
                type="text"
                value={form.dreamCompanies}
                onChange={(e) => setForm({ ...form, dreamCompanies: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
        </section>

        {/* Section 3: Time Availability & Learning Preferences */}
        <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            3. Time Availability &amp; Learning Style
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Daily Study Hours</span>
              <input
                type="number"
                min={0.5}
                max={14}
                step={0.5}
                value={form.timeAvailability.dailyHours}
                onChange={(e) =>
                  setForm({
                    ...form,
                    timeAvailability: {
                      ...form.timeAvailability,
                      dailyHours: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Study Days / Week</span>
              <input
                type="number"
                min={1}
                max={7}
                value={form.timeAvailability.studyDaysPerWeek}
                onChange={(e) =>
                  setForm({
                    ...form,
                    timeAvailability: {
                      ...form.timeAvailability,
                      studyDaysPerWeek: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Preferred Study Time</span>
              <input
                type="text"
                value={form.timeAvailability.preferredStudyTime}
                onChange={(e) =>
                  setForm({
                    ...form,
                    timeAvailability: {
                      ...form.timeAvailability,
                      preferredStudyTime: e.target.value,
                    },
                  })
                }
                placeholder="e.g., Evening 7-10 PM"
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Learning Approach</span>
              <select
                value={form.learningPreferences.practicalVsTheoretical}
                onChange={(e) =>
                  setForm({
                    ...form,
                    learningPreferences: {
                      ...form.learningPreferences,
                      practicalVsTheoretical: e.target.value as LearningPreferenceMode,
                    },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Practical Learning">Practical Learning</option>
                <option value="Balanced">Balanced</option>
                <option value="Theoretical Learning">Theoretical Learning</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Preferred Format</span>
              <select
                value={form.learningPreferences.preferredFormat}
                onChange={(e) =>
                  setForm({
                    ...form,
                    learningPreferences: {
                      ...form.learningPreferences,
                      preferredFormat: e.target.value as LearningFormat,
                    },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Hands-on Coding">Hands-on Coding</option>
                <option value="Structured Courses">Structured Courses</option>
                <option value="Videos">Videos</option>
                <option value="Documentation">Documentation</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Currently Learning</span>
              <input
                type="text"
                value={form.currentlyLearning}
                onChange={(e) => setForm({ ...form, currentlyLearning: e.target.value })}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
        </section>

        {/* Section 4: Personal Targets */}
        <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            4. Personal Targets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Academic Target</span>
              <input
                type="text"
                value={form.personalGoals.academicTarget}
                onChange={(e) =>
                  setForm({
                    ...form,
                    personalGoals: { ...form.personalGoals, academicTarget: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Coding Target</span>
              <input
                type="text"
                value={form.personalGoals.codingTarget}
                onChange={(e) =>
                  setForm({
                    ...form,
                    personalGoals: { ...form.personalGoals, codingTarget: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Project Target</span>
              <input
                type="text"
                value={form.personalGoals.projectTarget}
                onChange={(e) =>
                  setForm({
                    ...form,
                    personalGoals: { ...form.personalGoals, projectTarget: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-600 dark:text-slate-300">Internship / Placement Target</span>
              <input
                type="text"
                value={form.personalGoals.internshipTarget}
                onChange={(e) =>
                  setForm({
                    ...form,
                    personalGoals: { ...form.personalGoals, internshipTarget: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
        </section>

        {formError && (
          <div
            role="alert"
            className="rounded-lg bg-rose-500/10 border border-rose-500/40 p-3 text-xs text-rose-700 dark:text-rose-200"
          >
            {formError}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Save Profile Changes
          </button>
          {savedNotice && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Profile saved and Career OS recalculated.
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
