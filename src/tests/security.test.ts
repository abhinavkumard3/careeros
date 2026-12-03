import { describe, expect, it } from "vitest";
import {
  extractSafeGithubUsername,
  sanitizeApplicationRecord,
  sanitizeOpportunityRecord,
  sanitizeSafeUrl,
  sanitizeTextInput,
  stripUnsafeObjectKeys,
  validateAchievementInput,
  validateApplicationInput,
  validateOpportunityInput,
  validateStudentProfileInput,
  validateSubjectMarkInput,
} from "../utils/security";
import { checkRateLimit } from "../../server";

describe("Security Validation, Input Sanitization & Rate Limiting", () => {
  it("allows valid http/https URLs and blocks unsafe schemes", () => {
    expect(sanitizeSafeUrl("https://github.com/alex/study-hub")).toBe(
      "https://github.com/alex/study-hub"
    );
    expect(sanitizeSafeUrl("http://localhost:3000/demo")).toBe(
      "http://localhost:3000/demo"
    );
    expect(sanitizeSafeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeSafeUrl("JAVASCRIPT:alert(document.cookie)")).toBeNull();
    expect(sanitizeSafeUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeSafeUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeSafeUrl("file:///etc/passwd")).toBeNull();
    expect(sanitizeSafeUrl("not-a-url")).toBeNull();
  });

  it("extracts only valid GitHub usernames and rejects SSRF/path injection attempts", () => {
    expect(extractSafeGithubUsername("torvalds")).toBe("torvalds");
    expect(extractSafeGithubUsername("https://github.com/octocat")).toBe("octocat");
    expect(extractSafeGithubUsername("http://169.254.169.254/latest/meta-data")).toBeNull();
    expect(extractSafeGithubUsername("https://evil.example.com/octocat")).toBeNull();
    expect(extractSafeGithubUsername("../etc/passwd")).toBeNull();
  });

  it("rejects negative, malformed, or overflowing academic subject marks", () => {
    expect(
      validateSubjectMarkInput({
        semester: "Semester 1",
        subjectName: "DSA",
        internalMarks: 25,
        externalMarks: 55,
        assignmentMarks: 8,
        practicalMarks: 0,
        maxMarks: 100,
      }).valid
    ).toBe(true);

    expect(
      validateSubjectMarkInput({
        semester: "Semester 1",
        subjectName: "DSA",
        internalMarks: -5,
        externalMarks: 55,
        assignmentMarks: 8,
        practicalMarks: 0,
        maxMarks: 100,
      }).valid
    ).toBe(false);

    expect(
      validateSubjectMarkInput({
        semester: "Semester 1",
        subjectName: "DSA",
        internalMarks: 50,
        externalMarks: 60,
        assignmentMarks: 10,
        practicalMarks: 0,
        maxMarks: 100,
      }).valid
    ).toBe(false);
  });

  it("validates achievement credential URLs safely", () => {
    expect(
      validateAchievementInput({
        category: "Certification",
        title: "CS50x",
        issuerOrOrganiser: "HarvardX",
        credentialOrProofUrl: "https://cs50.harvard.edu/certificates/123",
      }).valid
    ).toBe(true);

    expect(
      validateAchievementInput({
        category: "Certification",
        title: "CS50x",
        issuerOrOrganiser: "HarvardX",
        credentialOrProofUrl: "javascript:alert(1)",
      }).valid
    ).toBe(false);
  });

  it("strips control characters and enforces maxLength", () => {
    const dirty = "  Alex\u0000\u0007 Kumar  ";
    expect(sanitizeTextInput(dirty, 50)).toBe("Alex Kumar");
    expect(sanitizeTextInput("a".repeat(200), 20)).toHaveLength(20);
  });

  it("removes prototype pollution keys from untrusted JSON objects", () => {
    const malicious = JSON.parse(
      '{"name":"Alex","__proto__":{"polluted":true},"nested":{"constructor":{"x":1}}}'
    );
    const cleaned = stripUnsafeObjectKeys(malicious) as Record<string, unknown>;
    expect(cleaned.name).toBe("Alex");
    expect(Object.prototype.hasOwnProperty.call(cleaned, "__proto__")).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("validates student profile constraints", () => {
    expect(
      validateStudentProfileInput({
        name: "Alex",
        careerGoal: "Full Stack Developer",
        dailyHours: 2,
      }).valid
    ).toBe(true);

    expect(
      validateStudentProfileInput({
        name: "",
        careerGoal: "Full Stack Developer",
        dailyHours: 2,
      }).valid
    ).toBe(false);

    expect(
      validateStudentProfileInput({
        name: "Alex",
        careerGoal: "Full Stack Developer",
        dailyHours: 25,
      }).valid
    ).toBe(false);
  });

  it("rejects opportunities and applications with unsafe URLs or bad dates", () => {
    expect(
      validateOpportunityInput({
        name: "Campus Hackathon",
        organiser: "Tech Club",
        deadline: "2026-12-20",
        officialUrl: "javascript:alert(1)",
      }).valid
    ).toBe(false);

    expect(
      validateApplicationInput({
        company: "Acme Labs",
        position: "Intern",
        deadline: "invalid-date",
        officialUrl: "https://acme.example.org",
      }).valid
    ).toBe(false);

    const safeOpp = sanitizeOpportunityRecord({
      id: "1",
      name: "Hackathon",
      category: "Hackathon",
      organiser: "Uni",
      eligibility: "All",
      requiredSkills: [],
      deadline: "2026-12-20",
      mode: "Online",
      location: "Remote",
      officialUrl: "javascript:alert(1)",
      isDemoData: false,
      bookmarked: false,
      educationLevels: [],
      branches: [],
    });
    expect(safeOpp.officialUrl).toBe("https://example.org");

    const safeApp = sanitizeApplicationRecord({
      id: "2",
      company: "Studio",
      position: "Dev",
      appliedDate: "2026-12-01",
      deadline: "2026-12-20",
      status: "Applied",
      notes: "Prep",
      officialUrl: "data:text/html,xss",
    });
    expect(safeApp.officialUrl).toBe("");
  });

  it("enforces sliding-window backend rate limits on AI routes", () => {
    const clientKey = `test-client-${Date.now()}`;
    const baseTime = 1_700_000_000_000;
    for (let i = 0; i < 25; i++) {
      expect(checkRateLimit(clientKey, baseTime + i * 10).allowed).toBe(true);
    }
    const blocked = checkRateLimit(clientKey, baseTime + 500);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // After window expires, requests are allowed again
    expect(checkRateLimit(clientKey, baseTime + 61_000).allowed).toBe(true);
  });
});
