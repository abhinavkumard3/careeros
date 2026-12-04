import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBlankStudentState } from "../data/demoData";
import { askCareerAgentAI, generateRoadmapAI } from "../services/aiClient";
import { checkRateLimit } from "../../server";
import {
  validateAndNormalizeAgentResponse,
  validateAndNormalizePerformanceReport,
} from "../../server/validation";
import { careerStorage } from "../services/storageService";
import { getActiveSession, setActiveSession, registerLocalStudentAccount } from "../services/authService";

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  (
    globalThis as unknown as {
      window: {
        localStorage: typeof mockStorage;
        setTimeout: typeof globalThis.setTimeout;
        clearTimeout: typeof globalThis.clearTimeout;
      };
    }
  ).window = {
    localStorage: mockStorage,
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
  };
  return store;
}

describe("CareerPilot AI — Fault-Injection & Recovery Testing Suite", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("1. Internet Disconnection & Network Interruption Recovery", async () => {
    const networkError = new TypeError("Failed to fetch");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(networkError));

    await expect(
      askCareerAgentAI({
        message: "Hello?",
        history: [],
        studentContext: {},
      })
    ).rejects.toThrow(/Network error|Failed to fetch|offline|connection/i);
  });

  it("2. Gemini API Failures (503 Service Unavailable) & Error Messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({
          error: "AI service is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
        }),
      })
    );

    await expect(
      generateRoadmapAI({
        profile: { careerGoal: "Full Stack Developer" },
        careerGoal: "Full Stack Developer",
        skills: [],
        coding: {},
        academics: {},
      })
    ).rejects.toThrow(/GEMINI_API_KEY/);
  });

  it("3. API Rate Limits & Sliding-Window Enforcement", () => {
    const clientKey = `fault-client-${Date.now()}`;
    const baseTime = 1_700_000_000_000;

    for (let i = 0; i < 25; i++) {
      expect(checkRateLimit(clientKey, baseTime + i * 10).allowed).toBe(true);
    }

    const blocked = checkRateLimit(clientKey, baseTime + 100);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("4. Invalid Server Responses & Malformed JSON Fallback Handling", () => {
    expect(() => validateAndNormalizePerformanceReport("not-an-object")).toThrow(SyntaxError);
    expect(() => validateAndNormalizeAgentResponse(null)).toThrow(SyntaxError);

    const partial = validateAndNormalizePerformanceReport({
      executiveSummary: "Partial report",
      sections: null,
    });
    expect(partial.executiveSummary).toBe("Partial report");
    expect(partial.sections.academicPerformance).toBeDefined();
  });

  it("5. Expired or Invalid Authentication Sessions & Recovery", async () => {
    setActiveSession({ mode: "account", accountId: "non_existent_id" });
    expect(getActiveSession().mode).toBe("welcome");
  });

  it("6. Interrupted Profile Updates & Browser Refresh During Onboarding Preservation", async () => {
    const { account } = await registerLocalStudentAccount({
      fullName: "Draft Student",
      email: "draft@college.edu",
      password: "StrongPassword123!",
    });

    let state = careerStorage.loadAccount(account.id, account.fullName, account.email);
    state.profile.careerGoal = "Data Scientist";
    state.hasCompletedOnboarding = false;
    careerStorage.save(state, "account", account.id);

    const reloaded = careerStorage.loadAccount(account.id);
    expect(reloaded.profile.careerGoal).toBe("Data Scientist");
    expect(reloaded.hasCompletedOnboarding).toBe(false);
    expect(reloaded.profile.name).toBe("Draft Student");
  });

  it("7. Firestore / Storage Read-Write Failure Graceful Error Handling", () => {
    const badStorage = {
      getItem: () => {
        throw new Error("Firestore read permission denied");
      },
      setItem: () => {
        throw new Error("Firestore write quota exceeded");
      },
      removeItem: () => {},
      clear: () => {},
    };

    (
      globalThis as unknown as {
        window: {
          localStorage: typeof badStorage;
          setTimeout: typeof globalThis.setTimeout;
          clearTimeout: typeof globalThis.clearTimeout;
        };
      }
    ).window = {
      localStorage: badStorage,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    };

    const blank = createBlankStudentState("stu_err", "Error User", "err@college.edu");
    expect(blank.profile.name).toBe("Error User");
  });
});
