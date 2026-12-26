import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { getCurrentHostname, useAuth } from '../../contexts/AuthContext';
import {
  validateForgotForm,
  validateLoginForm,
  validateSignupForm,
} from '../../lib/authValidation';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';

export type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthPageProps {
  initialMode?: AuthMode;
  redirectNotice?: string;
  onModeChange?: (mode: AuthMode) => void;
  onSuccess: () => void;
  onBack: () => void;
}

export function AuthPage({
  initialMode = 'login',
  redirectNotice,
  onModeChange,
  onSuccess,
  onBack,
}: AuthPageProps) {
  const {
    user,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    signInWithGoogle,
    signInWithGoogleRedirect,
    authError,
    authErrorCode,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localErrorCode, setLocalErrorCode] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedHost, setCopiedHost] = useState(false);

  const hostname = getCurrentHostname();

  // If user just returned from a Google OAuth redirect login, proceed immediately
  useEffect(() => {
    if (user && !submitting && !successMsg && mode !== 'forgot') {
      onSuccess();
    }
  }, [user, submitting, successMsg, mode, onSuccess]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setLocalError(null);
    setLocalErrorCode(null);
    setSuccessMsg(null);
    clearAuthError();
    onModeChange?.(next);
  };

  const applyError = (msg: string, code?: string) => {
    setLocalError(msg);
    setLocalErrorCode(code || null);
  };

  const handleCopyHostname = async () => {
    if (!hostname) return;
    try {
      await navigator.clipboard.writeText(hostname);
      setCopiedHost(true);
      window.setTimeout(() => setCopiedHost(false), 1800);
    } catch {
      setCopiedHost(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalErrorCode(null);
    setSuccessMsg(null);

    const validationErr = validateLoginForm(email, password);
    if (validationErr) {
      applyError(validationErr);
      return;
    }

    setSubmitting(true);
    const res = await signInWithEmail(email, password);
    setSubmitting(false);

    if (!res.ok) {
      applyError(res.error || 'تعذر تسجيل الدخول.', res.code);
      return;
    }
    onSuccess();
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalErrorCode(null);
    setSuccessMsg(null);

    const validationErr = validateSignupForm({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });
    if (validationErr) {
      applyError(validationErr);
      return;
    }

    setSubmitting(true);
    const res = await signUpWithEmail({ fullName, username, email, password });
    setSubmitting(false);

    if (!res.ok) {
      applyError(res.error || 'تعذر إنشاء الحساب.', res.code);
      return;
    }

    if (res.needsVerification) {
      setSuccessMsg(
        'تم إنشاء حسابك وإرسال رابط تفعيل إلى بريدك الإلكتروني. سيتم نقلك الآن، وتذكّر تأكيد بريدك لتفعيل الحفظ السحابي.'
      );
      window.setTimeout(() => onSuccess(), 1300);
    } else {
      onSuccess();
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalErrorCode(null);
    setSuccessMsg(null);

    const validationErr = validateForgotForm(email);
    if (validationErr) {
      applyError(validationErr);
      return;
    }

    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);

    if (!res.ok) {
      applyError(res.error || 'تعذر إرسال رابط إعادة تعيين كلمة المرور.', res.code);
      return;
    }

    setSuccessMsg(
      'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني. يرجى تفقد صندوق الوارد أو الرسائل غير المرغوب فيها.'
    );
  };

  const handleGoogle = async () => {
    setLocalError(null);
    setLocalErrorCode(null);
    setSuccessMsg(null);
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (!res.ok) {
      applyError(res.error || 'تعذر تسجيل الدخول عبر Google.', res.code);
      return;
    }
    onSuccess();
  };

  const handleGoogleRedirect = async () => {
    setLocalError(null);
    setLocalErrorCode(null);
    setSubmitting(true);
    const res = await signInWithGoogleRedirect();
    if (!res.ok) {
      setSubmitting(false);
      applyError(res.error || 'تعذر بدء تسجيل الدخول عبر إعادة التوجيه.', res.code);
    }
  };

  const displayError = localError || authError;
  const displayCode = localErrorCode || authErrorCode;
  const isUnauthorizedDomain = displayCode === 'auth/unauthorized-domain';
  const isPopupBlocked = displayCode === 'auth/popup-blocked';
  const isProviderDisabled = displayCode === 'auth/operation-not-allowed';

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden bg-[#03050a] px-4 py-10 text-[#f7f5f0] sm:px-6">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e5c57a]/[0.07] blur-[120px] sm:h-[600px] sm:w-[600px]"
      />

      <div className="fixed right-4 top-4 z-30 sm:right-8 sm:top-6">
        <button
          type="button"
          onClick={onBack}
          className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium text-[#d5dce8]/85 transition-colors hover:border-[#e5c57a]/40 hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>رجوع</span>
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[460px]"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-13 w-13 items-center justify-center rounded-2xl border border-[#e5c57a]/40 bg-[radial-gradient(circle_at_30%_25%,rgba(255,244,216,0.24),rgba(232,201,125,0.1)_60%,rgba(10,18,40,0.65))] shadow-[0_10px_30px_rgba(0,0,0,0.45),0_0_24px_rgba(232,201,125,0.2)]">
            <Sparkles className="h-5 w-5 text-[#e5c57a]" />
          </div>
          <span
            dir="ltr"
            className="font-display-en text-sm font-semibold tracking-[0.26em] text-[#e5c57a]/90"
          >
            LUMORA
          </span>
          <span className="mt-0.5 text-[11px] opacity-60">Every Moment Deserves Magic.</span>
        </div>

        <GlassCard className="p-6 sm:p-8">
          {redirectNotice && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#e5c57a]/35 bg-[#e5c57a]/10 px-3.5 py-2.5 text-right text-xs leading-relaxed text-[#fff4d8]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
              <span>{redirectNotice}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="mb-6 text-center">
                <h1
                  dir="ltr"
                  className="font-display-en text-silver-warm text-2xl font-semibold tracking-[0.03em] sm:text-3xl"
                >
                  {mode === 'login'
                    ? 'Welcome Back'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Reset Password'}
                </h1>
                <p className="mt-1.5 text-xs font-light text-[#d5dce8]/70 sm:text-sm">
                  {mode === 'login'
                    ? 'سجّل دخولك لحفظ معايداتك وإدارة روابطك الخاصة.'
                    : mode === 'signup'
                      ? 'أنشئ حسابك الجديد لبدء صناعة تجارب وهدايا LUMORA.'
                      : 'أدخل بريدك الإلكتروني وسنرسل لك رابط استعادة كلمة المرور.'}
                </p>
              </div>

              {displayError && (
                <div
                  role="alert"
                  className="mb-4 space-y-2.5 rounded-2xl border border-red-400/35 bg-red-500/12 p-3.5 text-right text-xs leading-relaxed text-red-100"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                    <div className="space-y-1 min-w-0">
                      <p>{displayError}</p>
                      {displayCode && (
                        <p dir="ltr" className="text-right font-mono text-[10px] text-red-200/75">
                          {displayCode}
                        </p>
                      )}
                    </div>
                  </div>

                  {isUnauthorizedDomain && hostname && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                      <code dir="ltr" className="truncate text-[11px] text-[#fff4d8]">
                        {hostname}
                      </code>
                      <button
                        type="button"
                        onClick={() => void handleCopyHostname()}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-[#e5c57a]/40 bg-[#e5c57a]/15 px-3 text-[11px] font-medium text-[#fff4d8]"
                      >
                        {copiedHost ? (
                          <Check className="h-3 w-3 text-[#e5c57a]" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#e5c57a]" />
                        )}
                        <span>{copiedHost ? 'تم النسخ' : 'نسخ النطاق'}</span>
                      </button>
                    </div>
                  )}

                  {isPopupBlocked && (
                    <button
                      type="button"
                      onClick={() => void handleGoogleRedirect()}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c57a]/45 bg-[#e5c57a]/18 px-3.5 text-[11px] font-medium text-[#fff4d8]"
                    >
                      <ExternalLink className="h-3 w-3 text-[#e5c57a]" />
                      <span>المتابعة عبر إعادة التوجيه</span>
                    </button>
                  )}

                  {isProviderDisabled && (
                    <p className="rounded-xl border border-amber-300/20 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-100">
                      المشروع المرتبط حالياً: <code dir="ltr">gen-lang-client-0796577041</code> — افتح
                      Authentication ← Sign-in method ← Email/Password ثم فعّله.
                    </p>
                  )}
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#e5c57a]/40 bg-[#e5c57a]/12 p-3.5 text-right text-xs leading-relaxed text-[#fff4d8]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
                  <span>{successMsg}</span>
                </div>
              )}

              {mode === 'login' && (
                <form onSubmit={(e) => void handleLogin(e)} className="space-y-4 text-right" noValidate>
                  <InputField label="البريد الإلكتروني" icon={Mail}>
                    <input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="editor-input pr-10 text-left"
                    />
                  </InputField>

                  <InputField label="كلمة المرور" icon={Lock}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="editor-input pl-10 pr-10 text-left"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#d5dce8]/55 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </InputField>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="cursor-pointer text-[#e5c57a]/90 transition-colors hover:text-[#fff4d8]"
                    >
                      نسيت كلمة المرور؟
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="cursor-pointer text-[#d5dce8]/75 transition-colors hover:text-white"
                    >
                      إنشاء حساب جديد
                    </button>
                  </div>

                  <GlassButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="w-full justify-center"
                  >
                    <span>{submitting ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}</span>
                  </GlassButton>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={(e) => void handleSignup(e)} className="space-y-3.5 text-right" noValidate>
                  <InputField label="الاسم الكامل" icon={UserIcon}>
                    <input
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: علي أحمد"
                      className="editor-input pr-10"
                    />
                  </InputField>

                  <InputField label="اسم المستخدم" icon={Sparkles}>
                    <input
                      type="text"
                      dir="ltr"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ali_2027"
                      className="editor-input pr-10 text-left"
                    />
                  </InputField>

                  <InputField label="البريد الإلكتروني" icon={Mail}>
                    <input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="editor-input pr-10 text-left"
                    />
                  </InputField>

                  <InputField label="كلمة المرور" icon={Lock}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="6 أحرف على الأقل"
                      className="editor-input pl-10 pr-10 text-left"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#d5dce8]/55 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </InputField>

                  <InputField label="تأكيد كلمة المرور" icon={KeyRound}>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="أعد كتابة كلمة المرور"
                      className="editor-input pl-10 pr-10 text-left"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((s) => !s)}
                      aria-label={showConfirm ? 'إخفاء التأكيد' : 'إظهار التأكيد'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#d5dce8]/55 hover:text-white"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </InputField>

                  <div className="pt-1">
                    <GlassButton
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitting}
                      className="w-full justify-center"
                    >
                      <span>{submitting ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب'}</span>
                    </GlassButton>
                  </div>

                  <p className="text-center text-xs text-[#d5dce8]/68">
                    لديك حساب بالفعل؟{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="cursor-pointer font-medium text-[#e5c57a] hover:text-[#fff4d8]"
                    >
                      تسجيل الدخول
                    </button>
                  </p>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={(e) => void handleForgot(e)} className="space-y-4 text-right" noValidate>
                  <InputField label="البريد الإلكتروني" icon={Mail}>
                    <input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="editor-input pr-10 text-left"
                    />
                  </InputField>

                  <GlassButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="w-full justify-center"
                  >
                    <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال رابط الاستعادة'}</span>
                  </GlassButton>

                  <p className="text-center text-xs text-[#d5dce8]/68">
                    تذكرت كلمة المرور؟{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="cursor-pointer font-medium text-[#e5c57a] hover:text-[#fff4d8]"
                    >
                      العودة لتسجيل الدخول
                    </button>
                  </p>
                </form>
              )}

              {mode !== 'forgot' && (
                <div className="mt-5">
                  <div className="my-4 flex items-center gap-3 text-[11px] text-[#d5dce8]/45">
                    <div className="h-px flex-1 bg-white/10" />
                    <span>أو المتابعة عبر Google</span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleGoogle()}
                    className="ios-glass-subtle flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full text-xs font-medium text-[#f7f5f0] transition-all hover:border-[#e5c57a]/45 disabled:opacity-50"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 5.04c1.73 0 3.29.6 4.52 1.77l3.38-3.38C17.85 1.54 15.17.5 12 .5 7.36.5 3.36 3.16 1.4 7.03l3.94 3.06C6.28 7.26 8.91 5.04 12 5.04z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.88 3.01c2.26-2.09 3.54-5.17 3.54-8.83z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.34 14.09c-.24-.71-.38-1.47-.38-2.26 0-.79.14-1.55.38-2.26L1.4 6.51C.51 8.28 0 10.27 0 12.33c0 2.06.51 4.05 1.4 5.82l3.94-3.06z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96L1.33 17.34C3.28 21.22 7.31 24 12 24z"
                      />
                    </svg>
                    <span>المتابعة بحساب Google</span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleGoogleRedirect()}
                    className="mt-2.5 w-full cursor-pointer text-center text-[11px] font-light text-[#d5dce8]/55 underline underline-offset-4 transition-colors hover:text-[#e5c57a] disabled:opacity-40"
                  >
                    واجهت مشكلة في النافذة المنبثقة؟ الدخول عبر إعادة التوجيه
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </GlassCard>

        <div className="mt-6 flex flex-col items-center gap-1 text-center text-[11px] opacity-65">
          <p dir="ltr">© 2026 LUMORA. All Rights Reserved.</p>
          <p>
            Designed &amp; Developed by <span className="font-semibold text-[#e5c57a]">Mustafa Nazim</span> — مصطفى ناظم
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function InputField({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: typeof Mail;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-[#d5dce8]/80">{label}</span>
      <div className="relative">
        <Icon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#e5c57a]/75" />
        {children}
      </div>
    </label>
  );
}
