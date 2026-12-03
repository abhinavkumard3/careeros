import { LocalStudentAccount } from "../types/career";
import {
  derivePbkdf2Hash,
  generateRecoveryCode,
  generateSaltHex,
  sanitizeTextInput,
  stripUnsafeObjectKeys,
} from "../utils/security";

const ACCOUNTS_KEY = "careerpilot_local_accounts_v2";
const SESSION_KEY = "careerpilot_auth_session_v2";

export type ActiveSessionMode = "welcome" | "account" | "demo" | "firebase";

export interface ActiveSessionState {
  mode: ActiveSessionMode;
  accountId: string | null;
}

function readAccounts(): LocalStudentAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return stripUnsafeObjectKeys(parsed) as LocalStudentAccount[];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: LocalStudentAccount[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getActiveSession(): ActiveSessionState {
  if (typeof window === "undefined") {
    return { mode: "welcome", accountId: null };
  }
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return { mode: "welcome", accountId: null };
    const parsed = stripUnsafeObjectKeys(JSON.parse(raw)) as Partial<ActiveSessionState>;
    if (parsed.mode === "demo") {
      return { mode: "demo", accountId: "demo" };
    }
    if (parsed.mode === "firebase") {
      return {
        mode: "firebase",
        accountId: typeof parsed.accountId === "string" ? parsed.accountId : null,
      };
    }
    if (parsed.mode === "account" && typeof parsed.accountId === "string" && parsed.accountId) {
      const exists = readAccounts().some((a) => a.id === parsed.accountId);
      if (exists) {
        return { mode: "account", accountId: parsed.accountId };
      }
    }
    return { mode: "welcome", accountId: null };
  } catch {
    return { mode: "welcome", accountId: null };
  }
}

export function setActiveSession(session: ActiveSessionState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function listLocalAccountEmails(): string[] {
  return readAccounts().map((a) => a.email);
}

export function getAccountById(accountId: string | null): Omit<LocalStudentAccount, "passwordHash" | "passwordSalt" | "recoveryKeyHash"> | null {
  if (!accountId) return null;
  const found = readAccounts().find((a) => a.id === accountId);
  if (!found) return null;
  return {
    id: found.id,
    email: found.email,
    fullName: found.fullName,
    createdAt: found.createdAt,
  };
}

export async function registerLocalStudentAccount(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{
  account: Omit<LocalStudentAccount, "passwordHash" | "passwordSalt" | "recoveryKeyHash">;
  recoveryCode: string;
}> {
  const fullName = sanitizeTextInput(input.fullName, 80);
  const email = sanitizeTextInput(input.email, 120).toLowerCase();
  const password = input.password;

  if (fullName.length < 2) {
    throw new Error("Please enter your full name (at least 2 characters).");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new Error("An account with this email already exists in this browser. Please Sign In instead.");
  }

  const salt = generateSaltHex(16);
  const recoveryCode = generateRecoveryCode();
  const [passwordHash, recoveryKeyHash] = await Promise.all([
    derivePbkdf2Hash(password, salt),
    derivePbkdf2Hash(recoveryCode, salt),
  ]);

  const id = `stu_${Date.now().toString(36)}_${generateSaltHex(4)}`;
  const newAccount: LocalStudentAccount = {
    id,
    email,
    fullName,
    passwordSalt: salt,
    passwordHash,
    recoveryKeyHash,
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...accounts, newAccount]);
  setActiveSession({ mode: "account", accountId: id });

  return {
    account: {
      id: newAccount.id,
      email: newAccount.email,
      fullName: newAccount.fullName,
      createdAt: newAccount.createdAt,
    },
    recoveryCode,
  };
}

export async function signInLocalStudentAccount(input: {
  email: string;
  password: string;
}): Promise<Omit<LocalStudentAccount, "passwordHash" | "passwordSalt" | "recoveryKeyHash">> {
  const email = sanitizeTextInput(input.email, 120).toLowerCase();
  const password = input.password;
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }

  const accounts = readAccounts();
  const found = accounts.find((a) => a.email === email);
  if (!found) {
    throw new Error("No local account found for this email in this browser.");
  }

  const attemptHash = await derivePbkdf2Hash(password, found.passwordSalt);
  if (attemptHash !== found.passwordHash) {
    throw new Error("Incorrect password. Use Forgot Password / Recovery Code if needed.");
  }

  setActiveSession({ mode: "account", accountId: found.id });
  return {
    id: found.id,
    email: found.email,
    fullName: found.fullName,
    createdAt: found.createdAt,
  };
}

export async function recoverPasswordWithRecoveryCode(input: {
  email: string;
  recoveryCode: string;
  newPassword: string;
}): Promise<void> {
  const email = sanitizeTextInput(input.email, 120).toLowerCase();
  const recoveryCode = sanitizeTextInput(input.recoveryCode, 40).toUpperCase();
  const newPassword = input.newPassword;

  if (!email || !recoveryCode) {
    throw new Error("Email and personal recovery code are required.");
  }
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    throw new Error("New password must be at least 8 characters long.");
  }

  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.email === email);
  if (idx === -1) {
    throw new Error("No local account matches that email address.");
  }

  const target = accounts[idx];
  const candidateHash = await derivePbkdf2Hash(recoveryCode, target.passwordSalt);
  if (candidateHash !== target.recoveryKeyHash) {
    throw new Error("Recovery code does not match this account.");
  }

  const nextSalt = generateSaltHex(16);
  const [nextPasswordHash, nextRecoveryHash] = await Promise.all([
    derivePbkdf2Hash(newPassword, nextSalt),
    derivePbkdf2Hash(recoveryCode, nextSalt),
  ]);

  const updated = [...accounts];
  updated[idx] = {
    ...target,
    passwordSalt: nextSalt,
    passwordHash: nextPasswordHash,
    recoveryKeyHash: nextRecoveryHash,
  };
  writeAccounts(updated);
}

export function deleteLocalStudentAccountRecord(accountId: string): void {
  const remaining = readAccounts().filter((a) => a.id !== accountId);
  writeAccounts(remaining);
  setActiveSession({ mode: "welcome", accountId: null });
}
