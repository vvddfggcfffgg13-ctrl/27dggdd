import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Clock,
  Copy,
  CopyPlus,
  Edit3,
  Eye,
  Gift,
  LogIn,
  LogOut,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Trees,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { getOccasionById } from '../../data/occasions';
import {
  deleteGreeting,
  duplicateGreeting,
  listMyGreetings,
  setGreetingArchived,
  setGreetingStatus,
} from '../../lib/greetingsService';
import { formatUnlockArabic } from '../../lib/serverTime';
import { isGiftTreeMeta } from '../../types/giftTree';
import { TEMPLATE_PRESETS, type GreetingMeta, type GreetingStatus } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { ShareModal } from './ShareModal';
import { SiteFooter } from './SiteFooter';

interface DashboardPageProps {
  onBackHome: () => void;
  onCreateNew: () => void;
  onCreateTree?: () => void;
  onOpenAccount: () => void;
  onOpenAbout?: () => void;
  onOpenLogin: () => void;
  onEditGreeting: (id: string) => void;
  onEditTree?: (id: string) => void;
  onPreviewGreeting: (id: string) => void;
  onOpenPublicLink: (id: string) => void;
}

type FilterKey = 'all' | 'trees' | GreetingStatus | 'archived';

export function DashboardPage({
  onBackHome,
  onCreateNew,
  onCreateTree,
  onOpenAccount,
  onOpenAbout,
  onOpenLogin,
  onEditGreeting,
  onEditTree,
  onPreviewGreeting,
  onOpenPublicLink,
}: DashboardPageProps) {
  const { user, authReady, authError, signOut } = useAuth();
  const { t, isArabic } = usePreferences();
  const [greetings, setGreetings] = useState<GreetingMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [shareItem, setShareItem] = useState<GreetingMeta | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const STATUS_LABEL: Record<GreetingStatus, string> = {
    draft: t('مسودة', 'Draft'),
    scheduled: t('مجدولة', 'Scheduled'),
    published: t('منشورة', 'Published'),
    expired: t('منتهية', 'Expired'),
  };

  const FILTER_TABS: { key: FilterKey; label: string }[] = [
    { key: 'all', label: t('الكل', 'All') },
    { key: 'trees', label: t('أشجار الهدايا', 'Gift Trees') },
    { key: 'published', label: t('منشورة', 'Published') },
    { key: 'scheduled', label: t('مجدولة', 'Scheduled') },
    { key: 'draft', label: t('مسودات', 'Drafts') },
    { key: 'expired', label: t('منتهية', 'Expired') },
    { key: 'archived', label: t('الأرشيف', 'Archived') },
  ];

  const loadList = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listMyGreetings();
      setGreetings(items);
    } catch {
      setError(t('تعذر تحميل هداياك حالياً. يرجى المحاولة مرة أخرى.', 'Could not load your gifts right now.'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  useEffect(() => {
    if (authReady && user) {
      void loadList();
    }
  }, [authReady, user, loadList]);

  const stats = useMemo(() => {
    const active = greetings.filter((g) => !g.archived);
    return {
      total: active.length,
      published: active.filter((g) => g.status === 'published').length,
      scheduled: active.filter((g) => g.status === 'scheduled').length,
      views: greetings.reduce((sum, g) => sum + (g.viewsCount || 0), 0),
      interactions: greetings.reduce((sum, g) => sum + (g.interactionsCount || 0), 0),
    };
  }, [greetings]);

  const handleTogglePublish = async (item: GreetingMeta) => {
    const nextStatus: GreetingStatus =
      item.status === 'draft'
        ? item.openMode === 'scheduled'
          ? 'scheduled'
          : 'published'
        : 'draft';
    setBusyId(item.id);
    try {
      await setGreetingStatus(item.id, nextStatus);
      await loadList();
    } catch {
      setError(t('تعذر تحديث حالة الهدية.', 'Could not update gift status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (item: GreetingMeta) => {
    setBusyId(item.id);
    setError(null);
    try {
      await duplicateGreeting(item.id);
      await loadList();
    } catch {
      setError(t('تعذر نسخ هذه الهدية.', 'Could not duplicate this gift.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleArchive = async (item: GreetingMeta) => {
    setBusyId(item.id);
    setError(null);
    try {
      await setGreetingArchived(item.id, !item.archived);
      await loadList();
    } catch {
      setError(t('تعذر تحديث الأرشيف.', 'Could not update archive status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGreeting(id);
      setConfirmDeleteId(null);
      setGreetings((prev) => prev.filter((g) => g.id !== id));
    } catch {
      setError(t('تعذر حذف الهدية.', 'Could not delete gift.'));
    }
  };

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/g/${id}`);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const filtered = greetings.filter((g) => {
    if (filter === 'archived') return Boolean(g.archived);
    if (g.archived) return false;
    if (filter === 'trees') return isGiftTreeMeta(g);
    if (filter === 'all') return true;
    return g.status === filter;
  });

  const shareOccasion = shareItem ? getOccasionById(shareItem.occasionId) : undefined;

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />

      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#03050a]/65 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm opacity-80 hover:opacity-100 whitespace-nowrap shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
            <span>{t('الرئيسية', 'Home')}</span>
          </button>

          <h1 className="text-base font-semibold sm:text-lg">
            {t('لحظاتي · My Moments', 'My Moments')}
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  aria-label={t('حسابي', 'Account')}
                  className="ios-glass-subtle flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs hover:border-[#e5c57a]/45"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span className="hidden sm:inline">{t('حسابي', 'Account')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label={t('تسجيل الخروج', 'Sign out')}
                  className="ios-glass-subtle flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs opacity-75 hover:opacity-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('خروج', 'Logout')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {!user ? (
          <GlassCard className="mx-auto max-w-md p-8 text-center">
            <h2 className="text-xl font-semibold">{t('سجّل دخولك لإدارة هداياك', 'Sign in to manage your gifts')}</h2>
            <p className="mt-3 text-sm font-light leading-relaxed opacity-75">
              {t(
                'يتم حفظ هداياك وروابطها وإعدادات موعد الفتح بشكل آمن ومرتبط بحسابك فقط.',
                'Your gifts, links, and schedules are securely linked to your account.'
              )}
            </p>
            {authError && (
              <p className="mt-4 rounded-xl bg-red-500/15 p-3 text-xs text-red-200">{authError}</p>
            )}
            <div className="mt-6">
              <GlassButton variant="primary" size="lg" onClick={onOpenLogin}>
                <LogIn className="h-4 w-4" />
                <span>{t('تسجيل الدخول / إنشاء حساب', 'Sign In / Sign Up')}</span>
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <>
            {/* Stats Dashboard Strip */}
            <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: t('إجمالي الهدايا', 'Total Gifts'), value: stats.total },
                { label: t('منشورة', 'Published'), value: stats.published },
                { label: t('مجدولة', 'Scheduled'), value: stats.scheduled },
                { label: t('المشاهدات', 'Views'), value: stats.views },
                { label: t('التفاعلات', 'Interactions'), value: stats.interactions },
              ].map((stat) => (
                <GlassCard key={stat.label} className="p-4 text-center">
                  <p className="text-2xl font-bold tabular-nums text-[#e5c57a]">{stat.value}</p>
                  <p className="mt-1 text-[11px] opacity-65">{stat.label}</p>
                </GlassCard>
              ))}
            </div>

            {/* Header Controls */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-white/[0.05] p-1">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filter === tab.key
                        ? 'bg-[#e5c57a] text-[#05080f]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onCreateTree && (
                  <GlassButton variant="secondary" size="md" onClick={onCreateTree}>
                    <Trees className="h-4 w-4 text-[#e5c57a]" />
                    <span>{t('شجرة هدايا جديدة', 'New Gift Tree')}</span>
                  </GlassButton>
                )}
                <GlassButton variant="primary" size="md" onClick={onCreateNew}>
                  <Plus className="h-4 w-4" />
                  <span>{t('إنشاء هدية جديدة', 'New Gift')}</span>
                </GlassButton>
              </div>
            </div>

            {error && (
              <div className="mb-6 rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-20 text-center text-sm opacity-65">
                {t('جارٍ تحميل لحظاتك...', 'Loading your moments...')}
              </div>
            ) : filtered.length === 0 ? (
              <GlassCard className="mx-auto max-w-lg p-10 text-center">
                <p className="text-lg font-medium">
                  {filter === 'archived'
                    ? t('الأرشيف فارغ حالياً', 'Archive is empty')
                    : t('لا توجد هدايا هنا بعد', 'No gifts here yet')}
                </p>
                <p className="mt-2 text-sm font-light opacity-68">
                  {t(
                    'ابدأ بصناعة أول هدية تفاعلية وحدد موعد فتحها وشارك رابطها الخاص.',
                    'Create your first interactive gift, set its schedule, and share its link.'
                  )}
                </p>
                {filter !== 'archived' && (
                  <div className="mt-6">
                    <GlassButton variant="primary" size="md" onClick={onCreateNew}>
                      <Plus className="h-4 w-4" />
                      <span>{t('إنشاء هدية', 'Create Gift')}</span>
                    </GlassButton>
                  </div>
                )}
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item, idx) => {
                  const tpl = TEMPLATE_PRESETS[item.templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
                  const occ = getOccasionById(item.occasionId);
                  const isTree = isGiftTreeMeta(item);
                  const isBusy = busyId === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                    >
                      <GlassCard className="flex h-full flex-col overflow-hidden p-4">
                        <div
                          className="mb-4 flex h-24 items-end justify-between rounded-[18px] border border-white/12 p-3.5"
                          style={{ background: tpl.previewGradient }}
                        >
                          <div>
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: tpl.accent }}>
                              {isTree ? (
                                <Trees className="h-3.5 w-3.5" />
                              ) : occ?.emoji ? (
                                <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                              ) : (
                                <Gift className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {STATUS_LABEL[item.status]} · {isTree ? t('شجرة هدايا', 'Gift Tree') : (isArabic ? occ?.labelAr : occ?.labelEn) || t('هدية', 'Gift')}
                              </span>
                            </p>
                            <p className="text-[11px] opacity-80" style={{ color: tpl.textPrimary }}>
                              {isTree ? t('تفاعلية بالصناديق', 'Interactive Tree') : (isArabic ? tpl.name : tpl.nameEn)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs tabular-nums text-white/85">
                            <span className="inline-flex items-center gap-1" title={t('المشاهدات', 'Views')}>
                              <Eye className="h-3.5 w-3.5" />
                              {item.viewsCount}
                            </span>
                            <span className="inline-flex items-center gap-1" title={t('التفاعلات', 'Interactions')}>
                              <Sparkles className="h-3 w-3 text-[#e5c57a]" />
                              {item.interactionsCount || 0}
                            </span>
                          </div>
                        </div>

                        <h3 className="truncate text-base font-semibold">{item.title}</h3>
                        {item.recipientName && (
                          <p className="mt-0.5 text-xs text-[#e5c57a]/88">
                            {isTree ? t('باسم:', 'For:') : t('إلى:', 'To:')} {item.recipientName}
                          </p>
                        )}
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] opacity-60">
                          <Clock className="h-3 w-3 text-[#e5c57a]/70" />
                          <span>
                            {item.openMode === 'immediate'
                              ? t('متاحة للفتح فوراً', 'Opens immediately')
                              : formatUnlockArabic(item.unlockAtMs, item.timezone)}
                          </span>
                        </p>

                        {/* Primary Actions */}
                        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3.5">
                          <button
                            type="button"
                            onClick={() => onPreviewGreeting(item.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] hover:border-[#e5c57a]/45"
                          >
                            <Eye className="h-3 w-3" />
                            <span>{t('معاينة', 'Preview')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              isTree && onEditTree ? onEditTree(item.id) : onEditGreeting(item.id)
                            }
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] hover:border-[#e5c57a]/45"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>{t('تعديل', 'Edit')}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDuplicate(item)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] hover:border-[#e5c57a]/45 disabled:opacity-50"
                          >
                            <CopyPlus className="h-3 w-3" />
                            <span>{t('تكرار', 'Clone')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopy(item.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] hover:border-[#e5c57a]/45"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedId === item.id ? t('نُسخ', 'Copied') : t('رابط', 'Link')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setShareItem(item)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] text-[#e5c57a] hover:border-[#e5c57a]/55"
                          >
                            <Share2 className="h-3 w-3" />
                            <span>{t('مشاركة', 'Share')}</span>
                          </button>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleTogglePublish(item)}
                              className="cursor-pointer opacity-70 underline underline-offset-4 hover:opacity-100"
                            >
                              {item.status === 'draft'
                                ? t('نشر', 'Publish')
                                : t('تحويل لمسودة', 'Unpublish')}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleArchive(item)}
                              className="inline-flex cursor-pointer items-center gap-1 opacity-70 hover:opacity-100"
                            >
                              {item.archived ? <ArchiveRestore className="h-3 w-3" /> : <Archive className="h-3 w-3" />}
                              <span>{item.archived ? t('استعادة', 'Restore') : t('أرشفة', 'Archive')}</span>
                            </button>
                          </div>

                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleDelete(item.id)}
                                className="cursor-pointer font-medium text-red-300 hover:text-red-200"
                              >
                                {t('تأكيد الحذف', 'Confirm')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer opacity-60 hover:opacity-100"
                              >
                                {t('إلغاء', 'Cancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={t('حذف الهدية', 'Delete gift')}
                              className="inline-flex cursor-pointer items-center gap-1 text-red-300/75 hover:text-red-200"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{t('حذف', 'Delete')}</span>
                            </button>
                          )}
                        </div>
                      </GlassCard>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <ShareModal
        isOpen={shareItem !== null}
        greetingId={shareItem?.id || ''}
        title={shareItem?.title || ''}
        recipientName={shareItem?.recipientName}
        occasionLabel={
          shareItem && isGiftTreeMeta(shareItem)
            ? t('شجرة هدايا تفاعلية', 'Interactive Gift Tree')
            : shareItem?.customOccasion ||
              (shareOccasion ? (isArabic ? shareOccasion.labelAr : shareOccasion.labelEn) : undefined)
        }
        onClose={() => setShareItem(null)}
        onOpenGreeting={onOpenPublicLink}
      />
      <SiteFooter
        compact
        onOpenAbout={onOpenAbout}
      />
    </div>
  );
}
