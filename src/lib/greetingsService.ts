import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { personalizationConfig, type PersonalizationSettings } from '../config/PersonalizationConfig';
import { getOccasionById, type OccasionId } from '../data/occasions';
import {
  DEFAULT_EFFECTS,
  DEFAULT_GAMES,
  TEMPLATE_PRESETS,
  type EffectsConfig,
  type GamesConfig,
  type GreetingEditorDraft,
  type GreetingMeta,
  type GreetingPayload,
  type GreetingStatus,
  type TemplateId,
} from '../types/platform';
import { OperationType, auth, db, handleFirestoreError } from './firebase';
import {
  DEFAULT_TIMEZONE,
  DEFAULT_UNLOCK_LOCAL,
  localDateTimeToUtcDate,
  utcMsToLocalInput,
} from './serverTime';
import { MAX_AUDIO_BYTES, MAX_IMAGE_BYTES, uploadMediaToSupabase } from './supabaseMedia';

export { MAX_AUDIO_BYTES, MAX_IMAGE_BYTES };

export function generateGreetingId(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let rand = '';
  for (let i = 0; i < 8; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `mm-${rand}`;
}

export function createEmptyDraft(templateId: TemplateId = 'apple_liquid_glass', occasionId?: OccasionId): GreetingEditorDraft {
  const preset = TEMPLATE_PRESETS[templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
  const resolvedOccasion = occasionId || preset.defaultOccasion || 'surprise';
  const occasion = getOccasionById(resolvedOccasion);
  return {
    title: occasion ? occasion.defaultTitleAr : 'لحظة خاصة كُتبت لك',
    recipientName: '',
    senderName: '',
    subtitle: occasion ? occasion.defaultSubtitleAr : '«ثمة لحظاتٍ تستحق أن تُخلّد في الذاكرة.»',
    coverImageUrl: '',
    coverStoragePath: '',
    occasionId: resolvedOccasion,
    customOccasion: '',
    templateId,
    openMode: 'immediate',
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
      artist: 'MOMENTS',
      url: '',
      coverUrl: personalizationConfig.music.coverArt,
      storagePath: '',
      coverStoragePath: '',
    },
    memories: personalizationConfig.memories.items.map((m) => ({
      id: m.id,
      title: m.title,
      caption: m.caption,
      imageUrl: '',
      storagePath: '',
      tone: m.tone,
    })),
    effects: { ...DEFAULT_EFFECTS },
    games: {
      ...DEFAULT_GAMES,
      surpriseLayers: [...DEFAULT_GAMES.surpriseLayers],
      wheelPrizes: [...DEFAULT_GAMES.wheelPrizes],
      quizQuestions: DEFAULT_GAMES.quizQuestions.map((q) => ({ ...q, options: [...q.options] })),
    },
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
    title: String(data.title || 'هدية رقمية'),
    recipientName: String(data.recipientName || ''),
    occasionId: (data.occasionId as OccasionId) || 'new_year',
    customOccasion: String(data.customOccasion || ''),
    archived: Boolean(data.archived),
    templateId: (data.templateId as TemplateId) || 'apple_liquid_glass',
    status: (data.status as GreetingStatus) || 'draft',
    openMode: (data.openMode as 'immediate' | 'scheduled') || 'scheduled',
    unlockAtMs: unlockMs,
    unlockAtIso: new Date(unlockMs).toISOString(),
    timezone: String(data.timezone || DEFAULT_TIMEZONE),
    viewsCount: Number(data.viewsCount || 0),
    interactionsCount: Number(data.interactionsCount || 0),
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

function sanitizeSafeUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) return trimmed.slice(0, 1000);
  if (/^\/[a-zA-Z0-9_\-./]+$/.test(trimmed)) return trimmed.slice(0, 1000);
  return '';
}

function sanitizeSafeStoragePath(p?: string): string {
  const trimmed = (p || '').trim();
  if (!trimmed) return '';
  if (/^users\/[a-zA-Z0-9_-]+\/greetings\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_\-./]+$/.test(trimmed)) {
    return trimmed.slice(0, 400);
  }
  return '';
}

function normalizeEffects(raw?: Partial<EffectsConfig>): EffectsConfig {
  return {
    giftBox3d: raw?.giftBox3d ?? DEFAULT_EFFECTS.giftBox3d,
    fireworks: raw?.fireworks ?? DEFAULT_EFFECTS.fireworks,
    confetti: raw?.confetti ?? DEFAULT_EFFECTS.confetti,
    particles: raw?.particles ?? DEFAULT_EFFECTS.particles,
    musicEnabled: raw?.musicEnabled ?? DEFAULT_EFFECTS.musicEnabled,
  };
}

function normalizeGames(raw?: Partial<GamesConfig>): GamesConfig {
  return {
    enabled: raw?.enabled ?? DEFAULT_GAMES.enabled,
    surpriseLayers:
      Array.isArray(raw?.surpriseLayers) && raw.surpriseLayers.length > 0
        ? raw.surpriseLayers.slice(0, 6).map((s) => String(s).slice(0, 220))
        : [...DEFAULT_GAMES.surpriseLayers],
    wheelPrizes:
      Array.isArray(raw?.wheelPrizes) && raw.wheelPrizes.length >= 2
        ? raw.wheelPrizes.slice(0, 10).map((s) => String(s).slice(0, 80))
        : [...DEFAULT_GAMES.wheelPrizes],
    secretMessage:
      typeof raw?.secretMessage === 'string' && raw.secretMessage.trim()
        ? raw.secretMessage.slice(0, 600)
        : DEFAULT_GAMES.secretMessage,
    quizQuestions:
      Array.isArray(raw?.quizQuestions) && raw.quizQuestions.length > 0
        ? raw.quizQuestions.slice(0, 8).map((q, idx) => ({
            id: String(q.id || `q${idx + 1}`).slice(0, 40),
            question: String(q.question || '').slice(0, 200),
            options: Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => String(o).slice(0, 100)) : [],
            correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex || 0))),
          }))
        : DEFAULT_GAMES.quizQuestions.map((q) => ({ ...q, options: [...q.options] })),
  };
}

export async function saveGreeting(
  draft: GreetingEditorDraft,
  targetStatus: GreetingStatus,
  options?: { isNew?: boolean }
): Promise<GreetingMeta> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('يجب تسجيل الدخول أولاً لحفظ الهدية.');

  const id = draft.id && /^[a-zA-Z0-9_-]{3,64}$/.test(draft.id) ? draft.id : generateGreetingId();
  const unlockDate =
    draft.openMode === 'immediate'
      ? new Date()
      : localDateTimeToUtcDate(draft.unlockLocalDateTime, draft.timezone);

  const metaRef = doc(db, 'greetings', id);
  const payloadRef = doc(db, 'greetings', id, 'payload', 'content');

  const safeOccasionId = (draft.occasionId || 'surprise').replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'surprise';
  const safeCustomOccasion = (draft.customOccasion || '').trim().slice(0, 80);

  const metaData = {
    id,
    ownerId: uid,
    title: draft.title.trim().slice(0, 140) || 'هدية رقمية خاصة',
    recipientName: draft.recipientName.trim().slice(0, 100),
    occasionId: safeOccasionId,
    customOccasion: safeCustomOccasion,
    archived: false,
    templateId: draft.templateId,
    status: targetStatus,
    openMode: draft.openMode,
    unlockAt: Timestamp.fromDate(unlockDate),
    timezone: draft.timezone.slice(0, 64),
    viewsCount: 0,
    interactionsCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const payloadData = {
    ownerId: uid,
    senderName: draft.senderName.trim().slice(0, 100),
    recipientName: draft.recipientName.trim().slice(0, 100),
    subtitle: draft.subtitle.trim().slice(0, 300),
    coverImageUrl: sanitizeSafeUrl(draft.coverImageUrl),
    coverStoragePath: sanitizeSafeStoragePath(draft.coverStoragePath),
    occasionId: safeOccasionId,
    customOccasion: safeCustomOccasion,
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
      title: draft.music.title.trim().slice(0, 140) || 'Moment Melody',
      artist: draft.music.artist.trim().slice(0, 120) || 'MOMENTS',
      url: sanitizeSafeUrl(draft.music.url),
      coverUrl: sanitizeSafeUrl(draft.music.coverUrl),
      storagePath: sanitizeSafeStoragePath(draft.music.storagePath),
      coverStoragePath: sanitizeSafeStoragePath(draft.music.coverStoragePath),
    },
    memories: draft.memories.slice(0, 12).map((m) => ({
      id: m.id.slice(0, 40),
      title: m.title.trim().slice(0, 120),
      caption: m.caption.trim().slice(0, 400),
      imageUrl: sanitizeSafeUrl(m.imageUrl),
      storagePath: sanitizeSafeStoragePath(m.storagePath),
      tone: m.tone,
    })),
    effects: normalizeEffects(draft.effects),
    games: normalizeGames(draft.games),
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
        occasionId: metaData.occasionId,
        customOccasion: metaData.customOccasion,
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
      occasionId: safeOccasionId as OccasionId,
      customOccasion: safeCustomOccasion,
      archived: Boolean(existingSnapData?.archived),
      templateId: metaData.templateId,
      status: metaData.status,
      openMode: metaData.openMode,
      unlockAtMs: unlockDate.getTime(),
      unlockAtIso: unlockDate.toISOString(),
      timezone: metaData.timezone,
      viewsCount: existingSnapData ? Number(existingSnapData.viewsCount || 0) : 0,
      interactionsCount: existingSnapData ? Number(existingSnapData.interactionsCount || 0) : 0,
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
    const q = query(collection(db, 'greetings'), where('ownerId', '==', uid), limit(60));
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

export async function setGreetingArchived(id: string, archived: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'greetings', id), {
      archived,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `greetings/${id}`);
  }
}

export async function duplicateGreeting(id: string): Promise<GreetingMeta> {
  const meta = await getGreetingMeta(id);
  const payload = await getGreetingPayload(id);
  if (!meta || !payload) {
    throw new Error('تعذر نسخ هذه الهدية.');
  }
  const copyDraft = hydrateDraftFromRecord(meta, payload);
  copyDraft.id = generateGreetingId();
  copyDraft.title = `${meta.title} (نسخة)`.slice(0, 140);
  return saveGreeting(copyDraft, 'draft', { isNew: true });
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
    await updateDoc(doc(db, 'greetings', id), {
      viewsCount: increment(1),
    });
    const viewId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await setDoc(doc(db, 'greetings', id, 'views', viewId), {
      greetingId: id,
      viewedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export async function recordGreetingInteraction(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'greetings', id), {
      interactionsCount: increment(1),
    });
  } catch {
    // Non-blocking interaction counter
  }
}

export interface ContentReportRecord {
  id: string;
  greetingId: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAtMs: number;
}

export async function submitContentReport(
  greetingId: string,
  reason: string,
  details: string
): Promise<void> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const body: Record<string, unknown> = {
    greetingId: greetingId.slice(0, 64),
    reason: reason.trim().slice(0, 120) || 'محتوى غير مناسب',
    details: details.trim().slice(0, 1000),
    status: 'open',
    createdAt: serverTimestamp(),
  };
  if (auth.currentUser?.uid) {
    body.reporterUid = auth.currentUser.uid;
  }
  await setDoc(doc(db, 'reports', reportId), body);
}

export async function listReportsForAdmin(): Promise<ContentReportRecord[]> {
  try {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        greetingId: String(data.greetingId || ''),
        reason: String(data.reason || ''),
        details: String(data.details || ''),
        status: (data.status as ContentReportRecord['status']) || 'open',
        createdAtMs: toMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
  }
}

export async function updateReportStatus(
  reportId: string,
  status: 'open' | 'reviewed' | 'resolved'
): Promise<void> {
  await updateDoc(doc(db, 'reports', reportId), { status });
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
    coverStoragePath: payload.coverStoragePath || '',
    occasionId: payload.occasionId || meta.occasionId || 'new_year',
    customOccasion: payload.customOccasion || meta.customOccasion || '',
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
      title: 'Moment Melody',
      artist: 'MOMENTS',
      url: '',
      coverUrl: personalizationConfig.music.coverArt,
    },
    memories: (payload.memories || []).map((m) => ({
      ...m,
      storagePath: m.storagePath || '',
    })),
    effects: normalizeEffects(payload.effects),
    games: normalizeGames(payload.games),
  };
}

/**
 * Uploads an image or audio asset to private Supabase Storage via Netlify Functions.
 * Preserves progress callback and honest Arabic error messages.
 */
export async function uploadGreetingAsset(
  file: File,
  kind: 'image' | 'audio',
  greetingId: string,
  onProgress?: (percent: number) => void
): Promise<{ url: string; storagePath: string }> {
  const result = await uploadMediaToSupabase(file, kind, greetingId, onProgress);
  return {
    url: result.previewUrl,
    storagePath: result.storagePath,
  };
}

export function buildExperienceConfigFromDraft(
  draft: GreetingEditorDraft
): PersonalizationSettings {
  const preset = TEMPLATE_PRESETS[draft.templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
  const occasion = getOccasionById(draft.occasionId);
  const paragraphs = draft.letterBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    ...personalizationConfig,
    recipientName: draft.recipientName,
    senderName: draft.senderName,
    year:
      draft.occasionId === 'new_year'
        ? String(new Date().getFullYear() + 1)
        : draft.customOccasion || occasion?.labelAr || 'MOMENTS',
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
      artist: draft.music.artist || 'MOMENTS',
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
      year:
        draft.occasionId === 'new_year'
          ? String(new Date().getFullYear() + 1)
          : '✦',
      signature: draft.senderName
        ? `With Love, ${draft.senderName}.`
        : personalizationConfig.final.signature,
    },
  };
}
