import { useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ImagePlus, Maximize2, Pencil, X } from 'lucide-react';
import type { MemoryEntry, PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';

interface MemoriesSceneProps {
  config: PersonalizationSettings;
  onNext: () => void;
}

const ABSTRACT_ART: Record<MemoryEntry['tone'], string> = {
  gold: 'radial-gradient(ellipse 80% 70% at 32% 28%, rgba(229,197,122,0.28) 0%, rgba(24,36,64,0.7) 52%, rgba(3,5,10,0.94) 100%)',
  aurora:
    'radial-gradient(ellipse 75% 75% at 70% 30%, rgba(79,126,214,0.34) 0%, rgba(12,26,56,0.76) 55%, rgba(3,5,10,0.94) 100%)',
  platinum:
    'radial-gradient(ellipse 78% 72% at 50% 24%, rgba(213,220,232,0.26) 0%, rgba(18,28,50,0.74) 56%, rgba(3,5,10,0.94) 100%)',
  midnight:
    'radial-gradient(ellipse 80% 70% at 58% 72%, rgba(229,197,122,0.2) 0%, rgba(79,126,214,0.22) 38%, rgba(3,5,10,0.95) 100%)',
};

export function MemoriesScene({ config, onNext }: MemoriesSceneProps) {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [captions, setCaptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(config.memories.items.map((item) => [item.id, item.caption]))
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');
  const [lightboxItem, setLightboxItem] = useState<MemoryEntry | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadIdRef = useRef<string | null>(null);

  const triggerUpload = (id: string) => {
    pendingUploadIdRef.current = id;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = pendingUploadIdRef.current;
    if (!file || !targetId) return;
    const url = URL.createObjectURL(file);
    setPhotos((prev) => {
      if (prev[targetId]?.startsWith('blob:')) {
        URL.revokeObjectURL(prev[targetId]);
      }
      return { ...prev, [targetId]: url };
    });
    e.target.value = '';
  };

  const startEdit = (item: MemoryEntry) => {
    setEditingId(item.id);
    setDraftCaption(captions[item.id] ?? item.caption);
  };

  const saveEdit = (id: string) => {
    setCaptions((prev) => ({ ...prev, [id]: draftCaption.trim() || prev[id] }));
    setEditingId(null);
  };

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pb-28 pt-24 sm:px-8">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 sm:mb-10"
        >
          <h2 className="text-glow-soft text-[clamp(1.85rem,4.6vw,2.85rem)] font-semibold text-[#f7f5f0]">
            {config.memories.title}
          </h2>
          <p className="mt-2 text-sm font-light text-[#d5dce8]/68 sm:text-base">
            {config.memories.subtitle}
          </p>
        </motion.div>

        {/* Horizontal Interactive Memory Gallery */}
        <div
          className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-1 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {config.memories.items.map((item, idx) => {
            const imgSrc = photos[item.id] || item.imageSrc;
            const currentCaption = captions[item.id] ?? item.caption;
            const isEditing = editingId === item.id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.1 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="w-[82vw] max-w-[340px] shrink-0 snap-center sm:w-[320px] lg:w-[276px]"
              >
                <GlassCard className="flex h-full flex-col overflow-hidden p-3">
                  {/* Image or Honest Abstract Artistic Scene */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-white/12">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onClick={() => setLightboxItem(item)}
                        className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div
                        onClick={() => setLightboxItem(item)}
                        className="relative flex h-full w-full cursor-zoom-in flex-col items-center justify-center overflow-hidden p-5"
                        style={{ background: ABSTRACT_ART[item.tone] }}
                      >
                        <div
                          aria-hidden="true"
                          className="animate-slow-drift pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full border border-white/12 bg-white/[0.03]"
                        />
                        <span className="font-display-en tabular-nums text-xs tracking-[0.28em] text-[#e5c57a]/85">
                          {item.label}
                        </span>
                        <p className="mt-2 max-w-[20ch] text-[11px] font-light leading-relaxed text-[#f7f5f0]/58">
                          {config.memories.abstractBadge}
                        </p>
                      </div>
                    )}

                    {/* Quick Expand / Upload Controls */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => triggerUpload(item.id)}
                        className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-white/90 hover:border-[#e5c57a]/45"
                      >
                        <ImagePlus className="h-3.5 w-3.5 text-[#e5c57a]" />
                        <span>
                          {imgSrc ? config.memories.changePhotoLabel : config.memories.addPhotoLabel}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        aria-label="تكبير البطاقة"
                        className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/85 hover:text-white"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Caption & Inline Editor */}
                  <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4 text-right">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-medium text-[#f7f5f0]">{item.title}</h3>
                      <button
                        type="button"
                        onClick={() => (isEditing ? saveEdit(item.id) : startEdit(item))}
                        aria-label={isEditing ? 'حفظ التعليق' : config.memories.editCaptionLabel}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#d5dce8]/55 transition-colors hover:bg-white/10 hover:text-[#e5c57a]"
                      >
                        {isEditing ? (
                          <Check className="h-3.5 w-3.5 text-[#e5c57a]" />
                        ) : (
                          <Pencil className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {isEditing ? (
                      <textarea
                        rows={2}
                        value={draftCaption}
                        onChange={(e) => setDraftCaption(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            saveEdit(item.id);
                          }
                        }}
                        autoFocus
                        className="mt-2 w-full resize-none rounded-xl border border-[#e5c57a]/45 bg-black/35 p-2 text-xs font-light leading-relaxed text-[#f7f5f0] focus:outline-none"
                      />
                    ) : (
                      <p className="mt-1.5 text-[13px] font-light leading-[1.7] text-[#d5dce8]/76">
                        {currentCaption}
                      </p>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="mt-9 sm:mt-11">
          <GlassButton variant="primary" size="md" onClick={onNext}>
            <span>{config.memories.nextCta}</span>
            <ArrowLeft className="h-4 w-4 text-[#e5c57a]" />
          </GlassButton>
        </div>
      </div>

      {/* Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            key="memory-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="ios-glass-modal relative w-full max-w-[680px] overflow-hidden rounded-[30px] p-4 sm:p-5"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="إغلاق"
                className="ios-glass-subtle absolute left-6 top-6 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] border border-white/14">
                {photos[lightboxItem.id] || lightboxItem.imageSrc ? (
                  <img
                    src={photos[lightboxItem.id] || lightboxItem.imageSrc}
                    alt={lightboxItem.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
                    style={{ background: ABSTRACT_ART[lightboxItem.tone] }}
                  >
                    <span className="font-display-en tabular-nums text-sm tracking-[0.3em] text-[#e5c57a]">
                      {lightboxItem.label}
                    </span>
                    <p className="mt-3 max-w-sm text-sm font-light text-[#f7f5f0]/68">
                      {config.memories.abstractBadge}
                    </p>
                  </div>
                )}
              </div>

              <div className="px-2 pb-2 pt-4 text-right">
                <h3 className="text-lg font-medium text-[#f7f5f0] sm:text-xl">
                  {lightboxItem.title}
                </h3>
                <p className="mt-1.5 text-sm font-light leading-relaxed text-[#d5dce8]/80">
                  {captions[lightboxItem.id] ?? lightboxItem.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
