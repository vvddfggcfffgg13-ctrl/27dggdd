import { useRef } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import type { GreetingEditorDraft } from '../../../types/platform';

interface MemoriesEditorTabProps {
  draft: GreetingEditorDraft;
  uploading: string | null;
  uploadProgress?: number;
  storageError: string | null;
  onChange: (updater: (prev: GreetingEditorDraft) => GreetingEditorDraft) => void;
  onUploadImages: (files: File[]) => Promise<void>;
}

export function MemoriesEditorTab({
  draft,
  uploading,
  uploadProgress = 0,
  storageError,
  onChange,
  onUploadImages,
}: MemoriesEditorTabProps) {
  const memoryInputRef = useRef<HTMLInputElement | null>(null);

  const moveMemory = (idx: number, dir: -1 | 1) => {
    onChange((prev) => {
      const arr = [...prev.memories];
      const next = idx + dir;
      if (next < 0 || next >= arr.length) return prev;
      const tmp = arr[idx];
      arr[idx] = arr[next];
      arr[next] = tmp;
      return { ...prev, memories: arr };
    });
  };

  const addAbstractCard = () => {
    onChange((prev) => {
      if (prev.memories.length >= 12) return prev;
      const tones = ['gold', 'aurora', 'platinum', 'midnight'] as const;
      return {
        ...prev,
        memories: [
          ...prev.memories,
          {
            id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            title: 'ذكرى جديدة',
            caption: '',
            imageUrl: '',
            storagePath: '',
            tone: tones[prev.memories.length % tones.length],
          },
        ],
      };
    });
  };

  return (
    <div className="space-y-6 text-right">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#f7f5f0]">الصور والذكريات</h2>
          <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
            أضف صوراً متعددة (JPG / PNG / WebP حتى 5 ميجابايت)، تُضغط تلقائياً وتُحفظ في تخزين Supabase الخاص عبر روابط مؤقتة آمنة.
          </p>
        </div>
        <span className="tabular-nums rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-[#d5dce8]/75">
          {draft.memories.length} / 12
        </span>
      </div>

      {uploading === 'memory' && (
        <div className="rounded-2xl border border-[#e5c57a]/30 bg-[#e5c57a]/10 p-3.5 text-xs">
          <div className="mb-1.5 flex items-center justify-between text-[#f7e6b8]">
            <span>جاري ضغط ورفع الصور بشكل آمن إلى Supabase...</span>
            <span className="tabular-nums">{uploadProgress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f4d78f] to-[#d9aa4d] transition-all duration-200"
              style={{ width: `${Math.max(4, uploadProgress)}%` }}
            />
          </div>
        </div>
      )}

      {storageError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/12 p-4 text-xs leading-relaxed text-red-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          <div className="space-y-1">
            <p className="font-semibold text-red-200">
              فشل رفع الصورة إلى Supabase Storage
            </p>
            <p className="font-light">{storageError}</p>
          </div>
        </div>
      )}

      {/* Upload Dropzone */}
      <div className="flex flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-white/18 bg-white/[0.025] px-5 py-7 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e5c57a]/35 bg-[#e5c57a]/10 text-[#e5c57a]">
          <ImagePlus className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#f7f5f0]">
            ارفع عدة صور دفعة واحدة
          </p>
          <p className="text-xs font-light text-[#d5dce8]/55">
            لا تتم إضافة الصورة إلى المعرض إلا بعد تأكيد نجاح الرفع فعلياً.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={uploading === 'memory' || draft.memories.length >= 12}
            onClick={() => memoryInputRef.current?.click()}
            className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-medium text-[#fff4d8] hover:border-[#e5c57a]/45 disabled:opacity-50"
          >
            <Plus className="h-4 w-4 text-[#e5c57a]" />
            <span>{uploading === 'memory' ? 'جارٍ الرفع...' : 'اختيار صور من الجهاز'}</span>
          </button>

          <button
            type="button"
            disabled={draft.memories.length >= 12}
            onClick={addAbstractCard}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 text-xs text-[#d5dce8]/80 hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
          >
            <span>+ بطاقة نصية بدون صورة</span>
          </button>
        </div>
      </div>

      <input
        ref={memoryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = '';
          if (files.length > 0) void onUploadImages(files);
        }}
      />

      {/* Memories List */}
      {draft.memories.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] py-10 text-center text-xs font-light text-[#d5dce8]/55">
          لم تتم إضافة ذكريات بعد.
        </div>
      ) : (
        <div className="space-y-3">
          {draft.memories.map((mem, idx) => (
            <div
              key={mem.id}
              className="flex flex-col gap-3 rounded-2xl border border-white/12 bg-white/[0.03] p-3.5 transition-colors hover:border-white/20 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl border border-white/12 bg-[radial-gradient(circle_at_30%_25%,rgba(232,201,125,0.22),rgba(10,22,48,0.92))] sm:h-20 sm:w-28">
                {mem.imageUrl ? (
                  <img
                    src={mem.imageUrl}
                    alt={mem.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[11px] text-[#e5c57a]/75">
                    بطاقة فنية {String(idx + 1).padStart(2, '0')}
                  </div>
                )}
                <span className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] tabular-nums text-white backdrop-blur-md">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={mem.title}
                  onChange={(e) => {
                    onChange((prev) => {
                      const next = [...prev.memories];
                      next[idx] = { ...mem, title: e.target.value };
                      return { ...prev, memories: next };
                    });
                  }}
                  placeholder="عنوان الذكرى"
                  className="editor-input !py-1.5 !text-sm"
                />
                <input
                  type="text"
                  value={mem.caption}
                  onChange={(e) => {
                    onChange((prev) => {
                      const next = [...prev.memories];
                      next[idx] = { ...mem, caption: e.target.value };
                      return { ...prev, memories: next };
                    });
                  }}
                  placeholder="وصف قصير أسفل الصورة"
                  className="editor-input !py-1.5 !text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveMemory(idx, -1)}
                  aria-label="تحريك لأعلى"
                  className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/75 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === draft.memories.length - 1}
                  onClick={() => moveMemory(idx, 1)}
                  aria-label="تحريك لأسفل"
                  className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/75 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      memories: prev.memories.filter((m) => m.id !== mem.id),
                    }))
                  }
                  aria-label="حذف الذكرى"
                  className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
