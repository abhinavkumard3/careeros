import {
  AchievementCategory,
  ApplicationItem,
  OpportunityItem,
  StudentProfile,
} from "../types/career";

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strips invisible control characters and bounds string length.
 * React JSX escapes HTML entities automatically.
 */
export function sanitizeTextInput(raw: unknown, maxLength = 500): string {
  if (typeof raw !== "string") return "";
  return raw.replace(CONTROL_CHARS_RE, "").trim().slice(0, maxLength);
}

/**
 * Validates external URLs strictly against http: and https: protocols.
 * Blocks javascript:, data:, vbscript:, file:, and malformed URLs to prevent XSS via <a href>.
 */
export function sanitizeSafeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.replace(CONTROL_CHARS_RE, "").trim();
  if (!trimmed || trimmed.length > 2048) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates a GitHub username or profile URL and extracts a safe username.
 */
export function extractSafeGithubUsername(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = sanitizeTextInput(raw, 200);
  if (!trimmed) return null;
  let candidate = trimmed;
  if (trimmed.includes("github.com")) {
    const safeUrl = sanitizeSafeUrl(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (!safeUrl) return null;
    const parsed = new URL(safeUrl);
    if (!parsed.hostname.endsWith("github.com")) return null;
    candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
  }
  const ghRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
  return ghRegex.test(candidate) ? candidate : null;
}

/**
 * Strips dangerous prototype-pollution keys when cloning parsed storage payloads.
 */
export function stripUnsafeObjectKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUnsafeObjectKeys(item)) as unknown as T;
  }
  if (input !== null && typeof input === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        continue;
      }
      clean[key] = stripUnsafeObjectKeys(val);
    }
    return clean as T;
  }
  return input;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateStudentProfileInput(
  profile: Partial<StudentProfile>
): ValidationResult {
  const name = sanitizeTextInput(profile.name, 80);
  if (name.length < 1) {
    return { valid: false, error: "Full name is required." };
  }
  const careerGoal = sanitizeTextInput(profile.careerGoal, 120);
  if (careerGoal.length < 2) {
    return { valid: false, error: "Career goal must be at least 2 characters." };
  }
  const hours = Number(profile.dailyHours);
  if (!Number.isFinite(hours) || hours < 0.5 || hours > 16) {
    return {
      valid: false,
      error: "Daily learning hours must be between 0.5 and 16 hours.",
    };
  }
  return { valid: true };
}

export function validateSubjectMarkInput(input: {
  semester: string;
  subjectName: string;
  internalMarks: number;
  externalMarks: number;
  assignmentMarks: number;
  practicalMarks: number;
  maxMarks: number;
}): ValidationResult {
  if (!sanitizeTextInput(input.semester, 50)) {
    return { valid: false, error: "Semester name is required." };
  }
  if (!sanitizeTextInput(input.subjectName, 120)) {
    return { valid: false, error: "Subject name is required." };
  }
  const fields = [
    input.internalMarks,
    input.externalMarks,
    input.assignmentMarks,
    input.practicalMarks,
  ];
  if (fields.some((n) => !Number.isFinite(n) || n < 0)) {
    return { valid: false, error: "Mark components cannot be negative." };
  }
  if (!Number.isFinite(input.maxMarks) || input.maxMarks <= 0 || input.maxMarks > 1000) {
    return { valid: false, error: "Maximum marks must be between 1 and 1000." };
  }
  const total = fields.reduce((a, b) => a + b, 0);
  if (total > input.maxMarks) {
    return {
      valid: false,
      error: `Total marks (${total}) cannot exceed maximum marks (${input.maxMarks}).`,
    };
  }
  return { valid: true };
}

export function validateAchievementInput(input: {
  category: AchievementCategory;
  title: string;
  issuerOrOrganiser: string;
  credentialOrProofUrl?: string;
}): ValidationResult {
  if (!sanitizeTextInput(input.title, 140)) {
    return { valid: false, error: "Title is required." };
  }
  if (!sanitizeTextInput(input.issuerOrOrganiser, 140)) {
    return { valid: false, error: "Issuer or organiser is required." };
  }
  if (input.credentialOrProofUrl && input.credentialOrProofUrl.trim().length > 0) {
    if (!sanitizeSafeUrl(input.credentialOrProofUrl)) {
      return {
        valid: false,
        error: "Credential URL must start with http:// or https://.",
      };
    }
  }
  return { valid: true };
}

export function validateOpportunityInput(input: {
  name: string;
  organiser: string;
  deadline: string;
  officialUrl?: string;
}): ValidationResult {
  if (!sanitizeTextInput(input.name, 120)) {
    return { valid: false, error: "Opportunity name is required." };
  }
  if (!sanitizeTextInput(input.organiser, 120)) {
    return { valid: false, error: "Organiser name is required." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.deadline)) {
    return { valid: false, error: "Deadline must be a valid date (YYYY-MM-DD)." };
  }
  if (input.officialUrl && input.officialUrl.trim().length > 0) {
    if (!sanitizeSafeUrl(input.officialUrl)) {
      return {
        valid: false,
        error: "Official URL must be a valid http:// or https:// web address.",
      };
    }
  }
  return { valid: true };
}

export function validateApplicationInput(input: {
  company: string;
  position: string;
  deadline: string;
  officialUrl?: string;
}): ValidationResult {
  if (!sanitizeTextInput(input.company, 120)) {
    return { valid: false, error: "Company or organiser name is required." };
  }
  if (!sanitizeTextInput(input.position, 120)) {
    return { valid: false, error: "Position or program title is required." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.deadline)) {
    return { valid: false, error: "Deadline must be a valid date (YYYY-MM-DD)." };
  }
  if (input.officialUrl && input.officialUrl.trim().length > 0) {
    if (!sanitizeSafeUrl(input.officialUrl)) {
      return {
        valid: false,
        error: "Application URL must be a valid http:// or https:// web address.",
      };
    }
  }
  return { valid: true };
}

export function sanitizeOpportunityRecord(opp: OpportunityItem): OpportunityItem {
  return {
    ...opp,
    name: sanitizeTextInput(opp.name, 140),
    organiser: sanitizeTextInput(opp.organiser, 140),
    eligibility: sanitizeTextInput(opp.eligibility, 200),
    location: sanitizeTextInput(opp.location, 100),
    officialUrl: sanitizeSafeUrl(opp.officialUrl) ?? "https://example.org",
  };
}

export function sanitizeApplicationRecord(app: ApplicationItem): ApplicationItem {
  return {
    ...app,
    company: sanitizeTextInput(app.company, 140),
    position: sanitizeTextInput(app.position, 140),
    notes: sanitizeTextInput(app.notes, 1000),
    officialUrl: sanitizeSafeUrl(app.officialUrl) ?? "",
  };
}

export function generateSaltHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateRecoveryCode(): string {
  const arr = new Uint8Array(8);
  globalThis.crypto.getRandomValues(arr);
  const raw = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
}

export async function derivePbkdf2Hash(secret: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const saltBytes = new Uint8Array(
    (saltHex.match(/.{1,2}/g) ?? []).map((byte) => parseInt(byte, 16))
  );
  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}
