import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  BillingCycle,
  GeneratedResult,
  PlanTier,
  SavedProject,
  ToolId,
  UserAccountRecord,
} from '../types/creator';

export const GUEST_DAILY_LIMIT = 3;
export const FREE_MEMBER_DAILY_LIMIT = 10;

const GUEST_QUOTA_KEY = 'fvch_guest_quota';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readGuestQuota(): { date: string; count: number } {
  const today = getTodayDateString();
  try {
    const raw = localStorage.getItem(GUEST_QUOTA_KEY);
    if (!raw) return { date: today, count: 0 };
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date !== today) return { date: today, count: 0 };
    return { date: today, count: Math.max(0, Number(parsed.count) || 0) };
  } catch {
    return { date: today, count: 0 };
  }
}

function writeGuestQuota(date: string, count: number): void {
  try {
    localStorage.setItem(GUEST_QUOTA_KEY, JSON.stringify({ date, count }));
  } catch {
    // Ignore storage issues
  }
}

export function useAccountQuota() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [account, setAccount] = useState<UserAccountRecord | null>(null);
  const [cloudProjects, setCloudProjects] = useState<SavedProject[]>([]);
  const [guestUsage, setGuestUsage] = useState<{ date: string; count: number }>(
    readGuestQuota,
  );

  // Sync authenticated user profile + quota + cloud projects from Firestore
  const loadUserAccountAndProjects = useCallback(async (firebaseUser: User) => {
    const today = getTodayDateString();
    const userPath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newAccount: UserAccountRecord = {
          uid: firebaseUser.uid,
          displayName: (firebaseUser.displayName || 'Creator').slice(0, 120),
          email: (firebaseUser.email || '').slice(0, 254),
          plan: 'free',
          billingCycle: 'monthly',
          subscriptionStatus: 'active',
          dailyUsageCount: 0,
          lastUsageDate: today,
        };
        await setDoc(userRef, {
          ...newAccount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setAccount(newAccount);
      } else {
        const data = snap.data();
        const isNewDay = data.lastUsageDate !== today;
        const normalizedCount = isNewDay ? 0 : Number(data.dailyUsageCount || 0);

        if (isNewDay) {
          await updateDoc(userRef, {
            dailyUsageCount: 0,
            lastUsageDate: today,
            updatedAt: serverTimestamp(),
          });
        }

        setAccount({
          uid: firebaseUser.uid,
          displayName: String(data.displayName || firebaseUser.displayName || 'Creator'),
          email: String(data.email || firebaseUser.email || ''),
          plan: data.plan === 'pro' ? 'pro' : 'free',
          billingCycle: data.billingCycle === 'annual' ? 'annual' : 'monthly',
          subscriptionStatus:
            data.subscriptionStatus === 'canceled' ? 'canceled' : 'active',
          dailyUsageCount: normalizedCount,
          lastUsageDate: today,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }

    // Load cloud projects (bounded with where + limit 50 matching security rules)
    const projectsPath = `users/${firebaseUser.uid}/projects`;
    try {
      const q = query(
        collection(db, 'users', firebaseUser.uid, 'projects'),
        where('ownerId', '==', firebaseUser.uid),
        limit(50),
      );
      const snap = await getDocs(q);
      const items: SavedProject[] = snap.docs.map((d) => {
        const data = d.data();
        const createdIso =
          typeof data.createdAt?.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString();
        const result: GeneratedResult = {
          toolId: data.toolId as ToolId,
          toolName: String(data.toolName || ''),
          title: String(data.title || data.projectTitle || ''),
          summary: String(data.summary || ''),
          sections: [
            {
              heading: String(data.title || data.projectTitle || 'Saved Draft'),
              body: String(data.plainText || ''),
            },
          ],
          plainText: String(data.plainText || ''),
          inputs: {},
          createdAt: createdIso,
          seed: 0,
        };
        return {
          id: d.id,
          projectTitle: String(data.projectTitle || 'Untitled Project'),
          notes: '',
          result,
          savedAt: createdIso,
        };
      });
      items.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
      setCloudProjects(items);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, projectsPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        try {
          await loadUserAccountAndProjects(firebaseUser);
        } catch (err) {
          console.error('Failed to load user account:', err);
        }
      } else {
        setAccount(null);
        setCloudProjects([]);
      }
    });
    return unsubscribe;
  }, [loadUserAccountAndProjects]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      console.error('Google Sign-In error:', err);
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setAccount(null);
      setCloudProjects([]);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const planTier: PlanTier = !user
    ? 'guest'
    : account?.plan === 'pro' && account?.subscriptionStatus === 'active'
      ? 'pro'
      : 'free';

  const today = getTodayDateString();
  const usedToday = !user
    ? guestUsage.date === today
      ? guestUsage.count
      : 0
    : account?.lastUsageDate === today
      ? account.dailyUsageCount
      : 0;

  const dailyLimit =
    planTier === 'pro'
      ? Infinity
      : planTier === 'free'
        ? FREE_MEMBER_DAILY_LIMIT
        : GUEST_DAILY_LIMIT;

  const remainingToday =
    dailyLimit === Infinity ? Infinity : Math.max(0, dailyLimit - usedToday);

  const canGenerate = planTier === 'pro' || usedToday < dailyLimit;

  const recordGenerationUsage = useCallback(async () => {
    const currentDay = getTodayDateString();

    if (!user) {
      const base = guestUsage.date === currentDay ? guestUsage.count : 0;
      const nextCount = base + 1;
      setGuestUsage({ date: currentDay, count: nextCount });
      writeGuestQuota(currentDay, nextCount);
      return;
    }

    const base = account?.lastUsageDate === currentDay ? account.dailyUsageCount : 0;
    const nextCount = base + 1;
    setAccount((prev) =>
      prev
        ? { ...prev, dailyUsageCount: nextCount, lastUsageDate: currentDay }
        : prev,
    );

    const userPath = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        dailyUsageCount: nextCount,
        lastUsageDate: currentDay,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }, [user, guestUsage, account]);

  const updateSubscriptionPlan = useCallback(
    async (
      plan: 'free' | 'pro',
      billingCycle: BillingCycle,
      subscriptionStatus: 'active' | 'canceled' = 'active',
    ) => {
      if (!user) return false;
      const userPath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          plan,
          billingCycle,
          subscriptionStatus,
          updatedAt: serverTimestamp(),
        });
        setAccount((prev) =>
          prev
            ? { ...prev, plan, billingCycle, subscriptionStatus }
            : prev,
        );
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user],
  );

  const saveCloudProject = useCallback(
    async (result: GeneratedResult, customTitle?: string): Promise<SavedProject | null> => {
      if (!user) return null;
      const projectId = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const projectTitle = (customTitle || result.title).trim().slice(0, 200);
      const path = `users/${user.uid}/projects/${projectId}`;

      try {
        await setDoc(doc(db, 'users', user.uid, 'projects', projectId), {
          ownerId: user.uid,
          projectTitle,
          toolId: result.toolId.slice(0, 64),
          toolName: result.toolName.slice(0, 120),
          title: result.title.slice(0, 200),
          summary: result.summary.slice(0, 300),
          plainText: result.plainText.slice(0, 50000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const newProj: SavedProject = {
          id: projectId,
          projectTitle,
          notes: '',
          result,
          savedAt: new Date().toISOString(),
        };
        setCloudProjects((prev) => [newProj, ...prev]);
        return newProj;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user],
  );

  const renameCloudProject = useCallback(
    async (projectId: string, projectTitle: string) => {
      if (!user) return;
      const trimmed = projectTitle.trim().slice(0, 200);
      if (!trimmed) return;
      const path = `users/${user.uid}/projects/${projectId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'projects', projectId), {
          projectTitle: trimmed,
          updatedAt: serverTimestamp(),
        });
        setCloudProjects((prev) =>
          prev.map((p) => (p.id === projectId ? { ...p, projectTitle: trimmed } : p)),
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const deleteCloudProject = useCallback(
    async (projectId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/projects/${projectId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'projects', projectId));
        setCloudProjects((prev) => prev.filter((p) => p.id !== projectId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user],
  );

  return {
    user,
    authReady,
    authBusy,
    account,
    planTier,
    usedToday,
    dailyLimit,
    remainingToday,
    canGenerate,
    cloudProjects,
    signInWithGoogle,
    signOutUser,
    recordGenerationUsage,
    updateSubscriptionPlan,
    saveCloudProject,
    renameCloudProject,
    deleteCloudProject,
  };
}
