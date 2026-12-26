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
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';

export const AUTH_RETURN_URL_KEY = 'ny27_auth_return_url';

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
  hostname?: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  authError: string | null;
  authErrorCode: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (input: SignUpInput) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshUser: () => Promise<User | null>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithGoogleRedirect: () => Promise<AuthActionResult>;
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
  return raw.trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 30);
}

function pendingUsernameKey(uid: string): string {
  return `ny27_pending_username_${uid}`;
}

export function getCurrentHostname(): string {
  if (typeof window === 'undefined') return '';
  return window.location.hostname || '';
}

export function mapAuthErrorArabic(err: unknown): {
  message: string;
  code: string;
  hostname?: string;
} {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const raw = err instanceof Error ? err.message : String(err || '');
  const hostname = getCurrentHostname();

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        hostname,
        message: `النطاق الحالي (${hostname || 'غير معروف'}) غير مضاف في قائمة النطاقات المسموح بها داخل Firebase Authentication. أضِفه في Firebase Console ← Authentication ← Settings ← Authorized domains ثم أعد المحاولة.`,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'مزوّد تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل حالياً في Firebase Console لهذا المشروع. فعّله من Authentication ← Sign-in method ← Email/Password.',
      };
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة. يمكنك السماح بالنوافذ المنبثقة أو الضغط على خيار «المتابعة عبر إعادة التوجيه».',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'تم إغلاق نافذة تسجيل الدخول قبل إكمال العملية.',
      };
    case 'auth/account-exists-with-different-credential':
      return {
        code,
        message:
          'يوجد حساب مسجّل مسبقاً بهذا البريد الإلكتروني بطريقة دخول أخرى. يرجى استخدام الطريقة الأصلية لتسجيل الدخول.',
      };
    case 'auth/credential-already-in-use':
      return {
        code,
        message: 'بيانات الاعتماد هذه مرتبطة بالفعل بحساب آخر.',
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
    case 'auth/missing-email':
      return {
        code,
        message: 'يرجى إدخال بريد إلكتروني بصيغة صحيحة.',
      };
    case 'auth/weak-password':
      return {
        code,
        message: 'كلمة المرور ضعيفة. يرجى اختيار 6 أحرف أو أرقام على الأقل.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'تم تجاوز عدد المحاولات المسموح بها مؤقتاً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'تعذر الاتصال بخدمة المصادقة. تحقق من اتصال الإنترنت أو تعطيل مانع الإعلانات/الإضافات ثم أعد المحاولة.',
      };
    case 'auth/user-disabled':
      return {
        code,
        message: 'تم تعطيل هذا الحساب من لوحة Firebase.',
      };
    case 'auth/requires-recent-login':
      return {
        code,
        message: 'لأسباب أمنية، يرجى إعادة تسجيل الدخول ثم تكرار العملية.',
      };
    case 'auth/web-storage-unsupported':
      return {
        code,
        message: 'المتصفح يمنع التخزين المحلي أو الكوكيز اللازمة لحفظ الجلسة. فعّل التخزين المحلي أو استخدم متصفحاً آخر.',
      };
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
    case 'auth/configuration-not-found':
      return {
        code,
        message:
          'إعدادات Firebase Auth أو مفتاح API غير متوافقة مع النطاق الحالي. تحقق من القيود وإعدادات المشروع في Firebase Console.',
      };
    default:
      if (/PASSWORD_LOGIN_DISABLED/i.test(raw)) {
        return {
          code: 'auth/operation-not-allowed',
          message:
            'مزوّد تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل حالياً في Firebase Console لهذا المشروع. فعّله من Authentication ← Sign-in method ← Email/Password.',
        };
      }
      if (/unauthorized-domain|not authorized/i.test(raw)) {
        return {
          code: 'auth/unauthorized-domain',
          hostname,
          message: `النطاق الحالي (${hostname || 'غير معروف'}) غير مضاف في Authorized domains داخل Firebase Authentication.`,
        };
      }
      return {
        code: code || 'auth/unknown',
        message: code
          ? `فشلت عملية المصادقة (${code}). تحقق من إعدادات Firebase Console واتصال الشبكة.`
          : 'فشلت عملية المصادقة. يرجى التحقق من الاتصال وإعدادات النطاق ثم المحاولة مجدداً.',
      };
  }
}

async function ensureLocalPersistence() {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch {
    // Non-fatal on restricted storage modes; Firebase falls back safely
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
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const syncedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      await ensureLocalPersistence();
      try {
        const redirectCred = await getRedirectResult(auth);
        if (active && redirectCred?.user) {
          setUser(redirectCred.user);
          const prof = await syncUserProfile(redirectCred.user).catch(() => null);
          if (active && prof) setProfile(prof);
        }
      } catch (err) {
        if (active) {
          const mapped = mapAuthErrorArabic(err);
          setAuthError(mapped.message);
          setAuthErrorCode(mapped.code);
          console.error('Firebase Auth Redirect Error:', mapped.code, err);
        }
      }
    })();

    const unsub = onAuthStateChanged(auth, (u) => {
      if (!active) return;
      setUser(u);
      setAuthReady(true);
      if (u) {
        const key = `${u.uid}:${u.emailVerified ? '1' : '0'}`;
        if (syncedKeyRef.current !== key) {
          syncedKeyRef.current = key;
          void syncUserProfile(u)
            .then((prof) => {
              if (active && prof) setProfile(prof);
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

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthErrorCode(null);
  }, []);

  const setMappedError = useCallback((err: unknown): AuthActionResult => {
    const mapped = mapAuthErrorArabic(err);
    setAuthError(mapped.message);
    setAuthErrorCode(mapped.code);
    console.error('Firebase Auth Error:', mapped.code, err);
    return {
      ok: false,
      error: mapped.message,
      code: mapped.code,
      hostname: mapped.hostname,
    };
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      clearAuthError();
      try {
        await ensureLocalPersistence();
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
        return setMappedError(err);
      }
    },
    [clearAuthError, setMappedError]
  );

  const signUpWithEmail = useCallback(
    async ({ fullName, username, email, password }: SignUpInput): Promise<AuthActionResult> => {
      clearAuthError();
      const cleanName = fullName.trim().slice(0, 120);
      const cleanUsername = sanitizeUsername(username);
      try {
        await ensureLocalPersistence();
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
        return setMappedError(err);
      }
    },
    [clearAuthError, setMappedError]
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      clearAuthError();
      try {
        await sendPasswordResetEmail(auth, email.trim());
        return { ok: true };
      } catch (err) {
        return setMappedError(err);
      }
    },
    [clearAuthError, setMappedError]
  );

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

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    clearAuthError();
    try {
      await ensureLocalPersistence();
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      const prof = await syncUserProfile(cred.user).catch(() => null);
      if (prof) setProfile(prof);
      return { ok: true, user: cred.user };
    } catch (err) {
      return setMappedError(err);
    }
  }, [clearAuthError, setMappedError]);

  const signInWithGoogleRedirect = useCallback(async (): Promise<AuthActionResult> => {
    clearAuthError();
    try {
      await ensureLocalPersistence();
      await signInWithRedirect(auth, googleProvider);
      return { ok: true };
    } catch (err) {
      return setMappedError(err);
    }
  }, [clearAuthError, setMappedError]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
    syncedKeyRef.current = null;
    clearAuthError();
  }, [clearAuthError]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        authError,
        authErrorCode,
        clearAuthError,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshUser,
        signInWithGoogle,
        signInWithGoogleRedirect,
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
