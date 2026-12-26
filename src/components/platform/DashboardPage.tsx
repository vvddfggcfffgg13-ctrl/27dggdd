import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Copy,
  Edit3,
  Eye,
  LogIn,
  LogOut,
  Plus,
  Share2,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  deleteGreeting,
  listMyGreetings,
  setGreetingStatus,
} from '../../lib/greetingsService';
import { formatUnlockArabic } from '../../lib/serverTime';
import { TEMPLATE_PRESETS, type GreetingMeta, type GreetingStatus } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { ShareModal } from './ShareModal';

interface DashboardPageProps {
  onBackHome: () => void;
  onCreateNew: () => void;
  onOpenAccount: () => void;
  onOpenLogin: () => void;
  onEditGreeting: (id: string) => void;
  onPreviewGreeting: (id: string) => void;
  onOpenPublicLink: (id: string) => void;
}

const STATUS_AR: Record<GreetingStatus, string> = {
  draft: 'مسودة',
  scheduled: 'مجدولة',
  published: 'منشورة',
  expired: 'منتهية',
};

const FILTER_TABS: { key: 'all' | GreetingStatus; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'published', label: 'منشورة' },
  { key: 'scheduled', label: 'مجدولة' },
  { key: 'draft', label: 'مسودات' },
];

export function DashboardPage({
  onBackHome,
  onCreateNew,
  onOpenAccount,
  onOpenLogin,
  onEditGreeting,
  onPreviewGreeting,
  onOpenPublicLink,
}: DashboardPageProps) {
  const { user, authReady, authError, signOut } = useAuth();
  const [greetings, setGreetings] = useState<GreetingMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | GreetingStatus>('all');
  const [shareItem, setShareItem] = useState<GreetingMeta | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listMyGreetings();
      setGreetings(items);
    } catch {
      setError('تعذر تحميل معايداتك حالياً. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadList();
    }
  }, [authReady, user, loadList]);

  const handleTogglePublish = async (item: GreetingMeta) => {
    const nextStatus: GreetingStatus =
      item.status === 'draft'
        ? item.openMode === 'scheduled'
          ? 'scheduled'
          : 'published'
        : 'draft';
    try {
      await setGreetingStatus(item.id, nextStatus);
      await loadList();
    } catch {
      setError('تعذر تحديث حالة المعايدة.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGreeting(id);
      setConfirmDeleteId(null);
      setGreetings((prev) => prev.filter((g) => g.id !== id));
    } catch {
      setError('تعذر حذف المعايدة.');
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

  const filtered =
    filter === 'all' ? greetings : greetings.filter((g) => g.status === filter);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#03050a]/65 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#d5dce8]/80 hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرئيسية</span>
          </button>

          <h1 className="text-base font-semibold text-[#f7f5f0] sm:text-lg">معايداتي</h1>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  aria-label="حسابي"
                  className="ios-glass-subtle flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs text-[#f7f5f0] hover:border-[#e5c57a]/45"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span className="hidden sm:inline">حسابي</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="تسجيل الخروج"
                  className="ios-glass-subtle flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs text-[#d5dce8]/75 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">خروج</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        {!user ? (
          <GlassCard className="mx-auto max-w-md p-8 text-center">
            <h2 className="text-xl font-semibold text-[#f7f5f0]">سجّل دخولك لإدارة معايداتك</h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#d5dce8]/75">
              يتم حفظ معايداتك وروابطها وإعدادات موعد الفتح بشكل آمن ومرتبط بحسابك فقط.
            </p>
            {authError && (
              <p className="mt-4 rounded-xl bg-red-500/15 p-3 text-xs text-red-200">
                {authError}
              </p>
            )}
            <div className="mt-6">
              <GlassButton variant="primary" size="lg" onClick={onOpenLogin}>
                <LogIn className="h-4 w-4" />
                <span>تسجيل الدخول / إنشاء حساب</span>
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <>
            {/* Header Controls */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] p-1">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filter === tab.key
                        ? 'bg-[#e5c57a] text-[#05080f]'
                        : 'text-[#d5dce8]/75 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <GlassButton variant="primary" size="md" onClick={onCreateNew}>
                <Plus className="h-4 w-4" />
                <span>إنشاء معايدة جديدة</span>
              </GlassButton>
            </div>

            {error && (
              <div className="mb-6 rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-20 text-center text-sm text-[#d5dce8]/65">
                جارٍ تحميل معايداتك...
              </div>
            ) : filtered.length === 0 ? (
              <GlassCard className="mx-auto max-w-lg p-10 text-center">
                <p className="text-lg font-medium text-[#f7f5f0]">لا توجد معايدات هنا بعد</p>
                <p className="mt-2 text-sm font-light text-[#d5dce8]/68">
                  ابدأ بصناعة أول معايدة فاخرة وحدد موعد فتحها وشارك رابطها الخاص.
                </p>
                <div className="mt-6">
                  <GlassButton variant="primary" size="md" onClick={onCreateNew}>
                    <Plus className="h-4 w-4" />
                    <span>إنشاء معايدة</span>
                  </GlassButton>
                </div>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item, idx) => {
                  const tpl = TEMPLATE_PRESETS[item.templateId];
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <GlassCard className="flex h-full flex-col overflow-hidden p-4">
                        {/* Template Mini Banner */}
                        <div
                          className="mb-4 flex h-24 items-end justify-between rounded-[18px] border border-white/12 p-3.5"
                          style={{ background: tpl.previewGradient }}
                        >
                          <div>
                            <p className="text-xs font-medium" style={{ color: tpl.accent }}>
                              {STATUS_AR[item.status]}
                            </p>
                            <p
                              className="text-[11px] opacity-75"
                              style={{ color: tpl.textPrimary }}
                            >
                              {tpl.name}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs tabular-nums text-white/80">
                            <Eye className="h-3.5 w-3.5" />
                            {item.viewsCount}
                          </span>
                        </div>

                        <h3 className="truncate text-base font-semibold text-[#f7f5f0]">
                          {item.title}
                        </h3>
                        {item.recipientName && (
                          <p className="mt-0.5 text-xs text-[#e5c57a]/88">
                            إلى: {item.recipientName}
                          </p>
                        )}
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#d5dce8]/60">
                          <Clock className="h-3 w-3 text-[#e5c57a]/70" />
                          <span>
                            {item.openMode === 'immediate'
                              ? 'متاحة للفتح فوراً'
                              : formatUnlockArabic(item.unlockAtMs, item.timezone)}
                          </span>
                        </p>

                        {/* Actions */}
                        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3.5">
                          <button
                            type="button"
                            onClick={() => onPreviewGreeting(item.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] text-[#f7f5f0] hover:border-[#e5c57a]/45"
                          >
                            <Eye className="h-3 w-3" />
                            <span>معاينة</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditGreeting(item.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] text-[#f7f5f0] hover:border-[#e5c57a]/45"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>تعديل</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopy(item.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] text-[#f7f5f0] hover:border-[#e5c57a]/45"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedId === item.id ? 'نُسخ' : 'نسخ'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setShareItem(item)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] text-[#e5c57a] hover:border-[#e5c57a]/55"
                          >
                            <Share2 className="h-3 w-3" />
                            <span>مشاركة</span>
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={() => void handleTogglePublish(item)}
                            className="cursor-pointer text-[#d5dce8]/65 underline underline-offset-4 hover:text-white"
                          >
                            {item.status === 'draft' ? 'نشر المعايدة' : 'إلغاء النشر (مسودة)'}
                          </button>

                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleDelete(item.id)}
                                className="cursor-pointer font-medium text-red-300 hover:text-red-200"
                              >
                                تأكيد الحذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer text-[#d5dce8]/60 hover:text-white"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label="حذف المعايدة"
                              className="inline-flex cursor-pointer items-center gap-1 text-red-300/70 hover:text-red-200"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>حذف</span>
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
        onClose={() => setShareItem(null)}
        onOpenGreeting={onOpenPublicLink}
      />
    </div>
  );
}
