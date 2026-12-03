import React, { useState } from "react";
import {
  Download,
  FlaskConical,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
} from "lucide-react";
import { CareerOSState, ThemeMode } from "../types/career";
import { careerStorage } from "../services/storageService";

interface SettingsViewProps {
  state: CareerOSState;
  theme: ThemeMode;
  isDemoMode: boolean;
  isFirebaseMode: boolean;
  onChangeTheme: (theme: ThemeMode) => void;
  onResetDemo: () => void;
  onExitDemoToWelcome: () => void;
  onSwitchToDemo: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  theme,
  isDemoMode,
  isFirebaseMode,
  onChangeTheme,
  onResetDemo,
  onExitDemoToWelcome,
  onSwitchToDemo,
  onSignOut,
  onDeleteAccount,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleExportJson = () => {
    const json = careerStorage.exportStudentJson(state);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeName = (state.profile.name || "student")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 32);
    link.download = `careerpilot-${safeName || "student"}-export.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6">
        <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Settings &amp; Data Controls
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Personalize appearance, export your student data, switch workspaces, or permanently delete your account.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Appearance Theme
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTheme("dark")}
            aria-pressed={theme === "dark"}
            className={`rounded-xl border p-4 text-left flex items-center gap-3 transition-colors ${
              theme === "dark"
                ? "border-blue-500 bg-blue-500/10 text-slate-950 dark:text-white"
                : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Moon className="w-5 h-5 text-blue-500" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold">Dark Mode</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Deep navy slate with cyan &amp; violet accents
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme("light")}
            aria-pressed={theme === "light"}
            className={`rounded-xl border p-4 text-left flex items-center gap-3 transition-colors ${
              theme === "light"
                ? "border-blue-500 bg-blue-500/10 text-slate-950 dark:text-white"
                : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Sun className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold">Light Mode</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Clean bright canvas with high-contrast slate ink
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Export & Privacy Disclosure */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              Storage &amp; Privacy Notice (
              {isFirebaseMode ? "Firebase Cloud Sync" : isDemoMode ? "Isolated Demo Mode" : "Local Browser Account"})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isFirebaseMode
                ? "Your profile, academic marks, coding progress, projects, roadmap, and chat messages are persisted in Cloud Firestore under strict owner-only security rules verified with Google Authentication."
                : "Your profile, academics, coding metrics, projects, and plans are stored locally in this browser's isolated storage. AI analysis calls send only structured profile context to the backend /api/* Gemini proxy."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export Student Data (JSON)
          </button>
        </div>
      </section>

      {/* Workspace Switching & Demo Mode */}
      <section className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Workspace &amp; Demo Mode Controls
        </h2>
        <div className="flex flex-wrap gap-3">
          {isDemoMode ? (
            <>
              <button
                type="button"
                onClick={onResetDemo}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Demo Sandbox
              </button>
              <button
                type="button"
                onClick={onExitDemoToWelcome}
                className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Exit Demo Mode &amp; Create Real Profile
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onSignOut}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign Out to Welcome Screen
              </button>
              <button
                type="button"
                onClick={onSwitchToDemo}
                className="px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-medium text-amber-800 dark:text-amber-200 inline-flex items-center gap-1.5"
              >
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                Preview Isolated Demo Mode
              </button>
            </>
          )}
        </div>
      </section>

      {/* Delete Account & Associated Records */}
      {!isDemoMode && (
        <section className="rounded-xl bg-rose-500/5 border border-rose-500/30 p-6 space-y-3">
          <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            Delete Account &amp; Associated Records
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Permanently deletes your local student profile, academic marks, coding history, roadmap, and AI reports from this browser.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Delete My Account &amp; Data
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onDeleteAccount();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
