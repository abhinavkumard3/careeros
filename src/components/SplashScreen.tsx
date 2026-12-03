import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SPLASH_SESSION_KEY = "careerpilot_splash_seen_v1";

interface SplashScreenProps {
  onFinished?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions in private browsing
    }

    const holdUntilMs = prefersReducedMotion ? 900 : 2850;
    const unmountAtMs = prefersReducedMotion ? 1300 : 3450;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, holdUntilMs);

    const doneTimer = window.setTimeout(() => {
      setVisible(false);
      onFinished?.();
    }, unmountAtMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible, prefersReducedMotion, onFinished]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="careerpilot-splash"
          role="status"
          aria-live="polite"
          aria-label="CareerPilot AI — Personal Student Onboarding"
          initial={{ opacity: 1, scale: 1 }}
          animate={
            exiting
              ? prefersReducedMotion
                ? { opacity: 0, scale: 1 }
                : { opacity: 0, scale: 0.94 }
              : { opacity: 1, scale: 1 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.35 : 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed inset-0 z-[100] min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 overflow-hidden select-none bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-100/70 dark:from-[#050811] dark:via-[#091225] dark:to-[#0C1631]"
        >
          {/* Ambient Palette-Matched Radial Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-blue-500/15 dark:bg-blue-600/20 blur-3xl" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/3 -translate-y-2/3 w-[220px] h-[220px] sm:w-[300px] sm:h-[300px] rounded-full bg-cyan-400/15 dark:bg-cyan-500/15 blur-3xl" />
            <div className="absolute left-1/2 top-1/2 -translate-x-2/3 -translate-y-1/3 w-[220px] h-[220px] sm:w-[280px] sm:h-[280px] rounded-full bg-violet-500/10 dark:bg-violet-600/15 blur-3xl" />
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center text-center">
            {/* Floating Glass Bubble with Zoom-In -> Settle Motion */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0, scale: 1 }
                  : { opacity: 0, scale: 0.4 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : {
                      opacity: [0, 1, 1],
                      scale: [0.4, 1.18, 1],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.35, ease: "easeOut" }
                  : {
                      duration: 1.25,
                      times: [0, 0.58, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -7, 0] }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : {
                        duration: 3.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center"
              >
                {/* Soft Outer Glow Halo */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-blue-600/25 via-cyan-400/20 to-violet-500/25 blur-xl"
                />

                {/* Glass-Like Translucent Bubble Shell */}
                <div
                  className="relative w-full h-full rounded-full flex items-center justify-center backdrop-blur-2xl bg-gradient-to-br from-white/75 via-white/35 to-blue-100/35 dark:from-white/15 dark:via-slate-900/45 dark:to-blue-950/50 border border-white/80 dark:border-white/20 shadow-[0_18px_50px_-12px_rgba(37,99,235,0.38),inset_0_2px_8px_rgba(255,255,255,0.65),inset_0_-8px_18px_rgba(37,99,235,0.18)] dark:shadow-[0_22px_55px_-12px_rgba(6,182,212,0.34),inset_0_1px_10px_rgba(255,255,255,0.28),inset_0_-10px_22px_rgba(37,99,235,0.28)]"
                >
                  {/* Specular Top-Left Light Reflection Arc */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-4 w-12 h-5 sm:w-14 sm:h-6 rounded-full bg-gradient-to-b from-white/80 to-transparent dark:from-white/35 dark:to-transparent -rotate-25 blur-[1px]"
                  />

                  {/* Subtle Bottom Rim Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 right-5 w-10 h-2.5 rounded-full bg-cyan-300/40 dark:bg-cyan-400/25 blur-[2px] -rotate-12"
                  />

                  {/* Crisp, Centered CareerPilot C Logo Mark */}
                  <div className="relative flex items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 shadow-[0_8px_24px_-4px_rgba(37,99,235,0.55)] ring-1 ring-white/35">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-10 h-10 sm:w-11 sm:h-11"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M44.5 21.2C41.4 17.7 36.9 15.5 31.8 15.5C22.4 15.5 15 22.9 15 32C15 41.1 22.4 48.5 31.8 48.5C37 48.5 41.6 46.2 44.7 42.6"
                        stroke="#FFFFFF"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Description Reveal */}
            <motion.p
              initial={
                prefersReducedMotion
                  ? { opacity: 0, y: 0 }
                  : { opacity: 0, y: 14 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: prefersReducedMotion ? 0.1 : 1.08,
                duration: prefersReducedMotion ? 0.3 : 0.65,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-7 font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white [text-shadow:0_2px_18px_rgba(37,99,235,0.18)] dark:[text-shadow:0_0_24px_rgba(56,189,248,0.38)]"
            >
              Personal Student Onboarding
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
