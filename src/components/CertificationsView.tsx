import React, { useState } from "react";
import { Award, ExternalLink, Plus, Trash2 } from "lucide-react";
import { AchievementCategory, AchievementItem } from "../types/career";
import { sanitizeSafeUrl, sanitizeTextInput, validateAchievementInput } from "../utils/security";

interface CertificationsViewProps {
  achievements: AchievementItem[];
  onAddAchievement: (item: AchievementItem) => void;
  onDeleteAchievement: (id: string) => void;
}

const CATEGORIES: AchievementCategory[] = [
  "Certification",
  "Hackathon",
  "Competition",
  "Internship",
  "Workshop",
  "Award",
];

export const CertificationsView: React.FC<CertificationsViewProps> = ({
  achievements,
  onAddAchievement,
  onDeleteAchievement,
}) => {
  const [category, setCategory] = useState<AchievementCategory>("Certification");
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [url, setUrl] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validateAchievementInput({
      category,
      title,
      issuerOrOrganiser: issuer,
      credentialOrProofUrl: url,
    });
    if (!check.valid) {
      setError(check.error ?? "Invalid record.");
      return;
    }

    onAddAchievement({
      id: `ach-${Date.now()}`,
      category,
      title: sanitizeTextInput(title, 140),
      issuerOrOrganiser: sanitizeTextInput(issuer, 140),
      date,
      credentialOrProofUrl: url.trim() ? sanitizeSafeUrl(url) ?? "" : "",
      skillsValidated: skillsInput
        .split(",")
        .map((s) => sanitizeTextInput(s, 50))
        .filter(Boolean),
      description: sanitizeTextInput(description, 600),
      verifiedType: "Manually Entered",
    });
    setTitle("");
    setIssuer("");
    setUrl("");
    setSkillsInput("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-500" aria-hidden="true" />
          Certifications & Achievements
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Log real hackathons, competitions, internships, workshops, certifications, and awards. These records directly inform CareerPilot portfolio assessments.
        </p>
      </div>

      {/* Category Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {CATEGORIES.map((cat) => {
          const count = achievements.filter((a) => a.category === cat).length;
          return (
            <div
              key={cat}
              className="p-3.5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800"
            >
              <div className="text-[11px] text-slate-500">{cat}s</div>
              <div className="font-mono-num text-xl font-bold text-slate-950 dark:text-white mt-0.5">
                {count}
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
          Add Certification or Achievement
        </h2>
        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Category *</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as AchievementCategory)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g., Smart India Hackathon Finalist" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Issuer / Organiser *</label>
            <input value={issuer} onChange={(e) => setIssuer(e.target.value)} required placeholder="e.g., AWS, Coursera, IEEE" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Credential / Proof URL (Optional)</label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Skills Validated</label>
            <input value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="e.g., React, Cloud Computing" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium mb-1">Notes / Outcome</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What you built, learned, or achieved" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Save Record
        </button>
      </form>

      {achievements.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          No certifications, hackathons, internships, or awards logged yet.
        </div>
      ) : (
        <div className="space-y-3">
          {achievements.map((item) => {
            const safeProof = sanitizeSafeUrl(item.credentialOrProofUrl);
            return (
              <div
                key={item.id}
                className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500">
                    {item.category} · {item.issuerOrOrganiser} · {item.date} · {item.verifiedType}
                  </div>
                  <div className="text-base font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </div>
                  {item.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.description}</p>
                  )}
                  {item.skillsValidated.length > 0 && (
                    <div className="text-xs text-blue-600 dark:text-cyan-400">
                      Skills: {item.skillsValidated.join(", ")}
                    </div>
                  )}
                  {safeProof && (
                    <a
                      href={safeProof}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                    >
                      View Credential <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAchievement(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="p-1.5 text-rose-500 hover:text-rose-400 shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
