import {
  User,
  deleteUser,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../firebase";
import { AgentMessage, CareerOSState } from "../types/career";
import { createBlankStudentState } from "../data/demoData";
import { sanitizeTextInput } from "../utils/security";

const PRIMARY_WORKSPACE_ID = "primary";

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object" && !(value instanceof Timestamp)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function buildUserAccountFields(uid: string, state: CareerOSState, emailFallback: string) {
  return {
    ownerId: uid,
    email: sanitizeTextInput(state.profile.email || emailFallback, 160),
    name: sanitizeTextInput(state.profile.name || "Student", 100) || "Student",
    hasCompletedOnboarding: Boolean(state.hasCompletedOnboarding),
    careerGoal: sanitizeTextInput(state.profile.careerGoal, 120),
    educationLevel:
      sanitizeTextInput(state.profile.educationLevel, 60) || "Undergraduate (BTech/BE/BSc)",
  };
}

function buildWorkspacePayload(uid: string, state: CareerOSState) {
  const safeProfile = stripUndefinedDeep({
    ...state.profile,
    isDemoProfile: false,
    name: sanitizeTextInput(state.profile.name, 100),
    email: sanitizeTextInput(state.profile.email, 160),
    careerGoal: sanitizeTextInput(state.profile.careerGoal, 120),
  });

  return stripUndefinedDeep({
    ownerId: uid,
    workspaceId: PRIMARY_WORKSPACE_ID,
    hasCompletedOnboarding: Boolean(state.hasCompletedOnboarding),
    dataVersion: Math.min(1_000_000, Math.max(1, Number(state.dataVersion) || 1)),
    profile: safeProfile,
    academics: stripUndefinedDeep(state.academics),
    coding: stripUndefinedDeep(state.coding),
    skills: (state.skills ?? []).slice(0, 100),
    roadmap: (state.roadmap ?? []).slice(0, 12),
    dailyTasks: (state.dailyTasks ?? []).slice(0, 100),
    weeklyGoals: (state.weeklyGoals ?? []).slice(0, 50),
    dailyCoachNote: sanitizeTextInput(state.dailyCoachNote, 1000),
    projects: (state.projects ?? []).slice(0, 100),
    achievements: (state.achievements ?? []).slice(0, 100),
    opportunities: (state.opportunities ?? []).slice(0, 100),
    applications: (state.applications ?? []).slice(0, 150),
    weeklyLogs: (state.weeklyLogs ?? []).slice(0, 14),
    streakDays: Math.min(36_500, Math.max(0, Number(state.streakDays) || 0)),
    performanceAnalysis: state.performanceAnalysis ?? null,
    weeklyReview: state.weeklyReview ?? null,
  });
}

export async function signInWithGoogleFirebase(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

const pendingInits = new Map<string, Promise<CareerOSState>>();

export async function ensureFirebaseWorkspaceInitialized(
  user: User
): Promise<CareerOSState> {
  const existingInit = pendingInits.get(user.uid);
  if (existingInit) {
    return existingInit;
  }

  const initPromise = (async () => {
    const uid = user.uid;
    const userPath = `users/${uid}`;
    const workspacePath = `users/${uid}/workspaces/${PRIMARY_WORKSPACE_ID}`;

    const userRef = doc(db, "users", uid);
    const workspaceRef = doc(db, "users", uid, "workspaces", PRIMARY_WORKSPACE_ID);

    let userSnap;
    let wsSnap;
    try {
      userSnap = await getDoc(userRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }

    try {
      wsSnap = await getDoc(workspaceRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, workspacePath);
    }

    const baseBlank = createBlankStudentState(
      uid,
      user.displayName || "Student",
      user.email || ""
    );

    if (userSnap.exists() && wsSnap.exists()) {
      const data = wsSnap.data();
      return {
        ...baseBlank,
        accountId: uid,
        hasCompletedOnboarding: Boolean(data.hasCompletedOnboarding),
        dataVersion: Number(data.dataVersion) || 1,
        profile: {
          ...baseBlank.profile,
          ...(data.profile ?? {}),
          isDemoProfile: false,
        },
        academics: { ...baseBlank.academics, ...(data.academics ?? {}) },
        coding: { ...baseBlank.coding, ...(data.coding ?? {}) },
        skills: Array.isArray(data.skills) ? data.skills : [],
        roadmap: Array.isArray(data.roadmap) ? data.roadmap : [],
        dailyTasks: Array.isArray(data.dailyTasks) ? data.dailyTasks : [],
        weeklyGoals: Array.isArray(data.weeklyGoals) ? data.weeklyGoals : [],
        dailyCoachNote: typeof data.dailyCoachNote === "string" ? data.dailyCoachNote : "",
        projects: Array.isArray(data.projects) ? data.projects : [],
        achievements: Array.isArray(data.achievements) ? data.achievements : [],
        opportunities: Array.isArray(data.opportunities) ? data.opportunities : [],
        applications: Array.isArray(data.applications) ? data.applications : [],
        weeklyLogs: Array.isArray(data.weeklyLogs) ? data.weeklyLogs : baseBlank.weeklyLogs,
        streakDays: Number(data.streakDays) || 0,
        performanceAnalysis: data.performanceAnalysis ?? null,
        weeklyReview: data.weeklyReview ?? null,
      };
    }

    if (!userSnap.exists()) {
      try {
        await setDoc(userRef, {
          ...buildUserAccountFields(uid, baseBlank, user.email || ""),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, userPath);
      }
    }

    if (!wsSnap.exists()) {
      try {
        await setDoc(workspaceRef, {
          ...buildWorkspacePayload(uid, baseBlank),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, workspacePath);
      }
    }

    return baseBlank;
  })();

  pendingInits.set(user.uid, initPromise);
  try {
    return await initPromise;
  } finally {
    pendingInits.delete(user.uid);
  }
}

export function subscribeToFirebaseWorkspace(
  user: User,
  onWorkspace: (state: Partial<CareerOSState>) => void,
  onMessages: (messages: AgentMessage[]) => void
): () => void {
  const uid = user.uid;
  const workspacePath = `users/${uid}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const messagesPath = `users/${uid}/agentMessages`;

  const unsubWorkspace = onSnapshot(
    doc(db, "users", uid, "workspaces", PRIMARY_WORKSPACE_ID),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      onWorkspace({
        hasCompletedOnboarding: Boolean(data.hasCompletedOnboarding),
        dataVersion: Number(data.dataVersion) || 1,
        profile: data.profile,
        academics: data.academics,
        coding: data.coding,
        skills: Array.isArray(data.skills) ? data.skills : [],
        roadmap: Array.isArray(data.roadmap) ? data.roadmap : [],
        dailyTasks: Array.isArray(data.dailyTasks) ? data.dailyTasks : [],
        weeklyGoals: Array.isArray(data.weeklyGoals) ? data.weeklyGoals : [],
        dailyCoachNote: typeof data.dailyCoachNote === "string" ? data.dailyCoachNote : "",
        projects: Array.isArray(data.projects) ? data.projects : [],
        achievements: Array.isArray(data.achievements) ? data.achievements : [],
        opportunities: Array.isArray(data.opportunities) ? data.opportunities : [],
        applications: Array.isArray(data.applications) ? data.applications : [],
        weeklyLogs: Array.isArray(data.weeklyLogs) ? data.weeklyLogs : [],
        streakDays: Number(data.streakDays) || 0,
        performanceAnalysis: data.performanceAnalysis ?? null,
        weeklyReview: data.weeklyReview ?? null,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, workspacePath);
    }
  );

  const messagesQuery = query(
    collection(db, "users", uid, "agentMessages"),
    where("ownerId", "==", uid),
    orderBy("timestamp", "asc"),
    limit(100)
  );

  const unsubMessages = onSnapshot(
    messagesQuery,
    (snap) => {
      const msgs: AgentMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          role: data.role === "assistant" ? "assistant" : "user",
          content: String(data.content ?? ""),
          suggestedNextActions: Array.isArray(data.suggestedNextActions)
            ? data.suggestedNextActions
            : undefined,
          recommendedModule: data.recommendedModule,
          timestamp: String(data.timestamp ?? ""),
        };
      });
      onMessages(msgs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, messagesPath);
    }
  );

  return () => {
    unsubWorkspace();
    unsubMessages();
  };
}

export async function saveFirebaseWorkspaceState(
  user: User,
  state: CareerOSState
): Promise<void> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const workspacePath = `users/${uid}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const userRef = doc(db, "users", uid);
  const workspaceRef = doc(db, "users", uid, "workspaces", PRIMARY_WORKSPACE_ID);

  const userFields = buildUserAccountFields(uid, state, user.email || "");
  const wsFields = buildWorkspacePayload(uid, state);

  try {
    await updateDoc(userRef, {
      email: userFields.email,
      name: userFields.name,
      hasCompletedOnboarding: userFields.hasCompletedOnboarding,
      careerGoal: userFields.careerGoal,
      educationLevel: userFields.educationLevel,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }

  try {
    await updateDoc(workspaceRef, {
      hasCompletedOnboarding: wsFields.hasCompletedOnboarding,
      dataVersion: wsFields.dataVersion,
      profile: wsFields.profile,
      academics: wsFields.academics,
      coding: wsFields.coding,
      skills: wsFields.skills,
      roadmap: wsFields.roadmap,
      dailyTasks: wsFields.dailyTasks,
      weeklyGoals: wsFields.weeklyGoals,
      dailyCoachNote: wsFields.dailyCoachNote,
      projects: wsFields.projects,
      achievements: wsFields.achievements,
      opportunities: wsFields.opportunities,
      applications: wsFields.applications,
      weeklyLogs: wsFields.weeklyLogs,
      streakDays: wsFields.streakDays,
      performanceAnalysis: wsFields.performanceAnalysis,
      weeklyReview: wsFields.weeklyReview,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, workspacePath);
  }
}

export async function appendFirebaseAgentMessages(
  user: User,
  userMessage: AgentMessage,
  assistantMessage: AgentMessage
): Promise<void> {
  const uid = user.uid;
  const basePath = `users/${uid}/agentMessages`;
  const batch = writeBatch(db);

  for (const msg of [userMessage, assistantMessage]) {
    const safeId = msg.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 100) || `msg_${Date.now()}`;
    const docRef = doc(db, "users", uid, "agentMessages", safeId);
    const payload: Record<string, unknown> = {
      ownerId: uid,
      role: msg.role,
      content: sanitizeTextInput(msg.content, 8000) || " ",
      timestamp: sanitizeTextInput(msg.timestamp, 64) || new Date().toISOString(),
      createdAt: serverTimestamp(),
    };
    if (msg.suggestedNextActions && msg.suggestedNextActions.length > 0) {
      payload.suggestedNextActions = msg.suggestedNextActions
        .slice(0, 10)
        .map((s) => sanitizeTextInput(s, 240));
    }
    if (msg.recommendedModule) {
      payload.recommendedModule = sanitizeTextInput(msg.recommendedModule, 40);
    }
    batch.set(docRef, payload);
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, basePath);
  }
}

export async function clearFirebaseAgentMessages(user: User): Promise<void> {
  const uid = user.uid;
  const messagesPath = `users/${uid}/agentMessages`;
  try {
    const q = query(
      collection(db, "users", uid, "agentMessages"),
      where("ownerId", "==", uid)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, messagesPath);
  }
}

export async function deleteFirebaseAccountAndData(user: User): Promise<void> {
  const uid = user.uid;
  try {
    await clearFirebaseAgentMessages(user);
    await deleteDoc(doc(db, "users", uid, "workspaces", PRIMARY_WORKSPACE_ID));
    await deleteDoc(doc(db, "users", uid));
    try {
      await deleteUser(user);
    } catch {
      await signOut(auth);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }
}
