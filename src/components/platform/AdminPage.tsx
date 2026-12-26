import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Flag,
  Layers,
  Lock,
  Palette,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { OCCASIONS } from '../../data/occasions';
import {
  listReportsForAdmin,
  updateReportStatus,
  type ContentReportRecord,
} from '../../lib/greetingsService';
import { TEMPLATE_LIST } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { SiteFooter } from './SiteFooter';

interface AdminPageProps {
  onBackHome: () => void;
  onOpenLogin: () => void;
}

type AdminTab = 'overview' | 'templates' | 'occasions' | 'reports' | 'health';

export function AdminPage({ onBackHome, onOpenLogin }: AdminPageProps) {
  const { user, authReady } = useAuth();
  const { t, isArabic } = usePreferences();

  const [checkingClaim, setCheckingClaim] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [reports, setReports] = useState<ContentReportRecord[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [health, setHealth] = useState<{ apiTimeOk: boolean; serverTimeIso?: string } | null>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      setCheckingClaim(false);
      return;
    }
    let cancelled = false;
    user
      .getIdTokenResult(true)
      .then((res) => {
        if (!cancelled) {
          setIsAdmin(res.claims.admin === true);
          setCheckingClaim(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsAdmin(false);
          setCheckingClaim(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!isAdmin) return;
    setLoadingReports(true);
    listReportsForAdmin()
      .then(setReports)
      .catch(() => {})
      .finally(() => setLoadingReports(false));

    fetch('/api/time')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.serverTimeIso) {
          setHealth({ apiTimeOk: true, serverTimeIso: data.serverTimeIso });
        } else {
          setHealth({ apiTimeOk: false });
        }
      })
      .catch(() => setHealth({ apiTimeOk: false }));
  }, [isAdmin]);

  const handleReportStatus = async (id: string, next: ContentReportRecord['status']) => {
    try {
      await updateReportStatus(id, next);
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: next } : r)));
    } catch {
      // handled silently
    }
  };

  if (checkingClaim) {
    return (
      <div className="moments-page relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] text-[#f7f5f0]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />
        <p className="relative z-10 text-sm opacity-70">{t('جاري التحقق من الصلاحيات...', 'Checking permissions...')}</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="moments-page relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] px-6 text-center text-[#f7f5f0]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />
        <GlassCard className="relative z-10 max-w-md p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/12 text-amber-300">
            {user ? <ShieldAlert className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
          </div>
          <h1 className="text-xl font-semibold">
            {t('لوحة الإدارة محمية', 'Protected Admin Console')}
          </h1>
          <p className="mt-3 text-xs leading-relaxed opacity-75">
            {user
              ? t(
                  'حسابك الحالي لا يملك صلاحية المشرف (custom claim: admin = true). يتم فرض هذه الحماية من قواعد خادم Firestore ولا يمكن تجاوزها من المتصفح.',
                  'Your account does not hold the admin custom claim (admin: true). Access is strictly enforced by Firestore security rules.'
                )
              : t(
                  'يرجى تسجيل الدخول بحساب مشرف مخوّل للوصول إلى لوحة إدارة منصة MOMENTS.',
                  'Please sign in with an authorized administrator account.'
                )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <GlassButton variant="secondary" size="sm" onClick={onBackHome}>
              <ArrowRight className="h-4 w-4" />
              <span>{t('العودة للمنصة', 'Back Home')}</span>
            </GlassButton>
            {!user && (
              <GlassButton variant="primary" size="sm" onClick={onOpenLogin}>
                <span>{t('تسجيل الدخول', 'Sign In')}</span>
              </GlassButton>
            )}
          </div>
        </GlassCard>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Layers }[] = [
    { id: 'overview', label: t('نظرة عامة', 'Overview'), icon: ShieldCheck },
    { id: 'templates', label: t('القوالب', 'Templates'), icon: Palette },
    { id: 'occasions', label: t('المناسبات', 'Occasions'), icon: Layers },
    { id: 'reports', label: t('البلاغات', 'Reports'), icon: Flag },
    { id: 'health', label: t('صحة المنصة', 'Health'), icon: Activity },
  ];

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />

      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#040710]/78 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs opacity-80 hover:opacity-100"
          >
            <ArrowRight className="h-4 w-4" />
            <span>{t('المنصة', 'Platform')}</span>
          </button>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#e5c57a]">
            <ShieldCheck className="h-4 w-4" />
            <span>{t('إدارة MOMENTS', 'MOMENTS Admin')}</span>
          </span>
          <div className="w-16" />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-8">
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium ${
                  active
                    ? 'bg-[#e5c57a] text-[#05080f]'
                    : 'ios-glass-subtle opacity-75 hover:opacity-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <GlassCard className="p-5">
              <p className="text-xs opacity-65">{t('القوالب المفعّلة', 'Active Templates')}</p>
              <p className="mt-2 text-3xl font-bold text-[#e5c57a]">{TEMPLATE_LIST.length}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs opacity-65">{t('المناسبات المدعومة', 'Supported Occasions')}</p>
              <p className="mt-2 text-3xl font-bold text-[#e5c57a]">{OCCASIONS.length}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs opacity-65">{t('بلاغات مفتوحة', 'Open Reports')}</p>
              <p className="mt-2 text-3xl font-bold text-[#e5c57a]">
                {reports.filter((r) => r.status === 'open').length}
              </p>
            </GlassCard>
          </div>
        )}

        {tab === 'templates' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_LIST.map((tpl) => (
              <GlassCard key={tpl.id} className="p-4">
                <div className="mb-2 h-14 rounded-xl" style={{ background: tpl.previewGradient }} />
                <p className="text-sm font-semibold">{isArabic ? tpl.name : tpl.nameEn}</p>
                <p className="text-[11px] opacity-60">
                  {tpl.layoutKind} · {tpl.openingStyle}
                </p>
              </GlassCard>
            ))}
          </div>
        )}

        {tab === 'occasions' && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {OCCASIONS.map((occ) => (
              <GlassCard key={occ.id} className="p-4 text-center">
                <UnifiedEmoji emoji={occ.emoji} className="text-2xl" />
                <p className="mt-1.5 text-xs font-medium">{isArabic ? occ.labelAr : occ.labelEn}</p>
              </GlassCard>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <GlassCard className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">{t('قائمة البلاغات', 'Moderation Queue')}</h2>
              <button
                type="button"
                onClick={() => {
                  setLoadingReports(true);
                  listReportsForAdmin()
                    .then(setReports)
                    .catch(() => {})
                    .finally(() => setLoadingReports(false));
                }}
                className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs"
              >
                <RefreshCw className={`h-3 w-3 ${loadingReports ? 'animate-spin' : ''}`} />
                <span>{t('تحديث', 'Refresh')}</span>
              </button>
            </div>
            {reports.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-xs opacity-65">
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                <p>{t('لا توجد بلاغات حالياً.', 'No reports in queue.')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold">{rep.reason}</p>
                      <p className="opacity-65">Gift ID: {rep.greetingId}</p>
                      {rep.details && <p className="mt-1 opacity-75">{rep.details}</p>}
                    </div>
                    <select
                      value={rep.status}
                      onChange={(e) =>
                        void handleReportStatus(rep.id, e.target.value as ContentReportRecord['status'])
                      }
                      className="editor-input w-auto !py-1.5 !text-xs"
                    >
                      <option value="open">open</option>
                      <option value="reviewed">reviewed</option>
                      <option value="resolved">resolved</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        )}

        {tab === 'health' && (
          <GlassCard className="space-y-3 p-6 text-xs">
            <p className="text-sm font-semibold">{t('تشخيص الخادم والاتصال', 'Server & Connection Health')}</p>
            <p>
              /api/time:{' '}
              <span className={health?.apiTimeOk ? 'text-emerald-300' : 'text-amber-300'}>
                {health === null ? '...' : health.apiTimeOk ? `OK (${health.serverTimeIso})` : 'Unavailable'}
              </span>
            </p>
            <p className="opacity-70">
              {t(
                'تخزين الوسائط الخاص (Supabase moments-media) يعمل عبر Netlify Functions بعد ضبط SUPABASE_SERVICE_ROLE_KEY في متغيرات بيئة Netlify.',
                'Private media storage (Supabase moments-media) operates via Netlify Functions once SUPABASE_SERVICE_ROLE_KEY is set in Netlify env vars.'
              )}
            </p>
          </GlassCard>
        )}
      </main>
      <SiteFooter compact />
    </div>
  );
}
