import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';
import { GlassButton } from '../ui/GlassButton';

interface ShareModalProps {
  isOpen: boolean;
  greetingId: string;
  title: string;
  recipientName?: string;
  occasionLabel?: string;
  onClose: () => void;
  onOpenGreeting?: (id: string) => void;
}

export function ShareModal({
  isOpen,
  greetingId,
  title,
  recipientName,
  occasionLabel,
  onClose,
  onOpenGreeting,
}: ShareModalProps) {
  const { t } = usePreferences();
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/g/${greetingId}`
      : `/g/${greetingId}`;

  const encodedText = encodeURIComponent(
    t(
      `أعددت لك تجربة رقمية خاصة عبر LUMORA: ${title} ✨\n${shareUrl}`,
      `I created a special digital experience for you on LUMORA: ${title} ✨\n${shareUrl}`
    )
  );
  const whatsappHref = `https://wa.me/?text=${encodedText}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="ios-glass-modal relative w-full max-w-[440px] rounded-[32px] p-6 text-center sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('إغلاق', 'Close')}
              className="ios-glass-subtle absolute left-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="inline-flex items-center justify-center gap-2 text-xl font-semibold text-[#f7f5f0]">
              <Sparkles className="h-4.5 w-4.5 text-[#e5c57a]" />
              <span>{t('رابط هديتك جاهز', 'Your Gift Link is Ready')}</span>
            </h3>

            {/* Social Share Preview Card */}
            <div className="mx-auto mt-4 rounded-2xl border border-[#e5c57a]/28 bg-[radial-gradient(circle_at_30%_20%,rgba(229,197,122,0.22),rgba(10,18,40,0.88))] p-4 text-start">
              <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#e5c57a]">
                <span>LUMORA</span>
                <Sparkles className="h-3 w-3" />
              </div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="mt-0.5 text-xs text-[#d5dce8]/70">
                {recipientName ? t(`إلى: ${recipientName}`, `For: ${recipientName}`) : ''}
                {recipientName && occasionLabel ? ' · ' : ''}
                {occasionLabel || t('هدية رقمية تفاعلية', 'Interactive Digital Gift')}
              </p>
            </div>

            {/* Real SVG QR Code */}
            <div className="mx-auto my-5 inline-flex rounded-[22px] border border-white/20 bg-white p-3.5 shadow-xl">
              <QRCodeSVG value={shareUrl} size={148} bgColor="#ffffff" fgColor="#0a1630" level="M" />
            </div>

            {/* Shareable Link Box */}
            <div
              dir="ltr"
              className="flex items-center gap-2 rounded-2xl border border-white/14 bg-black/35 px-3 py-2.5"
            >
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="min-w-0 flex-1 bg-transparent text-xs text-[#f7f5f0]/88 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#e5c57a]/20 px-3 text-xs font-medium text-[#f7e6b8] transition-colors hover:bg-[#e5c57a]/32"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t('تم النسخ', 'Copied') : t('نسخ', 'Copy')}</span>
              </button>
            </div>

            {/* Social Share Actions */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-glass-subtle inline-flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-[#f7f5f0] transition-colors hover:border-[#4ade80]/45"
              >
                <MessageCircle className="h-4 w-4 text-[#6ee7b7]" />
                <span>WhatsApp</span>
              </a>
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-glass-subtle inline-flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-[#f7f5f0] transition-colors hover:border-[#60a5fa]/45"
              >
                <Send className="h-4 w-4 text-[#7dd3fc]" />
                <span>Telegram</span>
              </a>
            </div>

            {onOpenGreeting && (
              <div className="mt-4">
                <GlassButton
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onClose();
                    onOpenGreeting(greetingId);
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>{t('فتح رابط الهدية', 'Open Gift Link')}</span>
                </GlassButton>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
