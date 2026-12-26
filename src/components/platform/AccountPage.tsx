import { useEffect, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { db } from '../../lib/firebase';
import { listMyGreetings } from '../../lib/greetingsService';
import type { GreetingMeta } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { SiteFooter } from './SiteFooter';

interface AccountPageProps {
  onBackHome: () => void;
  onOpenDashboard: () => void;
  onCreateNew: () => void;
  onOpenLogin: () => void;
  onOpenAdmin?: () => void;
  onOpenAbout?: () => void;
}

export function AccountPage({
  onBackHome,
  onOpenDashboard,
  onCreateNew,
  onOpenLogin,
  onOpenAdmin,
  onOpenAbout,
}: AccountPageProps) {
  const { user, profile, authReady, resendVerificationEmail, refreshUser, signOut } = useAuth();
  const { t } = usePreferences();
  const [greetings, setGreetings] = useState<GreetingMeta[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!authReady || !user) {
      setIsAdmin(false);
      return;
    }
    setEditName(profile?.displayName || user.displayName || '');
    setEditPhoto(user.photoURL || profile?.photoUrl || '');
    setLoadingList(true);
    listMyGreetings()
      .then((items) => setGreetings(items))
      .catch(() => {})
      .finally(() => setLoadingList(false));

    user
      .getIdTokenResult()
      .then((res) => setIsAdmin(res.claims.admin === true))
      .catch(() => setIsAdmin(false));
  }, [authReady, user, profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmedName = editName.trim().slice(0, 120);
    const trimmedPhoto = editPhoto.trim().slice(0, 600);
    if (trimmedPhoto && !trimmedPhoto.startsWith('https://')) {
      setMsg({ type: 'err', text: t('رابط الصورة يجب أن يبدأ بـ https://', 'Photo URL must start with https://') });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await updateProfile(user, {
        displayName: trimmedName || undefined,
        photoURL: trimmedPhoto || undefined,
      });
      if (user.emailVerified) {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: trimmedName || 'مستخدم',
          photoUrl: trimmedPhoto,
          updatedAt: serverTimestamp(),
        });
      }
      await refreshUser();
      setMsg({ type: 'ok', text: t('تم تحديث بيانات حسابك بنجاح.', 'Profile updated successfully.') });
    } catch {
      setMsg({ type: 'err', text: t('تعذر حفظ التعديلات على الحساب.', 'Could not save profile changes.') });
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setBusy(true);
    setMsg(null);
    const res = await resendVerificationEmail();
    setBusy(false);
    setMsg(
      res.ok
        ? { type: 'ok', text: t('تم إرسال رابط التفعيل إلى بريدك الإلكتروني.', 'Verification link sent.') }
        : { type: 'err', text: res.error || t('تعذر إرسال رابط التفعيل.', 'Failed to send verification link.') }
    );
  };

  const handleRefreshVerification = async () => {
    setBusy(true);
    setMsg(null);
    const refreshed = await refreshUser();
    setBusy(false);
    setMsg(
      refreshed?.emailVerified
        ? { type: 'ok', text: t('تم التحقق من بريدك الإلكتروني بنجاح.', 'Email verified successfully.') }
        : { type: 'err', text: t('لم يتم تأكيد البريد بعد. اضغط الرابط المرسل إلى بريدك ثم أعد المحاولة.', 'Email is not verified yet.') }
    );
  };

  const handleLogout = async () => {
    await signOut();
    onBackHome();
  };

  const displayName = profile?.displayName || user?.displayName || t('مستخدم', 'User');
  const initials = displayName.trim().slice(0, 1).toUpperCase();

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />

      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#03050a]/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm opacity-80 hover:opacity-100"
          >
            <ArrowRight className="h-4 w-4" />
            <span>{t('الرئيسية', 'Home')}</span>
          </button>
          <h1 className="text-base font-semibold">{t('حسابي', 'Account')}</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
        {!user ? (
          <GlassCard className="mx-auto max-w-md p-8 text-center">
            <h2 className="text-xl font-semibold">{t('لم تسجّل دخولك بعد', 'Not signed in yet')}</h2>
            <p className="mt-2.5 text-sm font-light opacity-72">
              {t('سجّل دخولك لإدارة حسابك وهداياك المحفوظة.', 'Sign in to manage your account and saved gifts.')}
            </p>
            <div className="mt-6">
              <GlassButton variant="primary" size="lg" onClick={onOpenLogin}>
                <span>{t('تسجيل الدخول', 'Sign In')}</span>
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-6">
            {msg && (
              <div
                role="alert"
                className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                  msg.type === 'ok'
                    ? 'border-[#e5c57a]/40 bg-[#e5c57a]/12 text-[#fff4d8]'
                    : 'border-red-400/35 bg-red-500/12 text-red-100'
                }`}
              >
                {msg.type === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                )}
                <span>{msg.text}</span>
              </div>
            )}

            {/* Profile Summary */}
            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e5c57a]/45 bg-[radial-gradient(circle_at_30%_30%,rgba(232,201,125,0.32),rgba(12,24,54,0.9))] text-xl font-semibold text-[#fff4d8]">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{initials || <UserIcon className="h-6 w-6" />}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-semibold">{displayName}</h2>
                    {profile?.username && (
                      <p dir="ltr" className="text-start text-xs text-[#e5c57a]/85">
                        @{profile.username}
                      </p>
                    )}
                    <p dir="ltr" className="mt-1 inline-flex items-center gap-1.5 text-xs font-light opacity-70">
                      <Mail className="h-3.5 w-3.5 text-[#e5c57a]/70" />
                      <span className="truncate">{user.email}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    user.emailVerified
                      ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                      : 'border-amber-400/35 bg-amber-500/12 text-amber-200'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{user.emailVerified ? t('بريد موثّق', 'Verified') : t('بانتظار التفعيل', 'Unverified')}</span>
                </span>
              </div>

              {!user.emailVerified && (
                <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                  <p>
                    {t(
                      'لحماية بياناتك وبيانات الآخرين، يتطلب الحفظ في قاعدة البيانات تأكيد البريد الإلكتروني أولاً.',
                      'Email verification is required before saving gifts to Firestore.'
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleResend()}
                      className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#fff4d8] disabled:opacity-50"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#e5c57a]" />
                      <span>{t('إعادة إرسال رابط التفعيل', 'Resend Email')}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRefreshVerification()}
                      className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{t('تحديث حالة التحقق', 'Refresh Status')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Edit Name & Photo Form */}
              <form onSubmit={handleSaveProfile} className="mt-6 space-y-3 border-t border-white/10 pt-5">
                <p className="text-xs font-semibold text-[#e5c57a]">
                  {t('تعديل الملف الشخصي', 'Edit Profile')}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="opacity-70">{t('الاسم الظاهر', 'Display Name')}</span>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="editor-input"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="opacity-70">{t('رابط الصورة الشخصية (HTTPS)', 'Photo URL (HTTPS)')}</span>
                    <input
                      type="url"
                      dir="ltr"
                      value={editPhoto}
                      onChange={(e) => setEditPhoto(e.target.value)}
                      placeholder="https://..."
                      className="editor-input"
                    />
                  </label>
                </div>
                <GlassButton type="submit" variant="secondary" size="sm" disabled={busy}>
                  <Save className="h-3.5 w-3.5" />
                  <span>{t('حفظ التعديلات', 'Save Changes')}</span>
                </GlassButton>
              </form>
            </GlassCard>

            {/* My Moments Summary */}
            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{t('لحظاتي · My Moments', 'My Moments')}</h3>
                  <p className="mt-1 text-xs font-light opacity-65">
                    {loadingList
                      ? t('جارٍ تحميل إحصائياتك...', 'Loading...')
                      : t(`لديك ${greetings.length} هدية محفوظة مرتبطة بحسابك فقط.`, `You have ${greetings.length} saved gifts linked to your account.`)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c57a]/45 px-4 text-xs font-medium text-[#e5c57a]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{t('لوحة الإدارة', 'Admin Console')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium hover:border-[#e5c57a]/45"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#e5c57a]" />
                    <span>{t('إدارة لحظاتي', 'Manage Moments')}</span>
                  </button>
                  <GlassButton variant="primary" size="sm" onClick={onCreateNew}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t('هدية جديدة', 'New Gift')}</span>
                  </GlassButton>
                </div>
              </div>
            </GlassCard>

            {/* Sign Out */}
            <div className="flex justify-center pt-2 sm:justify-end">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-6 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('تسجيل الخروج', 'Sign Out')}</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <SiteFooter compact onOpenAbout={onOpenAbout} />
    </div>
  );
}
