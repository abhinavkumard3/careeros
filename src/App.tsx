import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  CalendarCheck,
  Code2,
  Compass,
  FlaskConical,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  Radar,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import {
  CareerOSState,
  ModuleId,
  ProficiencyLevel,
  ThemeMode,
} from "./types/career";
import {
  ActiveSessionState,
  deleteLocalStudentAccountRecord,
  getActiveSession,
  setActiveSession,
} from "./services/authService";
import {
  careerStorage,
  getActiveWorkspaceSessionHeader,
  getSavedTheme,
  saveTheme,
} from "./services/storageService";
import { auth } from "./firebase";
import {
  appendFirebaseAgentMessages,
  clearFirebaseAgentMessages,
  deleteFirebaseAccountAndData,
  ensureFirebaseWorkspaceInitialized,
  saveFirebaseWorkspaceState,
  signInWithGoogleFirebase,
  signOutFirebase,
  subscribeToFirebaseWorkspace,
} from "./services/firebaseStorage";
import { setAiClientSessionHeader } from "./services/aiClient";
import { computeCareerMetrics } from "./utils/careerMetrics";
import {
  addAchievementState,
  addWeeklyGoalState,
  appendAgentExchangeState,
  deleteAchievementState,
  deleteSubjectMarkState,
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
} from "./utils/careerActions";
import { PROFICIENCY_SCORE } from "./utils/careerIntelligence";
import { SplashScreen } from "./components/SplashScreen";
import { BrandLogo } from "./components/ui/BrandLogo";
import { WorkspaceInitSkeleton } from "./components/ui/StateFeedback";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { OnboardingWizard } from "./components/OnboardingWizard";
import { DashboardView } from "./components/DashboardView";
import { ErrorBoundary } from "./components/ErrorBoundary";

const ProfileView = lazy(() =>
  import("./components/ProfileView").then((m) => ({ default: m.ProfileView }))
);
const AcademicsView = lazy(() =>
  import("./components/AcademicsView").then((m) => ({ default: m.AcademicsView }))
);
const CodingTrackerView = lazy(() =>
  import("./components/CodingTrackerView").then((m) => ({ default: m.CodingTrackerView }))
);
const SkillsView = lazy(() =>
  import("./components/SkillsView").then((m) => ({ default: m.SkillsView }))
);
const ProjectsView = lazy(() =>
  import("./components/ProjectsView").then((m) => ({ default: m.ProjectsView }))
);
const CertificationsView = lazy(() =>
  import("./components/CertificationsView").then((m) => ({ default: m.CertificationsView }))
);
const PerformanceAnalysisView = lazy(() =>
  import("./components/PerformanceAnalysisView").then((m) => ({
    default: m.PerformanceAnalysisView,
  }))
);
const RoadmapView = lazy(() =>
  import("./components/RoadmapView").then((m) => ({ default: m.RoadmapView }))
);
const DailyPlannerView = lazy(() =>
  import("./components/DailyPlannerView").then((m) => ({ default: m.DailyPlannerView }))
);
const AgentView = lazy(() =>
  import("./components/AgentView").then((m) => ({ default: m.AgentView }))
);
const SettingsView = lazy(() =>
  import("./components/SettingsView").then((m) => ({ default: m.SettingsView }))
);
const OpportunitiesView = lazy(() =>
  import("./components/OpportunitiesView").then((m) => ({ default: m.OpportunitiesView }))
);
const TrackerView = lazy(() =>
  import("./components/TrackerView").then((m) => ({ default: m.TrackerView }))
);

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "My Profile", icon: User },
  { id: "academics", label: "Academics", icon: BookOpen },
  { id: "coding", label: "Coding Tracker", icon: Code2 },
  { id: "skills", label: "Skills", icon: BarChart3 },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "analysis", label: "AI Performance Analysis", icon: Sparkles },
  { id: "roadmap", label: "Career Roadmap", icon: MapIcon },
  { id: "planner", label: "Daily Planner", icon: CalendarCheck },
  { id: "agent", label: "AI Career Assistant", icon: Bot },
  { id: "settings", label: "Settings", icon: Settings },
];

const EXTRA_NAV: NavItem[] = [
  { id: "opportunities", label: "Opportunities", icon: Radar },
  { id: "tracker", label: "App Tracker", icon: Briefcase },
];

function resolveInitialState(session: ActiveSessionState): CareerOSState | null {
  if (session.mode === "demo") {
    return careerStorage.loadDemo();
  }
  if (session.mode === "account" && session.accountId) {
    return careerStorage.loadAccount(session.accountId);
  }
  return null;
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getSavedTheme());
  const [session, setSession] = useState<ActiveSessionState>(() => getActiveSession());
  const [state, setState] = useState<CareerOSState | null>(() =>
    resolveInitialState(getActiveSession())
  );
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseInitializing, setFirebaseInitializing] = useState<boolean>(
    () => getActiveSession().mode === "firebase"
  );
  const [firebaseSyncError, setFirebaseSyncError] = useState<string | null>(null);

  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [forceOnboarding, setForceOnboarding] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const skipNextCloudSaveRef = useRef(false);
  const cloudReadyRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setAiClientSessionHeader(
      getActiveWorkspaceSessionHeader(session.accountId, session.mode === "demo")
    );
  }, [session]);

  // Firebase Auth listener & real-time Firestore subscription (strictly skipped in Demo Mode)
  useEffect(() => {
    let unsubFirestore: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubFirestore) {
        unsubFirestore();
        unsubFirestore = null;
      }

      const currentSession = getActiveSession();
      if (!user) {
        setFirebaseUser(null);
        cloudReadyRef.current = false;
        setFirebaseInitializing(false);
        if (currentSession.mode === "firebase") {
          setActiveSession({ mode: "welcome", accountId: null });
          setSession({ mode: "welcome", accountId: null });
          setState(null);
        }
        return;
      }

      // If user explicitly chose Demo Mode, keep Demo sandbox isolated
      if (currentSession.mode === "demo" || currentSession.mode === "account") {
        setFirebaseUser(user);
        setFirebaseInitializing(false);
        return;
      }

      setFirebaseUser(user);
      setFirebaseInitializing(true);
      setFirebaseSyncError(null);

      try {
        const nextSession: ActiveSessionState = { mode: "firebase", accountId: user.uid };
        setActiveSession(nextSession);
        setSession(nextSession);

        const initialCloudState = await ensureFirebaseWorkspaceInitialized(user);
        skipNextCloudSaveRef.current = true;
        cloudReadyRef.current = true;
        setState(initialCloudState);
        setForceOnboarding(!initialCloudState.hasCompletedOnboarding);

        unsubFirestore = subscribeToFirebaseWorkspace(
          user,
          (remoteWorkspace) => {
            skipNextCloudSaveRef.current = true;
            setState((prev) =>
              prev
                ? {
                    ...prev,
                    ...remoteWorkspace,
                    profile: remoteWorkspace.profile ?? prev.profile,
                    academics: remoteWorkspace.academics ?? prev.academics,
                    coding: remoteWorkspace.coding ?? prev.coding,
                  }
                : prev
            );
          },
          (messages) => {
            skipNextCloudSaveRef.current = true;
            setState((prev) => (prev ? { ...prev, agentMessages: messages } : prev));
          }
        );
      } catch (err) {
        setFirebaseSyncError(
          err instanceof Error ? err.message : "Could not initialize Cloud Firestore workspace."
        );
      } finally {
        setFirebaseInitializing(false);
      }
    });

    return () => {
      if (unsubFirestore) unsubFirestore();
      unsubAuth();
    };
  }, []);

  // Persist changes locally OR debounced to Cloud Firestore depending on workspace mode
  useEffect(() => {
    if (!state) return;
    if (session.mode === "demo") {
      careerStorage.save(state, "demo", "demo");
      return;
    }
    if (session.mode === "account" && session.accountId) {
      careerStorage.save(state, "account", session.accountId);
      return;
    }
    if (session.mode === "firebase" && firebaseUser && cloudReadyRef.current) {
      if (skipNextCloudSaveRef.current) {
        skipNextCloudSaveRef.current = false;
        return;
      }
      const timer = window.setTimeout(() => {
        saveFirebaseWorkspaceState(firebaseUser, state).catch((err) => {
          setFirebaseSyncError(
            err instanceof Error ? err.message : "Cloud save error."
          );
        });
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [state, session, firebaseUser]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleGoogleSignIn = async () => {
    setFirebaseSyncError(null);
    setFirebaseInitializing(true);
    try {
      const user = await signInWithGoogleFirebase();
      const nextSession: ActiveSessionState = { mode: "firebase", accountId: user.uid };
      setActiveSession(nextSession);
      setSession(nextSession);
      setFirebaseUser(user);

      const cloudState = await ensureFirebaseWorkspaceInitialized(user);
      skipNextCloudSaveRef.current = true;
      cloudReadyRef.current = true;
      setState(cloudState);
      setForceOnboarding(!cloudState.hasCompletedOnboarding);
      setActiveModule("dashboard");
      showToast("Signed in with Google. Cloud sync active.");
    } catch (err) {
      setFirebaseInitializing(false);
      throw err;
    } finally {
      setFirebaseInitializing(false);
    }
  };

  const handleAccountAuthenticated = (account: {
    id: string;
    email: string;
    fullName: string;
    isNewAccount: boolean;
  }) => {
    const nextSession: ActiveSessionState = { mode: "account", accountId: account.id };
    setActiveSession(nextSession);
    setSession(nextSession);
    const loaded = careerStorage.loadAccount(
      account.id,
      account.fullName,
      account.email
    );
    setState(loaded);
    setForceOnboarding(!loaded.hasCompletedOnboarding || account.isNewAccount);
    setActiveModule("dashboard");
  };

  const handleEnterDemoMode = () => {
    const nextSession: ActiveSessionState = { mode: "demo", accountId: "demo" };
    setActiveSession(nextSession);
    setSession(nextSession);
    setState(careerStorage.loadDemo());
    setForceOnboarding(false);
    setActiveModule("dashboard");
    showToast("Entered isolated Demo Mode sandbox.");
  };

  const handleExitToWelcome = async () => {
    if (session.mode === "firebase") {
      try {
        await signOutFirebase();
      } catch {
        // Ignore sign-out errors
      }
    }
    cloudReadyRef.current = false;
    const nextSession: ActiveSessionState = { mode: "welcome", accountId: null };
    setActiveSession(nextSession);
    setSession(nextSession);
    setState(null);
    setForceOnboarding(false);
    setMobileMenuOpen(false);
  };

  const handleResetDemo = () => {
    if (session.mode !== "demo") return;
    const reset = careerStorage.resetDemo();
    setState(reset);
    showToast("Demo sandbox reset to baseline sample data.");
  };

  const handleDeleteAccount = async () => {
    if (session.mode === "firebase" && firebaseUser) {
      await deleteFirebaseAccountAndData(firebaseUser);
      cloudReadyRef.current = false;
      setActiveSession({ mode: "welcome", accountId: null });
      setSession({ mode: "welcome", accountId: null });
      setState(null);
      setForceOnboarding(false);
      showToast("Your Firebase student account and cloud records were permanently deleted.");
      return;
    }
    if (session.mode !== "account" || !session.accountId) return;
    const targetId = session.accountId;
    careerStorage.deleteAccountData(targetId);
    deleteLocalStudentAccountRecord(targetId);
    setSession({ mode: "welcome", accountId: null });
    setState(null);
    setForceOnboarding(false);
    showToast("Your local student account and all records were permanently deleted.");
  };

  const metrics = useMemo(
    () => (state ? computeCareerMetrics(state) : null),
    [state]
  );

  let screenContent: React.ReactNode;

  if (firebaseInitializing) {
    screenContent = <WorkspaceInitSkeleton />;
  } else if (session.mode === "welcome" || !state || !metrics) {
    // Show Welcome Screen when not in an active account or demo session
    screenContent = (
      <ErrorBoundary>
        <WelcomeScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          onGoogleSignIn={handleGoogleSignIn}
          onAccountAuthenticated={handleAccountAuthenticated}
          onEnterDemoMode={handleEnterDemoMode}
        />
      </ErrorBoundary>
    );
  } else if (
    ((session.mode === "account" || session.mode === "firebase") &&
      !state.hasCompletedOnboarding) ||
    forceOnboarding
  ) {
    screenContent = (
      <ErrorBoundary>
        <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] py-8 px-4">
          <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <Compass className="w-4 h-4 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
              <span className="font-semibold text-slate-900 dark:text-white">
                CareerPilot AI
              </span>
              <span>· Student Profile Setup</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {state.hasCompletedOnboarding && (
                <button
                  type="button"
                  onClick={() => setForceOnboarding(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
                >
                  Back to Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={handleExitToWelcome}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
              >
                Sign Out
              </button>
            </div>
          </div>

          <OnboardingWizard
            initialProfile={state.profile}
            initialSkills={state.skills}
            initialCoding={state.coding}
            initialProjects={state.projects}
            onComplete={(payload) => {
              setState((prev) => {
                if (!prev) return prev;
                return {
                  ...prev,
                  hasCompletedOnboarding: true,
                  dataVersion: (prev.dataVersion ?? 1) + 1,
                  profile: payload.profile,
                  skills: payload.skills,
                  coding: payload.coding,
                  projects: payload.projects,
                  roadmap: payload.roadmap,
                  dailyTasks: payload.dailyTasks,
                  dailyCoachNote: payload.dailyCoachNote,
                  academics: {
                    ...prev.academics,
                    currentCgpa:
                      payload.profile.academicBackground.currentCgpaOrSgpa &&
                      Number.isFinite(Number(payload.profile.academicBackground.currentCgpaOrSgpa))
                        ? Number(payload.profile.academicBackground.currentCgpaOrSgpa)
                        : prev.academics.currentCgpa,
                  },
                  lastUpdated: new Date().toISOString(),
                };
              });
              setForceOnboarding(false);
              setActiveModule("dashboard");
              showToast("Profile saved! Your Career OS is now tailored to you.");
            }}
          />
        </div>
      </ErrorBoundary>
    );
  } else {
    const isDemoMode = session.mode === "demo";
    const isFirebaseMode = session.mode === "firebase";

    const handleNavClick = (id: ModuleId) => {
      setActiveModule(id);
      setMobileMenuOpen(false);
    };

    screenContent = (
      <ErrorBoundary onResetDemo={isDemoMode ? handleResetDemo : undefined}>
        <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col">
        {/* Persistent Isolated Demo Mode Banner */}
        {isDemoMode && (
          <div className="bg-amber-500/15 border-b border-amber-500/40 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 z-40">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-medium">
              <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                DEMO MODE SANDBOX — Viewing sample 1st-year BTech CSE profile (isolated from real accounts).
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDemo}
                className="px-2.5 py-1 rounded border border-amber-600/40 text-amber-900 dark:text-amber-100 hover:bg-amber-500/20"
              >
                Reset Demo
              </button>
              <button
                type="button"
                onClick={handleExitToWelcome}
                className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold"
              >
                Exit Demo &amp; Create Profile
              </button>
            </div>
          </div>
        )}

        {firebaseSyncError && (
          <div
            role="alert"
            className="bg-rose-500/15 border-b border-rose-500/40 px-4 py-2 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2"
          >
            <span>Cloud sync notice: {firebaseSyncError}</span>
            <button
              type="button"
              onClick={() => setFirebaseSyncError(null)}
              className="underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex-1 flex min-w-0">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white dark:bg-[#0A101E] border-r border-slate-200 dark:border-slate-800/80">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-slate-950 dark:text-white leading-tight truncate">
                  CareerPilot AI
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isDemoMode
                    ? "Demo Sandbox"
                    : isFirebaseMode
                      ? `Cloud · ${state.profile.name || "Student"}`
                      : state.profile.name || "Student OS"}
                </div>
              </div>
            </div>

            <nav aria-label="Primary modules" className="flex-1 overflow-y-auto p-3 space-y-1">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <div className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Career Radar
                </div>
                {EXTRA_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500 inline-flex items-center justify-center gap-1.5"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      Light
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      Dark
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleExitToWelcome}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:border-rose-500 inline-flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  {isDemoMode ? "Exit Demo" : "Sign Out"}
                </button>
              </div>
            </div>
          </aside>

          {/* Main Column */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Mobile / Tablet Header */}
            <header className="lg:hidden px-4 py-2.5 bg-white/95 dark:bg-[#0A101E]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 sticky top-0 z-30">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 min-w-[40px] min-h-[40px] inline-flex items-center justify-center"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <span className="font-display text-sm font-bold text-slate-950 dark:text-white truncate">
                  CareerPilot AI
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 min-w-[40px] min-h-[40px] inline-flex items-center justify-center"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleExitToWelcome}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap min-h-[40px]"
                >
                  {isDemoMode ? "Exit Demo" : "Sign Out"}
                </button>
              </div>
            </header>

            {/* Mobile Drawer */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="lg:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile navigation menu"
                    initial={{ x: -24 }}
                    animate={{ x: 0 }}
                    exit={{ x: -24 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="w-72 max-w-[85vw] bg-white dark:bg-[#0A101E] h-full p-4 flex flex-col border-r border-slate-200 dark:border-slate-800"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                      <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                        Navigation
                      </span>
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-1">
                      {[...PRIMARY_NAV, ...EXTRA_NAV].map((item) => {
                        const Icon = item.icon;
                        const active = activeModule === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium min-h-[40px] ${
                              active
                                ? "bg-blue-600 text-white"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Module Canvas */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeModule}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Suspense fallback={<WorkspaceInitSkeleton />}>
              {activeModule === "dashboard" && (
                <DashboardView
                  state={state}
                  metrics={metrics}
                  onToggleDailyTask={(taskId) =>
                    setState((prev) => (prev ? toggleDailyTaskState(prev, taskId) : prev))
                  }
                  onNavigate={setActiveModule}
                />
              )}

              {activeModule === "profile" && (
                <ProfileView
                  profile={state.profile}
                  workspaceLabel={
                    isDemoMode
                      ? "Isolated Demo Mode Sandbox"
                      : isFirebaseMode
                        ? "Firebase Cloud Synced Workspace"
                        : "Local Browser Account Workspace"
                  }
                  onSaveProfile={(updated) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            profile: updated,
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("Student profile saved.");
                  }}
                  onStartOnboarding={() => setForceOnboarding(true)}
                />
              )}

              {activeModule === "academics" && (
                <AcademicsView
                  academics={state.academics}
                  academicMetrics={metrics.academicMetrics}
                  academicTargetGoal={state.profile.personalGoals.academicTarget}
                  onSaveSubject={(record) => {
                    setState((prev) => (prev ? upsertSubjectMarkState(prev, record) : prev));
                    showToast(`Saved subject ${record.subjectName}.`);
                  }}
                  onDeleteSubject={(id) =>
                    setState((prev) => (prev ? deleteSubjectMarkState(prev, id) : prev))
                  }
                  onSaveSemesterSummary={(summary, currentCgpa, targetCgpa) => {
                    setState((prev) =>
                      prev
                        ? upsertSemesterSummaryState(prev, summary, currentCgpa, targetCgpa)
                        : prev
                    );
                    showToast(`Saved ${summary.semesterName} summary.`);
                  }}
                />
              )}

              {activeModule === "coding" && (
                <CodingTrackerView
                  coding={state.coding}
                  completedProjectsCount={metrics.completedProjectsCount}
                  onUpdateCoding={(patch) => {
                    setState((prev) => (prev ? updateCodingProfileState(prev, patch) : prev));
                    showToast("Coding & GitHub tracker updated.");
                  }}
                />
              )}

              {activeModule === "skills" && (
                <SkillsView
                  state={state}
                  metrics={metrics}
                  onAddSkill={(skill) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            skills: [skill, ...prev.skills],
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast(`Added skill: ${skill.name}`);
                  }}
                  onUpdateSkill={(id, proficiency: ProficiencyLevel) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            skills: prev.skills.map((s) =>
                              s.id === id
                                ? {
                                    ...s,
                                    proficiency,
                                    progressPct: PROFICIENCY_SCORE[proficiency],
                                    lastUpdated: new Date().toISOString().slice(0, 10),
                                  }
                                : s
                            ),
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                  onDeleteSkill={(id) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            skills: prev.skills.filter((s) => s.id !== id),
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                />
              )}

              {activeModule === "projects" && (
                <ProjectsView
                  state={state}
                  onAddProjects={(newProjects) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            projects: [...newProjects, ...prev.projects],
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("Added project(s) to portfolio.");
                  }}
                  onUpdateProject={(id, patch) => {
                    setState((prev) => {
                      if (!prev) return prev;
                      const { nextState, boostedCount } = updateProjectState(prev, id, patch);
                      if (boostedCount > 0) {
                        showToast(`Project completed! Updated ${boostedCount} related skill(s).`);
                      }
                      return nextState;
                    });
                  }}
                />
              )}

              {activeModule === "certifications" && (
                <CertificationsView
                  achievements={state.achievements}
                  onAddAchievement={(item) => {
                    setState((prev) => (prev ? addAchievementState(prev, item) : prev));
                    showToast(`Saved ${item.category}: ${item.title}`);
                  }}
                  onDeleteAchievement={(id) =>
                    setState((prev) => (prev ? deleteAchievementState(prev, id) : prev))
                  }
                />
              )}

              {activeModule === "analysis" && (
                <PerformanceAnalysisView
                  state={state}
                  metrics={metrics}
                  onSaveAnalysis={(report) => {
                    setState((prev) =>
                      prev ? savePerformanceAnalysisState(prev, report) : prev
                    );
                    showToast("Personal AI Performance Analysis report generated.");
                  }}
                />
              )}

              {activeModule === "roadmap" && (
                <RoadmapView
                  state={state}
                  completionPct={metrics.roadmapCompletionPct}
                  onToggleMilestone={(phaseId, milestoneId) => {
                    setState((prev) => {
                      if (!prev) return prev;
                      const { nextState, upgradedSkillName } = toggleRoadmapMilestoneState(
                        prev,
                        phaseId,
                        milestoneId
                      );
                      if (upgradedSkillName) {
                        showToast(`Milestone complete! ${upgradedSkillName} skill updated.`);
                      }
                      return nextState;
                    });
                  }}
                  onReplaceRoadmap={(phases) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            roadmap: phases,
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("6-phase career roadmap updated.");
                  }}
                />
              )}

              {activeModule === "planner" && (
                <DailyPlannerView
                  state={state}
                  metrics={metrics}
                  onToggleDailyTask={(taskId) =>
                    setState((prev) => (prev ? toggleDailyTaskState(prev, taskId) : prev))
                  }
                  onAddDailyTask={(task) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            dailyTasks: [task, ...prev.dailyTasks],
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("Task added to daily planner.");
                  }}
                  onDeleteDailyTask={(taskId) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            dailyTasks: prev.dailyTasks.filter((t) => t.id !== taskId),
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                  onRescheduleMissedTasks={() => {
                    setState((prev) => (prev ? rescheduleMissedTasksState(prev) : prev));
                    showToast("Incomplete tasks rescheduled to tomorrow.");
                  }}
                  onToggleWeeklyGoal={(goalId) =>
                    setState((prev) => (prev ? toggleWeeklyGoalState(prev, goalId) : prev))
                  }
                  onAddWeeklyGoal={(goal) => {
                    setState((prev) => (prev ? addWeeklyGoalState(prev, goal) : prev));
                    showToast("Weekly goal saved.");
                  }}
                  onReplaceAiDailyPlan={(tasks, coachNote, weeklyGoals) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            dailyTasks: tasks,
                            dailyCoachNote: coachNote,
                            weeklyGoals: weeklyGoals ?? prev.weeklyGoals,
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("Personalized AI daily & weekly plan applied.");
                  }}
                  onSaveWeeklyReview={(report) => {
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            weeklyReview: report,
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    );
                    showToast("Weekly AI progress review saved.");
                  }}
                />
              )}

              {activeModule === "agent" && (
                <AgentView
                  state={state}
                  metrics={metrics}
                  onAppendExchange={(userText, reply, nextActions, recommendedModule) => {
                    setState((prev) => {
                      if (!prev) return prev;
                      const next = appendAgentExchangeState(
                        prev,
                        userText,
                        reply,
                        nextActions,
                        recommendedModule
                      );
                      if (isFirebaseMode && firebaseUser) {
                        const len = next.agentMessages.length;
                        const userMsg = next.agentMessages[len - 2];
                        const assistantMsg = next.agentMessages[len - 1];
                        if (userMsg && assistantMsg) {
                          appendFirebaseAgentMessages(firebaseUser, userMsg, assistantMsg).catch(
                            () => {}
                          );
                        }
                      }
                      return next;
                    });
                  }}
                  onClearHistory={() => {
                    if (isFirebaseMode && firebaseUser) {
                      clearFirebaseAgentMessages(firebaseUser).catch(() => {});
                    }
                    setState((prev) =>
                      prev ? { ...prev, agentMessages: [] } : prev
                    );
                  }}
                  onNavigate={setActiveModule}
                />
              )}

              {activeModule === "opportunities" && (
                <OpportunitiesView
                  state={state}
                  onToggleBookmark={(id) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            opportunities: prev.opportunities.map((o) =>
                              o.id === id ? { ...o, bookmarked: !o.bookmarked } : o
                            ),
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                  onAddOpportunity={(opp) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            opportunities: [opp, ...prev.opportunities],
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                  onSendToTracker={(opp) => {
                    setState((prev) =>
                      prev ? sendOpportunityToTrackerState(prev, opp) : prev
                    );
                    showToast("Opportunity sent to Application Tracker.");
                  }}
                />
              )}

              {activeModule === "tracker" && (
                <TrackerView
                  state={state}
                  onAddApplication={(app) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            applications: [app, ...prev.applications],
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                  onUpdateStatus={(id, status) =>
                    setState((prev) =>
                      prev ? updateApplicationStatusState(prev, id, status) : prev
                    )
                  }
                  onDeleteApplication={(id) =>
                    setState((prev) =>
                      prev
                        ? {
                            ...prev,
                            dataVersion: prev.dataVersion + 1,
                            applications: prev.applications.filter((a) => a.id !== id),
                            lastUpdated: new Date().toISOString(),
                          }
                        : prev
                    )
                  }
                />
              )}

              {activeModule === "settings" && (
                <SettingsView
                  state={state}
                  theme={theme}
                  isDemoMode={isDemoMode}
                  isFirebaseMode={isFirebaseMode}
                  onChangeTheme={(nextTheme) => setTheme(nextTheme)}
                  onResetDemo={handleResetDemo}
                  onExitDemoToWelcome={handleExitToWelcome}
                  onSwitchToDemo={handleEnterDemoMode}
                  onSignOut={handleExitToWelcome}
                  onDeleteAccount={handleDeleteAccount}
                />
              )}
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 text-xs font-medium shadow-xl border border-slate-700 dark:border-slate-200"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SplashScreen />
      {screenContent}
    </MotionConfig>
  );
}

export default App;
