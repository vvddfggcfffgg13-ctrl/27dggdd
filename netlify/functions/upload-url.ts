import {
  extractBearerToken,
  jsonResponse,
  verifyFirebaseIdToken,
} from './_lib/firebaseAuth';
import {
  createSignedUploadUrl,
  getSupabaseAdminConfig,
  sanitizeStoragePath,
} from './_lib/supabaseAdmin';

const ALLOWED_IMAGE_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const ALLOWED_AUDIO_EXT: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

interface HandlerEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}

export async function handler(event: HandlerEvent) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  const token = extractBearerToken(event.headers);
  if (!token) {
    return jsonResponse(401, {
      error: 'Authentication required',
      code: 'AUTH_REQUIRED',
    });
  }

  let user;
  try {
    user = await verifyFirebaseIdToken(token);
  } catch {
    return jsonResponse(401, {
      error: 'Invalid or expired Firebase ID token',
      code: 'INVALID_TOKEN',
    });
  }

  if (!user.emailVerified) {
    return jsonResponse(403, {
      error: 'Email verification required before uploading media',
      code: 'EMAIL_NOT_VERIFIED',
    });
  }

  let config;
  try {
    config = getSupabaseAdminConfig();
  } catch (err) {
    const code = err instanceof Error ? err.message : 'SUPABASE_NOT_CONFIGURED';
    return jsonResponse(503, {
      error: 'Supabase Storage server credentials are not configured on Netlify yet.',
      code,
    });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  const kind = payload.kind === 'audio' ? 'audio' : payload.kind === 'image' ? 'image' : '';
  const contentType = typeof payload.contentType === 'string' ? payload.contentType.toLowerCase().trim() : '';
  const fileSize = Number(payload.fileSize || 0);
  const greetingId = typeof payload.greetingId === 'string' ? payload.greetingId.trim() : '';

  if (!kind || !/^[a-zA-Z0-9_-]{3,64}$/.test(greetingId)) {
    return jsonResponse(400, { error: 'Invalid kind or greetingId' });
  }

  const ext = kind === 'image' ? ALLOWED_IMAGE_EXT[contentType] : ALLOWED_AUDIO_EXT[contentType];
  if (!ext) {
    return jsonResponse(400, {
      error: kind === 'image'
        ? 'Unsupported image type. Use JPG, PNG, or WebP.'
        : 'Unsupported audio type. Use MP3, WAV, OGG, M4A, or AAC.',
    });
  }

  const maxBytes = kind === 'image' ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
  if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > maxBytes) {
    return jsonResponse(413, {
      error: `File size exceeds limit (${Math.round(maxBytes / (1024 * 1024))} MB).`,
    });
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const candidatePath = `users/${user.uid}/greetings/${greetingId}/${kind}_${Date.now()}_${rand}.${ext}`;
  const storagePath = sanitizeStoragePath(candidatePath);
  if (!storagePath) {
    return jsonResponse(400, { error: 'Invalid generated storage path' });
  }

  try {
    const signed = await createSignedUploadUrl(config, storagePath);
    return jsonResponse(200, {
      signedUrl: signed.signedUrl,
      token: signed.token,
      storagePath: signed.path,
      bucket: config.bucket,
      contentType,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create signed upload URL';
    return jsonResponse(502, {
      error: message,
      code: 'SUPABASE_SIGN_FAILED',
    });
  }
}
