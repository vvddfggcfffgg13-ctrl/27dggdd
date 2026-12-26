import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Disc3,
  Image as ImageIcon,
  Music,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GreetingEditorDraft } from '../../../types/platform';
import { formatAudioTime } from './letterTemplates';

interface MusicEditorTabProps {
  draft: GreetingEditorDraft;
  audioFileName: string;
  uploading: string | null;
  uploadProgress?: number;
  storageError: string | null;
  onChange: (updater: (prev: GreetingEditorDraft) => GreetingEditorDraft) => void;
  onUploadAudio: (file: File | undefined) => Promise<void>;
  onUploadCover: (file: File | undefined) => Promise<void>;
  onClearAudio: () => void;
}

export function MusicEditorTab({
  draft,
  audioFileName,
  uploading,
  uploadProgress = 0,
  storageError,
  onChange,
  onUploadAudio,
  onUploadCover,
  onClearAudio,
}: MusicEditorTabProps) {
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackError(null);
  }, [draft.music.url]);

  useEffect(() => {
    if (!audioElRef.current) return;
    audioElRef.current.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const togglePlay = async () => {
    const el = audioElRef.current;
    if (!el || !draft.music.url) return;
    setPlaybackError(null);
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setPlaybackError('تعذر تشغيل هذا الملف الصوتي في المتصفح.');
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (val: number) => {
    if (!audioElRef.current) return;
    audioElRef.current.currentTime = val;
    setCurrentTime(val);
  };

  const hasCustomAudio = Boolean(draft.music.url);

  return (
    <div className="space-y-6 text-right">
      <div>
        <h2 className="text-xl font-semibold text-[#f7f5f0]">الموسيقى والغلاف</h2>
        <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
          ارفع مقطوعتك بصيغة MP3 أو WAV أو M4A أو OGG (حتى 12 ميجابايت) إلى التخزين الخاص الآمن عبر Supabase، أو أضف رابطاً مباشراً HTTPS.
        </p>
      </div>

      {(uploading === 'audio' || uploading === 'musicCover') && (
        <div className="rounded-2xl border border-[#e5c57a]/30 bg-[#e5c57a]/10 p-3.5 text-xs">
          <div className="mb-1.5 flex items-center justify-between text-[#f7e6b8]">
            <span>{uploading === 'audio' ? 'جاري رفع الملف الصوتي بشكل آمن...' : 'جاري رفع صورة الغلاف...'}</span>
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
            <p className="font-semibold text-red-200">لم يكتمل الرفع إلى Supabase Storage</p>
            <p className="font-light">{storageError}</p>
          </div>
        </div>
      )}

      {/* Apple Music Inspired Preview Card */}
      <div className="rounded-[28px] border border-white/14 bg-[linear-gradient(155deg,rgba(255,255,255,0.08)_0%,rgba(10,18,40,0.68)_55%,rgba(5,9,20,0.86)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Album Cover */}
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/16 bg-[#0a1630] shadow-xl">
            {draft.music.coverUrl ? (
              <img
                src={draft.music.coverUrl}
                alt={draft.music.title || 'غلاف المقطوعة'}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover transition-transform duration-700 ${
                  isPlaying ? 'scale-105' : ''
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#e5c57a]/70">
                <Disc3 className="h-9 w-9" />
              </div>
            )}
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploading === 'musicCover'}
              className="absolute inset-x-1.5 bottom-1.5 inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-xl bg-black/65 text-[10px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/80"
            >
              <ImageIcon className="h-3 w-3 text-[#e5c57a]" />
              <span>{uploading === 'musicCover' ? 'جارٍ الرفع...' : 'تغيير الغلاف'}</span>
            </button>
          </div>

          {/* Metadata & Audio Controls */}
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-[#f7f5f0]">
                  {draft.music.title || 'Midnight Reflection'}
                </p>
                <p className="truncate text-xs font-light text-[#d5dce8]/65">
                  {draft.music.artist || 'New Year 2027'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] text-[#e5c57a]">
                <Music className="h-3 w-3" />
                <span>
                  {hasCustomAudio
                    ? audioFileName || 'ملف صوتي مرفوع'
                    : 'المعزوفة المدمجة الافتراضية'}
                </span>
              </span>
            </div>

            {hasCustomAudio ? (
              <div className="space-y-2.5 pt-1">
                <audio
                  ref={audioElRef}
                  src={draft.music.url}
                  preload="metadata"
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                  onEnded={() => setIsPlaying(false)}
                  onError={() =>
                    setPlaybackError('تعذر تحميل الملف الصوتي للمعاينة.')
                  }
                  className="hidden"
                />

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل المعاينة'}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e5c57a]/45 bg-[#e5c57a]/18 text-[#fff4d8] transition-transform hover:scale-105"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current translate-x-[-1px]" />
                    )}
                  </button>

                  <div className="flex flex-1 flex-col gap-1">
                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.1}
                      value={Math.min(currentTime, duration || 1)}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      aria-label="تقدم المقطع الصوتي"
                      className="apple-slider w-full"
                    />
                    <div className="flex items-center justify-between text-[11px] tabular-nums text-[#d5dce8]/60">
                      <span>{formatAudioTime(currentTime)}</span>
                      <span>{formatAudioTime(duration)}</span>
                    </div>
                  </div>
                </div>

                {/* Volume Row */}
                <div className="flex items-center gap-2.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'إلغاء الكتم' : 'كتم الصوت'}
                    className="cursor-pointer text-[#d5dce8]/70 hover:text-white"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setVolume(next);
                      if (next > 0 && muted) setMuted(false);
                    }}
                    aria-label="مستوى الصوت"
                    className="apple-slider w-28"
                  />
                </div>

                {playbackError && (
                  <p className="text-xs text-red-300">{playbackError}</p>
                )}
              </div>
            ) : (
              <p className="text-xs font-light text-[#d5dce8]/58">
                لا يوجد ملف صوتي مخصص بعد. عند رفع أغنية بنجاح سيظهر هنا مشغل معاينة كامل بالوقت والصوت.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Track Info Inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="block text-xs font-medium text-[#d5dce8]/78">
            اسم المقطوعة أو الأغنية
          </span>
          <input
            type="text"
            value={draft.music.title}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                music: { ...prev.music, title: e.target.value },
              }))
            }
            placeholder="Midnight Reflection"
            className="editor-input"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="block text-xs font-medium text-[#d5dce8]/78">
            اسم الفنان
          </span>
          <input
            type="text"
            value={draft.music.artist}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                music: { ...prev.music, artist: e.target.value },
              }))
            }
            placeholder="New Year 2027"
            className="editor-input"
          />
        </label>
      </div>

      {/* Upload / Replace / Delete Action Area */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-white/16 bg-white/[0.02] p-4">
        <button
          type="button"
          disabled={uploading === 'audio'}
          onClick={() => audioInputRef.current?.click()}
          className="ios-glass-subtle inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-medium text-[#fff4d8] transition-all hover:border-[#e5c57a]/45 disabled:opacity-50"
        >
          {hasCustomAudio ? (
            <RefreshCw className="h-4 w-4 text-[#e5c57a]" />
          ) : (
            <Upload className="h-4 w-4 text-[#e5c57a]" />
          )}
          <span>
            {uploading === 'audio'
              ? 'جارٍ الرفع والتحقق...'
              : hasCustomAudio
                ? 'استبدال الأغنية'
                : 'رفع ملف صوتي (MP3 / WAV)'}
          </span>
        </button>

        {hasCustomAudio && (
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onClearAudio();
            }}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs font-medium text-red-200 transition-colors hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>حذف الأغنية</span>
          </button>
        )}
      </div>

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,.mp3,.wav,.ogg,.m4a"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void onUploadAudio(file);
        }}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void onUploadCover(file);
        }}
      />
    </div>
  );
}
