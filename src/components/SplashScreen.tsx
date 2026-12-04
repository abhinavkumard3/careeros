import React, { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandLogo } from "./ui/BrandLogo";

const SPLASH_SESSION_KEY = "careerpilot_intro_played_v3";

interface SplashScreenProps {
  onFinished?: () => void;
}

interface FlyingBubble {
  id: number;
  size: number;
  // 0.0s - 0.5s: start from edge (dx, dy in vw/vh or px)
  from: { x: number; y: number; scale: number; opacity: number };
  // 0.5s - 1.5s: drift across screen
  mid: { x: number; y: number; rotate: number; scale: number };
  // 1.5s - 2.5s: converge towards center radius around logo
  converge: { x: number; y: number; rotate: number; scale: number };
  glowColor: string;
}

// 12 carefully calculated flying bubbles for natural, visually balanced trajectory
const BUBBLES_CONFIG: FlyingBubble[] = [
  // Top-left to Center-Top
  {
    id: 1,
    size: 42,
    from: { x: -280, y: -220, scale: 0.3, opacity: 0 },
    mid: { x: -140, y: -120, rotate: 25, scale: 1.05 },
    converge: { x: 0, y: -90, rotate: 45, scale: 0.8 },
    glowColor: "from-blue-400/30 to-cyan-300/30",
  },
  // Top-Right to Center-Right
  {
    id: 2,
    size: 54,
    from: { x: 300, y: -240, scale: 0.4, opacity: 0 },
    mid: { x: 180, y: -80, rotate: -30, scale: 1.1 },
    converge: { x: 85, y: -45, rotate: -15, scale: 0.9 },
    glowColor: "from-cyan-400/30 to-blue-500/30",
  },
  // Far Right to Center-Right-Down
  {
    id: 3,
    size: 34,
    from: { x: 340, y: 30, scale: 0.25, opacity: 0 },
    mid: { x: 160, y: 50, rotate: 40, scale: 1.0 },
    converge: { x: 95, y: 45, rotate: 60, scale: 0.75 },
    glowColor: "from-indigo-400/30 to-violet-400/30",
  },
  // Bottom-Right to Center-Bottom
  {
    id: 4,
    size: 48,
    from: { x: 260, y: 260, scale: 0.35, opacity: 0 },
    mid: { x: 120, y: 140, rotate: -25, scale: 1.15 },
    converge: { x: 45, y: 88, rotate: -10, scale: 0.85 },
    glowColor: "from-blue-400/30 to-violet-400/30",
  },
  // Bottom-Left to Center-Bottom-Left
  {
    id: 5,
    size: 60,
    from: { x: -260, y: 280, scale: 0.4, opacity: 0 },
    mid: { x: -130, y: 150, rotate: 35, scale: 1.2 },
    converge: { x: -50, y: 85, rotate: 50, scale: 0.9 },
    glowColor: "from-cyan-400/30 to-teal-300/30",
  },
  // Far Left to Center-Left
  {
    id: 6,
    size: 38,
    from: { x: -330, y: -40, scale: 0.3, opacity: 0 },
    mid: { x: -170, y: -20, rotate: -45, scale: 1.05 },
    converge: { x: -95, y: -35, rotate: -25, scale: 0.75 },
    glowColor: "from-blue-500/30 to-indigo-400/30",
  },
  // Small drifters around perimeter for depth
  {
    id: 7,
    size: 24,
    from: { x: -180, y: -300, scale: 0.2, opacity: 0 },
    mid: { x: -80, y: -180, rotate: 20, scale: 0.9 },
    converge: { x: -65, y: -80, rotate: 30, scale: 0.65 },
    glowColor: "from-cyan-300/30 to-blue-400/30",
  },
  {
    id: 8,
    size: 28,
    from: { x: 180, y: -290, scale: 0.2, opacity: 0 },
    mid: { x: 90, y: -160, rotate: -20, scale: 0.95 },
    converge: { x: 60, y: -85, rotate: -35, scale: 0.7 },
    glowColor: "from-violet-400/30 to-blue-400/30",
  },
  {
    id: 9,
    size: 30,
    from: { x: -320, y: 160, scale: 0.25, opacity: 0 },
    mid: { x: -160, y: 80, rotate: 50, scale: 1.0 },
    converge: { x: -85, y: 40, rotate: 70, scale: 0.7 },
    glowColor: "from-blue-400/30 to-cyan-300/30",
  },
  {
    id: 10,
    size: 26,
    from: { x: 310, y: 180, scale: 0.2, opacity: 0 },
    mid: { x: 150, y: 100, rotate: -40, scale: 0.9 },
    converge: { x: 75, y: 55, rotate: -60, scale: 0.65 },
    glowColor: "from-indigo-400/30 to-cyan-400/30",
  },
  {
    id: 11,
    size: 22,
    from: { x: -40, y: 320, scale: 0.2, opacity: 0 },
    mid: { x: -20, y: 190, rotate: 15, scale: 0.85 },
    converge: { x: 0, y: 100, rotate: 25, scale: 0.6 },
    glowColor: "from-cyan-400/30 to-blue-400/30",
  },
  {
    id: 12,
    size: 20,
    from: { x: 20, y: -310, scale: 0.2, opacity: 0 },
    mid: { x: 10, y: -190, rotate: -15, scale: 0.85 },
    converge: { x: 0, y: -105, rotate: -20, scale: 0.6 },
    glowColor: "from-blue-400/30 to-indigo-300/30",
  },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  const prefersReducedMotion = useReducedMotion();
  const titleId = useId();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);

  const dismissIntro = () => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Storage restriction fallback
    }
    setExiting(true);
    window.setTimeout(() => {
      setVisible(false);
      onFinished?.();
    }, 450);
  };

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Ignore private mode restriction
    }

    // Precise 3-second sequence timing
    // Reduced motion finishes fast (1.0s)
    const exitDelayMs = prefersReducedMotion ? 900 : 2950;
    const finishDelayMs = prefersReducedMotion ? 1200 : 3400;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, exitDelayMs);

    const finishTimer = window.setTimeout(() => {
      setVisible(false);
      onFinished?.();
    }, finishDelayMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    };
  }, [visible, prefersReducedMotion, onFinished]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="careerpilot-flying-bubble-intro"
          role="status"
          aria-live="polite"
          aria-labelledby={titleId}
          initial={{ opacity: 1, scale: 1 }}
          animate={
            exiting
              ? { opacity: 0, scale: prefersReducedMotion ? 1 : 0.97 }
              : { opacity: 1, scale: 1 }
          }
          transition={{
            duration: 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed inset-0 z-[100] min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 overflow-hidden select-none bg-gradient-to-br from-slate-950 via-[#060B1A] to-[#0A132C]"
        >
          {/* Subtle Ambient Radial Lighting */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-blue-600/15 blur-3xl" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/3 -translate-y-2/3 w-[360px] h-[360px] rounded-full bg-cyan-500/12 blur-3xl" />
            <div className="absolute left-1/2 top-1/2 -translate-x-2/3 -translate-y-1/3 w-[320px] h-[320px] rounded-full bg-violet-600/15 blur-3xl" />
          </div>

          {/* Skip Intro Button */}
          <button
            type="button"
            onClick={dismissIntro}
            aria-label="Skip intro animation"
            className="absolute top-5 right-5 z-20 text-xs font-medium text-slate-400 hover:text-white px-3 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-md transition-colors"
          >
            Skip
          </button>

          {/* Central Container: Logo & Converging Formations */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center">
            {/* Flying Bubbles Layer (0.0s – 2.5s sequence) */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0"
              >
                {BUBBLES_CONFIG.map((b) => (
                  <motion.div
                    key={`flying-bubble-${b.id}`}
                    initial={{
                      x: b.from.x,
                      y: b.from.y,
                      scale: b.from.scale,
                      opacity: 0,
                    }}
                    animate={{
                      // 0.0-0.5s: Appear from edges; 0.5-1.5s: Fly/drift across; 1.5-2.5s: Converge to center; 2.5-3.0s: Fade out
                      x: [b.from.x, b.mid.x, b.converge.x, b.converge.x * 0.9],
                      y: [b.from.y, b.mid.y, b.converge.y, b.converge.y * 0.9],
                      scale: [b.from.scale, b.mid.scale, b.converge.scale, b.converge.scale * 0.7],
                      rotate: [0, b.mid.rotate, b.converge.rotate, b.converge.rotate + 10],
                      opacity: [0, 0.85, 0.9, 0],
                    }}
                    transition={{
                      duration: 2.85,
                      times: [0, 0.35, 0.78, 1],
                      ease: [0.25, 1, 0.5, 1],
                    }}
                    style={{
                      width: b.size,
                      height: b.size,
                      marginLeft: -b.size / 2,
                      marginTop: -b.size / 2,
                    }}
                    className="absolute rounded-full backdrop-blur-md bg-gradient-to-br from-white/30 via-white/10 to-cyan-400/20 border border-white/40 shadow-[0_4px_24px_rgba(56,189,248,0.25),inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-2px_6px_rgba(37,99,235,0.3)]"
                  >
                    {/* Specular Glare Reflection Arc */}
                    <div className="absolute top-1 left-1.5 w-1/3 h-1/4 rounded-full bg-gradient-to-b from-white/90 to-transparent blur-[0.3px] -rotate-30 pointer-events-none" />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Central Floating Glass Bubble with Logo (1.5s – 2.5s Reveal & Glow) */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0, scale: 1 }
                  : { opacity: 0, scale: 0.3 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : {
                      opacity: [0, 0, 1, 1],
                      scale: [0.3, 0.3, 1.06, 1.0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.3 }
                  : {
                      duration: 2.5,
                      times: [0, 0.45, 0.82, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="relative"
            >
              {/* Outer Glowing Halo Pulse */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: prefersReducedMotion ? 0.6 : [0, 0, 0.8, 0.6],
                  scale: prefersReducedMotion ? 1 : [0.8, 0.8, 1.15, 1.0],
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.3 : 2.5,
                  times: [0, 0.5, 0.85, 1],
                  ease: "easeOut",
                }}
                aria-hidden="true"
                className="absolute -inset-4 sm:-inset-6 rounded-full bg-gradient-to-tr from-blue-600/35 via-cyan-400/30 to-violet-600/35 blur-2xl pointer-events-none"
              />

              {/* Centerpiece Glass Sphere Shell */}
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center backdrop-blur-2xl bg-gradient-to-br from-white/20 via-slate-900/40 to-blue-950/60 border border-white/35 shadow-[0_20px_50px_-10px_rgba(37,99,235,0.45),inset_0_2px_10px_rgba(255,255,255,0.4),inset_0_-8px_20px_rgba(6,182,212,0.25)]">
                {/* Specular Highlight Arc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 left-4 w-12 h-5 sm:w-14 sm:h-6 rounded-full bg-gradient-to-b from-white/70 to-transparent -rotate-25 blur-[1px]"
                />

                {/* Subtle Bottom Rim Highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-4 w-9 h-2.5 rounded-full bg-cyan-300/35 blur-[1px] -rotate-12"
                />

                {/* Crisp Centered CareerPilot Brand C Logo */}
                <BrandLogo size="lg" className="relative shadow-lg" />
              </div>
            </motion.div>

            {/* Brand Title & Tagline Reveal (2.5s – 3.0s) */}
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: prefersReducedMotion ? 0.15 : 2.3,
                duration: prefersReducedMotion ? 0.3 : 0.55,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-6 flex flex-col items-center"
            >
              <h1
                id={titleId}
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent [text-shadow:0_0_28px_rgba(56,189,248,0.4)]"
              >
                CareerPilot AI
              </h1>
              <p className="mt-2 text-sm sm:text-base font-medium text-slate-300/90 tracking-wide">
                Your Future. Your Skills. Your Journey.
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
