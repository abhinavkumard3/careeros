# Security Summary

**Reviewed Files**: 20
**Issues Resolved**: 5

### Issues Resolved

| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unsafe External URLs | `src/components/ProjectsView.tsx`, `src/components/OpportunitiesView.tsx`, `src/components/TrackerView.tsx` | Multiple (`href={...}`) | User-entered or stored URLs (GitHub links, opportunity links, application URLs) were rendered directly in `<a href>` attributes without protocol checks on render or load. | High | Fixed | Added `sanitizeSafeUrl` in `src/utils/security.ts` to strictly allow only `http:` and `https:` URLs, blocking `javascript:`, `data:`, `vbscript:`, and `file:` schemes on input, storage load, and render. |
| Unrestricted AI API Consumption | `server.ts` | 15–46, 178–194 | Backend `/api/ai/*` routes lacked per-session/IP request rate limiting and cross-origin checks. | High | Fixed | Implemented a sliding-window rate limiter (`25` AI requests/minute per client IP + session) returning HTTP `429` with `Retry-After`, plus `Origin` vs `Host` verification and `512kb` JSON body limits. |
| Verbose Error Leakage & Input Bounds | `server.ts` | 89–158 | Unbounded strings could be sent to AI routes and raw error messages were returned directly in HTTP error responses. | Medium | Fixed | Added input sanitization and length clamping (`cleanString`) across all AI endpoints, allowlisted `mode` values, and mapped upstream errors into sanitized messages without exposing stack traces or keys. |
| Storage Sanitization & Privacy Controls | `src/services/storageService.ts`, `src/utils/careerMetrics.ts`, `src/components/ProfileView.tsx` | 48–160 | Parsed `localStorage` data was merged without stripping dangerous object keys (`__proto__`), institution names were included in AI prompts, and users had no permanent data-deletion control. | Medium | Fixed | Added `stripUnsafeObjectKeys`, structural storage sanitization, AI data minimization (omitting `institution` and `ageRange`), workspace session switching, and a confirmed **Delete All Personal Data** action. |
| Missing HTTP Security Headers | `server.ts` | 154–163 | Express responses included `X-Powered-By` and lacked protective browser security headers. | Low | Fixed | Disabled `x-powered-by` and added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and production `Strict-Transport-Security`. |

### Safeguards Verified

| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` is read exclusively on the server via `process.env.GEMINI_API_KEY` and never bundled into client code or sent to the browser. |
| Dependency Vulnerabilities | `package.json`, `bun.lock` | `bun audit` verified `261` packages with `0` known vulnerabilities. |
| XSS & Safe Rendering | `src/components/*.tsx` | All dynamic text renders via safe React JSX escaping (zero `dangerouslySetInnerHTML`, `innerHTML`, or `document.write` calls), paired with `rel="noopener noreferrer"` and `sanitizeSafeUrl` on external links. |
| Recovery & Resilience | `src/components/ErrorBoundary.tsx` | Catches unexpected rendering faults and lets the student recover or reset demo data safely. |
| Authentication & Access Scope (Remaining Limitation) | `src/services/storageService.ts` | Multi-user cloud authentication (Firebase Auth) is not provisioned in this local prototype; student workspaces are isolated per browser session locally. |

---

## PoC Verification

### 1. Unsafe URL Scheme Injection (`javascript:` / `data:`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Rendering in External Links |
| Impact | High |
| Affected File | `src/components/ProjectsView.tsx`, `src/components/TrackerView.tsx`, `src/services/storageService.ts` |
| Test Scenario | Submitting or loading `javascript:alert(1)` or `data:text/html,<script>alert(1)</script>` as a GitHub repository or application URL |

#### How It Was Fixed
Created `sanitizeSafeUrl()` in `src/utils/security.ts`, enforcing URL parsing and rejecting any protocol other than `http:` or `https:`. Applied at input validation, storage load (`sanitizeLoadedState`), state mutations (`updateProjectState`), and JSX link rendering.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Input `javascript:alert(1)` enters `ProjectsView.tsx` (`handleGithubUrlChange`) or `careerStorage.load()` | Input reaches `sanitizeSafeUrl` |
| 2 | `sanitizeSafeUrl` parses the string with `new URL()` and checks `parsed.protocol` against `"https:"` and `"http:"` | Returns `null` |
| 3 | Render check (`safeGithubHref && <a href={safeGithubHref}>`) omits the link and shows validation feedback | **Handled Safely** |

#### Conclusion
**Fix Verified** — Verified by unit tests in `src/tests/security.test.ts` and integration tests in `src/tests/careerOS.test.ts`; unsafe URL protocols cannot be saved or rendered as clickable links.

---

### 2. Unrestricted AI API Consumption & Cross-Origin Requests

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Rate Limiting & Origin Verification on AI Endpoints |
| Impact | High |
| Affected File | `server.ts:178–206` |
| Test Scenario | Sending 26 rapid `POST` requests to `/api/ai/agent`, or sending a cross-origin `POST` with `Origin: https://evil.example.com` |

#### How It Was Fixed
Added an `/api/ai` Express middleware enforcing `POST`-only methods, matching `Origin` host against `Host`/`X-Forwarded-Host`, and a sliding-window `checkRateLimit()` capping callers to 25 AI requests per minute.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Cross-origin request reaches `app.use("/api/ai")` (`server.ts:183`) | `originHost !== host` triggers HTTP `403` |
| 2 | 26th rapid same-origin request reaches `checkRateLimit(key)` (`server.ts:198`) | Exceeds 25-request window |
| 3 | Middleware sets `Retry-After` header and responds with HTTP `429` | **Handled Safely** |

#### Conclusion
**Fix Verified** — Verified both in Vitest (`src/tests/security.test.ts`) and via live `curl` execution against `http://127.0.0.1:3000/api/ai/agent` (returning `403` for evil origin and `429` on the 26th request).

---

### 3. Prototype Pollution & Malformed Storage Recovery

#### Summary
| Field | Value |
|---|---|
| Issue Type | Untrusted `localStorage` Payload Injection |
| Impact | Medium |
| Affected File | `src/services/storageService.ts:48–92` |
| Test Scenario | Loading `localStorage` JSON containing `__proto__` pollution keys and an injected `javascript:alert(1)` application link |

#### How It Was Fixed
`careerStorage.load()` runs `stripUnsafeObjectKeys()` and `sanitizeLoadedState()` before returning state to React.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malformed JSON string from `localStorage.getItem()` enters `sanitizeLoadedState()` | Parsed safely inside `try/catch` |
| 2 | `stripUnsafeObjectKeys()` skips `__proto__`, `constructor`, and `prototype` keys | Prototype remains untouched |
| 3 | `sanitizeApplicationRecord()` strips the unsafe URL to `""` | **Handled Safely** |

#### Conclusion
**Fix Verified** — Executed in `src/tests/careerOS.test.ts` confirming prototype integrity and clean sanitization on reload.

---

# QA Test Report

| Test Name | Expected Result | Actual Result | Pass / Fail | Issues Discovered & Fixes |
| --- | --- | --- | --- | --- |
| Dependency Audit (`bun audit`) | 0 vulnerable packages | `No vulnerabilities found (checked 261 packages)` | Pass | None |
| TypeScript Static Check (`npm run lint` / `tsc --noEmit`) | 0 type errors | `tsc --noEmit` exited with code 0 | Pass | None |
| Production Bundle Build (`npm run build` / `compile_applet`) | Clean Vite build with lazy chunks | Build succeeded cleanly | Pass | None |
| Unit & Integration Suite (`npm test` via Vitest) | All 14 security, metric, integration, and storage tests pass | `2 test files passed, 14 tests passed (27ms)` | Pass | Extracted pure state transitions to `src/utils/careerActions.ts` and guarded `server.ts` startup under `NODE_ENV=test` |
| Live HTTP Security Checks (`curl` on port 3000) | Security headers present; `GET /api/ai/agent` -> `405`; evil Origin -> `403`; empty body -> `400`; invalid mode -> `400`; 26th call -> `429` | Exact expected status codes (`200`, `405`, `403`, `400`, `400`, `429`) and headers observed | Pass | Verified `X-Powered-By` disabled and `X-Content-Type-Options: nosniff` active |
| Live Gemini AI Route Check (`POST /api/ai/agent`) | Valid structured JSON reply or graceful error handling if upstream unavailable | Upstream Gemini service returned `503 UNAVAILABLE` in sandbox; server caught and returned safe HTTP `503` (`UPSTREAM_UNAVAILABLE`) without leaking stack traces or faking AI text | Partial (Upstream 503) | Added explicit HTTP `503` mapping in `formatAiError` so UI displays clear retry message |
| Browser E2E Suite (Playwright) | Automated headless browser click-through | Not executed (Playwright browser binaries not installed in runtime) | Not Run (Documented) | Covered state flows via Vitest integration tests + live server HTTP checks |
