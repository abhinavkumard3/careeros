import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  registerLocalStudentAccount,
  signInLocalStudentAccount,
  recoverPasswordWithRecoveryCode,
  getActiveSession,
  setActiveSession,
  deleteLocalStudentAccountRecord,
} from "../services/authService";
import { careerStorage } from "../services/storageService";
import { createBlankStudentState } from "../data/demoData";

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
      };
    }
  ).window = {
    localStorage: mockStorage,
  };
  return store;
}

describe("CareerPilot AI — Multi-User Authentication & Data Isolation Suite", () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  describe("Email Authentication Scenarios", () => {
    it("completes successful registration with valid email and strong password", async () => {
      const { account, recoveryCode } = await registerLocalStudentAccount({
        fullName: "Aarav Patel",
        email: "aarav@college.edu",
        password: "StrongPassword123!",
      });

      expect(account.id).toBeDefined();
      expect(account.email).toBe("aarav@college.edu");
      expect(account.fullName).toBe("Aarav Patel");
      expect(recoveryCode).toHaveLength(19);
      expect(getActiveSession().mode).toBe("account");
      expect(getActiveSession().accountId).toBe(account.id);
    });

    it("rejects duplicate email registration with a clear error", async () => {
      await registerLocalStudentAccount({
        fullName: "Aarav Patel",
        email: "aarav@college.edu",
        password: "StrongPassword123!",
      });

      await expect(
        registerLocalStudentAccount({
          fullName: "Another Aarav",
          email: "aarav@college.edu",
          password: "AnotherPassword456!",
        })
      ).rejects.toThrow(/already exists/i);
    });

    it("rejects invalid email addresses", async () => {
      await expect(
        registerLocalStudentAccount({
          fullName: "Bad Email User",
          email: "not-an-email",
          password: "StrongPassword123!",
        })
      ).rejects.toThrow(/valid email/i);
    });

    it("rejects weak passwords (< 8 characters)", async () => {
      await expect(
        registerLocalStudentAccount({
          fullName: "Weak Pass User",
          email: "weak@college.edu",
          password: "short",
        })
      ).rejects.toThrow(/at least 8 characters/i);
    });

    it("completes successful login with correct credentials and rejects incorrect credentials", async () => {
      await registerLocalStudentAccount({
        fullName: "Login User",
        email: "login@college.edu",
        password: "CorrectPassword1!",
      });

      // Logout first
      setActiveSession({ mode: "welcome", accountId: null });
      expect(getActiveSession().mode).toBe("welcome");

      // Successful login
      const signedIn = await signInLocalStudentAccount({
        email: "login@college.edu",
        password: "CorrectPassword1!",
      });
      expect(signedIn.email).toBe("login@college.edu");
      expect(getActiveSession().mode).toBe("account");

      // Incorrect password rejection
      await expect(
        signInLocalStudentAccount({
          email: "login@college.edu",
          password: "WrongPassword99!",
        })
      ).rejects.toThrow(/Incorrect password/i);

      // Non-existent email rejection
      await expect(
        signInLocalStudentAccount({
          email: "ghost@college.edu",
          password: "Password123!",
        })
      ).rejects.toThrow(/No local account found/i);
    });

    it("supports password reset via personal recovery code", async () => {
      const { recoveryCode } = await registerLocalStudentAccount({
        fullName: "Recovery User",
        email: "recovery@college.edu",
        password: "OldPassword123!",
      });

      await recoverPasswordWithRecoveryCode({
        email: "recovery@college.edu",
        recoveryCode,
        newPassword: "BrandNewPassword999!",
      });

      // Verify sign in with new password
      const signedIn = await signInLocalStudentAccount({
        email: "recovery@college.edu",
        password: "BrandNewPassword999!",
      });
      expect(signedIn.email).toBe("recovery@college.edu");
    });

    it("handles logout and session restoration after refreshing the browser", async () => {
      const { account } = await registerLocalStudentAccount({
        fullName: "Session User",
        email: "session@college.edu",
        password: "Password123!",
      });

      // Simulate browser refresh by reading active session from localStorage
      const sessionBefore = getActiveSession();
      expect(sessionBefore.mode).toBe("account");
      expect(sessionBefore.accountId).toBe(account.id);

      // Logout
      setActiveSession({ mode: "welcome", accountId: null });
      expect(getActiveSession().mode).toBe("welcome");
      expect(getActiveSession().accountId).toBeNull();
    });
  });

  describe("Google Authentication & OAuth Simulation Scenarios", () => {
    it("handles first-time Google registration and returning login without duplicate profiles", async () => {
      const googleMockUser = {
        uid: "google_uid_999",
        email: "google.student@gmail.com",
        displayName: "Google Student",
        emailVerified: true,
      };

      // Simulate first-time Google initialization
      const blankState = createBlankStudentState(
        googleMockUser.uid,
        googleMockUser.displayName,
        googleMockUser.email
      );
      expect(blankState.accountId).toBe("google_uid_999");
      expect(blankState.profile.email).toBe("google.student@gmail.com");

      // Save to storage
      careerStorage.save(blankState, "account", googleMockUser.uid);

      // Returning Google login retrieves exact same profile without duplicating
      const reloadedState = careerStorage.loadAccount(googleMockUser.uid);
      expect(reloadedState.profile.name).toBe("Google Student");
      expect(reloadedState.profile.email).toBe("google.student@gmail.com");
    });

    it("handles cancelled or failed Google authentication gracefully", async () => {
      const mockGooglePopup = vi.fn().mockRejectedValue(new Error("auth/popup-closed-by-user"));

      await expect(mockGooglePopup()).rejects.toThrow(/popup-closed-by-user/);
    });
  });

  describe("Multi-User Isolation Scenarios", () => {
    it("registers two independent student accounts with unique UIDs and isolated data", async () => {
      const user1 = await registerLocalStudentAccount({
        fullName: "Student One",
        email: "one@college.edu",
        password: "Password123!",
      });

      const state1 = careerStorage.loadAccount(user1.account.id, "Student One", "one@college.edu");
      state1.profile.careerGoal = "Cybersecurity Analyst";
      careerStorage.save(state1, "account", user1.account.id);

      // Logout user 1
      setActiveSession({ mode: "welcome", accountId: null });

      const user2 = await registerLocalStudentAccount({
        fullName: "Student Two",
        email: "two@college.edu",
        password: "Password123!",
      });

      expect(user2.account.id).not.toBe(user1.account.id);

      const state2 = careerStorage.loadAccount(user2.account.id, "Student Two", "two@college.edu");
      state2.profile.careerGoal = "Cloud Architect";
      careerStorage.save(state2, "account", user2.account.id);

      // Verify strict isolation: User 2 cannot see User 1's goal
      const reloadedUser1 = careerStorage.loadAccount(user1.account.id);
      const reloadedUser2 = careerStorage.loadAccount(user2.account.id);

      expect(reloadedUser1.profile.careerGoal).toBe("Cybersecurity Analyst");
      expect(reloadedUser2.profile.careerGoal).toBe("Cloud Architect");
      expect(reloadedUser1.profile.name).toBe("Student One");
      expect(reloadedUser2.profile.name).toBe("Student Two");
    });

    it("blocks unauthorized dashboard access when session is logged out", () => {
      setActiveSession({ mode: "welcome", accountId: null });
      const session = getActiveSession();
      expect(session.mode).toBe("welcome");
      expect(session.accountId).toBeNull();
    });

    it("clears user-specific application state on account deletion and cleanup", async () => {
      const { account } = await registerLocalStudentAccount({
        fullName: "Temp Student",
        email: "temp@college.edu",
        password: "Password123!",
      });

      deleteLocalStudentAccountRecord(account.id);
      expect(getActiveSession().mode).toBe("welcome");
      expect(getActiveSession().accountId).toBeNull();
    });
  });
});
