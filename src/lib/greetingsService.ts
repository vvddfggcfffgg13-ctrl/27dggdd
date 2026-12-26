import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { personalizationConfig, type PersonalizationSettings } from '../config/PersonalizationConfig';
import {
  TEMPLATE_PRESETS,
  type GreetingEditorDraft,
  type GreetingMeta,
  type GreetingPayload,
  type GreetingStatus,
  type TemplateId,
} from '../types/platform';
import { OperationType, auth, db, handleFirestoreError, storage } from './firebase';
import {
  DEFAULT_TIMEZONE,
  DEFAULT_UNLOCK_LOCAL,
  localDateTimeToUtcDate,
  utcMsToLocalInput,
} from './serverTime';

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB
export const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // 8MB

export function generateGreetingId(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let rand = '';
  for (let i = 0; i < 8; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ny27-${rand}`;
}

export function createEmptyDraft(): GreetingEditorDraft {
  return {
    title: 'معايدة خاصة لعام 2027',
    recipientName: '',
    senderName: '',
    subtitle: '«ثمة لحظاتٍ تستحق أن تُخلّد في الذاكرة.»',
    coverImageUrl: '',
    templateId: 'apple_liquid_glass',
    openMode: 'scheduled',
    unlockLocalDateTime: DEFAULT_UNLOCK_LOCAL,
    timezone: DEFAULT_TIMEZONE,
    letterTitle: 'رسالة كُتبت لك...',
    letterBody: personalizationConfig.letter.paragraphs.join('\n\n'),
    letterFont: 'ibm_arabic',
    letterSize: 'normal',
    letterAlign: 'right',
    wishes: personalizationConfig.wishes.items.map((w) => ({
      id: w.id,
      emoji: w.emoji,
      title: w.title,
      detail: w.detail,
    })),
    scenes: [...personalizationConfig.sceneOrder],
    music: {
      title: personalizationConfig.music.title,
      artist: personalizationConfig.music.artist,
      url: '',
      coverUrl: personalizationConfig.music.coverArt,
    },
    memories: personalizationConfig.memories.items.map((m) => ({
      id: m.id,
      title: m.title,
      caption: m.caption,
      imageUrl: '',
      tone: m.tone,
    })),
  };
}

function toMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === 'string') return Date.parse(value) || Date.now();
  return Date.now();
}

function parseMeta(id: string, data: Record<string, unknown>): GreetingMeta {
  const unlockMs = toMs(data.unlockAt);
  return {
    id,
    ownerId: String(data.ownerId || ''),
    title: String(data.title || 'معايدة خاصة'),
    recipientName: String(data.recipientName || ''),
    templateId: (data.templateId as TemplateId) || 'apple_liquid_glass',
    status: (data.status as GreetingStatus) || 'draft',
    openMode: (data.openMode as 'immediate' | 'scheduled') || 'scheduled',
    unlockAtMs: unlockMs,
    unlockAtIso: new Date(unlockMs).toISOString(),
    timezone: String(data.timezone || DEFAULT_TIMEZONE),
    viewsCount: Number(data.viewsCount || 0),
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

function sanitizeSafeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) return trimmed.slice(0, 1000);
  if (/^\/[a-zA-Z0-9_\-./]+$/.test(trimmed)) return trimmed.slice(0, 1000);
  return '';
}

export async function saveGreeting(
  draft: GreetingEditorDraft,
  targetStatus: GreetingStatus,
  options?: { isNew?: boolean }
): Promise<GreetingMeta> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('يجب تسجيل الدخول أولاً لحفظ المعايدة.');

  const id = draft.id && /^[a-zA-Z0-9_-]{3,64}$/.test(draft.id) ? draft.id : generateGreetingId();
  const unlockDate =
    draft.openMode === 'immediate'
      ? new Date()
      : localDateTimeToUtcDate(draft.unlockLocalDateTime, draft.timezone);

  const metaRef = doc(db, 'greetings', id);
  const payloadRef = doc(db, 'greetings', id, 'payload', 'content');

  const metaData = {
    id,
    ownerId: uid,
    title: draft.title.trim().slice(0, 140) || 'معايدة خاصة',
    recipientName: draft.recipientName.trim().slice(0, 100),
    templateId: draft.templateId,
    status: targetStatus,
    openMode: draft.openMode,
    unlockAt: Timestamp.fromDate(unlockDate),
    timezone: draft.timezone.slice(0, 64),
    viewsCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const payloadData = {
    ownerId: uid,
    senderName: draft.senderName.trim().slice(0, 100),
    recipientName: draft.recipientName.trim().slice(0, 100),
    subtitle: draft.subtitle.trim().slice(0, 300),
    coverImageUrl: sanitizeSafeUrl(draft.coverImageUrl),
    letterTitle: draft.letterTitle.trim().slice(0, 160),
    letterBody: draft.letterBody.slice(0, 12000),
    letterFont: draft.letterFont,
    letterSize: draft.letterSize,
    letterAlign: draft.letterAlign,
    wishes: draft.wishes.slice(0, 12).map((w) => ({
      id: w.id.slice(0, 40),
      emoji: w.emoji.slice(0, 8),
      title: w.title.trim().slice(0, 180),
      detail: w.detail.trim().slice(0, 300),
    })),
    scenes: draft.scenes.length > 0 ? draft.scenes.slice(0, 8) : ['intro', 'letter', 'final'],
    music: {
      title: draft.music.title.trim().slice(0, 140) || 'Midnight Reflection',
      artist: draft.music.artist.trim().slice(0, 120) || 'New Year 2027',
      url: sanitizeSafeUrl(draft.music.url),
      coverUrl: sanitizeSafeUrl(draft.music.coverUrl),
    },
    memories: draft.memories.slice(0, 12).map((m) => ({
      id: m.id.slice(0, 40),
      title: m.title.trim().slice(0, 120),
      caption: m.caption.trim().slice(0, 400),
      imageUrl: sanitizeSafeUrl(m.imageUrl),
      tone: m.tone,
    })),
    updatedAt: serverTimestamp(),
  };

  let failPath = `greetings/${id}`;
  let failOp = OperationType.WRITE;

  try {
    let existingSnapData: Record<string, unknown> | null = null;
    if (!options?.isNew) {
      failPath = `greetings/${id}`;
      failOp = OperationType.GET;
      const existing = await getDoc(metaRef);
      if (existing.exists()) {
        existingSnapData = existing.data() as Record<string, unknown>;
      }
    }

    if (!existingSnapData) {
      // Sequential create: rules on payload/content verify parent exists() in DB,
      // which requires greetings/{id} to be committed before payload/content is created.
      failPath = `greetings/${id}`;
      failOp = OperationType.CREATE;
      await setDoc(metaRef, metaData);
      try {
        failPath = `greetings/${id}/payload/content`;
        failOp = OperationType.CREATE;
        await setDoc(payloadRef, payloadData);
      } catch (payloadError) {
        await deleteDoc(metaRef).catch(() => {});
        throw payloadError;
      }
    } else {
      failPath = `greetings/${id}`;
      failOp = OperationType.UPDATE;
      await updateDoc(metaRef, {
        title: metaData.title,
        recipientName: metaData.recipientName,
        templateId: metaData.templateId,
        status: metaData.status,
        openMode: metaData.openMode,
        unlockAt: metaData.unlockAt,
        timezone: metaData.timezone,
        updatedAt: serverTimestamp(),
      });

      failPath = `greetings/${id}/payload/content`;
      failOp = OperationType.GET;
      const existingPayload = await getDoc(payloadRef);
      if (!existingPayload.exists()) {
        failOp = OperationType.CREATE;
        await setDoc(payloadRef, payloadData);
      } else {
        const { ownerId: _ownerId, ...mutablePayload } = payloadData;
        void _ownerId;
        failOp = OperationType.UPDATE;
        await updateDoc(payloadRef, {
          ...mutablePayload,
          updatedAt: serverTimestamp(),
        });
      }
    }

    return {
      id,
      ownerId: uid,
      title: metaData.title,
      recipientName: metaData.recipientName,
      templateId: metaData.templateId,
      status: metaData.status,
      openMode: metaData.openMode,
      unlockAtMs: unlockDate.getTime(),
      unlockAtIso: unlockDate.toISOString(),
      timezone: metaData.timezone,
      viewsCount: existingSnapData ? Number(existingSnapData.viewsCount || 0) : 0,
      createdAtMs: existingSnapData ? toMs(existingSnapData.createdAt) : Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, failOp, failPath);
  }
}

export async function listMyGreetings(): Promise<GreetingMeta[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, 'greetings'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => parseMeta(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'greetings');
  }
}

export async function getGreetingMeta(id: string): Promise<GreetingMeta | null> {
  try {
    const snap = await getDoc(doc(db, 'greetings', id));
    if (!snap.exists()) return null;
    return parseMeta(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `greetings/${id}`);
  }
}

export async function getGreetingPayload(id: string): Promise<GreetingPayload | null> {
  try {
    const snap = await getDoc(doc(db, 'greetings', id, 'payload', 'content'));
    if (!snap.exists()) return null;
    return snap.data() as GreetingPayload;
  } catch {
    // Expected permission denial when greeting is still locked before unlockAt!
    return null;
  }
}

export async function setGreetingStatus(id: string, status: GreetingStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'greetings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `greetings/${id}`);
  }
}

export async function deleteGreeting(id: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'greetings', id, 'payload', 'content'));
    batch.delete(doc(db, 'greetings', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `greetings/${id}`);
  }
}

export async function recordGreetingView(id: string): Promise<void> {
  try {
    const metaRef = doc(db, 'greetings', id);
    await updateDoc(metaRef, {
      viewsCount: increment(1),
    });
    const viewId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await setDoc(doc(db, 'greetings', id, 'views', viewId), {
      greetingId: id,
      viewedAt: serverTimestamp(),
    });
  } catch {
    // Silent non-blocking view logging
  }
}

export function hydrateDraftFromRecord(
  meta: GreetingMeta,
  payload: GreetingPayload
): GreetingEditorDraft {
  return {
    id: meta.id,
    title: meta.title,
    recipientName: payload.recipientName || meta.recipientName,
    senderName: payload.senderName || '',
    subtitle: payload.subtitle || '',
    coverImageUrl: payload.coverImageUrl || '',
    templateId: meta.templateId,
    openMode: meta.openMode,
    unlockLocalDateTime: utcMsToLocalInput(meta.unlockAtMs, meta.timezone),
    timezone: meta.timezone || DEFAULT_TIMEZONE,
    letterTitle: payload.letterTitle || 'رسالة كُتبت لك...',
    letterBody: payload.letterBody || '',
    letterFont: payload.letterFont || 'ibm_arabic',
    letterSize: payload.letterSize || 'normal',
    letterAlign: payload.letterAlign || 'right',
    wishes: payload.wishes || [],
    scenes: payload.scenes || [...personalizationConfig.sceneOrder],
    music: payload.music || {
      title: 'Midnight Reflection',
      artist: 'New Year 2027',
      url: '',
      coverUrl: personalizationConfig.music.coverArt,
    },
    memories: payload.memories || [],
  };
}

export function diagnoseStorageError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const message = err instanceof Error ? err.message : String(err || '');

  switch (code) {
    case 'storage/unauthorized':
      return 'تم رفض الرفع من Firebase Storage (storage/unauthorized): قواعد الحماية على حاوية التخزين لا تسمح حالياً بالرفع إلى مسار greetings/{uid}/**. يلزم تحديث قواعد Storage في لوحة Firebase Console.';
    case 'storage/unauthenticated':
      return 'انتهت صلاحية الجلسة (storage/unauthenticated). يرجى تسجيل الدخول مرة أخرى ثم إعادة المحاولة.';
    case 'storage/bucket-not-found':
    case 'storage/project-not-found':
      return 'حاوية Firebase Storage غير مفعّلة أو غير موجودة لهذا المشروع (storage/bucket-not-found). يرجى تفعيل Storage من لوحة Firebase Console.';
    case 'storage/quota-exceeded':
      return 'تم تجاوز المساحة أو الحصة المسموح بها في Firebase Storage (storage/quota-exceeded).';
    case 'storage/retry-limit-exceeded':
      return 'انتهت مهلة الاتصال أثناء رفع الملف إلى Firebase Storage. تحقق من الإنترنت أو إعدادات CORS ثم أعد المحاولة.';
    case 'storage/canceled':
      return 'تم إلغاء عملية الرفع.';
    case 'storage/invalid-format':
    case 'storage/invalid-argument':
      return 'صيغة الملف غير مدعومة من Firebase Storage.';
    default:
      if (/cors|network|failed to fetch/i.test(message)) {
        return 'تعذر الوصول إلى Firebase Storage بسبب الشبكة أو إعدادات CORS لحاوية التخزين.';
      }
      if (code) {
        return `فشل الرفع إلى Firebase Storage (${code}): ${message}`;
      }
      return message || 'تعذر رفع الملف إلى Firebase Storage.';
  }
}

function resolveValidatedContentType(file: File, kind: 'image' | 'audio'): string {
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || '';

  if (kind === 'image') {
    const allowedImageMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedImageMimes.includes(file.type)) return file.type;
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    throw new Error('صيغة الصورة يجب أن تكون JPG أو PNG أو WebP.');
  }

  const allowedAudioMimes: Record<string, string> = {
    'audio/mpeg': 'audio/mpeg',
    'audio/mp3': 'audio/mpeg',
    'audio/wav': 'audio/wav',
    'audio/x-wav': 'audio/wav',
    'audio/ogg': 'audio/ogg',
    'audio/mp4': 'audio/mp4',
    'audio/x-m4a': 'audio/mp4',
    'audio/aac': 'audio/aac',
  };
  if (file.type && allowedAudioMimes[file.type]) {
    return allowedAudioMimes[file.type];
  }
  if (ext === 'mp3') return 'audio/mpeg';
  if (ext === 'wav') return 'audio/wav';
  if (ext === 'ogg') return 'audio/ogg';
  if (ext === 'm4a' || ext === 'mp4') return 'audio/mp4';
  if (ext === 'aac') return 'audio/aac';
  throw new Error('صيغة الملف الصوتي يجب أن تكون MP3 أو WAV أو OGG أو M4A.');
}

/**
 * Uploads an image or audio file to Firebase Storage under the authenticated owner's folder.
 * Throws a descriptive Arabic diagnostic error on failure — never fakes upload success.
 */
export async function uploadGreetingAsset(
  file: File,
  kind: 'image' | 'audio',
  greetingId: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('يجب تسجيل الدخول لرفع الملفات.');

  if (kind === 'image' && file.size > MAX_IMAGE_BYTES) {
    throw new Error('حجم الصورة يجب ألا يتجاوز 4 ميجابايت.');
  }
  if (kind === 'audio' && file.size > MAX_AUDIO_BYTES) {
    throw new Error('حجم الملف الصوتي يجب ألا يتجاوز 8 ميجابايت.');
  }

  const contentType = resolveValidatedContentType(file, kind);
  const ext =
    file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
    (kind === 'image' ? 'jpg' : 'mp3');
  const storagePath = `greetings/${uid}/${greetingId}/${kind}_${Date.now()}.${ext}`;
  const storageRef = ref(storage, storagePath);

  try {
    await uploadBytes(storageRef, file, { contentType });
    return await getDownloadURL(storageRef);
  } catch (err) {
    console.error('Firebase Storage Upload Error:', {
      storagePath,
      bucket: storage.app.options.storageBucket,
      err,
    });
    throw new Error(diagnoseStorageError(err));
  }
}

/**
 * Converts a GreetingEditorDraft (or published GreetingPayload) into the exact PersonalizationSettings
 * consumed by our original 7-scene cinematic Apple Liquid Glass experience!
 */
export function buildExperienceConfigFromDraft(
  draft: GreetingEditorDraft
): PersonalizationSettings {
  const preset = TEMPLATE_PRESETS[draft.templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
  const paragraphs = draft.letterBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    ...personalizationConfig,
    recipientName: draft.recipientName,
    senderName: draft.senderName,
    sceneOrder: draft.scenes.length > 0 ? draft.scenes : [...personalizationConfig.sceneOrder],
    colors: {
      midnightBlack: preset.bgBase,
      deepNavy: preset.bgBase,
      champagneGold: preset.accent,
      platinumSilver: preset.textMuted,
      pearlWhite: preset.textPrimary,
      auroraBlue: preset.accentSecondary,
    },
    music: {
      title: draft.music.title || personalizationConfig.music.title,
      artist: draft.music.artist || personalizationConfig.music.artist,
      src: draft.music.url || personalizationConfig.music.src,
      coverArt: draft.music.coverUrl || personalizationConfig.music.coverArt,
      fallbackDurationSec: personalizationConfig.music.fallbackDurationSec,
    },
    intro: {
      ...personalizationConfig.intro,
      quote: draft.subtitle || personalizationConfig.intro.quote,
    },
    wishes: {
      ...personalizationConfig.wishes,
      items:
        draft.wishes.length > 0
          ? draft.wishes.map((w, i) => ({
              id: w.id,
              emoji: w.emoji,
              title: w.title,
              detail: w.detail,
              glow: i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'aurora' : 'platinum',
            }))
          : personalizationConfig.wishes.items,
    },
    letter: {
      ...personalizationConfig.letter,
      title: draft.letterTitle || personalizationConfig.letter.title,
      paragraphs:
        paragraphs.length > 0 ? paragraphs : personalizationConfig.letter.paragraphs,
      font: draft.letterFont,
      size: draft.letterSize,
      align: draft.letterAlign,
    },
    memories: {
      ...personalizationConfig.memories,
      items:
        draft.memories.length > 0
          ? draft.memories.map((m, idx) => ({
              id: m.id,
              label: String(idx + 1).padStart(2, '0'),
              title: m.title,
              caption: m.caption,
              imageSrc: m.imageUrl || undefined,
              tone: m.tone,
            }))
          : personalizationConfig.memories.items,
    },
    final: {
      ...personalizationConfig.final,
      signature: draft.senderName ? `With Love, ${draft.senderName}.` : personalizationConfig.final.signature,
    },
  };
}
