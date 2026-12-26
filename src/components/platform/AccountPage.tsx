import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { listMyGreetings } from '../../lib/greetingsService';
import type { GreetingMeta } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';

interface AccountPageProps {
  onBackHome: () => void;
  onOpenDashboard: () => void;
  onCreateNew: () => void;
  onOpenLogin: () => void;
}

export function AccountPage({
  onBackHome,
  onOpenDashboard,
  onCreateNew,
  onOpenLogin,
}: AccountPageProps) {
  const { user, profile, authReady, resendVerificationEmail, refreshUser, signOut } = useAuth();
  const [greetings, setGreetings] = useState<GreetingMeta[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authReady || !user) return;
    setLoadingList(true);
    listMyGreetings()
      .then((items) => setGreetings(items))
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, [authReady, user]);

  const handleResend = async () => {
    setBusy(true);
    setMsg(null);
    const res = await resendVerificationEmail();
    setBusy(false);
    setMsg(
      res.ok
        ? { type: 'ok', text: 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني.' }
        : { type: 'err', text: res.error || 'تعذر إرسال رابط التفعيل.' }
    );
  };

  const handleRefreshVerification = async () => {
    setBusy(true);
    setMsg(null);
    const refreshed = await refreshUser();
    setBusy(false);
    setMsg(
      refreshed?.emailVerified
        ? { type: 'ok', text: 'تم التحقق من بريدك الإلكتروني بنجاح ✨' }
        : { type: 'err', text: 'لم يتم تأكيد البريد بعد. اضغط الرابط المرسل إلى بريدك ثم أعد المحاولة.' }
    );
  };

  const handleLogout = async () => {
    await signOut();
    onBackHome();
  };

  const displayName = profile?.displayName || user?.displayName || 'مستخدم';
  const initials = displayName.trim().slice(0, 1).toUpperCase();

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#03050a]/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#d5dce8]/80 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرئيسية</span>
          </button>
          <h1 className="text-base font-semibold text-[#f7f5f0]">حسابي</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
        {!user ? (
          <GlassCard className="mx-auto max-w-md p-8 text-center">
            <h2 className="text-xl font-semibold text-[#f7f5f0]">لم تسجّل دخولك بعد</h2>
            <p className="mt-2.5 text-sm font-light text-[#d5dce8]/72">
              سجّل دخولك لإدارة حسابك ومعايداتك المحفوظة.
            </p>
            <div className="mt-6">
              <GlassButton variant="primary" size="lg" onClick={onOpenLogin}>
                <span>تسجيل الدخول</span>
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-6 text-right">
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

            {/* Profile Card */}
            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#e5c57a]/45 bg-[radial-gradient(circle_at_30%_30%,rgba(232,201,125,0.32),rgba(12,24,54,0.9))] flex items-center justify-center text-xl font-semibold text-[#fff4d8]">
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
                    <h2 className="truncate text-xl font-semibold text-[#f7f5f0]">
                      {displayName}
                    </h2>
                    {profile?.username && (
                      <p dir="ltr" className="text-right text-xs text-[#e5c57a]/85">
                        @{profile.username}
                      </p>
                    )}
                    <p
                      dir="ltr"
                      className="mt-1 inline-flex items-center gap-1.5 text-xs font-light text-[#d5dce8]/70"
                    >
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
                  <span>{user.emailVerified ? 'بريد موثّق' : 'بانتظار التفعيل'}</span>
                </span>
              </div>

              {!user.emailVerified && (
                <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                  <p>
                    لحماية بياناتك وبيانات الآخرين، يتطلب الحفظ في قاعدة البيانات تأكيد البريد الإلكتروني أولاً.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleResend()}
                      className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#fff4d8] disabled:opacity-50"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#e5c57a]" />
                      <span>إعادة إرسال رابط التفعيل</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRefreshVerification()}
                      className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#d5dce8] disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>تحديث حالة التحقق</span>
                    </button>
                  </div>
                </div>
              )}
            </GlassCard>

            {/* My Greetings Summary */}
            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#f7f5f0]">معايداتي</h3>
                  <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
                    {loadingList
                      ? 'جارٍ تحميل إحصائياتك...'
                      : `لديك ${greetings.length} ${greetings.length === 1 ? 'معايدة محفوظة' : 'معايدات محفوظة'} مرتبطة بحسابك فقط.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium text-[#f7f5f0] hover:border-[#e5c57a]/45"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#e5c57a]" />
                    <span>إدارة معايداتي</span>
                  </button>
                  <GlassButton variant="primary" size="sm" onClick={onCreateNew}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>معايدة جديدة</span>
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
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
