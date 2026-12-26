import { auth } from './firebase';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

export interface UploadedMediaResult {
  storagePath: string;
  previewUrl: string;
}

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const AUDIO_MIME_MAP: Record<string, string> = {
  'audio/mpeg': 'audio/mpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/wav': 'audio/wav',
  'audio/x-wav': 'audio/wav',
  'audio/ogg': 'audio/ogg',
  'audio/mp4': 'audio/mp4',
  'audio/x-m4a': 'audio/mp4',
  'audio/aac': 'audio/aac',
};

function resolveMime(file: File, kind: 'image' | 'audio'): string {
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || '';
  if (kind === 'image') {
    if (IMAGE_MIMES.has(file.type)) return file.type;
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    throw new Error('صيغة الصورة يجب أن تكون JPG أو PNG أو WebP.');
  }
  if (file.type && AUDIO_MIME_MAP[file.type]) return AUDIO_MIME_MAP[file.type];
  if (ext === 'mp3') return 'audio/mpeg';
  if (ext === 'wav') return 'audio/wav';
  if (ext === 'ogg') return 'audio/ogg';
  if (ext === 'm4a' || ext === 'mp4') return 'audio/mp4';
  if (ext === 'aac') return 'audio/aac';
  throw new Error('صيغة الملف الصوتي يجب أن تكون MP3 أو WAV أو OGG أو M4A.');
}

/**
 * Compresses large images on the client via Canvas before upload to speed up transfers
 * and stay comfortably within private storage limits.
 */
async function compressImageIfNeeded(file: File, maxDim = 1920): Promise<File> {
  if (file.size <= 900 * 1024 || typeof document === 'undefined') {
    return file;
  }
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const compressed = new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), {
            type: 'image/webp',
          });
          resolve(compressed);
        },
        'image/webp',
        0.84
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function uploadWithProgress(
  signedUrl: string,
  file: File,
  contentType: string,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', signedUrl, true);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.setRequestHeader('x-upsert', 'true');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`فشل رفع الملف إلى Supabase (${xhr.status}).`));
      }
    };
    xhr.onerror = () => {
      reject(new Error('انقطع الاتصال أثناء رفع الملف إلى Supabase Storage.'));
    };
    xhr.send(file);
  });
}

async function getIdTokenOrThrow(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول أولاً لرفع الملفات.');
  }
  return user.getIdToken();
}

function parseJsonError(text: string, fallback: string): string {
  try {
    const parsed = JSON.parse(text) as { error?: string; code?: string };
    if (parsed.code === 'SUPABASE_NOT_CONFIGURED') {
      return 'خدمة التخزين الخاصة Supabase غير مهيّأة بعد على Netlify (أضف SUPABASE_SERVICE_ROLE_KEY في متغيرات البيئة على Netlify).';
    }
    if (parsed.code === 'EMAIL_NOT_VERIFIED') {
      return 'يرجى تأكيد بريدك الإلكتروني أولاً قبل رفع الصور أو الصوت.';
    }
    return parsed.error || fallback;
  } catch {
    return fallback;
  }
}

export async function uploadMediaToSupabase(
  file: File,
  kind: 'image' | 'audio',
  greetingId: string,
  onProgress?: (percent: number) => void
): Promise<UploadedMediaResult> {
  const prepared = kind === 'image' ? await compressImageIfNeeded(file) : file;
  const contentType = resolveMime(prepared, kind);

  if (kind === 'image' && prepared.size > MAX_IMAGE_BYTES) {
    throw new Error('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
  }
  if (kind === 'audio' && prepared.size > MAX_AUDIO_BYTES) {
    throw new Error('حجم الملف الصوتي يجب ألا يتجاوز 12 ميجابايت.');
  }

  onProgress?.(5);
  const idToken = await getIdTokenOrThrow();

  let signRes: Response;
  try {
    signRes = await fetch('/.netlify/functions/upload-url', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        kind,
        contentType,
        fileSize: prepared.size,
        greetingId,
      }),
    });
  } catch {
    throw new Error(
      'تعذر الوصول إلى خدمة الرفع الآمنة (/.netlify/functions/upload-url). يعمل الرفع الخاص عند النشر على Netlify أو باستخدام رابط خارجي HTTPS حالياً.'
    );
  }

  const contentTypeHeader = signRes.headers.get('content-type') || '';
  const bodyText = await signRes.text();

  if (!signRes.ok || !contentTypeHeader.includes('application/json')) {
    if (!contentTypeHeader.includes('application/json')) {
      throw new Error(
        'خادم الرفع الآمن غير متاح في بيئة المعاينة الحالية. يمكنك تجربة رابط صورة/صوت HTTPS مباشرة، أو النشر على Netlify مع إعداد Supabase.'
      );
    }
    throw new Error(parseJsonError(bodyText, 'تعذر إنشاء رابط رفع آمن من الخادم.'));
  }

  const { signedUrl, storagePath } = JSON.parse(bodyText) as {
    signedUrl: string;
    storagePath: string;
  };

  if (!signedUrl || !storagePath) {
    throw new Error('استجابة غير مكتملة من خدمة الرفع الآمنة.');
  }

  onProgress?.(12);
  await uploadWithProgress(signedUrl, prepared, contentType, onProgress);

  const previewUrl = await resolveSignedMediaUrl(storagePath, greetingId).catch(() => '');
  return {
    storagePath,
    previewUrl: previewUrl || URL.createObjectURL(prepared),
  };
}

export async function resolveSignedMediaUrl(
  storagePath: string,
  greetingId?: string
): Promise<string> {
  if (!storagePath || !storagePath.startsWith('users/')) return '';
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    } catch {
      // continue unauthenticated for unlocked greetings
    }
  }

  const res = await fetch('/.netlify/functions/media-url', {
    method: 'POST',
    headers,
    body: JSON.stringify({ storagePath, greetingId }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(parseJsonError(text, 'تعذر فتح الملف الخاص من الخادم.'));
  }
  const data = (await res.json()) as { signedUrl?: string };
  return data.signedUrl || '';
}

export async function deleteSupabaseMedia(storagePath: string): Promise<void> {
  if (!storagePath || !storagePath.startsWith('users/')) return;
  const idToken = await getIdTokenOrThrow();
  await fetch('/.netlify/functions/delete-media', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ storagePath }),
  });
}
