import React, { useEffect, useState } from "react";
import { BookOpen, Minus, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import {
  AcademicDataState,
  SemesterSummaryRecord,
  SubjectMarkRecord,
} from "../types/career";
import { AcademicComputedMetrics } from "../utils/careerIntelligence";
import { sanitizeTextInput, validateSubjectMarkInput } from "../utils/security";
import { AcademicTrendChart } from "./Charts";

interface AcademicsViewProps {
  academics: AcademicDataState;
  academicMetrics: AcademicComputedMetrics;
  academicTargetGoal: string;
  onSaveSubject: (record: SubjectMarkRecord) => void;
  onDeleteSubject: (id: string) => void;
  onSaveSemesterSummary: (
    summary: SemesterSummaryRecord,
    currentCgpa: number | null,
    targetCgpa: number | null
  ) => void;
}

export const AcademicsView: React.FC<AcademicsViewProps> = ({
  academics,
  academicMetrics,
  academicTargetGoal,
  onSaveSubject,
  onDeleteSubject,
  onSaveSemesterSummary,
}) => {
  const [semester, setSemester] = useState("Semester 1");
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [internalMarks, setInternalMarks] = useState("0");
  const [externalMarks, setExternalMarks] = useState("0");
  const [assignmentMarks, setAssignmentMarks] = useState("0");
  const [practicalMarks, setPracticalMarks] = useState("0");
  const [maxMarks, setMaxMarks] = useState("100");
  const [examDate, setExamDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);

  const [semSummaryName, setSemSummaryName] = useState("Semester 1");
  const [sgpaInput, setSgpaInput] = useState("");
  const [currentCgpaInput, setCurrentCgpaInput] = useState(
    academics.currentCgpa !== null ? String(academics.currentCgpa) : ""
  );
  const [targetCgpaInput, setTargetCgpaInput] = useState(
    academics.targetCgpa !== null ? String(academics.targetCgpa) : ""
  );
  const [semExamDate, setSemExamDate] = useState(new Date().toISOString().slice(0, 10));
  const [semNotes, setSemNotes] = useState("");

  useEffect(() => {
    setCurrentCgpaInput(
      academics.currentCgpa !== null ? String(academics.currentCgpa) : ""
    );
    setTargetCgpaInput(
      academics.targetCgpa !== null ? String(academics.targetCgpa) : ""
    );
  }, [academics.currentCgpa, academics.targetCgpa]);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const intM = Number(internalMarks) || 0;
    const extM = Number(externalMarks) || 0;
    const asgM = Number(assignmentMarks) || 0;
    const pracM = Number(practicalMarks) || 0;
    const maxM = Number(maxMarks) || 100;

    const check = validateSubjectMarkInput({
      semester,
      subjectName,
      internalMarks: intM,
      externalMarks: extM,
      assignmentMarks: asgM,
      practicalMarks: pracM,
      maxMarks: maxM,
    });
    if (!check.valid) {
      setError(check.error ?? "Invalid marks.");
      return;
    }

    onSaveSubject({
      id: `sub-${Date.now()}`,
      semester: sanitizeTextInput(semester, 50),
      subjectName: sanitizeTextInput(subjectName, 120),
      subjectCode: sanitizeTextInput(subjectCode, 20),
      internalMarks: intM,
      externalMarks: extM,
      assignmentMarks: asgM,
      practicalMarks: pracM,
      totalMarks: intM + extM + asgM + pracM,
      maxMarks: maxM,
      examDate,
    });
    setSubjectName("");
    setSubjectCode("");
  };

  const handleSaveSemester = (e: React.FormEvent) => {
    e.preventDefault();
    const parseGpa = (v: string): number | null => {
      if (!v.trim()) return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 && n <= 10 ? n : null;
    };
    const sgpa = parseGpa(sgpaInput);
    const cgpa = parseGpa(currentCgpaInput);
    const targetCgpa = parseGpa(targetCgpaInput);

    onSaveSemesterSummary(
      {
        id: `sem-${Date.now()}`,
        semesterName: sanitizeTextInput(semSummaryName, 50) || "Semester 1",
        sgpa,
        cgpa,
        examDate: semExamDate,
        notes: sanitizeTextInput(semNotes, 300),
      },
      cgpa,
      targetCgpa
    );
    setSgpaInput("");
    setSemNotes("");
  };

  const chartData = academics.subjects.map((s) => ({
    label: `${s.subjectName} (${s.semester})`,
    valuePct: s.maxMarks > 0 ? Number(((s.totalMarks / s.maxMarks) * 100).toFixed(1)) : 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            Real Academic Intelligence
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Enter actual subject marks, SGPA/CGPA, and exam updates. Calculations reflect strictly what you enter.
          </p>
        </div>
        {academicTargetGoal && (
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Personal Goal: <span className="font-semibold">{academicTargetGoal}</span>
          </div>
        )}
      </div>

      {/* Calculated Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Calculated Overall %</div>
          <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white mt-1">
            {academicMetrics.overallPercentage !== null
              ? `${academicMetrics.overallPercentage}%`
              : "Data not available"}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Recorded CGPA</div>
          <div className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white mt-1">
            {academicMetrics.latestCgpa !== null
              ? academicMetrics.latestCgpa
              : "Data not available"}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Strongest Subject</div>
          <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-1 truncate">
            {academicMetrics.strongestSubjects[0]
              ? `${academicMetrics.strongestSubjects[0].name} (${academicMetrics.strongestSubjects[0].percentage}%)`
              : "Data not available"}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Needs Most Attention</div>
          <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-1 truncate">
            {academicMetrics.weakestSubjects[0]
              ? `${academicMetrics.weakestSubjects[0].name} (${academicMetrics.weakestSubjects[0].percentage}%)`
              : "Data not available"}
          </div>
        </div>
      </div>

      {/* Previous vs Current Semester Comparison */}
      <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        {academicMetrics.previousVsCurrent ? (
          <>
            <div className="flex items-center gap-2.5">
              {academicMetrics.previousVsCurrent.delta > 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
              ) : academicMetrics.previousVsCurrent.delta < 0 ? (
                <TrendingDown className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
              ) : (
                <Minus className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              )}
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  Previous vs Current Academic Trend ({academicMetrics.previousVsCurrent.metricType}):
                </span>{" "}
                <span className="text-slate-600 dark:text-slate-300 font-mono-num">
                  {academicMetrics.previousVsCurrent.previousLabel}:{" "}
                  {academicMetrics.previousVsCurrent.previousValue}
                  {academicMetrics.previousVsCurrent.metricType === "Percentage" ? "%" : ""} →{" "}
                  {academicMetrics.previousVsCurrent.currentLabel}:{" "}
                  {academicMetrics.previousVsCurrent.currentValue}
                  {academicMetrics.previousVsCurrent.metricType === "Percentage" ? "%" : ""}
                </span>
              </div>
            </div>
            <span
              className={`font-mono-num font-semibold px-2.5 py-1 rounded-md ${
                academicMetrics.previousVsCurrent.delta > 0
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                  : academicMetrics.previousVsCurrent.delta < 0
                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
                    : "bg-slate-500/10 text-slate-600 dark:text-slate-300"
              }`}
            >
              {academicMetrics.previousVsCurrent.delta > 0 ? "+" : ""}
              {academicMetrics.previousVsCurrent.delta}
              {academicMetrics.previousVsCurrent.metricType === "Percentage" ? "%" : " SGPA"}
            </span>
          </>
        ) : (
          <div className="text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Previous vs Current Comparison:
            </span>{" "}
            Record marks or SGPA across at least 2 semesters to view real semester-over-semester performance change.
          </div>
        )}
      </div>

      {/* Add Subject Marks + Semester SGPA Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddSubject}
          className="lg:col-span-2 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Log Subject Examination Marks
          </h2>
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Semester *</label>
              <input value={semester} onChange={(e) => setSemester(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subject Name *</label>
              <input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="e.g., Data Structures" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subject Code (Optional)</label>
              <input value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="CS201" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Internal</label>
              <input type="number" min={0} value={internalMarks} onChange={(e) => setInternalMarks(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">External</label>
              <input type="number" min={0} value={externalMarks} onChange={(e) => setExternalMarks(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Assignments</label>
              <input type="number" min={0} value={assignmentMarks} onChange={(e) => setAssignmentMarks(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Practical</label>
              <input type="number" min={0} value={practicalMarks} onChange={(e) => setPracticalMarks(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Max Marks</label>
              <input type="number" min={1} value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Exam Date</label>
              <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="w-full px-2 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Save Subject Result
          </button>
        </form>

        {/* Semester SGPA / CGPA Entry */}
        <form
          onSubmit={handleSaveSemester}
          className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-3"
        >
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Semester SGPA & CGPA
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Semester Name</label>
            <input value={semSummaryName} onChange={(e) => setSemSummaryName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">SGPA</label>
              <input type="number" step="0.01" min={0} max={10} value={sgpaInput} onChange={(e) => setSgpaInput(e.target.value)} placeholder="0-10" className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">CGPA</label>
              <input type="number" step="0.01" min={0} max={10} value={currentCgpaInput} onChange={(e) => setCurrentCgpaInput(e.target.value)} placeholder="0-10" className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Target</label>
              <input type="number" step="0.01" min={0} max={10} value={targetCgpaInput} onChange={(e) => setTargetCgpaInput(e.target.value)} placeholder="8.5" className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono-num" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Exam Date</label>
            <input type="date" value={semExamDate} onChange={(e) => setSemExamDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Notes</label>
            <input value={semNotes} onChange={(e) => setSemNotes(e.target.value)} placeholder="Optional exam reflection" className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <button type="submit" className="w-full py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white">
            Save Semester Summary
          </button>
        </form>
      </div>

      {/* Subject Breakdown Table + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Subject-Wise Performance Chart
          </h2>
          <AcademicTrendChart data={chartData} />
        </div>

        <div className="rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Semester Comparisons & Recorded Subjects
          </h2>
          {academics.subjects.length === 0 ? (
            <div className="p-6 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
              No subject marks recorded yet. Use the form above after any internal or semester exam.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-2">Subject</th>
                    <th className="py-2 pr-2">Sem</th>
                    <th className="py-2 pr-2 text-right">Score</th>
                    <th className="py-2 pr-2 text-right">%</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {academics.subjects.map((s) => {
                    const pct = s.maxMarks > 0 ? Number(((s.totalMarks / s.maxMarks) * 100).toFixed(1)) : 0;
                    return (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-2 font-medium text-slate-900 dark:text-slate-100">
                          {s.subjectName}
                          <div className="text-[11px] text-slate-500">
                            Int {s.internalMarks} · Ext {s.externalMarks} · Asg {s.assignmentMarks} · Prac {s.practicalMarks}
                          </div>
                        </td>
                        <td className="py-2.5 pr-2 text-slate-600 dark:text-slate-400">{s.semester}</td>
                        <td className="py-2.5 pr-2 text-right font-mono-num">
                          {s.totalMarks}/{s.maxMarks}
                        </td>
                        <td className="py-2.5 pr-2 text-right font-mono-num font-semibold text-blue-600 dark:text-cyan-300">
                          {pct}%
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteSubject(s.id)}
                            aria-label={`Delete ${s.subjectName}`}
                            className="p-1 text-rose-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
