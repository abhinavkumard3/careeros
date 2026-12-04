import {
  AcademicDataState,
  CareerOSState,
  CodingProfileData,
  DailyTask,
  ProficiencyLevel,
  RoadmapPhase,
  SkillCategory,
  SkillItem,
  StudentProfile,
} from "../types/career";

export const PROFICIENCY_SCORE: Record<ProficiencyLevel, number> = {
  "Not Learned": 0,
  Beginner: 20,
  Basic: 40,
  Intermediate: 65,
  Advanced: 85,
  Expert: 100,
};

export const TECHNICAL_SKILL_OPTIONS = [
  "C",
  "C++",
  "Java",
  "Python",
  "JavaScript",
  "HTML",
  "CSS",
  "React",
  "Node.js",
  "SQL",
  "Data Structures and Algorithms",
  "Machine Learning",
  "Artificial Intelligence",
  "Cybersecurity",
  "Cloud Computing",
  "Git and GitHub",
] as const;

export const NON_TECHNICAL_SKILL_OPTIONS = [
  "Communication",
  "English",
  "Leadership",
  "Teamwork",
  "Problem Solving",
  "Critical Thinking",
  "Time Management",
  "Presentation",
] as const;

export const CAREER_PATH_OPTIONS = [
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
] as const;

export interface TargetSkillSpec {
  name: string;
  requiredLevel: ProficiencyLevel;
  kind: "technical" | "non-technical";
  category: SkillCategory;
  priorityOrder: number;
  whyEssential: string;
  recommendedProject: string;
  practicalExercise: string;
}

const SKILL_ALIASES: Record<string, string[]> = {
  c: ["c programming", "c language", "c"],
  "c++": ["cpp", "c++"],
  javascript: ["js", "javascript (es6+)", "es6", "javascript"],
  html: ["html5", "html5 & semantics", "html"],
  css: ["css3", "css3 & responsive layout", "tailwind", "css"],
  "node.js": ["nodejs", "node.js & express", "node", "backend"],
  sql: ["sql & databases", "mysql", "postgresql", "sql"],
  "data structures and algorithms": ["dsa", "algorithms", "data structures", "data structures and algorithms"],
  "machine learning": ["ml", "machine learning basics", "machine learning"],
  "artificial intelligence": ["ai", "genai", "llm", "artificial intelligence"],
  "git and github": ["git", "github", "git & github", "git and github"],
  "cloud computing": ["cloud", "aws", "gcp", "azure", "cloud computing"],
};

export function skillsMatch(a: string, b: string): boolean {
  const na = a.trim().toLowerCase();
  const nb = b.trim().toLowerCase();
  if (na === nb) return true;
  for (const aliases of Object.values(SKILL_ALIASES)) {
    if (aliases.includes(na) && aliases.includes(nb)) return true;
  }
  const fa = na.split(/[\s/&()]+/)[0];
  const fb = nb.split(/[\s/&()]+/)[0];
  if (fa.length >= 3 && (nb.includes(fa) || na.includes(fb))) {
    // Prevent "c" from matching everything containing "c"
    if (na === "c" || nb === "c") return na === nb;
    return true;
  }
  return false;
}

const BLUEPRINTS: Record<string, TargetSkillSpec[]> = {
  "Full Stack Developer": [
    {
      name: "HTML",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Frontend",
      priorityOrder: 1,
      whyEssential: "Semantic structure and accessible DOM foundations for every web product.",
      recommendedProject: "Responsive Semantic Personal Portfolio",
      practicalExercise: "Build a multi-section semantic page with forms and landmarks without CSS frameworks.",
    },
    {
      name: "CSS",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Frontend",
      priorityOrder: 2,
      whyEssential: "Responsive Flexbox/Grid layouts and dark/light theming across devices.",
      recommendedProject: "Responsive Campus Timetable Grid",
      practicalExercise: "Replicate a 3-column SaaS dashboard layout using pure CSS Grid and Flexbox.",
    },
    {
      name: "JavaScript",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Frontend",
      priorityOrder: 3,
      whyEssential: "Core language powering both browser interactivity and Node.js servers.",
      recommendedProject: "Interactive Expense & Task Tracker",
      practicalExercise: "Implement async fetch, array pipelines, and DOM event delegation cleanly.",
    },
    {
      name: "Git and GitHub",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Engineering Practices",
      priorityOrder: 4,
      whyEssential: "Mandatory version control, branching, and portfolio visibility.",
      recommendedProject: "Documented Open-Source Starter Repo",
      practicalExercise: "Create a branch, resolve a merge conflict, and open a clean Pull Request.",
    },
    {
      name: "React",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Frontend",
      priorityOrder: 5,
      whyEssential: "Component-driven frontend state management for production interfaces.",
      recommendedProject: "Student Resource & Notes Hub in React",
      practicalExercise: "Build reusable filterable list cards with loading, empty, and error states.",
    },
    {
      name: "Node.js",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Backend & APIs",
      priorityOrder: 6,
      whyEssential: "REST API routing, authentication, and server-side business logic.",
      recommendedProject: "Study Planner REST API",
      practicalExercise: "Build Express CRUD endpoints with input validation and structured error codes.",
    },
    {
      name: "SQL",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 7,
      whyEssential: "Structured relational persistence, joins, and reliable data integrity.",
      recommendedProject: "Full Stack Campus Event Registration App",
      practicalExercise: "Write 10 JOIN, GROUP BY, and indexed queries on normalized student tables.",
    },
    {
      name: "Data Structures and Algorithms",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 8,
      whyEssential: "Problem-solving foundation for technical coding rounds and efficient code.",
      recommendedProject: "Algorithm Complexity Visualizer",
      practicalExercise: "Solve 20 array, hash map, stack, and tree problems with Big-O annotations.",
    },
    {
      name: "Problem Solving",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 9,
      whyEssential: "Decomposing ambiguous engineering problems into testable steps.",
      recommendedProject: "Debug Journal & Case Study Log",
      practicalExercise: "Write root-cause postmortems for 5 tricky bugs you fixed.",
    },
  ],
  "Software Developer": [
    {
      name: "Data Structures and Algorithms",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 1,
      whyEssential: "Core algorithmic problem solving for engineering and interviews.",
      recommendedProject: "DSA Pattern Notebook & CLI Tester",
      practicalExercise: "Solve 25 problems across arrays, sliding window, trees, and graphs.",
    },
    {
      name: "Java",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 2,
      whyEssential: "Object-oriented system design and strongly typed backend services.",
      recommendedProject: "Library or Inventory CLI System",
      practicalExercise: "Model classes with interfaces, exceptions, and unit tests.",
    },
    {
      name: "SQL",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 3,
      whyEssential: "Persistent relational data storage and querying.",
      recommendedProject: "Student Attendance Ledger DB",
      practicalExercise: "Design normalized tables and write multi-table aggregate queries.",
    },
    {
      name: "Git and GitHub",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Engineering Practices",
      priorityOrder: 4,
      whyEssential: "Code review workflows and clean commit histories.",
      recommendedProject: "Multi-module GitHub Repository",
      practicalExercise: "Tag a v1.0 release with clear README setup steps and tests.",
    },
    {
      name: "Communication",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 5,
      whyEssential: "Explaining trade-offs clearly in design reviews and interviews.",
      recommendedProject: "Architecture Decision Notes",
      practicalExercise: "Record a 3-minute walkthrough explaining one of your projects.",
    },
  ],
  "AI/ML Engineer": [
    {
      name: "Python",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 1,
      whyEssential: "Primary ecosystem for data pipelines, NumPy/Pandas, PyTorch, and model serving.",
      recommendedProject: "Automated CSV Data Cleaner & Visualizer",
      practicalExercise: "Write clean vectorized NumPy and Pandas transformations on a real dataset.",
    },
    {
      name: "SQL",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 2,
      whyEssential: "Extracting and aggregating structured training datasets.",
      recommendedProject: "Student Outcome Feature Store Query Pack",
      practicalExercise: "Write window functions and cohort aggregations over sample logs.",
    },
    {
      name: "Machine Learning",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Backend & APIs",
      priorityOrder: 3,
      whyEssential: "Supervised/unsupervised algorithms, train-test splits, and evaluation metrics.",
      recommendedProject: "End-to-End Regression & Classification Pipeline",
      practicalExercise: "Compare baseline vs regularized models with cross-validation and precision/recall.",
    },
    {
      name: "Artificial Intelligence",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Backend & APIs",
      priorityOrder: 4,
      whyEssential: "Modern LLM integration, structured outputs, embeddings, and evaluation.",
      recommendedProject: "Semantic Study Notes Search Tool",
      practicalExercise: "Implement structured JSON extraction and prompt evaluation benchmarks.",
    },
    {
      name: "Git and GitHub",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Engineering Practices",
      priorityOrder: 5,
      whyEssential: "Reproducible experiments and model pipeline versioning.",
      recommendedProject: "Reproducible ML Experiment Repo",
      practicalExercise: "Organize notebooks, src modules, and requirements cleanly in Git.",
    },
  ],
  "Data Scientist": [
    {
      name: "Python",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 1,
      whyEssential: "Data wrangling, statistical hypothesis testing, and visualization.",
      recommendedProject: "Exploratory Data Analysis Report",
      practicalExercise: "Perform missing-value analysis, outlier checks, and correlation plots.",
    },
    {
      name: "SQL",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 2,
      whyEssential: "Querying relational warehouses and cohort metrics accurately.",
      recommendedProject: "E-Commerce Cohort Retention Analysis",
      practicalExercise: "Solve 15 SQL retention, funnel, and ranking queries.",
    },
    {
      name: "Machine Learning",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Backend & APIs",
      priorityOrder: 3,
      whyEssential: "Predictive modeling, feature engineering, and validation discipline.",
      recommendedProject: "Churn Prediction Case Study",
      practicalExercise: "Build a feature importance report explaining model drivers.",
    },
    {
      name: "Presentation",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Translating statistical findings into clear stakeholder decisions.",
      recommendedProject: "Executive Data Storytelling Deck",
      practicalExercise: "Summarize an analysis into 3 clear insights with zero jargon.",
    },
  ],
  "Cybersecurity Engineer": [
    {
      name: "Cybersecurity",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Backend & APIs",
      priorityOrder: 1,
      whyEssential: "Threat modeling, OWASP Top 10, authentication hardening, and network defense.",
      recommendedProject: "Web Vulnerability Checklist & Audit Lab",
      practicalExercise: "Analyze XSS, CSRF, and injection defenses on an intentionally flawed local lab.",
    },
    {
      name: "Python",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 2,
      whyEssential: "Scripting log parsers, automation checks, and packet analysis.",
      recommendedProject: "Log Anomaly & Failed-Login Parser",
      practicalExercise: "Write a Python CLI parsing auth logs and flagging brute-force spikes.",
    },
    {
      name: "Cloud Computing",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 3,
      whyEssential: "IAM least privilege, VPC boundaries, and cloud security posture.",
      recommendedProject: "IAM Least-Privilege Policy Simulator",
      practicalExercise: "Audit sample cloud policies for overly permissive wildcards.",
    },
    {
      name: "Critical Thinking",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Thinking adversarially about trust boundaries and failure modes.",
      recommendedProject: "Personal Threat Model Document",
      practicalExercise: "Diagram trust boundaries and assets for a sample web app.",
    },
  ],
  "Cloud Engineer": [
    {
      name: "Cloud Computing",
      requiredLevel: "Advanced",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 1,
      whyEssential: "Compute, networking, IAM, storage, and managed cloud architecture.",
      recommendedProject: "Multi-Tier Containerized App Architecture",
      practicalExercise: "Deploy a containerized API behind HTTPS with environment secrets.",
    },
    {
      name: "Python",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 2,
      whyEssential: "Infrastructure automation, serverless scripts, and monitoring hooks.",
      recommendedProject: "Automated Backup & Health Check Script",
      practicalExercise: "Write a Python script monitoring endpoint uptime and latency.",
    },
    {
      name: "Git and GitHub",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Engineering Practices",
      priorityOrder: 3,
      whyEssential: "GitOps, CI/CD pipelines, and automated build/test workflows.",
      recommendedProject: "GitHub Actions CI/CD Pipeline",
      practicalExercise: "Create a workflow running lint, tests, and build checks on pull requests.",
    },
    {
      name: "SQL",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Databases & Cloud",
      priorityOrder: 4,
      whyEssential: "Managed cloud database tuning, backups, and schema migrations.",
      recommendedProject: "Managed Cloud DB Migration Setup",
      practicalExercise: "Configure connection pooling and query indexing checks.",
    },
  ],
  "Government Employee": [
    {
      name: "Critical Thinking",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 1,
      whyEssential: "Analytical reasoning, policy interpretation, and structured decision making.",
      recommendedProject: "Weekly Policy & Current Affairs Digest",
      practicalExercise: "Solve 30 timed analytical reasoning questions and review mistakes.",
    },
    {
      name: "Problem Solving",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 2,
      whyEssential: "Quantitative aptitude speed and multi-step numerical accuracy.",
      recommendedProject: "Quantitative Aptitude Error Log",
      practicalExercise: "Complete 25 quantitative problems under timed exam conditions.",
    },
    {
      name: "English",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 3,
      whyEssential: "Reading comprehension, formal drafting, and descriptive essay clarity.",
      recommendedProject: "Timed Precis & Essay Portfolio",
      practicalExercise: "Write one 300-word structured policy analysis essay twice weekly.",
    },
    {
      name: "Time Management",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Sustaining multi-month syllabus coverage and timed mock test pacing.",
      recommendedProject: "90-Day Syllabus Revision Tracker",
      practicalExercise: "Complete a full timed mock test and log per-section time spent.",
    },
    {
      name: "Communication",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 5,
      whyEssential: "Confident articulation during personality tests and administrative interviews.",
      recommendedProject: "Mock Panel Q&A Prep Sheet",
      practicalExercise: "Practice 5 balanced spoken answers on governance and current issues.",
    },
  ],
  "Competitive Exam Aspirant": [
    {
      name: "Problem Solving",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 1,
      whyEssential: "High-accuracy question solving under strict competitive time limits.",
      recommendedProject: "Topic-Wise Mistake Analysis Vault",
      practicalExercise: "Categorize every wrong mock-test question into concept vs calculation error.",
    },
    {
      name: "Time Management",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 2,
      whyEssential: "Question selection strategy and scheduled spaced revision.",
      recommendedProject: "Weekly Spaced-Repetition Study Matrix",
      practicalExercise: "Run a 60-minute sectional timed drill with strict skip-threshold rules.",
    },
    {
      name: "Critical Thinking",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 3,
      whyEssential: "Eliminating distractor options and handling unfamiliar multi-concept questions.",
      recommendedProject: "Previous-Year Paper Trend Map",
      practicalExercise: "Map high-weightage syllabus chapters from the past 5 exam years.",
    },
    {
      name: "English",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Verbal ability, passage comprehension, and clarity in written stages.",
      recommendedProject: "Daily Editorial Vocabulary & Summary Log",
      practicalExercise: "Summarize 2 editorial passages into 4 bullet takeaways.",
    },
  ],
  Researcher: [
    {
      name: "Critical Thinking",
      requiredLevel: "Expert",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 1,
      whyEssential: "Literature synthesis, hypothesis framing, and spotting methodology flaws.",
      recommendedProject: "Annotated 10-Paper Literature Review",
      practicalExercise: "Read 2 peer-reviewed papers and write structured limitation critiques.",
    },
    {
      name: "Python",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 2,
      whyEssential: "Reproducible data analysis, statistical tests, and experiment plots.",
      recommendedProject: "Reproducible Research Simulation Notebook",
      practicalExercise: "Reproduce baseline charts and statistical p-values from an open dataset.",
    },
    {
      name: "Presentation",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 3,
      whyEssential: "Communicating methodology and findings at seminars and symposiums.",
      recommendedProject: "Research Poster & Abstract Draft",
      practicalExercise: "Draft a crisp 250-word structured abstract for your study area.",
    },
    {
      name: "English",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Academic paper writing, citations, and grant/SOP articulation.",
      recommendedProject: "Technical Survey Draft",
      practicalExercise: "Write a 1-page related-work comparison table in academic prose.",
    },
  ],
  Entrepreneur: [
    {
      name: "Problem Solving",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 1,
      whyEssential: "Identifying painful real-world bottlenecks worth solving.",
      recommendedProject: "Customer Discovery Problem Log",
      practicalExercise: "Interview 5 real students/users about a workflow friction without pitching.",
    },
    {
      name: "React",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Frontend",
      priorityOrder: 2,
      whyEssential: "Shipping functional MVPs fast to test real user adoption.",
      recommendedProject: "Working MVP Prototype",
      practicalExercise: "Build and ship a single-feature clickable MVP to collect feedback.",
    },
    {
      name: "Leadership",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 3,
      whyEssential: "Aligning co-builders, dividing ownership, and maintaining shipping cadence.",
      recommendedProject: "2-Week Build Sprint Roadmap",
      practicalExercise: "Define clear milestones and deliverables for a small team sprint.",
    },
    {
      name: "Presentation",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Pitching clearly to users, mentors, and hackathon or incubator panels.",
      recommendedProject: "5-Slide Problem-Solution-Traction Deck",
      practicalExercise: "Deliver a crisp 2-minute product pitch highlighting real user proof.",
    },
  ],
  "Higher Studies": [
    {
      name: "Critical Thinking",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Domain & Analytical",
      priorityOrder: 1,
      whyEssential: "Deep conceptual mastery required for graduate coursework and entrance exams.",
      recommendedProject: "Core Theory Concept Map",
      practicalExercise: "Explain 3 foundational undergraduate theorems from first principles.",
    },
    {
      name: "Python",
      requiredLevel: "Intermediate",
      kind: "technical",
      category: "Core Programming",
      priorityOrder: 2,
      whyEssential: "Academic labs, thesis modeling, and technical project portfolios.",
      recommendedProject: "Independent Capstone Simulation",
      practicalExercise: "Implement a clean modular script replicating a core course algorithm.",
    },
    {
      name: "English",
      requiredLevel: "Advanced",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 3,
      whyEssential: "Statement of Purpose clarity, GRE/IELTS readiness, and academic communication.",
      recommendedProject: "Statement of Purpose Outline",
      practicalExercise: "Draft your academic motivation connecting past coursework to target research.",
    },
    {
      name: "Time Management",
      requiredLevel: "Intermediate",
      kind: "non-technical",
      category: "Non-Technical",
      priorityOrder: 4,
      whyEssential: "Balancing university GPA maintenance alongside entrance test & application prep.",
      recommendedProject: "Application & Exam Timeline Tracker",
      practicalExercise: "Break down target deadlines 6 months ahead into weekly milestones.",
    },
  ],
};

export function getBlueprintForCareerGoal(careerGoal: string): TargetSkillSpec[] {
  const g = (careerGoal || "").trim().toLowerCase();
  if (g.includes("full stack") || g.includes("web")) return BLUEPRINTS["Full Stack Developer"];
  if (g.includes("ai") || g.includes("ml") || g.includes("machine")) return BLUEPRINTS["AI/ML Engineer"];
  if (g.includes("data")) return BLUEPRINTS["Data Scientist"];
  if (g.includes("cyber") || g.includes("security")) return BLUEPRINTS["Cybersecurity Engineer"];
  if (g.includes("cloud") || g.includes("devops")) return BLUEPRINTS["Cloud Engineer"];
  if (g.includes("government") || g.includes("upsc") || g.includes("ssc")) return BLUEPRINTS["Government Employee"];
  if (g.includes("competitive") || g.includes("exam") || g.includes("gate") || g.includes("cat")) {
    return BLUEPRINTS["Competitive Exam Aspirant"];
  }
  if (g.includes("research")) return BLUEPRINTS["Researcher"];
  if (g.includes("entrepreneur") || g.includes("startup") || g.includes("founder")) {
    return BLUEPRINTS["Entrepreneur"];
  }
  if (g.includes("higher") || g.includes("masters") || g.includes("ms") || g.includes("phd")) {
    return BLUEPRINTS["Higher Studies"];
  }
  if (g.includes("software")) return BLUEPRINTS["Software Developer"];
  return BLUEPRINTS["Software Developer"];
}

export interface AcademicComputedMetrics {
  hasData: boolean;
  subjectCount: number;
  semesterCount: number;
  overallPercentage: number | null;
  strongestSubjects: { name: string; percentage: number; semester: string }[];
  weakestSubjects: { name: string; percentage: number; semester: string }[];
  semesterComparison: { semester: string; averagePct: number; sgpa: number | null }[];
  latestCgpa: number | null;
  previousVsCurrent: {
    previousLabel: string;
    currentLabel: string;
    metricType: "SGPA" | "Percentage";
    previousValue: number;
    currentValue: number;
    delta: number;
  } | null;
}

export function computeAcademicMetrics(academics: AcademicDataState): AcademicComputedMetrics {
  const subjects = academics.subjects ?? [];
  const semesters = academics.semesters ?? [];
  const hasData =
    subjects.length > 0 || semesters.length > 0 || academics.currentCgpa !== null;

  if (!hasData) {
    return {
      hasData: false,
      subjectCount: 0,
      semesterCount: 0,
      overallPercentage: null,
      strongestSubjects: [],
      weakestSubjects: [],
      semesterComparison: [],
      latestCgpa: null,
      previousVsCurrent: null,
    };
  }

  let overallPercentage: number | null = null;
  if (subjects.length > 0) {
    const sumObtained = subjects.reduce((acc, s) => acc + s.totalMarks, 0);
    const sumMax = subjects.reduce((acc, s) => acc + s.maxMarks, 0);
    overallPercentage = sumMax > 0 ? Number(((sumObtained / sumMax) * 100).toFixed(1)) : null;
  }

  const ranked = subjects
    .map((s) => ({
      name: s.subjectName,
      semester: s.semester,
      percentage: s.maxMarks > 0 ? Number(((s.totalMarks / s.maxMarks) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);

  const strongestSubjects = ranked.slice(0, 3);
  const weakestSubjects = ranked.length > 1 ? [...ranked].reverse().slice(0, 3) : [];

  const semMap = new Map<string, { total: number; max: number }>();
  for (const s of subjects) {
    const curr = semMap.get(s.semester) ?? { total: 0, max: 0 };
    curr.total += s.totalMarks;
    curr.max += s.maxMarks;
    semMap.set(s.semester, curr);
  }

  const semNames = new Set<string>([
    ...Array.from(semMap.keys()),
    ...semesters.map((s) => s.semesterName),
  ]);

  const semesterComparison = Array.from(semNames).map((semName) => {
    const agg = semMap.get(semName);
    const summary = semesters.find((s) => s.semesterName === semName);
    const averagePct =
      agg && agg.max > 0 ? Number(((agg.total / agg.max) * 100).toFixed(1)) : 0;
    return {
      semester: semName,
      averagePct,
      sgpa: summary?.sgpa ?? null,
    };
  });

  const latestCgpa =
    academics.currentCgpa ??
    [...semesters].reverse().find((s) => s.cgpa !== null)?.cgpa ??
    null;

  let previousVsCurrent: AcademicComputedMetrics["previousVsCurrent"] = null;
  const sgpaSeries = semesterComparison.filter(
    (s): s is { semester: string; averagePct: number; sgpa: number } => s.sgpa !== null
  );
  const pctSeries = semesterComparison.filter((s) => s.averagePct > 0);
  if (sgpaSeries.length >= 2) {
    const prev = sgpaSeries[sgpaSeries.length - 2];
    const curr = sgpaSeries[sgpaSeries.length - 1];
    previousVsCurrent = {
      previousLabel: prev.semester,
      currentLabel: curr.semester,
      metricType: "SGPA",
      previousValue: prev.sgpa,
      currentValue: curr.sgpa,
      delta: Number((curr.sgpa - prev.sgpa).toFixed(2)),
    };
  } else if (pctSeries.length >= 2) {
    const prev = pctSeries[pctSeries.length - 2];
    const curr = pctSeries[pctSeries.length - 1];
    previousVsCurrent = {
      previousLabel: prev.semester,
      currentLabel: curr.semester,
      metricType: "Percentage",
      previousValue: prev.averagePct,
      currentValue: curr.averagePct,
      delta: Number((curr.averagePct - prev.averagePct).toFixed(1)),
    };
  }

  return {
    hasData: true,
    subjectCount: subjects.length,
    semesterCount: Math.max(semesters.length, semMap.size),
    overallPercentage,
    strongestSubjects,
    weakestSubjects,
    semesterComparison,
    latestCgpa,
    previousVsCurrent,
  };
}

export interface CodingComputedMetrics {
  hasData: boolean;
  leetcodeSolved: number | null;
  codechefRating: number | null;
  codeforcesRating: number | null;
  contestsParticipated: number | null;
  weeklyCodingHours: number | null;
  dsaTopicCount: number;
  languageCount: number;
  githubVerified: boolean;
  previousVsCurrent: {
    previousMonth: string;
    currentMonth: string;
    problemsDelta: number;
    hoursDelta: number;
    previousSolved: number;
    currentSolved: number;
  } | null;
}

export function computeCodingMetrics(coding: CodingProfileData): CodingComputedMetrics {
  const hasNumeric =
    coding.leetcodeSolved !== null ||
    coding.codechefRating !== null ||
    coding.codeforcesRating !== null ||
    coding.contestsParticipated !== null ||
    coding.weeklyCodingHours !== null;
  const hasLists =
    coding.programmingLanguages.length > 0 ||
    coding.dsaTopicsCompleted.length > 0 ||
    Boolean(coding.githubUsername) ||
    coding.monthlyHistory.length > 0;

  let previousVsCurrent: CodingComputedMetrics["previousVsCurrent"] = null;
  if (coding.monthlyHistory.length >= 2) {
    const prev = coding.monthlyHistory[coding.monthlyHistory.length - 2];
    const curr = coding.monthlyHistory[coding.monthlyHistory.length - 1];
    previousVsCurrent = {
      previousMonth: prev.month,
      currentMonth: curr.month,
      problemsDelta: curr.problemsSolved - prev.problemsSolved,
      hoursDelta: Number((curr.codingHours - prev.codingHours).toFixed(1)),
      previousSolved: prev.problemsSolved,
      currentSolved: curr.problemsSolved,
    };
  }

  return {
    hasData: hasNumeric || hasLists || Boolean(coding.githubVerification),
    leetcodeSolved: coding.leetcodeSolved,
    codechefRating: coding.codechefRating,
    codeforcesRating: coding.codeforcesRating,
    contestsParticipated: coding.contestsParticipated,
    weeklyCodingHours: coding.weeklyCodingHours,
    dsaTopicCount: coding.dsaTopicsCompleted.length,
    languageCount: coding.programmingLanguages.length,
    githubVerified: Boolean(coding.githubVerification),
    previousVsCurrent,
  };
}

export interface SkillGapAnalysisRow {
  skill: string;
  kind: "technical" | "non-technical";
  category: SkillCategory;
  currentLevel: ProficiencyLevel;
  currentScore: number;
  targetLevel: ProficiencyLevel;
  targetScore: number;
  gap: number;
  status: "Strength" | "Needs Improvement" | "Missing Essential";
  priorityOrder: number;
  whyEssential: string;
  recommendedProject: string;
  practicalExercise: string;
}

export interface SkillGapReport {
  rows: SkillGapAnalysisRow[];
  strengths: SkillGapAnalysisRow[];
  needsImprovement: SkillGapAnalysisRow[];
  missingEssential: SkillGapAnalysisRow[];
  recommendedOrder: SkillGapAnalysisRow[];
  alignmentPct: number | null;
}

export function computeSkillGapAnalysis(
  skills: SkillItem[],
  careerGoal: string
): SkillGapReport {
  const specs = getBlueprintForCareerGoal(careerGoal);
  const rows: SkillGapAnalysisRow[] = specs.map((spec) => {
    const match = skills.find((s) => skillsMatch(s.name, spec.name));
    const currentLevel: ProficiencyLevel = match ? match.proficiency : "Not Learned";
    const currentScore = match
      ? Math.min(100, PROFICIENCY_SCORE[currentLevel])
      : 0;
    const targetScore = PROFICIENCY_SCORE[spec.requiredLevel];
    const gap = Math.max(0, targetScore - currentScore);
    const status: SkillGapAnalysisRow["status"] =
      currentLevel === "Not Learned"
        ? "Missing Essential"
        : gap === 0
          ? "Strength"
          : "Needs Improvement";

    return {
      skill: spec.name,
      kind: spec.kind,
      category: spec.category,
      currentLevel,
      currentScore,
      targetLevel: spec.requiredLevel,
      targetScore,
      gap,
      status,
      priorityOrder: spec.priorityOrder,
      whyEssential: spec.whyEssential,
      recommendedProject: spec.recommendedProject,
      practicalExercise: spec.practicalExercise,
    };
  });

  const strengths = rows.filter((r) => r.status === "Strength");
  const needsImprovement = rows.filter((r) => r.status === "Needs Improvement");
  const missingEssential = rows.filter((r) => r.status === "Missing Essential");
  const recommendedOrder = [...rows]
    .filter((r) => r.gap > 0)
    .sort((a, b) => a.priorityOrder - b.priorityOrder);

  const alignmentPct =
    skills.length === 0
      ? null
      : Math.round(
          (rows.reduce((acc, r) => acc + Math.min(1, r.currentScore / Math.max(1, r.targetScore)), 0) /
            Math.max(1, rows.length)) *
            100
        );

  return {
    rows,
    strengths,
    needsImprovement,
    missingEssential,
    recommendedOrder,
    alignmentPct,
  };
}

export function buildPersonalizedSummary(state: CareerOSState): string {
  const goal = state.profile.careerGoal || "Career Clarity";
  const gap = computeSkillGapAnalysis(state.skills, goal);
  const acad = computeAcademicMetrics(state.academics);
  const coding = computeCodingMetrics(state.coding);

  const parts: string[] = [];
  parts.push(`Your current focus is ${goal}.`);

  if (state.skills.length === 0) {
    parts.push("Add your current skill proficiencies to unlock a personalized skill-gap breakdown.");
  } else if (gap.strengths.length > 0) {
    const topStr = gap.strengths
      .slice(0, 2)
      .map((s) => `${s.skill} (${s.currentLevel})`)
      .join(" and ");
    const nextNeed = gap.recommendedOrder[0];
    if (nextNeed) {
      parts.push(
        `You have established ${topStr} and should focus next on building ${nextNeed.skill} toward ${nextNeed.targetLevel} proficiency.`
      );
    } else {
      parts.push(`You meet core target thresholds across ${topStr}; prioritize real-world projects and portfolio proof.`);
    }
  } else {
    const nextNeed = gap.recommendedOrder[0];
    if (nextNeed) {
      parts.push(
        `You are building early fundamentals and should start with ${nextNeed.skill} (${nextNeed.whyEssential.toLowerCase()}).`
      );
    }
  }

  if (acad.hasData && acad.overallPercentage !== null) {
    parts.push(`Recorded academic average stands at ${acad.overallPercentage}%.`);
  }
  if (coding.hasData && coding.leetcodeSolved !== null) {
    parts.push(`${coding.leetcodeSolved} LeetCode problems recorded.`);
  }

  return parts.join(" ");
}

export function generateTailoredSixPhaseRoadmap(
  profile: StudentProfile,
  skills: SkillItem[]
): RoadmapPhase[] {
  const goal = profile.careerGoal || "Software Developer";
  const gap = computeSkillGapAnalysis(skills, goal);
  const topOrder = gap.recommendedOrder.length > 0 ? gap.recommendedOrder : gap.rows;
  const s1 = topOrder[0]?.skill ?? "Core Foundations";
  const s2 = topOrder[1]?.skill ?? "Core Problem Solving";
  const s3 = topOrder[2]?.skill ?? "Intermediate Application";
  const isNonTechTrack =
    goal.toLowerCase().includes("government") ||
    goal.toLowerCase().includes("competitive") ||
    goal.toLowerCase().includes("exam");

  const dailyHrs = Math.max(0.5, profile.dailyHours || 2);
  const paceNote =
    dailyHrs >= 4
      ? "Accelerated pace (~1–2 weeks)"
      : dailyHrs >= 2
        ? "Balanced pace (~2–3 weeks)"
        : "Steady pace (~3–4 weeks)";

  if (isNonTechTrack) {
    return [
      {
        id: "phase-1",
        phaseNumber: 1,
        title: "Phase 1: Fundamentals & Syllabus Architecture",
        description: `Map the complete exam/role syllabus for ${goal} and establish foundational NCERT/core concepts.`,
        estimatedDuration: paceNote,
        skillsToAcquire: ["Critical Thinking", "English"],
        milestones: [
          {
            id: "ms-1-1",
            skillToLearn: "Syllabus & Core Reading",
            title: `Map all core subjects and weightage for ${goal}`,
            whyItMatters: "Prevents scattered reading by anchoring every study hour to exam weightage.",
            resources: [
              { title: "Official Exam Notification & Past 5-Year Papers", provider: "Official Portal", type: "Reference" },
            ],
            practicalTask: "Create a chapter-by-chapter priority tracker sorted by weightage and your comfort level.",
            estimatedTime: "4 hours",
            completed: false,
          },
          {
            id: "ms-1-2",
            skillToLearn: s1,
            title: `Build foundational notes in ${s1}`,
            whyItMatters: topOrder[0]?.whyEssential ?? "Strong fundamentals protect accuracy under time pressure.",
            resources: [
              { title: "Standard Reference Textbook & Concept Summaries", provider: "Self-Study", type: "Book / Notes" },
            ],
            practicalTask: topOrder[0]?.practicalExercise ?? "Complete 20 foundational practice questions with self-review.",
            estimatedTime: "10 hours",
            completed: false,
          },
        ],
      },
      {
        id: "phase-2",
        phaseNumber: 2,
        title: "Phase 2: Core Technical Skills & Subject Depth",
        description: `Deepen quantitative accuracy, comprehension, and core domain papers aligned to ${profile.academicYear}.`,
        estimatedDuration: paceNote,
        skillsToAcquire: ["Problem Solving", s2],
        milestones: [
          {
            id: "ms-2-1",
            skillToLearn: s2,
            title: `Complete targeted drills in ${s2}`,
            whyItMatters: topOrder[1]?.whyEssential ?? "Core scoring area across competitive stages.",
            resources: [
              { title: "Sectional Practice Sets", provider: "Timed Practice", type: "Exercises" },
            ],
            practicalTask: topOrder[1]?.practicalExercise ?? "Complete 2 timed sectional drills and log weak question types.",
            estimatedTime: "12 hours",
            completed: false,
          },
        ],
      },
      {
        id: "phase-3",
        phaseNumber: 3,
        title: "Phase 3: Intermediate Development & Speed Building",
        description: "Transition from untimed accuracy to timed sectional mastery and cross-topic synthesis.",
        estimatedDuration: paceNote,
        skillsToAcquire: ["Time Management", s3],
        milestones: [
          {
            id: "ms-3-1",
            skillToLearn: "Timed Sectional Solving",
            title: "Establish speed-accuracy balance across mixed problem sets",
            whyItMatters: "Competitive exams reward question selection just as much as knowledge.",
            resources: [
              { title: "Previous Year Timed Papers", provider: "Archive", type: "Mock Tests" },
            ],
            practicalTask: "Solve 3 full sectional papers with a strict error-analysis spreadsheet.",
            estimatedTime: "10 hours",
            completed: false,
          },
        ],
      },
      {
        id: "phase-4",
        phaseNumber: 4,
        title: "Phase 4: Practical Projects & Answer/Case Practice",
        description: "Apply concepts in realistic full-length mock environments and written case studies.",
        estimatedDuration: "3 weeks",
        skillsToAcquire: ["Communication", "Critical Thinking"],
        milestones: [
          {
            id: "ms-4-1",
            skillToLearn: "Full-Length Simulation & Writing",
            title: "Complete 4 full-length simulated tests with post-test debriefs",
            whyItMatters: "Builds stamina and exposes remaining syllabus gaps before exam day.",
            resources: [
              { title: "Full-Length Test Series", provider: "Practice Environment", type: "Mock Exam" },
            ],
            practicalTask: "Write 2 descriptive essays/case analyses per week and review structure.",
            estimatedTime: "14 hours",
            completed: false,
          },
        ],
      },
      {
        id: "phase-5",
        phaseNumber: 5,
        title: "Phase 5: Portfolio Development & Revision Vault",
        description: "Consolidate short revision notes, current affairs digests, and personal achievements.",
        estimatedDuration: "2 weeks",
        skillsToAcquire: ["Time Management", "Presentation"],
        milestones: [
          {
            id: "ms-5-1",
            skillToLearn: "Condensed Revision Sheets",
            title: "Build one-page formula & policy recall sheets per subject",
            whyItMatters: "Enables rapid 48-hour pre-exam revision without rereading entire textbooks.",
            resources: [
              { title: "Personal Error Log & Formula Notebook", provider: "Self-Compiled", type: "Notes" },
            ],
            practicalTask: "Condense top 5 high-yield topics into crisp active-recall flashcards.",
            estimatedTime: "8 hours",
            completed: false,
          },
        ],
      },
      {
        id: "phase-6",
        phaseNumber: 6,
        title: "Phase 6: Internship and Placement Preparation / Final Selection Stage",
        description: "Interview readiness, personality test preparation, and final deadline execution.",
        estimatedDuration: "2 weeks",
        skillsToAcquire: ["Communication", "Leadership"],
        milestones: [
          {
            id: "ms-6-1",
            skillToLearn: "Structured Interview & Panel Prep",
            title: "Prepare DAF/bio responses, current issues stance, and calm pacing",
            whyItMatters: "Clear, balanced reasoning distinguishes final-stage candidates.",
            resources: [
              { title: "CareerPilot AI Career Assistant Mock Drills", provider: "CareerPilot AI", type: "Practice" },
            ],
            practicalTask: "Run 5 panel Q&A practice rounds grounded in your academic background and goals.",
            estimatedTime: "8 hours",
            completed: false,
          },
        ],
      },
    ];
  }

  return [
    {
      id: "phase-1",
      phaseNumber: 1,
      title: "Phase 1: Fundamentals",
      description: `Close core foundational gaps for ${goal} based on your ${profile.experienceLevel} level (${profile.dailyHours} hrs/day).`,
      estimatedDuration: paceNote,
      skillsToAcquire: [s1, "Git and GitHub"],
      milestones: [
        {
          id: "ms-1-1",
          skillToLearn: s1,
          title: `Strengthen fundamentals in ${s1}`,
          whyItMatters: topOrder[0]?.whyEssential ?? `Forms the core technical base required for ${goal}.`,
          resources: [
            { title: `${s1} Official Documentation & Interactive Guide`, provider: "Official Docs", type: "Documentation" },
            { title: "Structured Hands-on Exercises", provider: profile.learningPreferences.preferredFormat, type: "Practice" },
          ],
          practicalTask: topOrder[0]?.practicalExercise ?? `Complete 3 small foundational exercises in ${s1}.`,
          estimatedTime: "10 hours",
          completed: false,
        },
        {
          id: "ms-1-2",
          skillToLearn: "Git and GitHub",
          title: "Adopt clean Git commits, branching, and GitHub repositories",
          whyItMatters: "Every engineering portfolio requires verifiable version-controlled code.",
          resources: [
            { title: "Learn Git Branching", provider: "Interactive Web", type: "Interactive" },
          ],
          practicalTask: "Push your practice exercises to a public GitHub repo with a structured README.",
          estimatedTime: "4 hours",
          completed: false,
        },
      ],
    },
    {
      id: "phase-2",
      phaseNumber: 2,
      title: "Phase 2: Core Technical Skills",
      description: `Build essential core stack competence in ${s2} and ${s3} tailored to ${goal}.`,
      estimatedDuration: paceNote,
      skillsToAcquire: [s2, s3],
      milestones: [
        {
          id: "ms-2-1",
          skillToLearn: s2,
          title: `Reach ${topOrder[1]?.targetLevel ?? "Intermediate"} readiness in ${s2}`,
          whyItMatters: topOrder[1]?.whyEssential ?? `Core competency directly evaluated in ${goal} roles.`,
          resources: [
            { title: `${s2} Core Curriculum`, provider: "MDN / Official Guide", type: "Course" },
          ],
          practicalTask: topOrder[1]?.practicalExercise ?? `Build a focused mini-module practicing ${s2}.`,
          estimatedTime: "14 hours",
          completed: false,
        },
        {
          id: "ms-2-2",
          skillToLearn: s3,
          title: `Practice applied problem solving in ${s3}`,
          whyItMatters: topOrder[2]?.whyEssential ?? "Bridges syntax knowledge to real software architecture.",
          resources: [
            { title: `${s3} Practical Workbook`, provider: "Guided Docs", type: "Hands-on" },
          ],
          practicalTask: topOrder[2]?.practicalExercise ?? `Solve 5 structured problems applying ${s3}.`,
          estimatedTime: "12 hours",
          completed: false,
        },
      ],
    },
    {
      id: "phase-3",
      phaseNumber: 3,
      title: "Phase 3: Intermediate Development",
      description: "Combine core tools into cohesive multi-layer workflows, APIs, testing, and debugging.",
      estimatedDuration: "3 weeks",
      skillsToAcquire: [topOrder[3]?.skill ?? s2, topOrder[4]?.skill ?? "Problem Solving"],
      milestones: [
        {
          id: "ms-3-1",
          skillToLearn: topOrder[3]?.skill ?? "System Integration",
          title: `Connect core layers using ${topOrder[3]?.skill ?? "APIs & Persistence"}`,
          whyItMatters: "Real applications combine interface, logic, persistence, and error handling.",
          resources: [
            { title: "Architecture & Debugging Patterns", provider: "Engineering Guides", type: "Guide" },
          ],
          practicalTask: topOrder[3]?.practicalExercise ?? "Build an end-to-end feature with validation and tests.",
          estimatedTime: "14 hours",
          completed: false,
        },
      ],
    },
    {
      id: "phase-4",
      phaseNumber: 4,
      title: "Phase 4: Practical Projects",
      description: `Ship resume-grade ${goal} projects matching your ${profile.learningPreferences.preferredProjectTypes || "practical"} interests.`,
      estimatedDuration: "4 weeks",
      skillsToAcquire: [s1, s2, s3],
      milestones: [
        {
          id: "ms-4-1",
          skillToLearn: topOrder[0]?.recommendedProject ?? `${goal} Capstone`,
          title: `Build and deploy: ${topOrder[0]?.recommendedProject ?? `${goal} Capstone Project`}`,
          whyItMatters: "Demonstrates real problem-solving proof beyond certificates or tutorials.",
          resources: [
            { title: "CareerPilot AI Project Builder Blueprints", provider: "CareerPilot AI", type: "Project Spec" },
          ],
          practicalTask: "Deploy a working prototype with clean UI states, error handling, and live demo link.",
          estimatedTime: "20 hours",
          completed: false,
        },
      ],
    },
    {
      id: "phase-5",
      phaseNumber: 5,
      title: "Phase 5: Portfolio Development",
      description: "Package your GitHub repositories, live demos, certifications, and project metrics.",
      estimatedDuration: "2 weeks",
      skillsToAcquire: ["Git and GitHub", "Presentation"],
      milestones: [
        {
          id: "ms-5-1",
          skillToLearn: "Technical Documentation & Portfolio",
          title: "Polish top 2 repositories with architecture notes, tests, and screenshots",
          whyItMatters: "Recruiters spend under 60 seconds scanning a project repo; clarity wins attention.",
          resources: [
            { title: "GitHub Portfolio Checklist", provider: "Open Source Guides", type: "Checklist" },
          ],
          practicalTask: "Update project READMEs, verify live URLs, and log skills gained in CareerPilot Projects.",
          estimatedTime: "8 hours",
          completed: false,
        },
      ],
    },
    {
      id: "phase-6",
      phaseNumber: 6,
      title: "Phase 6: Internship and Placement Preparation",
      description: `Prepare applications, coding rounds, and role interviews aligned to ${profile.personalGoals.internshipTarget || goal}.`,
      estimatedDuration: "3 weeks",
      skillsToAcquire: ["Data Structures and Algorithms", "Communication"],
      milestones: [
        {
          id: "ms-6-1",
          skillToLearn: "Technical & Behavioral Interviewing",
          title: "Complete role-specific coding drills and project walkthrough explanations",
          whyItMatters: "Articulating why you chose a design decision signals genuine engineering maturity.",
          resources: [
            { title: "CareerPilot AI Career Assistant Mock Interviews", provider: "CareerPilot AI", type: "Mock Interview" },
          ],
          practicalTask: "Practice explaining 2 projects end-to-end plus 5 core technical fundamentals.",
          estimatedTime: "12 hours",
          completed: false,
        },
      ],
    },
  ];
}

export function generateInitialDailySchedule(
  profile: StudentProfile,
  skills: SkillItem[],
  roadmap: RoadmapPhase[]
): { dailyTasks: DailyTask[]; coachNote: string } {
  const today = new Date().toISOString().slice(0, 10);
  const totalMins = Math.max(30, Math.round((profile.dailyHours || 2) * 60));
  const gap = computeSkillGapAnalysis(skills, profile.careerGoal);
  const topGapSkill = gap.recommendedOrder[0]?.skill ?? roadmap[0]?.skillsToAcquire[0] ?? profile.careerGoal;
  const isNonTech =
    profile.careerGoal.toLowerCase().includes("government") ||
    profile.careerGoal.toLowerCase().includes("competitive");

  const dsaMins = Math.max(15, Math.round(totalMins * 0.25));
  const skillMins = Math.max(15, Math.round(totalMins * 0.35));
  const projectMins = Math.max(15, Math.round(totalMins * 0.25));
  const revMins = Math.max(10, totalMins - dsaMins - skillMins - projectMins);

  const dailyTasks: DailyTask[] = [
    {
      id: `dt-${Date.now()}-1`,
      category: "exercise",
      title: isNonTech
        ? "Timed Quantitative & Reasoning Drill"
        : "Focused DSA / Problem-Solving Practice",
      description: isNonTech
        ? "Solve timed practice questions and log any conceptual mistakes."
        : "Work through 2–3 structured coding problems matching your current level.",
      estimatedMinutes: dsaMins,
      relatedSkill: isNonTech ? "Problem Solving" : "Data Structures and Algorithms",
      completed: false,
      scheduledDate: today,
    },
    {
      id: `dt-${Date.now()}-2`,
      category: "learning",
      title: `Priority Skill Block: ${topGapSkill}`,
      description: `Follow ${profile.learningPreferences.preferredFormat} resources to build ${topGapSkill} for ${profile.careerGoal}.`,
      estimatedMinutes: skillMins,
      relatedSkill: topGapSkill,
      completed: false,
      scheduledDate: today,
    },
    {
      id: `dt-${Date.now()}-3`,
      category: "project",
      title: isNonTech
        ? "Structured Answer Writing / Mock Case Practice"
        : `Hands-on Implementation (${topGapSkill})`,
      description: isNonTech
        ? "Draft and self-evaluate one structured answer or case note."
        : "Apply today's concept inside a small verifiable code exercise or project module.",
      estimatedMinutes: projectMins,
      relatedSkill: topGapSkill,
      completed: false,
      scheduledDate: today,
    },
    {
      id: `dt-${Date.now()}-4`,
      category: "revision",
      title: "Active Recall & Academic Consolidation",
      description:
        profile.academicBackground.academicChallenges
          ? `Review key notes addressing: ${profile.academicBackground.academicChallenges}`
          : "Summarize 3 key takeaways from today's study block in your own words.",
      estimatedMinutes: revMins,
      relatedSkill: "Time Management",
      completed: false,
      scheduledDate: today,
    },
  ];

  const coachNote = `Calibrated to ${profile.dailyHours} hrs/day (${totalMins} mins total) targeting ${profile.careerGoal}, prioritizing ${topGapSkill} via ${profile.learningPreferences.preferredFormat.toLowerCase()}.`;

  return { dailyTasks, coachNote };
}
