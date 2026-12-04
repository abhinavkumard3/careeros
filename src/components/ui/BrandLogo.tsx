import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, { box: string; svg: string; stroke: number }> = {
  sm: { box: "w-8 h-8 rounded-lg", svg: "w-5 h-5", stroke: 7 },
  md: { box: "w-9 h-9 rounded-lg", svg: "w-5 h-5", stroke: 7 },
  lg: {
    box: "w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl shadow-[0_8px_24px_-4px_rgba(37,99,235,0.55)] ring-1 ring-white/35",
    svg: "w-10 h-10 sm:w-11 sm:h-11",
    stroke: 6.5,
  },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = "md", className = "" }) => {
  const cfg = SIZE_CLASSES[size];
  return (
    <div
      className={`bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-sm shrink-0 ${cfg.box} ${className}`}
    >
      <svg viewBox="0 0 64 64" className={cfg.svg} fill="none" aria-hidden="true">
        <path
          d="M44.5 21.2C41.4 17.7 36.9 15.5 31.8 15.5C22.4 15.5 15 22.9 15 32C15 41.1 22.4 48.5 31.8 48.5C37 48.5 41.6 46.2 44.7 42.6"
          stroke="#FFFFFF"
          strokeWidth={cfg.stroke}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
