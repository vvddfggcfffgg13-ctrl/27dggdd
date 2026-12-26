import { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BookOpen,
  Eye,
  PenLine,
  Sparkles,
} from 'lucide-react';
import type {
  GreetingEditorDraft,
  LetterAlign,
  LetterFont,
  LetterSize,
} from '../../../types/platform';
import { EmojiText, UnifiedEmoji } from '../../ui/UnifiedEmoji';
import { LITERARY_TEMPLATES } from './letterTemplates';

interface LetterEditorTabProps {
  draft: GreetingEditorDraft;
  onChange: (updater: (prev: GreetingEditorDraft) => GreetingEditorDraft) => void;
}

const EMOJI_BAR = ['🤍', '✨', '❤️', '🌙', '🦋', '🕊️', '🎆', '💫', '🌌'];

export function LetterEditorTab({ draft, onChange }: LetterEditorTabProps) {
  const [view, setView] = useState<'write' | 'split' | 'preview'>('split');

  const paragraphs = draft.letterBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const fontClass =
    draft.letterFont === 'editorial_serif'
      ? 'font-editorial-en'
      : draft.letterFont === 'system_display'
        ? 'font-display-en'
        : 'font-arabic';

  const sizeClass =
    draft.letterSize === 'large'
      ? 'text-[1.08rem] sm:text-[1.16rem]'
      : draft.letterSize === 'editorial'
        ? 'text-[1.16rem] sm:text-[1.28rem] leading-[2.25]'
        : 'text-[0.98rem] sm:text-[1.04rem]';

  const alignClass =
    draft.letterAlign === 'center'
      ? 'text-center'
      : draft.letterAlign === 'left'
        ? 'text-left'
        : 'text-right';

  const wordCount = draft.letterBody.trim()
    ? draft.letterBody.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-6 text-right">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#f7f5f0]">الرسالة الأدبية</h2>
          <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
            اكتب رسالتك بالفصحى أو اختر قالباً أدبياً قابلاً للتعديل مع معاينة مباشرة.
          </p>
        </div>

        {/* Mobile/Desktop View Mode Segmented Control */}
        <div className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] p-1">
          {[
            { key: 'write' as const, label: 'تحرير', icon: PenLine },
            { key: 'split' as const, label: 'متجاور', icon: BookOpen },
            { key: 'preview' as const, label: 'معاينة', icon: Eye },
          ].map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setView(item.key)}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#e5c57a]/20 text-[#fff4d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'text-[#d5dce8]/65 hover:text-white'
                } ${item.key === 'split' ? 'hidden md:inline-flex' : ''}`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Literary Templates Strip */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#e5c57a]/90">
          <Sparkles className="h-3.5 w-3.5" />
          <span>قوالب رسائل أدبية جاهزة</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {LITERARY_TEMPLATES.map((tpl) => {
            const isSelected = draft.letterBody.trim() === tpl.body.trim();
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    letterTitle: tpl.title,
                    letterBody: tpl.body,
                  }))
                }
                className={`cursor-pointer rounded-2xl border px-3.5 py-3 text-right transition-all ${
                  isSelected
                    ? 'border-[#e5c57a]/55 bg-[#e5c57a]/12 text-[#fff4d8]'
                    : 'border-white/10 bg-white/[0.03] text-[#d5dce8]/80 hover:border-white/22 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{tpl.label}</span>
                  <span className="text-[11px] font-light text-[#e5c57a]/80">
                    {tpl.mood}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor + Live Preview Grid */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          view === 'split' ? 'md:grid-cols-2' : ''
        }`}
      >
        {/* Editor Pane */}
        {(view === 'write' || view === 'split') && (
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-[#d5dce8]/78">
                عنوان الرسالة
              </span>
              <input
                type="text"
                value={draft.letterTitle}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, letterTitle: e.target.value }))
                }
                placeholder="مثال: رسالة كُتبت لك..."
                className="editor-input"
              />
            </label>

            {/* Typography Controls */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[#d5dce8]/78">
                  نوع الخط
                </span>
                <select
                  value={draft.letterFont}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      letterFont: e.target.value as LetterFont,
                    }))
                  }
                  className="editor-input"
                >
                  <option value="ibm_arabic">IBM Plex Arabic (فاخر)</option>
                  <option value="editorial_serif">كلاسيكي أدبي</option>
                  <option value="system_display">حديث أنيق</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[#d5dce8]/78">
                  حجم الخط
                </span>
                <select
                  value={draft.letterSize}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      letterSize: e.target.value as LetterSize,
                    }))
                  }
                  className="editor-input"
                >
                  <option value="normal">متوسط متوازن</option>
                  <option value="large">كبير مريح</option>
                  <option value="editorial">أدبي واسع</option>
                </select>
              </label>
            </div>

            {/* Alignment + Emoji Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="inline-flex items-center gap-1">
                {(
                  [
                    { key: 'right', label: 'يمين', icon: AlignRight },
                    { key: 'center', label: 'منتصف', icon: AlignCenter },
                    { key: 'left', label: 'يسار', icon: AlignLeft },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = draft.letterAlign === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          letterAlign: item.key as LetterAlign,
                        }))
                      }
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl transition-colors ${
                        active
                          ? 'bg-[#e5c57a]/22 text-[#fff4d8]'
                          : 'text-[#d5dce8]/60 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {EMOJI_BAR.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        letterBody: `${prev.letterBody}${prev.letterBody.endsWith(' ') || !prev.letterBody ? '' : ' '}${emoji}`,
                      }))
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-sm transition-transform hover:scale-110 hover:bg-white/[0.07]"
                  >
                    <UnifiedEmoji emoji={emoji} className="text-base" />
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#d5dce8]/70">
                <span>نص الرسالة (افصل كل فقرة بسطر فارغ)</span>
                <span className="tabular-nums text-[#e5c57a]/80">
                  {wordCount} كلمة · {paragraphs.length} فقرات
                </span>
              </div>
              <textarea
                rows={12}
                dir={draft.letterAlign === 'left' ? 'ltr' : 'rtl'}
                value={draft.letterBody}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, letterBody: e.target.value }))
                }
                placeholder="اكتب رسالتك الصادقة هنا..."
                className={`editor-input leading-[1.95] ${fontClass}`}
              />
            </label>
          </div>
        )}

        {/* Live RTL Literary Preview Pane */}
        {(view === 'preview' || view === 'split') && (
          <div className="flex flex-col rounded-[26px] border border-[#e5c57a]/22 bg-[linear-gradient(160deg,rgba(16,24,46,0.88)_0%,rgba(6,10,22,0.94)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3.5">
              <span className="text-sm font-medium text-[#e5c57a]">
                {draft.recipientName.trim()
                  ? `إلى ${draft.recipientName}`
                  : draft.letterTitle || 'معاينة الرسالة'}
              </span>
              <span className="text-[11px] font-light text-[#d5dce8]/50">
                معاينة مباشرة
              </span>
            </div>

            <article
              dir={draft.letterAlign === 'left' ? 'ltr' : 'rtl'}
              className={`max-h-[460px] flex-1 space-y-4 overflow-y-auto pl-1 font-light leading-[2.05] text-[#f7f5f0]/92 ${fontClass} ${sizeClass} ${alignClass}`}
            >
              {paragraphs.length > 0 ? (
                paragraphs.map((p, idx) => <p key={idx}><EmojiText text={p} /></p>)
              ) : (
                <p className="text-[#d5dce8]/45">
                  ابدأ بكتابة رسالتك لتظهر معاينتها هنا فوراً...
                </p>
              )}
            </article>

            {draft.senderName.trim() && (
              <div className="mt-5 border-t border-white/10 pt-3.5 text-left text-xs font-medium text-[#fff4d8]/85">
                — {draft.senderName}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
