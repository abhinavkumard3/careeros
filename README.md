# CareerPilot AI — Your Personal AI Career Operating System

**Tagline:** Your Future. Your Skills. Your Roadmap.

CareerPilot AI is a personalized, AI-powered Student Performance and Career Operating System built with React, TypeScript, Tailwind CSS, Express, Firebase Auth/Firestore, and the `@google/genai` SDK (`gemini-4-hydrogen`). It guides students—from Class 10 and intermediate/diploma programs through undergraduate students and fresh graduates—from structured self-discovery and skill-gap diagnostics to dynamic 6-phase roadmaps, daily learning execution, coding & academic progress tracking, and evidence-grounded AI career guidance.

---

## 1. How CareerPilot AI Solves CareerOS

CareerPilot AI directly implements the four core CareerOS building blocks in an end-to-end connected loop:

1. **Discover** — Understands each individual student through a mandatory 9-step personal onboarding (education level, branch/year, academic background, coding stats, skills & proficiencies, projects, goals, learning preferences, and available hours). New student accounts start completely blank without fictional default marks or ratings.
2. **Roadmap** — Maps missing and low-proficiency skills against the student's target role via `computeSkillGapAnalysis` and builds a tailored 6-phase progression roadmap (`Fundamentals` → `Core Technical Skills` → `Intermediate Development` → `Practical Projects` → `Portfolio Development` → `Internship & Placement Prep`) that updates skills as milestones complete.
3. **Learn / Upskill** — Converts the student's roadmap and exact daily study budget into scheduled daily tasks, weekly goals, project blueprints, academic subject/SGPA tracking, and monthly coding velocity logs—computing **Previous vs Current** academic and coding trends strictly from recorded student data.
4. **AI Career Agent** — Runs a context-aware Career Assistant, 10-section Personal AI Performance Analyser, Skill-Gap Advisor, Project Reviewer, and Weekly Review generator grounded directly in `buildCompactStudentContext(state)` with honest missing-data disclosure and staleness detection (`dataVersion`).

**Connected Execution Flow:**
`STUDENT PROFILE → CAREER DISCOVERY → SKILL-GAP ANALYSIS → PERSONALISED ROADMAP → LEARNING ACTIVITIES → PERFORMANCE TRACKING → UPDATED AI GUIDANCE`

---

## 2. Architecture Overview

```text
/
├── server.ts                          # Express server + Vite dev middleware + rate-limited /api/ai/* & /api/github/verify routes
├── server/
│   └── validation.ts                  # Runtime schema validation, sanitization & normalization for all AI responses
├── firestore.rules                    # Strict owner-only Firestore security rules (users/{uid}, workspaces, agentMessages)
├── firebase-applet-config.json        # Firebase project configuration
├── metadata.json                      # Application metadata & server-side Gemini capability declaration
├── .env.example                       # Environment variable placeholders (no secrets)
└── src/
    ├── App.tsx                        # Workspace shell, lazy-loaded secondary routes, Firebase/local/demo auth & state orchestration
    ├── firebase.ts                    # Firebase Auth + Firestore SDK initialization
    ├── components/
    │   ├── SplashScreen.tsx           # Opening C-bubble glass splash animation ("Personal Student Onboarding")
    │   ├── WelcomeScreen.tsx          # First-time landing (Create My Profile, Sign In, Explore Demo Mode + CareerOS overview)
    │   ├── CareerOSSection.tsx        # "How CareerPilot AI Solves CareerOS" 4-pillar & 7-stage visual breakdown
    │   ├── OnboardingWizard.tsx       # 9-step personal student discovery & initial baseline builder
    │   ├── DashboardView.tsx          # Dynamic readiness ring, 4 core pillars, daily execution, charts & CareerOS flow
    │   ├── ProfileView.tsx            # Editable student profile, time availability & re-onboarding trigger
    │   ├── AcademicsView.tsx          # Subject marks, SGPA/CGPA tracker & Previous vs Current semester comparison
    │   ├── CodingTrackerView.tsx      # Manual coding stats, monthly velocity comparison & live GitHub Public API check
    │   ├── SkillsView.tsx             # Skill inventory, proficiency levels & AI skill-gap prioritization
    │   ├── ProjectsView.tsx           # Project portfolio, AI blueprint generator & "Improve My Project" analyzer
    │   ├── CertificationsView.tsx     # Certifications, hackathons & verified-type achievement tracker
    │   ├── PerformanceAnalysisView.tsx# 10-section AI Personal Performance Analyser with dataVersion staleness tracking
    │   ├── RoadmapView.tsx            # Interactive 6-phase roadmap with milestone-to-skill progression sync
    │   ├── DailyPlannerView.tsx       # Time-budgeted daily tasks, weekly goals, missed-task rescheduler & AI Weekly Review
    │   ├── AgentView.tsx              # Grounded AI Career Assistant with live context inspector & module deep-links
    │   ├── OpportunitiesView.tsx      # Opportunity Radar (explicitly labeled Demo vs Manual entries)
    │   ├── TrackerView.tsx            # Application pipeline tracker synced from Opportunity Radar
    │   ├── SettingsView.tsx           # Theme toggle, JSON export, Demo sandbox reset & permanent account deletion
    │   ├── Charts.tsx                 # Accessible SVG ReadinessRing, WeeklyLearningChart & trend visuals
    │   └── ui/
    │       ├── BrandLogo.tsx          # Shared canonical C logo emblem
    │       └── StateFeedback.tsx      # Skeletons, empty states & XSS-safe formatted text renderer
    ├── data/demoData.ts               # Blank student factory + isolated Demo Mode sandbox dataset
    ├── services/
    │   ├── aiClient.ts                # AbortController-timed frontend client for /api/ai/* and /api/github/verify
    │   ├── authService.ts             # PBKDF2-hashed local student accounts & recovery-code reset
    │   ├── firebaseStorage.ts         # Cloud Firestore workspace & chat persistence (skipped in Demo Mode)
    │   └── storageService.ts          # Sanitized workspace-scoped localStorage persistence & JSON export
    ├── utils/
    │   ├── careerActions.ts           # Interconnected state transitions (daily tasks -> logs/skills, milestones -> skills)
    │   ├── careerIntelligence.ts      # Role blueprints, skill-gap engine, academic/coding Previous-vs-Current calculations
    │   ├── careerMetrics.ts           # Computed dashboard readiness & buildCompactStudentContext(state)
    │   └── security.ts                # Input validation, http/https URL sanitization, GitHub handle & prototype guards
    └── tests/                         # Vitest unit, security, integration & full E2E student journey tests
```

---

## 3. Local Setup & Running the App

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Add GEMINI_API_KEY in .env (or AI Studio Settings > Secrets)

# 3. Start full-stack dev server (Express + Vite on port 3000)
npm run dev
```

| Variable | Required | Where Used | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for AI endpoints) | Server (`server.ts`) | Authenticates server-side `@google/genai` calls (`gemini-4-hydrogen`). Never exposed to the browser. |
| `PORT` | Optional | Server (`server.ts`) | Server port (defaults to `3000`). |

---

## 4. Server-Side AI & Verification Endpoints (`server.ts`)

All AI endpoints enforce `512kb` payload caps, origin validation, sliding-window rate limiting (`25` req/min per session/IP with automatic bucket pruning), `30s` request timeouts, retry on transient upstream failures, and runtime schema normalization (`server/validation.ts`):

- `GET /api/health` — Server status and `GEMINI_API_KEY` configuration flag.
- `POST /api/github/verify` — Strict GitHub username/URL validation + `12s` timeout read-only check against GitHub Public API.
- `POST /api/ai/performance-analysis` — 10-section student performance report grounded in actual recorded data.
- `POST /api/ai/roadmap` — Dynamic 6-phase personalized roadmap tailored to goal, skills, academics, and daily hours.
- `POST /api/ai/agent` — Context-aware AI Career Assistant with validated `recommendedModule` allowlist.
- `POST /api/ai/daily-plan` — 4-block daily schedule + weekly goals sized to the student's `dailyHours`.
- `POST /api/ai/skill-gap-advice` — Sequenced skill prioritization and practice exercises.
- `POST /api/ai/projects/recommend` & `POST /api/ai/projects/improve` — Custom project blueprints and engineering review.
- `POST /api/ai/identity/generate` — Authentic resume/LinkedIn/GitHub/portfolio guidance.
- `POST /api/ai/weekly-review` — Progress-grounded weekly career review.

---

## 5. Testing, Linting & Production Deployment

```bash
# Run unit, security, integration, and E2E student journey tests
npm test

# Run TypeScript type checking
npm run lint

# Lint Firestore security rules
npx eslint firestore.rules

# Build production client bundle & run Express server
npm run build
NODE_ENV=production npm start
```

---

## 6. Security Safeguards & Honest Limitations

### Implemented Safeguards
- **Strict API Key Isolation**: `GEMINI_API_KEY` is read strictly on the backend in `server.ts`.
- **Input & Output Validation**: Forms validate inputs client-side (`src/utils/security.ts`), external URLs allow only `http:` / `https:`, JSON loaders strip `__proto__`/`constructor`/`prototype`, and backend routes validate and normalize every AI response (`server/validation.ts`).
- **Authentication & Data Isolation**: Firebase Auth + owner-only `firestore.rules`, PBKDF2-salted local accounts, and a completely isolated Demo Mode sandbox (`isDemoProfile: true`).

### Known Limitations
- **AI Requirement**: Live AI generation routes (`/api/ai/*`) require a configured `GEMINI_API_KEY` on the server; otherwise endpoints return HTTP `503` with a clear configuration message while manual tracking, deterministic skill-gap analysis, and local/cloud persistence continue working.
- **External Platform Metrics**: GitHub verification queries public profile metadata via GitHub's unauthenticated public REST API (subject to GitHub's public rate limits); LeetCode, CodeChef, and Codeforces metrics are manually entered and labeled `Manually Entered`.
- **Opportunity Radar**: Pre-loaded opportunities are explicitly tagged `DEMO DATA`; external job-board scraping APIs are not connected, though students can add verified external opportunities manually.
- **Headless Browser Runtime**: End-to-end journeys are verified through automated Vitest state/service/API integration tests alongside live Vite/Express server verification rather than a headless Chromium binary in this container.
