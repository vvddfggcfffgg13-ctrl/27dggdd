import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, MessageCircle, Send, X } from 'lucide-react';
import { GlassButton } from '../ui/GlassButton';

interface ShareModalProps {
  isOpen: boolean;
  greetingId: string;
  title: string;
  onClose: () => void;
  onOpenGreeting?: (id: string) => void;
}

export function ShareModal({
  isOpen,
  greetingId,
  title,
  onClose,
  onOpenGreeting,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/g/${greetingId}`
      : `/g/${greetingId}`;

  const encodedText = encodeURIComponent(`أعددت لك مفاجأة خاصة: ${title} ✨\n${shareUrl}`);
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
            className="ios-glass-modal relative w-full max-w-[420px] rounded-[32px] p-6 text-center sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="ios-glass-subtle absolute left-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-semibold text-[#f7f5f0]">رابط المعايدة جاهز ✨</h3>
            <p className="mt-1.5 text-sm font-light text-[#d5dce8]/70">{title}</p>

            {/* Real SVG QR Code */}
            <div className="mx-auto my-6 inline-flex rounded-[24px] border border-white/20 bg-white p-4 shadow-xl">
              <QRCodeSVG value={shareUrl} size={164} bgColor="#ffffff" fgColor="#0a1630" level="M" />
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
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>

            {/* Social Share Actions */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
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
              <div className="mt-5">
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
                  <span>فتح رابط المعايدة</span>
                </GlassButton>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
