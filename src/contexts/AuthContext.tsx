import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  username: string;
  email: string;
  photoUrl: string;
}

export interface SignUpInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: string;
  user?: User;
  needsVerification?: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (input: SignUpInput) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshUser: () => Promise<User | null>;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizePhotoUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') && trimmed.length <= 600) return trimmed;
  return '';
}

function sanitizeUsername(raw: string | null | undefined): string {
  if (!raw) return '';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 30);
  return cleaned;
}

function pendingUsernameKey(uid: string): string {
  return `ny27_pending_username_${uid}`;
}

export function mapAuthErrorArabic(err: unknown): { message: string; code: string } {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const raw = err instanceof Error ? err.message : String(err || '');

  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل حالياً في Firebase Console. يرجى تفعيل مزود Email/Password من Authentication → Sign-in method، أو استخدام زر Google أدناه.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        message: 'هذا البريد الإلكتروني مسجّل مسبقاً. يمكنك تسجيل الدخول أو استعادة كلمة المرور.',
      };
    case 'auth/invalid-email':
      return {
        code,
        message: 'صيغة البريد الإلكتروني غير صحيحة.',
      };
    case 'auth/weak-password':
      return {
        code,
        message: 'كلمة المرور ضعيفة. يرجى اختيار 6 أحرف أو أرقام على الأقل.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'تم تجاوز عدد المحاولات المسموح بها. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'تعذر الاتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مجدداً.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'تم إغلاق نافذة تسجيل الدخول قبل إكمال العملية.',
      };
    case 'auth/user-disabled':
      return {
        code,
        message: 'تم تعطيل هذا الحساب. يرجى التواصل مع الدعم.',
      };
    default:
      if (/PASSWORD_LOGIN_DISABLED/i.test(raw)) {
        return {
          code: 'auth/operation-not-allowed',
          message:
            'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل حالياً في Firebase Console. يرجى تفعيل مزود Email/Password من Authentication → Sign-in method، أو استخدام زر Google أدناه.',
        };
      }
      return {
        code: code || 'auth/unknown',
        message: 'حدث خطأ أثناء المصادقة. يرجى المحاولة مرة أخرى.',
      };
  }
}

const inflightSyncs = new Map<string, Promise<UserProfileRecord | null>>();

async function syncUserProfile(
  user: User,
  overrides?: { displayName?: string; username?: string }
): Promise<UserProfileRecord | null> {
  const cachedPendingUsername = (() => {
    try {
      return window.localStorage.getItem(pendingUsernameKey(user.uid)) || '';
    } catch {
      return '';
    }
  })();

  const localUsername = sanitizeUsername(overrides?.username || cachedPendingUsername);
  const localProfile: UserProfileRecord = {
    uid: user.uid,
    displayName: (overrides?.displayName || user.displayName || 'مستخدم').slice(0, 120),
    username: localUsername,
    email: (user.email || '').slice(0, 200),
    photoUrl: sanitizePhotoUrl(user.photoURL),
  };

  // Firestore rules strictly require email_verified == true for profile writes.
  // For brand-new Email/Password accounts, avoid throwing permission errors until verified.
  if (!user.emailVerified) {
    if (localUsername) {
      try {
        window.localStorage.setItem(pendingUsernameKey(user.uid), localUsername);
      } catch {
        // ignore
      }
    }
    return localProfile;
  }

  const existingPromise = inflightSyncs.get(user.uid);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<UserProfileRecord | null> => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    try {
      const existing = await getDoc(ref);
      const existingData = existing.exists()
        ? (existing.data() as Record<string, unknown>)
        : {};
      const safeDisplayName = (
        overrides?.displayName ||
        user.displayName ||
        String(existingData.displayName || '') ||
        'مستخدم'
      ).slice(0, 120);
      const safeUsername = sanitizeUsername(
        overrides?.username ||
          cachedPendingUsername ||
          String(existingData.username || '')
      );
      const safeEmail = (user.email || String(existingData.email || '')).slice(0, 200);
      const safePhoto = sanitizePhotoUrl(user.photoURL);

      const profileFields = {
        displayName: safeDisplayName,
        ...(safeUsername ? { username: safeUsername } : {}),
        email: safeEmail,
        photoUrl: safePhoto,
        updatedAt: serverTimestamp(),
      };

      if (!existing.exists()) {
        await setDoc(ref, {
          uid: user.uid,
          ...profileFields,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, profileFields);
      }

      if (cachedPendingUsername) {
        try {
          window.localStorage.removeItem(pendingUsernameKey(user.uid));
        } catch {
          // ignore
        }
      }

      return {
        uid: user.uid,
        displayName: safeDisplayName,
        username: safeUsername,
        email: safeEmail,
        photoUrl: safePhoto,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      inflightSyncs.delete(user.uid);
    }
  })();

  inflightSyncs.set(user.uid, task);
  return task;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const syncedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    void setPersistence(auth, browserLocalPersistence).catch(() => {});

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        const key = `${u.uid}:${u.emailVerified ? '1' : '0'}`;
        if (syncedKeyRef.current !== key) {
          syncedKeyRef.current = key;
          void syncUserProfile(u)
            .then((prof) => {
              if (prof) setProfile(prof);
            })
            .catch(() => {
              syncedKeyRef.current = null;
            });
        }
      } else {
        syncedKeyRef.current = null;
        setProfile(null);
      }
    });
    return unsub;
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setUser(cred.user);
        const prof = await syncUserProfile(cred.user).catch(() => null);
        if (prof) setProfile(prof);
        return {
          ok: true,
          user: cred.user,
          needsVerification: !cred.user.emailVerified,
        };
      } catch (err) {
        const mapped = mapAuthErrorArabic(err);
        setAuthError(mapped.message);
        return { ok: false, error: mapped.message, code: mapped.code };
      }
    },
    []
  );

  const signUpWithEmail = useCallback(
    async ({ fullName, username, email, password }: SignUpInput): Promise<AuthActionResult> => {
      setAuthError(null);
      const cleanName = fullName.trim().slice(0, 120);
      const cleanUsername = sanitizeUsername(username);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        if (cleanUsername) {
          try {
            window.localStorage.setItem(pendingUsernameKey(cred.user.uid), cleanUsername);
          } catch {
            // ignore
          }
        }
        await sendEmailVerification(cred.user).catch(() => {});
        setUser(cred.user);
        const prof = await syncUserProfile(cred.user, {
          displayName: cleanName,
          username: cleanUsername,
        }).catch(() => null);
        if (prof) setProfile(prof);
        return {
          ok: true,
          user: cred.user,
          needsVerification: !cred.user.emailVerified,
        };
      } catch (err) {
        const mapped = mapAuthErrorArabic(err);
        setAuthError(mapped.message);
        return { ok: false, error: mapped.message, code: mapped.code };
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      const mapped = mapAuthErrorArabic(err);
      setAuthError(mapped.message);
      return { ok: false, error: mapped.message, code: mapped.code };
    }
  }, []);

  const resendVerificationEmail = useCallback(async (): Promise<AuthActionResult> => {
    const current = auth.currentUser;
    if (!current) {
      return { ok: false, error: 'يجب تسجيل الدخول أولاً.' };
    }
    try {
      await sendEmailVerification(current);
      return { ok: true };
    } catch (err) {
      const mapped = mapAuthErrorArabic(err);
      return { ok: false, error: mapped.message, code: mapped.code };
    }
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const current = auth.currentUser;
    if (!current) return null;
    await current.reload();
    await current.getIdToken(true);
    setUser(auth.currentUser);
    if (auth.currentUser) {
      const prof = await syncUserProfile(auth.currentUser).catch(() => null);
      if (prof) setProfile(prof);
    }
    return auth.currentUser;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      const prof = await syncUserProfile(cred.user).catch(() => null);
      if (prof) setProfile(prof);
      return cred.user;
    } catch (err) {
      const mapped = mapAuthErrorArabic(err);
      setAuthError(mapped.message);
      return null;
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
    syncedKeyRef.current = null;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        authError,
        clearAuthError,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshUser,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
